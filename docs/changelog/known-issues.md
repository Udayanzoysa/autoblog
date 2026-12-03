# Known Issues

## Active Issues

| Issue | Impact | Workaround |
|---|---|---|
| Docker Desktop cannot start on this machine | `docker compose` is unusable; the compose file is untested | Portable PostgreSQL in `.postgres/` is the default. Install WSL 2 as administrator and reboot if Docker is needed |
| Port 5432 is reserved at the system level | PostgreSQL cannot bind to the conventional port | Database runs on **5433**; `DATABASE_URL` reflects this |
| Test coverage is a single health-check smoke test | No regression safety net | Add unit tests alongside each module as it is built |

### Docker Desktop Detail

The machine runs **Windows 11 Home Single Language**, which has no Hyper-V. Docker Desktop therefore requires the WSL 2 backend, and WSL is not installed:

```text
The Windows Subsystem for Linux is not installed.
Error response from daemon: Docker Desktop is unable to start
```

Hardware virtualization is available (`HypervisorPresent: True`), so `wsl --install` followed by a reboot would resolve it. This was deferred in favour of the portable database, which needs no elevation.

### Port 5432 Detail

Binding to `127.0.0.1:5432` returns `EACCES` even though nothing is listening on it and `netsh interface ipv4 show excludedportrange` reports no exclusions. Stopping Docker Desktop did not release it. Port 5433 binds without issue, so the portable instance uses it.

## Implementation Notes

| Item | Note |
|---|---|
| Prisma 7 config | `url` cannot live in `schema.prisma`; it belongs in `prisma.config.ts`, and `PrismaClient` requires an explicit driver adapter |
| `@Throttle` naming | The override key must match a throttler configured in `ThrottlerModule.forRoot`. An unknown name is silently ignored rather than erroring |
| Admin token storage | Currently `localStorage`. Acceptable for Phase 1; revisit httpOnly cookies before production |
| `import type` requirement | Interfaces used in decorated NestJS parameter signatures must use `import type` because `isolatedModules` and `emitDecoratorMetadata` are both enabled |

## Resolved Issues

| Issue | Resolution | Date |
|---|---|---|
| ORM choice undecided | Prisma selected — [ADR-004](../decisions/ADR-004-prisma-orm.md) | 2026-07-27 |
| Rich text editor undecided | TipTap selected — [ADR-005](../decisions/ADR-005-tiptap-editor.md) | 2026-07-27 |
| Prisma 7 rejected `url` in the datasource block | Added `prisma.config.ts` and `@prisma/adapter-pg` | 2026-07-27 |
| `react-hooks/set-state-in-effect` in `AuthProvider` | Removed the synchronous cached-user read | 2026-07-27 |
| No database available | Portable PostgreSQL 16 in `.postgres/`, managed by `scripts/pg.mjs` | 2026-07-28 |
| Login rate limit never triggered | `@Throttle` referenced a throttler named `login` that was not configured; changed to `default` | 2026-07-28 |
| Fresh checkout lacked `apps/api/src/storage/` | Anchored `/storage/` in `.gitignore` and committed `apps/api/src/storage/` | 2026-12-04 |

---

Update this file when issues are discovered or resolved during development.
