# Testing Guide

The automated suite currently contains one API end-to-end smoke test. It creates the Nest application and checks that the health response is HTTP 200 and contains the `status` and `database` fields. It needs a reachable development or test database because the application connects on startup. [Smoke test](../../apps/api/test/app.e2e-spec.ts) · [Database service](../../apps/api/src/prisma/prisma.service.ts)

## Run the smoke test

With the local database configured and running, execute this from the repository root.

```sh
npm run test:e2e -w @autoblog/api
```

The root `npm test` delegates to the API's default unit test command. Use the explicit end-to-end script to select the smoke test. The API lint script applies fixes on write. To check the applications without lint auto-fixes, use the following commands.

```sh
npm exec -w @autoblog/api -- eslint "src/**/*.ts" "test/**/*.ts"
npm run lint -w @autoblog/web
```

## Manual smoke check

1. Open `/api/v1/health` and check for `status: ok` and `database: connected`.
2. Sign in at `/admin/login`. Confirm the portal shows the controls for your role.
3. Create a draft with a category. Confirm it is hidden from the public feed.
4. Publish the post. Confirm it opens on the public article route, then unpublish it and check that the route returns 404.
5. For media or branding changes, upload an asset through the media library and confirm its generated `/uploads/` URL serves it.

Use a disposable local database for checks that create or change content. See [setup](./local-setup.md) and [acceptance criteria](../requirements/acceptance-criteria.md).
