#!/usr/bin/env node
/**
 * Controls the portable PostgreSQL instance in `.postgres/`.
 *
 * Docker Desktop cannot run on Windows Home without WSL 2, so the local
 * database is a self-contained PostgreSQL install that needs no admin rights.
 * Teams on Docker-capable machines can use `npm run db:up:docker` instead.
 *
 * Run `node scripts/pg.mjs setup` on a fresh clone to download and initialize it.
 */

import { spawn, spawnSync } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdir, rm, access } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PG_DIR = path.join(ROOT, '.postgres');
const BIN_DIR = path.join(PG_DIR, 'pgsql', 'bin');
const DATA_DIR = path.join(PG_DIR, 'data');
const LOG_FILE = path.join(PG_DIR, 'server.log');

const PG_VERSION = '16.10-1';
const PORT = process.env.POSTGRES_PORT ?? '5433';
const USER = process.env.POSTGRES_USER ?? 'autoblog';
const PASSWORD = process.env.POSTGRES_PASSWORD ?? 'autoblog';
const DATABASE = process.env.POSTGRES_DB ?? 'autoblog';

const exe = (name) => path.join(BIN_DIR, os.platform() === 'win32' ? `${name}.exe` : name);

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    env: { ...process.env, PGPASSWORD: PASSWORD },
    ...options,
  });
  return result.status ?? 1;
}

async function exists(target) {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

async function requireBinaries() {
  if (!(await exists(BIN_DIR))) {
    console.error('PostgreSQL binaries are missing. Run: node scripts/pg.mjs setup');
    process.exit(1);
  }
}

async function setup() {
  if (await exists(DATA_DIR)) {
    console.log('Data directory already exists — nothing to do.');
    return;
  }

  await mkdir(PG_DIR, { recursive: true });

  if (!(await exists(BIN_DIR))) {
    const url = `https://get.enterprisedb.com/postgresql/postgresql-${PG_VERSION}-windows-x64-binaries.zip`;
    const zipPath = path.join(PG_DIR, 'pgsql.zip');

    console.log(`Downloading PostgreSQL ${PG_VERSION} (~300 MB)...`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Download failed with status ${response.status}`);
    }
    await pipeline(response.body, createWriteStream(zipPath));

    console.log('Extracting...');
    run('powershell', [
      '-NoProfile',
      '-Command',
      `Expand-Archive -Path '${zipPath}' -DestinationPath '${PG_DIR}' -Force`,
    ]);
    await rm(zipPath, { force: true });
  }

  console.log('Initializing the data directory...');
  const pwFile = path.join(PG_DIR, 'pwfile.txt');
  run('powershell', [
    '-NoProfile',
    '-Command',
    `Set-Content -Path '${pwFile}' -Value '${PASSWORD}' -NoNewline -Encoding ascii`,
  ]);
  run(exe('initdb'), [
    '-D', DATA_DIR,
    '-U', USER,
    `--pwfile=${pwFile}`,
    '-E', 'UTF8',
    '--auth=scram-sha-256',
  ]);
  await rm(pwFile, { force: true });

  // Port 5432 is reserved on some Windows machines and refuses to bind.
  run('powershell', [
    '-NoProfile',
    '-Command',
    `(Get-Content '${path.join(DATA_DIR, 'postgresql.conf')}') -replace '^#port = 5432.*', 'port = ${PORT}' | Set-Content '${path.join(DATA_DIR, 'postgresql.conf')}'`,
  ]);

  start();
  console.log(`Creating the "${DATABASE}" database...`);
  run(exe('createdb'), ['-h', '127.0.0.1', '-p', PORT, '-U', USER, DATABASE]);
  console.log('\nSetup complete. Next: npm run db:migrate && npm run db:seed');
}

function start() {
  const status = run(exe('pg_ctl'), ['-D', DATA_DIR, '-l', LOG_FILE, '-w', 'start']);
  if (status !== 0) {
    console.error(`\nFailed to start. Check the log at ${LOG_FILE}`);
    process.exit(status);
  }
  console.log(`PostgreSQL is listening on 127.0.0.1:${PORT}`);
}

function stop() {
  process.exit(run(exe('pg_ctl'), ['-D', DATA_DIR, '-m', 'fast', 'stop']));
}

function status() {
  process.exit(run(exe('pg_isready'), ['-h', '127.0.0.1', '-p', PORT, '-U', USER]));
}

const command = process.argv[2] ?? 'start';

if (command === 'setup') {
  await setup();
} else {
  await requireBinaries();
  if (command === 'start') start();
  else if (command === 'stop') stop();
  else if (command === 'status') status();
  else {
    console.error(`Unknown command "${command}". Use: setup | start | stop | status`);
    process.exit(1);
  }
}
