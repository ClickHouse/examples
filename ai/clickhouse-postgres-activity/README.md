# Which paying accounts stopped exporting after a release?

ClickHouse stores product events. PostgreSQL stores each account's current plan.
Use two read-only MCP tools to find paid accounts that exported in the week
before a release but did not export in the week after it.

ClickHouse aggregates the events before they reach the client. The client then
looks up only the candidate account IDs in PostgreSQL. No event rows need to
move into PostgreSQL.

## Start the sample databases

Run these commands from this directory with Docker Compose v2.20 or later.

```sh
docker compose pull dbhub
docker compose up -d --wait
```

The databases contain four fictional accounts and eight events. The containers
use an internal network with no published ports. The sample passwords are for
this disposable environment only.

## Connect an MCP client

[DBHub](https://github.com/bytebase/dbhub) runs over stdio and exposes one
query tool per database. Each connection uses a reader with SELECT access
to a single table. The client starts the server on demand.

For example, register the server in Codex from this directory.

```sh
codex mcp add release-check -- docker compose -f "$PWD/compose.yaml" run --rm -T --no-deps dbhub
```

For a client such as Cursor, add this entry to your MCP configuration.
Replace the path with the absolute path to this example's Compose file.

```json
{
  "mcpServers": {
    "release-check": {
      "command": "docker",
      "args": ["compose", "-f", "/absolute/path/to/compose.yaml", "run", "--rm", "-T", "--no-deps", "dbhub"]
    }
  }
}
```

Start a new session and try this prompt.

> The release shipped at 00:00 UTC on June 1, 2026. Which currently paid
> accounts exported during the preceding seven days but never exported in
> the following seven days? Use execute_sql_clickhouse on
> default.events(account_id, event_name, event_time) to count 'export' events
> per account in each window. Use execute_sql_postgres on
> public.accounts(id, name, plan) to check which candidates have plan 'paid'.
> Show the account names and both counts.

## Check the result

You can also run the SQL directly without an agent. First, use ClickHouse's
`countIf` to compare both windows in one pass. A half-open interval puts
an export exactly at release time in the second window.

```sql
WITH toDateTime('2026-06-01 00:00:00', 'UTC') AS released
SELECT
    account_id,
    countIf(event_time < released) AS exports_before,
    countIf(event_time >= released) AS exports_after
FROM default.events
WHERE event_name = 'export'
  AND event_time >= released - INTERVAL 7 DAY
  AND event_time < released + INTERVAL 7 DAY
GROUP BY account_id
HAVING exports_before > 0 AND exports_after = 0
ORDER BY account_id
```

| account_id | exports_before | exports_after |
| --- | --- | --- |
| 1 | 2 | 0 |
| 3 | 1 | 0 |

Pass the two IDs to PostgreSQL.

```sql
SELECT id, name
FROM public.accounts
WHERE id IN (1, 3) AND plan = 'paid';
```

Only **Acorn** qualifies, with two exports before the release and zero in
the next seven days. Cedar is on the free plan. Birch exported at release
time, and Dune never exported. Acorn's export on June 8 falls outside the
second window.

## Clean up

Remove the server from your client. For Codex, run `codex mcp remove release-check`.
Then remove the sample containers and their volumes from this directory.

```sh
docker compose down -v
```
