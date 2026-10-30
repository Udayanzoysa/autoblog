# Module: Authentication

## Status

Planned — not implemented.

## Purpose

Secure login for Super Admin and internal users via JWT + Passport.js.

## Scope

| In Scope (Phase 1) | Out of Scope |
|---|---|
| Email/password login | Public reader registration |
| JWT issuance and validation | OAuth / social login |
| Logout | Password reset email flow |
| Role-based route protection | Multi-factor authentication |
| Failed login logging | Session management in Redis |

## Backend Files (Planned)

```text
apps/api/src/auth/
├── auth.module.ts
├── auth.controller.ts
├── auth.service.ts
├── strategies/
│   ├── jwt.strategy.ts
│   └── local.strategy.ts
├── guards/
│   ├── jwt-auth.guard.ts
│   └── roles.guard.ts
└── dto/
    ├── login.dto.ts
    └── auth-response.dto.ts
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/auth/login` | Public | Login with email + password |
| POST | `/api/v1/auth/logout` | JWT | Logout (client clears token) |
| GET | `/api/v1/auth/me` | JWT | Get current user profile |

See [../api/authentication-api.md](../api/authentication-api.md).

## Data Dependencies

- `User` entity (email, passwordHash, role, status)

## Business Rules

- Only users with `status = ACTIVE` can log in
- Passwords verified with bcrypt
- JWT expires per `JWT_EXPIRES_IN` (default: 24h)
- Rate limit: 5 login attempts per minute per IP

## Frontend Integration

- Admin login page: `/admin/login`
- Token stored in httpOnly cookie or localStorage
- Admin middleware redirects unauthenticated users to login
- All admin API calls include Bearer token

## Workflow

See [../workflows/admin-login.md](../workflows/admin-login.md).

## Related Documents

- [users.md](./users.md)
- [admin.md](./admin.md)
- [../architecture/security-architecture.md](../architecture/security-architecture.md)

## Acceptance Criteria

- [ ] Super Admin can log in with valid credentials
- [ ] Invalid credentials return 401 without revealing which field failed
- [ ] JWT required for all `/admin/*` API routes
- [ ] Inactive users cannot log in
- [ ] Failed logins are logged
