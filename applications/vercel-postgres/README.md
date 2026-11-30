# Vercel and ClickHouse Postgres: a Next.js page view counter

A minimal Next.js 16 (App Router) app that deploys to Vercel with a ClickHouse Managed Postgres service provisioned through the ClickHouse integration in the Vercel Marketplace. On each request it records the visit in a `page_views` table and shows the total and the latest visits, using [`pg`](https://node-postgres.com).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FClickHouse%2Fexamples%2Ftree%2Fmain%2Fapplications%2Fvercel-postgres&project-name=vercel-postgres&repository-name=vercel-postgres&products=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22integrationSlug%22%3A%22clickhouse%22%2C%22productSlug%22%3A%22postgres%22%7D%5D)

**[Start a ClickHouse Cloud free trial with $300 in credits](https://clickhouse.com/cloud)**

## What the Deploy button does

1. Clones this folder into a new repository in your GitHub account.
2. Provisions a ClickHouse Managed Postgres service through the Vercel Marketplace integration.
3. Creates the Vercel project and injects `DATABASE_URL` as an environment variable. The integration also injects the individual `PG*` variables, which this app ignores.

If you deploy without the integration, the page shows a "Connect the Postgres integration" message instead of failing.

## Run it locally

```bash
npm ci
npx vercel link
npx vercel env pull .env.local   # values from the Vercel project the Deploy button created
npm run dev
```

To use your own Postgres service instead, run `cp .env.example .env.local` and set `DATABASE_URL` to its connection string.

Open http://localhost:3000.

## How it works

The page ([`src/app/page.tsx`](src/app/page.tsx)) is a dynamic Server Component. On every request it records the visit and reads the stats, using the functions in [`src/lib/page-views.ts`](src/lib/page-views.ts):

1. `recordVisit` creates the `page_views` table if it does not exist, then inserts one row with the visitor's user agent.
2. `readStats` runs two queries: the total number of views and the 5 latest views.

- [`src/lib/postgres.ts`](src/lib/postgres.ts) reads `DATABASE_URL` (`null` when it is missing) and holds the module-level connection pool. It adds `uselibpqcompat=true` so that `sslmode=require` in the integration's URL has libpq semantics in node-postgres.
- [`src/app/error.tsx`](src/app/error.tsx) is the error boundary shown when Postgres is unreachable or a query fails.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.4.6 (App Router, Server Components) |
| Runtime | Node.js 24.x |
| Database | ClickHouse Managed Postgres |
| Driver | `pg` 8.23.1 |
| Provisioning | ClickHouse integration in the Vercel Marketplace |

## Tests

```bash
npm test
```

This type-checks the project and runs the unit tests for the configuration reader.
