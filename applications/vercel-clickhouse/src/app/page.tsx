import { headers } from "next/headers";
import { getClient } from "@/lib/clickhouse";
import { readConfig } from "@/lib/config";
import { recordVisit } from "@/lib/page-views";

export const dynamic = "force-dynamic";

export default async function Page() {
  const config = readConfig();
  if (!config) {
    return (
      <>
        <h1>Connect the ClickHouse integration</h1>
        <p>
          Install ClickHouse from the Vercel Marketplace and connect it to this
          project. It sets <code>CLICKHOUSE_HOST</code>,{" "}
          <code>CLICKHOUSE_USER</code> and <code>CLICKHOUSE_PASSWORD</code>.
        </p>
        <p>
          Running locally? Copy <code>.env.example</code> to{" "}
          <code>.env.local</code> and fill in your service&apos;s values.
        </p>
      </>
    );
  }

  const userAgent = (await headers()).get("user-agent") ?? "";
  const stats = await recordVisit(getClient(config), { path: "/", userAgent });

  return (
    <>
      <h1>Page views</h1>
      <p className="total">{stats.total}</p>

      <h2>Views per minute, last 10 minutes</h2>
      <table>
        <thead>
          <tr>
            <th>Minute (UTC)</th>
            <th>Views</th>
          </tr>
        </thead>
        <tbody>
          {stats.perMinute.map((row) => (
            <tr key={row.minute}>
              <td>{row.minute}</td>
              <td>{row.views}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Latest views</h2>
      <table>
        <thead>
          <tr>
            <th>Time (UTC)</th>
            <th>Path</th>
            <th>User agent</th>
          </tr>
        </thead>
        <tbody>
          {stats.latest.map((row) => (
            <tr key={`${row.ts}-${row.user_agent}`}>
              <td>{row.ts}</td>
              <td>{row.path}</td>
              <td>{row.user_agent}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
