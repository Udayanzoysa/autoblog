#!/usr/bin/env bash
# Sync /opt/autoblog on the Contabo VPS with GitHub (origin/main) and update
# the running Docker Compose stack while preserving deploy/.env and volumes.
#
# Usage on the server:
#   ./scripts/sync-server.sh              # default: Contabo backend stack (Vercel frontend)
#   ./scripts/sync-server.sh --full-stack # full stack (web + api + postgres + caddy on VPS)

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

COMPOSE_FILE="deploy/docker-compose.contabo.yml"
if [[ "${1:-}" == "--full-stack" ]]; then
  COMPOSE_FILE="deploy/docker-compose.prod.yml"
fi

if [[ ! -f deploy/.env ]]; then
  echo "ERROR: $REPO_DIR/deploy/.env is missing. Refusing to deploy." >&2
  exit 1
fi

echo "==> Fetching latest commits from origin/main"
git fetch --prune origin main
git checkout -B main origin/main

echo "==> Validating Docker Compose config ($COMPOSE_FILE)"
docker compose -f "$COMPOSE_FILE" --env-file deploy/.env config --quiet

echo "==> Building and updating containers"
docker compose -f "$COMPOSE_FILE" --env-file deploy/.env up -d --build --remove-orphans --wait

echo "==> Pruning dangling images"
docker image prune -f >/dev/null

echo "==> Current stack status (commit $(git rev-parse --short HEAD))"
docker compose -f "$COMPOSE_FILE" --env-file deploy/.env ps
