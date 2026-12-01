package main

import (
	"context"
	"errors"
	"io"
	"os"
	"os/signal"
	"syscall"

	"github.com/rs/zerolog/log"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/status"

	"runvey.io/backend/gen/proto"
)

func main() {
	// Root application context.
	// Cancelled automatically on Ctrl+C or SIGTERM.
	ctx, stop := signal.NotifyContext(
		context.Background(),
		os.Interrupt,
		syscall.SIGTERM,
	)
	defer stop()

	conn, err := grpc.NewClient(
		"localhost:50051",
		grpc.WithTransportCredentials(insecure.NewCredentials()),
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
			Hello: &proto.AgentHello{
				AgentId: "hi",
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
