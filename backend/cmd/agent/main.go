package main

import (
	"context"
	"crypto/sha256"
	"crypto/tls"
	"crypto/x509"
	"encoding/hex"
	"errors"
	"flag"
	"io"
	"net"
	"os"
	"os/signal"
	"strings"
	"syscall"

	"github.com/rs/zerolog/log"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials"
	"google.golang.org/grpc/status"

	"runvey.io/backend/gen/proto"
)

// tokenCreds attaches the agent token to every RPC.
type tokenCreds struct{ token string }

func (t tokenCreds) GetRequestMetadata(context.Context, ...string) (map[string]string, error) {
	return map[string]string{"authorization": "Bearer " + t.token}, nil
}

// true = gRPC refuses to send the token over a non-TLS connection
func (tokenCreds) RequireTransportSecurity() bool { return true }

// pinnedTLS trusts only the CA whose sha256 matches pin, and checks the
// server cert is signed by it and valid for host.
func pinnedTLS(pin, host string) *tls.Config {
	return &tls.Config{
		MinVersion: tls.VersionTLS13,
		// Turns off Go's default check against *system* CAs (ours isn't there).
		// It is replaced by full verification in VerifyConnection below.
		// Never use InsecureSkipVerify without VerifyConnection.
		InsecureSkipVerify: true,
		VerifyConnection: func(cs tls.ConnectionState) error {
			if len(cs.PeerCertificates) == 0 {
				return errors.New("CP sent no certificate")
			}

			// 1. find the CA cert matching the pin
			var ca *x509.Certificate
			for _, c := range cs.PeerCertificates {
				sum := sha256.Sum256(c.Raw)
				if c.IsCA && hex.EncodeToString(sum[:]) == pin {
					ca = c
					break
				}
			}
			if ca == nil {
				return errors.New("CP certificate doesn't match --ca-sha256 (is a proxy in front of the CP?)")
			}

			// 2. server cert must be signed by that CA and valid for this IP/host
			roots := x509.NewCertPool()
			roots.AddCert(ca)
			_, err := cs.PeerCertificates[0].Verify(x509.VerifyOptions{
				Roots:   roots,
				DNSName: host, // works for IPs too: checks IP SANs
			})
			return err
		},
	}
}

func main() {
	cpAddr := flag.String("cp", "127.0.0.1:50051", "CP address ip:port")
	token := flag.String("token", "", "agent token")
	caPin := flag.String("ca-sha256", "", "CP CA fingerprint (sha256 hex)")
	flag.Parse()

	if *token == "" || *caPin == "" {
		log.Fatal().Msg("--token and --ca-sha256 are required")
	}
	pin := strings.ToLower(strings.TrimSpace(*caPin))

	host, _, err := net.SplitHostPort(*cpAddr)
	if err != nil {
		log.Fatal().Err(err).Msg("invalid --cp, expected ip:port")
	}

	// Root application context.
	// Cancelled automatically on Ctrl+C or SIGTERM.
	ctx, stop := signal.NotifyContext(
		context.Background(),
		os.Interrupt,
		syscall.SIGTERM,
	)
	defer stop()

	conn, err := grpc.NewClient(
		*cpAddr,
		grpc.WithTransportCredentials(credentials.NewTLS(pinnedTLS(pin, host))),
		grpc.WithPerRPCCredentials(tokenCreds{token: *token}),
	)
	if err != nil {
		log.Fatal().
			Err(err).
			Msg("failed to create gRPC client")
	}
	defer func() {
		if err := conn.Close(); err != nil {
			log.Error().
				Err(err).
				Msg("failed to close gRPC connection")
		}
	}()

	client := proto.NewAgentServiceClient(conn)

	stream, err := client.Connect(ctx)
	if err != nil {
		log.Fatal().
			Err(err).
			Msg("failed to open agent stream")
	}

	if err := stream.Send(&proto.AgentMessage{
		Message: &proto.AgentMessage_Hello{
			// identity comes from the token; hello only carries metadata
			Hello: &proto.AgentHello{
				Version: "dev",
			},
		},
	}); err != nil {
		log.Fatal().
			Err(err).
			Msg("failed to send agent hello")
	}

	recvDone := make(chan error, 1)

	go func() {
		for {
			in, err := stream.Recv()
			if err != nil {
				recvDone <- err
				return
			}

			log.Info().
				Any("request", in).
				Msg("received request")
		}
	}()

	select {
	case <-ctx.Done():
		log.Info().Msg("shutdown signal received")

	case err := <-recvDone:
		switch {
		case errors.Is(err, io.EOF):
			log.Info().Msg("server closed the stream")

		case status.Code(err) == codes.Canceled:
			log.Info().Msg("stream canceled")

		default:
			log.Error().
				Err(err).
				Msg("stream receive failed")
		}
	}

	// Tell gRPC we're done sending.
	if err := stream.CloseSend(); err != nil &&
		status.Code(err) != codes.Canceled {
		log.Warn().
			Err(err).
			Msg("failed to close stream send side")
	}

	// Ensure context is cancelled if shutdown was caused
	// by the server instead of an OS signal.
	stop()

	log.Info().Msg("agent shutdown complete")
}
