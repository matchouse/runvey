build:
    echo "build"

gen-proto:
    protoc \
        -I=infra \
        --go_out=infra/gen \
        --go_opt=paths=source_relative \
        --go-grpc_out=infra/gen \
        --go-grpc_opt=paths=source_relative \
        ./infra/proto/*.proto

send-logs:
    time bash -c '\
    for j in {1..100}; do \
        ( \
            for i in {1..5000}; do \
            echo "hello $$i"; \
            done | nc -U /tmp/jxdlogs.sock > /dev/null \
        ) & \
    done; \
    wait \
    '

dev-cp:
    cd backend && reflex -d none -r '\.go$$' -s -- go run cmd/cp/main.go

dev-agent:
    cd backend && reflex -d none -r '\.go$$' -s -- go run cmd/agent/main.go

new-migration name db="postgres":
    goose -dir backend/migrations/{{ db }} create -s {{ name }} sql
