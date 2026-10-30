# Important Warnings

## For AI Agents and Developers

### Do Not Assume Implementation Exists

All module and API documentation describes **planned** behaviour unless explicitly marked as implemented. Always inspect actual source code before making changes.

### Phase 2 Boundaries

**Do not implement Phase 2 features during Phase 1:**

- AI auto-posting / LLM integration
- RSS feed ingestion
- BullMQ / Redis workers
- S3 storage (stub only in Phase 1)
- Public reader registration

### Security Warnings

- Never commit `.env` files or secrets
- Never expose `JWT_SECRET` to the frontend
- Never return `passwordHash` in API responses
- Never log passwords or JWT tokens
- Backup files contain full database — treat as highly sensitive

### Documentation Is Mandatory

A feature is not complete until:

1. Code is implemented and tested
2. Relevant module doc is updated
3. API doc is updated (if endpoints changed)
4. `changelog/current-status.md` is updated
5. `handover/ai-context.md` is updated if project state changed
6. Session log entry appended

### Database

- Never edit applied migrations — create new ones
- Cannot delete last Super Admin account (BR-004 enforcement)
- Published posts must have categories (BR-002)

### Storage

- Always use `StorageService` interface — never direct filesystem calls in business logic
- Validate file MIME types server-side

## Related Documents

- [ai-context.md](./ai-context.md)
- [../requirements/business-rules.md](../requirements/business-rules.md)
- [../architecture/security-architecture.md](../architecture/security-architecture.md)
