# Backend Architecture

## Status

Planned — not implemented.

## Framework

**NestJS** with TypeScript strict mode.

## Planned Directory Structure

```text
apps/api/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── common/
│   │   ├── guards/           # JwtAuthGuard, RolesGuard
│   │   ├── decorators/       # @Roles(), @CurrentUser()
│   │   ├── filters/          # HttpExceptionFilter
│   │   ├── interceptors/
│   │   └── pipes/            # ValidationPipe
│   ├── config/               # ConfigModule, env validation
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── strategies/       # jwt.strategy.ts, local.strategy.ts
│   │   └── dto/
│   ├── users/
│   ├── blog-posts/
│   ├── categories/
│   ├── media/
│   ├── search/
│   ├── advertisements/
│   ├── backup/
│   ├── audit-logs/
│   └── storage/
│       ├── storage.module.ts
│       ├── storage.service.ts      # Interface
│       └── adapters/
│           ├── local-storage.adapter.ts
│           └── s3-storage.adapter.ts   # Phase 2 stub
├── test/
└── package.json
```

## Module Design Principles

- **Controllers:** Thin — validate input, call service, return response
- **Services:** All business logic lives here
- **DTOs:** class-validator for all request/response shapes
- **Guards:** JWT + role checks on all `/admin/*` routes
- **Repositories:** ORM entity access (TypeORM or Prisma)

## API Versioning

All routes prefixed with `/api/v1`.

## Route Groups

| Group | Prefix | Auth |
|---|---|---|
| Public | `/api/v1/posts`, `/api/v1/categories`, `/api/v1/search`, `/api/v1/ads` | None |
| Auth | `/api/v1/auth` | Public login; protected logout |
| Admin | `/api/v1/admin/*` | JWT required |
| Health | `/api/v1/health` | None |

## Cross-Cutting Concerns

| Concern | Implementation |
|---|---|
| Validation | Global ValidationPipe + class-validator DTOs |
| Auth | Passport JWT strategy |
| Rate limiting | @nestjs/throttler on login + backup |
| CORS | Configured for `CORS_ORIGIN` |
| Logging | NestJS Logger + structured error logs |
| File upload | Multer via MediaModule |

## Error Handling

Structured error responses:

```json
{
  "statusCode": 400,
  "error": "VALIDATION_ERROR",
  "message": "Validation failed",
  "details": [{ "field": "title", "message": "Title is required" }]
}
```

See [../api/error-codes.md](../api/error-codes.md).

## Database Access

- ORM: TypeORM or Prisma (see ADR-001)
- Migrations managed in `apps/api`
- Transactions for publish + audit log writes

## Related Modules

| Module | Doc |
|---|---|
| Authentication | [../modules/authentication.md](../modules/authentication.md) |
| Blog Posts | [../modules/blog-posts.md](../modules/blog-posts.md) |
| Media | [../modules/media.md](../modules/media.md) |
| Backup | [../modules/backup.md](../modules/backup.md) |
