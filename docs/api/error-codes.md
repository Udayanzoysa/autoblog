# API Error Codes

## Status

Designed — not implemented.

## Standard Error Response

```json
{
  "statusCode": 400,
  "error": "ERROR_CODE",
  "message": "Human-readable message",
  "details": []
}
```

## Error Codes

| HTTP | Error Code | Description |
|---|---|---|
| 400 | VALIDATION_ERROR | Request validation failed |
| 400 | INVALID_QUERY | Invalid search query (too short, etc.) |
| 401 | INVALID_CREDENTIALS | Wrong email or password |
| 401 | TOKEN_EXPIRED | JWT expired |
| 401 | TOKEN_INVALID | Malformed or invalid JWT |
| 403 | FORBIDDEN | Insufficient role permissions |
| 404 | NOT_FOUND | Resource not found |
| 409 | SLUG_CONFLICT | Duplicate slug |
| 409 | EMAIL_CONFLICT | Duplicate email |
| 409 | CATEGORY_IN_USE | Cannot delete category with posts |
| 409 | MEDIA_IN_USE | Cannot delete media featured on a published post |
| 409 | LAST_ADMIN | Cannot delete last Super Admin |
| 413 | FILE_TOO_LARGE | Upload exceeds size limit |
| 415 | INVALID_FILE_TYPE | Upload MIME type not allowed |
| 429 | RATE_LIMITED | Too many requests |
| 500 | INTERNAL_ERROR | Unexpected server error |
| 500 | BACKUP_FAILED | Database backup failed |

## Validation Error Details

```json
{
  "statusCode": 400,
  "error": "VALIDATION_ERROR",
  "message": "Validation failed",
  "details": [
    { "field": "title", "message": "Title is required" },
    { "field": "categoryIds", "message": "At least one category required" }
  ]
}
```

## Security Notes

- Never expose stack traces in production
- Use generic message for 401 login failures (don't reveal if email exists)
- Log detailed errors server-side with correlation ID
