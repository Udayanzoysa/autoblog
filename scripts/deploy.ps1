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
  [string]$Server = "77.216.165.57",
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
$composeFile = if ($FullStack) { "deploy/docker-compose.prod.yml" } else { "deploy/docker-compose.contabo.yml" }

if ($Push) {
  Write-Host "==> Pushing local $Branch to origin" -ForegroundColor Cyan
  git -C $repo push origin $Branch
  if ($LASTEXITCODE -ne 0) { throw "git push failed" }
}

$seedCmd = if ($Seed) {
  "docker compose -f $composeFile --env-file deploy/.env exec -T api npx prisma db seed"
} else {
  "true"
}

$remote = @"
set -euo pipefail
mkdir -p $RemoteDir/deploy
cd $RemoteDir

if [ ! -f deploy/.env ]; then
  echo 'ERROR: deploy/.env missing on server - see docs/KNOWLEDGE_BASE.md' >&2
  exit 1
fi

# Bootstrap git in-place if /opt/autoblog was originally created from a tarball
if [ ! -d .git ]; then
  cp -a deploy/.env /tmp/autoblog.env.bak
  git init -b $Branch
  git remote add origin $RepoUrl
  git fetch --prune origin $Branch
  git reset --hard origin/$Branch
  git clean -fd -e deploy/.env
  mv -f /tmp/autoblog.env.bak deploy/.env
  chmod 600 deploy/.env
else
  git fetch --prune origin $Branch
  git checkout -B $Branch origin/$Branch
  git clean -fd -e deploy/.env
fi

chmod +x scripts/sync-server.sh 2>/dev/null || true
docker compose -f $composeFile --env-file deploy/.env config --quiet
docker compose -f $composeFile --env-file deploy/.env up -d --build --remove-orphans --wait
$seedCmd
docker image prune -f >/dev/null
echo "==> Server synced to commit \$(git rev-parse --short HEAD)"
docker compose -f $composeFile --env-file deploy/.env ps
"@ -replace "`r", ""

Write-Host "==> Syncing $target ($RemoteDir) with $RepoUrl [$Branch] using $composeFile" -ForegroundColor Cyan
$remote | ssh $target "tr -d '\r' | bash -s"
if ($LASTEXITCODE -ne 0) { throw "remote git sync / deploy failed" }

Write-Host "==> Done!" -ForegroundColor Green
