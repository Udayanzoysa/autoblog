# Open Implementation Work

See [current status](../changelog/current-status.md) for the implemented feature set and [local setup](../development/local-setup.md) to start a development stack.

## Phase 1

- **Public search**. Implement published-only search and connect the existing `/search` route. See the [search specification](../modules/search.md).
- **Advertisements**. Implement editable ad slots and the staff controls for them. See the [advertisements specification](../modules/advertisements.md).
- **Backup**. Implement the Super Admin backup and download workflow. See the [backup specification](../modules/backup.md) and the [manual operations guide](../operations/backup-and-restore.md).
- **Tests**. Cover authentication, permission checks, and the draft-to-published lifecycle. See the [testing guide](../development/testing-guide.md).

## Phase 2

The [AI architecture](../architecture/ai-architecture.md) specifies the generation pipeline, and the [queue design](../architecture/queue-and-workers.md) covers background work. See the [pending feature list](../changelog/pending-features.md) for the full backlog.
