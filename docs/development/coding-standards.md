# Coding Standards

## Status

Active — apply from first implementation.

## TypeScript

- Strict mode enabled in all `tsconfig.json`
- Avoid `any` — use proper types or `unknown`
- Shared types in `packages/shared` when used by both apps

## NestJS Backend

- Controllers: thin — delegate to services
- Services: all business logic
- DTOs: class-validator on all inputs
- Guards: JWT + Roles on admin routes
- Never put business logic in controllers or entities

## Next.js Frontend

- Server Components for public pages where possible
- Client Components only when interactivity required (search, admin forms)
- API calls centralized in `src/lib/api.ts`
- No secrets in client-side code

## Naming Conventions

| Item | Convention | Example |
|---|---|---|
| Files | kebab-case | `blog-posts.service.ts` |
| Classes | PascalCase | `BlogPostsService` |
| Variables/functions | camelCase | `getPostBySlug` |
| DB tables | snake_case | `blog_posts` |
| API routes | kebab-case | `/api/v1/admin/blog-posts` |
| Env vars | SCREAMING_SNAKE | `JWT_SECRET` |

## Error Handling

- Use structured error codes (see [../api/error-codes.md](../api/error-codes.md))
- Never expose stack traces to public clients
- Log errors with context server-side

## Security

- Validate all inputs
- Parameterized queries only (ORM)
- Rate limit auth and backup endpoints
- Hash passwords with bcrypt

## Documentation

- Update module docs when changing module behaviour
- Update API docs when adding/changing endpoints
- Append session log after each development session

## Related Documents

- [testing-guide.md](./testing-guide.md)
- [git-workflow.md](./git-workflow.md)
