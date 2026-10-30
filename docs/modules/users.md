# Module: Users

## Status

Implemented — backend API and Super Admin UI at `/admin/users`.

## Purpose

Manage admin and internal user accounts (Super Admin, Blogger roles).

## Scope

| In Scope (Phase 1) | Out of Scope |
|---|---|
| Create/update/deactivate users | Public reader accounts |
| Role assignment (SUPER_ADMIN, BLOGGER) | Self-registration |
| Super Admin seed on first run | Password reset email |
| Prevent last Super Admin deletion | User profile avatars |

## Files

```text
apps/api/src/users/
├── users.module.ts
├── users.controller.ts
├── users.service.ts
└── dto/
    ├── create-user.dto.ts
    ├── update-user.dto.ts
    └── user-response.dto.ts

apps/web/src/app/admin/(protected)/users/page.tsx
```

## API Endpoints

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/v1/admin/users` | JWT | SUPER_ADMIN | List all users |
| POST | `/api/v1/admin/users` | JWT | SUPER_ADMIN | Create user |
| GET | `/api/v1/admin/users/:id` | JWT | SUPER_ADMIN | Get user |
| PUT | `/api/v1/admin/users/:id` | JWT | SUPER_ADMIN | Update user |
| DELETE | `/api/v1/admin/users/:id` | JWT | SUPER_ADMIN | Delete/deactivate user |

## User Entity Fields

| Field | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| email | string | Unique |
| passwordHash | string | bcrypt, never returned in API |
| name | string | Display name |
| role | enum | SUPER_ADMIN, BLOGGER |
| status | enum | ACTIVE, INACTIVE |
| createdAt | timestamp | |
| updatedAt | timestamp | |

## Business Rules

- BR-004: Super Admin has unrestricted access
- Cannot delete the last remaining SUPER_ADMIN account
- New users created with hashed password
- BLOGGER role can only manage own posts (when enforced)

## Seed Data

On first run, create Super Admin from env:

```
ADMIN_EMAIL=admin@autoblog.local
ADMIN_PASSWORD=<secure-password>
```

## Related Documents

- [authentication.md](./authentication.md)
- [../database/tables.md](../database/tables.md)

## Acceptance Criteria

- [x] Super Admin can create internal users
- [x] Super Admin can deactivate users
- [x] Last Super Admin cannot be deleted
- [x] Password never returned in API responses
- [x] Admin UI at `/admin/users` (Super Admin only in the nav)
