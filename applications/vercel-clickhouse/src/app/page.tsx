import { headers } from "next/headers";
import { getClient } from "@/lib/clickhouse";
import { deployUrl, githubUrl } from "@/lib/links";
import { readStats, recordVisit } from "@/lib/page-views";

export const dynamic = "force-dynamic";

export default async function Page() {
  const client = getClient();
  if (!client) {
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
  await recordVisit(client, userAgent);
  const stats = await readStats(client);

  const viewsByMinute = new Map(
    stats.perMinute.map((row) => [row.minute, row.views]),
  );
  const now = Date.now();
  const minutes = Array.from({ length: 10 }, (_, i) => {
    const minute = new Date(now - (9 - i) * 60_000).toISOString().slice(11, 16);
    return { minute, views: viewsByMinute.get(minute) ?? 0 };
  });
  const maxViews = Math.max(1, ...minutes.map((row) => row.views));

  return (
    <>
      <section className="hero">
        <h1>Vercel with ClickHouse Cloud</h1>
        <p className="lead">
          Every page view is written to ClickHouse and read back on the same
          request.
        </p>
        <div className="actions">
          <a className="button" href={deployUrl}>
            Deploy to Vercel
          </a>
          <a href={githubUrl}>View on GitHub →</a>
          <span className="badge">Database connected</span>
        </div>
      </section>

      <div className="grid">
        <section className="card">
          <h2>Page views</h2>
          <p className="total">{stats.total}</p>
          <h2>Per minute, last 10 minutes (UTC)</h2>
          <div className="chart">
            {minutes.map((row) => (
              <div key={row.minute} className="column">
                <span className="count">{row.views}</span>
                <div
                  className="bar"
                  style={{ height: `${(row.views / maxViews) * 100}%` }}
                />
                <span className="minute">{row.minute}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>Latest views</h2>
          <table>
            <thead>
              <tr>
                <th className="time">Time (UTC)</th>
                <th>User agent</th>
              </tr>
            </thead>
            <tbody>
              {stats.latest.map((row, i) => (
                <tr key={i}>
                  <td className="mono">{row.time}</td>
                  <td className="truncate" title={row.user_agent}>
                    {row.user_agent}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
