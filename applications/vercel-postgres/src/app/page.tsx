import { headers } from "next/headers";
import { getPool } from "@/lib/postgres";
import { readStats, recordVisit } from "@/lib/page-views";

export const dynamic = "force-dynamic";

export default async function Page() {
  const pool = getPool();
  if (!pool) {
    return (
      <>
        <h1>Connect the Postgres integration</h1>
        <p>
          Install ClickHouse from the Vercel Marketplace, add a Postgres
          service and connect it to this project. It sets{" "}
          <code>DATABASE_URL</code>.
        </p>
        <p>
          Running locally? Copy <code>.env.example</code> to{" "}
          <code>.env.local</code> and fill in your service&apos;s connection
          string.
        </p>
      </>
    );
  }

  const userAgent = (await headers()).get("user-agent") ?? "";
  await recordVisit(pool, userAgent);
  const stats = await readStats(pool);

  return (
    <>
      <h1>Page views</h1>
      <p className="total">{stats.total}</p>

      <h2>Latest views</h2>
      <table>
        <thead>
          <tr>
            <th>Time (UTC)</th>
            <th>User agent</th>
          </tr>
        </thead>
        <tbody>
          {stats.latest.map((row, i) => (
            <tr key={i}>
              <td>{row.time}</td>
              <td>{row.user_agent}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
