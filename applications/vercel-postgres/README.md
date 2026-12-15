# Vercel and ClickHouse Postgres: a Next.js todo list

A minimal Next.js 16 (App Router) app that deploys to Vercel with a ClickHouse Managed Postgres service provisioned through the ClickHouse integration in the Vercel Marketplace. You can add, complete and delete todos, and every change is a Postgres transaction, using [`pg`](https://node-postgres.com).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FClickHouse%2Fexamples%2Ftree%2Fmain%2Fapplications%2Fvercel-postgres&project-name=vercel-postgres&repository-name=vercel-postgres&products=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22integrationSlug%22%3A%22clickhouse%22%2C%22productSlug%22%3A%22postgres%22%7D%5D)

![The todo list on ClickHouse Postgres](./docs/home.png)

**[Start a ClickHouse Cloud free trial with $300 in credits](https://clickhouse.com/cloud)**

## What the Deploy button does

1. Clones this folder into a new repository in your GitHub account.
2. Provisions a ClickHouse Managed Postgres service through the Vercel Marketplace integration.
3. Creates the Vercel project and injects `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER_READONLY` and `PGUSER_ADMIN` as environment variables. There is no password: the app signs in as `PGUSER_ADMIN` with a short-lived token from [`getIntegrationToken`](https://www.npmjs.com/package/@vercel/integrations), which uses the deployment's Vercel OIDC token.

If you deploy without the integration, the page shows a "Connect ClickHouse Postgres" message instead of failing.

## Run it locally

```bash
npm ci
npx vercel link
npx vercel env pull .env.local   # values from the Vercel project the Deploy button created
npm run dev
```

The token needs the project's OIDC token, so the app signs in only on Vercel or in a folder linked to the project with `npx vercel link`.

Open http://localhost:3000.

## How it works

The page ([`src/app/page.tsx`](src/app/page.tsx)) is a dynamic Server Component. It renders the header right away and streams [`src/components/todos.tsx`](src/components/todos.tsx) inside a `<Suspense>` boundary, which reads the todo counts and the 8 latest todos with `readTodos`. Each button is a plain HTML form wired to a Server Action in [`src/app/actions.ts`](src/app/actions.ts), which validates the input, runs one parameterized query from [`src/lib/todos.ts`](src/lib/todos.ts) and revalidates the page:

1. `addTodoAction` inserts a todo. Titles are trimmed and must be 1 to 200 characters; anything else is ignored.
2. `toggleTodoAction` flips `done` with `UPDATE todos SET done = NOT done WHERE id = $1`.
3. `deleteTodoAction` deletes the row.

The `todos` table is created on the first request, once per process.

- [`src/lib/postgres.ts`](src/lib/postgres.ts) reads the `PG*` variables (`null` when one is missing) and holds the module-level connection pool. The pool's `password` is a function that gets a token from `getIntegrationToken('clickhouse-postgres', { role: 'chpg_jwt_admin' })` for every new connection, so no connection uses an expired token. The connection is encrypted, but the service's private CA is not verified (`rejectUnauthorized: false`), as with `sslmode=require`.
- [`src/app/error.tsx`](src/app/error.tsx) is the error boundary shown when Postgres is unreachable or a query fails.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.4.6 (App Router, Server Components) |
| Runtime | Node.js 24.x |
| Database | ClickHouse Managed Postgres |
| Driver | `pg` 8.23.1 |
| Token | `@vercel/integrations` 1.0.0 |
| Provisioning | ClickHouse integration in the Vercel Marketplace |

## Tests

```bash
npm test
```

This type-checks the project and runs the unit tests for the configuration reader, the token request and the input validation.
