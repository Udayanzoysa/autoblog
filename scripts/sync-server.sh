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

if [[ ! -f deploy/.env ]]; then
  echo "ERROR: $REPO_DIR/deploy/.env is missing. Refusing to deploy." >&2
  exit 1
fi

echo "==> Fetching latest commits from origin/main"
git fetch --prune origin main
if git ls-files --error-unmatch -- deploy/.env >/dev/null 2>&1 ||
   git cat-file -e origin/main:deploy/.env 2>/dev/null; then
  echo "ERROR: deploy/.env must stay outside Git. Refusing to deploy." >&2
  exit 1
fi
git checkout --no-overwrite-ignore -B main origin/main

compose_args=(-f deploy/docker-compose.contabo.yml)
if [[ "${1:-}" == "--full-stack" ]]; then
  compose_args=(-f deploy/docker-compose.prod.yml)
elif [[ -f /etc/nginx/conf.d/walletbriefly-api.conf ]]; then
  compose_args+=(-f deploy/docker-compose.contabo.nginx.yml)
fi
compose_args+=(--env-file deploy/.env)

echo "==> Validating Docker Compose config (${compose_args[*]})"
docker compose "${compose_args[@]}" config --quiet

echo "==> Building and updating containers"
docker compose "${compose_args[@]}" up -d --build --remove-orphans --wait

if [[ ! -f /etc/nginx/conf.d/walletbriefly-api.conf ]]; then
  echo "==> Pruning dangling images"
  docker image prune -f >/dev/null
fi

echo "==> Current stack status (commit $(git rev-parse --short HEAD))"
docker compose "${compose_args[@]}" ps
