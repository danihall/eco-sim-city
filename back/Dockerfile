
# ==========================================
# Build stage
# ==========================================
FROM golang:1.27.5-alpine AS builder

WORKDIR /app

# Install stringer, required by go generate
RUN go install golang.org/x/tools/cmd/stringer@latest

# Download Go dependencies
COPY go.mod go.sum ./
RUN go mod download

# Copy backend and frontend submodule
COPY . .

# Generate code and compile
RUN go generate -tags=generator ./... \
    && CGO_ENABLED=0 GOOS=linux \
       go build -trimpath -ldflags="-s -w" \
       -o /app/sim-ville ./cmd/server

# ==========================================
# Runtime stage
# ==========================================
FROM alpine:3.23

RUN apk add --no-cache ca-certificates tzdata

WORKDIR /app

COPY --from=builder /app/sim-ville ./sim-ville
COPY --from=builder /app/public ./public

EXPOSE 8080

CMD ["./sim-ville"]
