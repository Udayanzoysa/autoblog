<#
.SYNOPSIS
  Sync the production Contabo server (/opt/autoblog) with GitHub (origin/main)
  and rebuild/restart the Docker Compose stack.
  Guide: docs/KNOWLEDGE_BASE.md and docs/operations/vercel-contabo.md

.EXAMPLE
  ./scripts/deploy.ps1                 # sync git & update Contabo API stack
  ./scripts/deploy.ps1 -Push           # push local main to origin first, then sync server
  ./scripts/deploy.ps1 -FullStack      # run full stack (web + api) on Contabo
  ./scripts/deploy.ps1 -Seed           # first deploy ONLY: seed initial Super Admin
#>
param(
  [string]$Server = "84.247.138.71",
  [string]$User = "root",
  [string]$RemoteDir = "/opt/autoblog",
  [string]$RepoUrl = "https://github.com/Udayanzoysa/autoblog.git",
  [string]$Branch = "main",
  [switch]$Push,
  [switch]$FullStack,
  [switch]$Seed
)

$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$target = "$User@$Server"

function ConvertTo-BashLiteral([string]$Value) {
  return "'" + $Value.Replace("'", "'\''") + "'"
}

if ($Push) {
  Write-Host "==> Pushing local $Branch to origin" -ForegroundColor Cyan
  git -C $repo push origin $Branch
  if ($LASTEXITCODE -ne 0) { throw "git push failed" }
}

$remoteSettings = @(
  "remote_dir=$(ConvertTo-BashLiteral $RemoteDir)"
  "repo_url=$(ConvertTo-BashLiteral $RepoUrl)"
  "branch=$(ConvertTo-BashLiteral $Branch)"
  "full_stack=$([int]$FullStack.IsPresent)"
  "seed=$([int]$Seed.IsPresent)"
)

$remoteScript = @'
set -euo pipefail
mkdir -p -- "$remote_dir/deploy"
cd -- "$remote_dir"

if [ ! -f deploy/.env ]; then
  echo 'ERROR: deploy/.env missing on server - see docs/KNOWLEDGE_BASE.md' >&2
  exit 1
fi

# Bootstrap git in-place if /opt/autoblog was originally created from a tarball.
bootstrap=0
if [[ ! -d .git ]]; then
  git init -b "$branch"
  git remote add origin "$repo_url"
  bootstrap=1
fi

git fetch --prune origin "$branch"
release_ref="origin/$branch"
if git ls-files --error-unmatch -- deploy/.env >/dev/null 2>&1 ||
   git cat-file -e "$release_ref:deploy/.env" 2>/dev/null; then
  echo 'ERROR: deploy/.env must stay outside Git. Refusing to deploy.' >&2
  exit 1
fi

if [[ "$bootstrap" == 1 ]]; then
  git reset --hard "$release_ref"
  chmod 600 deploy/.env
else
  git checkout --no-overwrite-ignore -B "$branch" "$release_ref"
fi
git clean -fd -e /deploy/.env

compose_args=(-f deploy/docker-compose.contabo.yml)
if [[ "$full_stack" == 1 ]]; then
  compose_args=(-f deploy/docker-compose.prod.yml)
elif [[ -f /etc/nginx/conf.d/walletbriefly-api.conf ]]; then
  compose_args+=(-f deploy/docker-compose.contabo.nginx.yml)
fi
compose_args+=(--env-file deploy/.env)

echo "==> Validating Docker Compose config (${compose_args[*]})"
docker compose "${compose_args[@]}" config --quiet
docker compose "${compose_args[@]}" up -d --build --remove-orphans --wait
if [[ "$seed" == 1 ]]; then
  docker compose "${compose_args[@]}" exec -T api npx prisma db seed
fi
if [[ ! -f /etc/nginx/conf.d/walletbriefly-api.conf ]]; then
  docker image prune -f >/dev/null
fi
echo "==> Server synced to commit $(git rev-parse --short HEAD)"
docker compose "${compose_args[@]}" ps
'@
$remote = ($remoteSettings + $remoteScript) -join "`n"
$remote = $remote -replace "`r", ""

Write-Host "==> Syncing $target ($RemoteDir) with $RepoUrl [$Branch]" -ForegroundColor Cyan
$remote | ssh $target "tr -d '\r' | bash -s"
if ($LASTEXITCODE -ne 0) { throw "remote git sync / deploy failed" }

Write-Host "==> Done!" -ForegroundColor Green
