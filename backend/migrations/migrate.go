package migrations

import (
	"context"
	"database/sql"
	"embed"

	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/pressly/goose/v3"
	"github.com/rs/zerolog/log"
)

type mylogger struct{}

func (*mylogger) Printf(format string, v ...any) {
	log.Info().Msgf(format, v...)
}

func (*mylogger) Fatalf(format string, v ...any) {
	log.Fatal().Msgf(format, v...)
}

//go:embed postgres/*.sql
var postgres embed.FS

func Migrate(ctx context.Context, postgresURL string) error {
	db, err := sql.Open("pgx", postgresURL)
	if err != nil {
		return err
	}
	defer db.Close()

	logger := new(mylogger)
	goose.SetLogger(logger)

	goose.SetBaseFS(postgres)
	if err := goose.SetDialect("postgres"); err != nil {
		return err
	}
	goose.SetTableName("runvey_migrations")

	if err := goose.Up(db, "postgres"); err != nil {
		return err
	}

	return nil
}
