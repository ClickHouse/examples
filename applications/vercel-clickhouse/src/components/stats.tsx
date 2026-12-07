import type { ClickHouseClient } from "@clickhouse/client";
import { headers } from "next/headers";
import { readStats, recordVisit } from "@/lib/page-views";

type StatsProps = { client: ClickHouseClient };

export async function Stats({ client }: StatsProps) {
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
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid" aria-busy="true">
      <section className="card skeleton">
        <h2>Page views</h2>
        <p className="placeholder">Loading…</p>
      </section>
      <section className="card skeleton">
        <h2>Latest views</h2>
        <p className="placeholder">Loading…</p>
      </section>
    </div>
  );
}
