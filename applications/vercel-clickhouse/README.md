# Vercel and ClickHouse Cloud: a Next.js page view counter

A minimal Next.js 16 (App Router) app that deploys to Vercel with a ClickHouse Cloud service provisioned through the ClickHouse integration in the Vercel Marketplace. On each request it records the visit in a `page_views` table and shows the total, views per minute for the last 10 minutes and the latest visits, using the official [`@clickhouse/client`](https://clickhouse.com/docs/integrations/javascript).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FClickHouse%2Fexamples%2Ftree%2Fmain%2Fapplications%2Fvercel-clickhouse&project-name=vercel-clickhouse&repository-name=vercel-clickhouse&products=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22integrationSlug%22%3A%22clickhouse%22%2C%22productSlug%22%3A%22clickhouse%22%7D%5D)

![The page view counter on ClickHouse Cloud](./docs/home.png)

**[Start a ClickHouse Cloud free trial with $300 in credits](https://clickhouse.com/cloud)**

## What the Deploy button does

1. Clones this folder into a new repository in your GitHub account.
2. Provisions a ClickHouse Cloud service through the Vercel Marketplace integration.
3. Creates the Vercel project and injects `CLICKHOUSE_HOST`, `CLICKHOUSE_USER` and `CLICKHOUSE_PASSWORD` as environment variables.

If you deploy without the integration, the page shows a "Connect the ClickHouse integration" message instead of failing.

## Run it locally

```bash
npm ci
npx vercel link
npx vercel env pull .env.local   # values from the Vercel project the Deploy button created
npm run dev
```

To use your own ClickHouse service instead, run `cp .env.example .env.local` and fill in its host, user and password. `CLICKHOUSE_HOST` is the full URL of the service, for example `https://abc.us-east-1.aws.clickhouse.cloud:8443`.

Open http://localhost:3000.

## How it works

The page ([`src/app/page.tsx`](src/app/page.tsx)) is a dynamic Server Component. It renders the header right away and streams the stats inside a `<Suspense>` boundary, so the page shows while an idle service wakes up. On every request [`src/components/stats.tsx`](src/components/stats.tsx) records the visit and reads the stats, using the functions in [`src/lib/page-views.ts`](src/lib/page-views.ts):

1. `recordVisit` creates the `page_views` table once per process if it does not exist, then inserts one row with the visitor's user agent (`format: 'JSONEachRow'`).
2. `readStats` runs three queries: the total number of views, views per minute for the last 10 minutes and the 5 latest views.

- [`src/lib/clickhouse.ts`](src/lib/clickhouse.ts) reads the three environment variables (`null` when one is missing) and holds the module-level client.
- [`src/app/error.tsx`](src/app/error.tsx) is the error boundary shown when ClickHouse is unreachable or a query fails.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.4.6 (App Router, Server Components) |
| Runtime | Node.js 24.x |
| Database | ClickHouse Cloud |
| Client | `@clickhouse/client` 1.25.0 |
| Provisioning | ClickHouse integration in the Vercel Marketplace |

## Tests

```bash
npm test
```

This type-checks the project and runs the unit tests for the configuration reader.
