# Git Workflow

## Status

Active.

## Branch Strategy

| Branch | Purpose |
|---|---|
| `main` | Production-ready code |
| `develop` | Integration branch (optional) |
| `feature/<name>` | Feature development |
| `fix/<name>` | Bug fixes |

## Commit Messages

Use clear, imperative sentences:

```text
Add blog posts CRUD module
Fix slug uniqueness validation
Update media upload size limit docs
```

## Pull Request Rules

- One feature per PR where possible
- Update documentation in same PR as code changes
- Update `docs/changelog/current-status.md` for significant changes
- Append to `docs/changelog/session-log.md`

## Do Not Commit

- `.env` files
- `storage/` uploads
- `backups/` dump files
- `node_modules/`

## Related Documents

- [../changelog/session-log.md](../changelog/session-log.md)
