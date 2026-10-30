# Authentication API

## Status

Designed — not implemented.

## POST /api/v1/auth/login

Authenticate admin user.

**Auth:** Public (rate limited)

**Request:**

```json
{
  "email": "admin@autoblog.local",
  "password": "secure-password"
}
```

**Response 200:**

```json
{
  "data": {
    "accessToken": "eyJhbG...",
    "expiresIn": "24h",
    "user": {
      "id": "uuid",
      "email": "admin@autoblog.local",
      "name": "Super Admin",
      "role": "SUPER_ADMIN"
    }
  }
}
```

**Response 401:**

```json
{
  "statusCode": 401,
  "error": "INVALID_CREDENTIALS",
  "message": "Invalid email or password"
}
```

---

## POST /api/v1/auth/logout

Invalidate client session.

**Auth:** JWT required

**Response 200:**

```json
{ "message": "Logged out successfully" }
```

Note: JWT is stateless — client must discard token. Server-side blacklist optional in Phase 2.

---

## GET /api/v1/auth/me

Get current authenticated user.

**Auth:** JWT required

**Response 200:**

```json
{
  "data": {
    "id": "uuid",
    "email": "admin@autoblog.local",
    "name": "Super Admin",
    "role": "SUPER_ADMIN",
    "status": "ACTIVE"
  }
}
```

**Response 401:** Missing or invalid token.

---

## Related Documents

- [../modules/authentication.md](../modules/authentication.md)
- [../workflows/admin-login.md](../workflows/admin-login.md)
- [error-codes.md](./error-codes.md)
