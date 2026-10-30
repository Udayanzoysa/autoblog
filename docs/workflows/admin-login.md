# Workflow: Admin Login

## Status

Planned.

## Actors

Super Admin / Blogger

## Steps

```mermaid
sequenceDiagram
    participant A as Admin
    participant W as Next.js /admin
    participant API as NestJS Auth
    participant DB as PostgreSQL

    A->>W: Navigate to /admin/posts
    W->>W: Check JWT — not found
    W-->>A: Redirect to /admin/login

    A->>W: Enter email + password
    W->>API: POST /api/v1/auth/login
    API->>DB: Find user by email
    API->>API: bcrypt compare password
    alt Valid credentials
        API-->>W: JWT + user data
        W->>W: Store token
        W-->>A: Redirect to /admin/dashboard
    else Invalid credentials
        API->>DB: Log failed attempt (audit)
        API-->>W: 401 INVALID_CREDENTIALS
        W-->>A: Show error message
    end
```

## Business Rules Applied

- BR-009: Rate limiting on login endpoint
- BR-010: Failed logins logged

## Related Modules

- [../modules/authentication.md](../modules/authentication.md)
- [../modules/admin.md](../modules/admin.md)
