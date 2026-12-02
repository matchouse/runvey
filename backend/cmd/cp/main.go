package main

import (
	"context"
	"crypto/tls"
	"fmt"
	"io"
	"net"
	"strings"
	"time"

	"github.com/rs/zerolog/log"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials"
	"google.golang.org/grpc/metadata"
	"google.golang.org/grpc/status"
	"runvey.io/backend/gen/proto"
	"runvey.io/backend/internal/config"
	"runvey.io/backend/internal/pki"
	"runvey.io/backend/internal/platform/db"
	"runvey.io/backend/internal/platform/logger"
	"runvey.io/backend/migrations"
)

// TODO: move to config (editable "agent connection address" in settings)
const publicIP = "127.0.0.1"

type agentIDKey struct{}

// AgentIDFrom returns the agent ID set by the auth interceptor.
func AgentIDFrom(ctx context.Context) string {
	id, _ := ctx.Value(agentIDKey{}).(string)
	return id
}

// wrappedStream swaps in a context that carries the agent ID.
type wrappedStream struct {
	grpc.ServerStream
	ctx context.Context
}

func (w *wrappedStream) Context() context.Context { return w.ctx }

// authStream checks "authorization: Bearer <token>" against stored token hashes.
// agents maps token hash -> agent ID (in memory for now, DB later).
func authStream(agents map[string]string) grpc.StreamServerInterceptor {
	return func(srv any, ss grpc.ServerStream, _ *grpc.StreamServerInfo, handler grpc.StreamHandler) error {
		md, _ := metadata.FromIncomingContext(ss.Context())
		vals := md.Get("authorization")
		if len(vals) == 0 || !strings.HasPrefix(vals[0], "Bearer ") {
			return status.Error(codes.Unauthenticated, "missing token")
		}

		agentID, ok := agents[pki.HashToken(strings.TrimPrefix(vals[0], "Bearer "))]
		if !ok {
			return status.Error(codes.Unauthenticated, "invalid token")
		}

		ctx := context.WithValue(ss.Context(), agentIDKey{}, agentID)
		return handler(srv, &wrappedStream{ServerStream: ss, ctx: ctx})
	}
}

type server struct {
	proto.UnimplementedAgentServiceServer
}

func (s *server) Connect(stream proto.AgentService_ConnectServer) error {
	// identity comes from the auth layer, never from AgentHello.agent_id
	agentID := AgentIDFrom(stream.Context())
	log.Info().Str("agentId", agentID).Msg("agent connected")

	for {
		req, err := stream.Recv()
		if err == io.EOF {
			return nil
		}

		if err != nil {
			log.Info().Err(err).Msg("error")
			return err
		}

		if req != nil {
			log.Info().Any("h", req).Msg("one agent connected")

			switch msg := req.Message.(type) {
			case *proto.AgentMessage_Hello:
				log.Info().Str("agentId", agentID).Str("version", msg.Hello.Version).Msg("received hello")
				stream.Send(&proto.AgentCommand{
					RequestId: "1",
					Command: &proto.AgentCommand_Deploy{
						Deploy: &proto.Deploy{
							Type: proto.DeployType_DEPLOY_TYPE_DOCKER_FILE,
						},
					},
				})
			}
		}
	}
}

func main() {
	cfg, err := config.Load()
	if err != nil {
		fmt.Println(err)
	}

	log.Logger = logger.New(cfg.Mode)

	pool, err := db.NewPostgres(context.Background(), cfg.PostgresURL)
	if err != nil {
		panic(err)
	}
	db.PingConnection(context.Background(), pool)

	migrateCtx, cancel := context.WithTimeout(context.Background(), time.Minute*5)
	defer cancel()

	if err := migrations.Migrate(migrateCtx, cfg.PostgresURL); err != nil {
		log.Fatal().Err(err).Msg("Failed to apply PostgreSQL migrations")
	}

	lis, err := net.Listen("tcp", cfg.Port)
	if err != nil {
		log.Fatal().Err(err).Msgf("failed to start tcp on %s", cfg.Port)
	}

	ca, err := pki.LoadOrCreateCA("./data/pki")
	if err != nil {
		log.Fatal().Err(err).Msg("failed to load CA")
	}

	serverCert, err := ca.IssueServerCert(
		[]net.IP{net.ParseIP(publicIP), net.ParseIP("127.0.0.1")},
		[]string{"localhost"},
	)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to issue server cert")
	}

	creds := credentials.NewTLS(&tls.Config{
		Certificates: []tls.Certificate{serverCert},
		MinVersion:   tls.VersionTLS13,
	})

	// demo: one agent, new token on every start. Later: agents table (token_hash -> agent_id)
	token, hash := pki.NewToken()
	agents := map[string]string{hash: "agent-1"}

	log.Info().Msgf("join: go run ./cmd/agent --cp %s%s --token %s --ca-sha256 %s",
		publicIP, cfg.Port, token, ca.Fingerprint())

	grpcServer := grpc.NewServer(
		grpc.Creds(creds),
		grpc.StreamInterceptor(authStream(agents)),
	)
	proto.RegisterAgentServiceServer(grpcServer, &server{})

	if err := grpcServer.Serve(lis); err != nil {
		log.Fatal().Err(err).Msg("failed to serve grpc")
	}
}
