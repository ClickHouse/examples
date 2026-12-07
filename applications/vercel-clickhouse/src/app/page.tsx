import { Suspense } from "react";
import { Stats, StatsSkeleton } from "@/components/stats";
import { getClient } from "@/lib/clickhouse";
import { deployUrl } from "@/lib/links";

export const dynamic = "force-dynamic";

export default function Page() {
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
          <code>.env.local</code> and fill in your service’s values.
        </p>
      </>
    );
  }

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
          <span className="badge">Database connected</span>
        </div>
      </section>

      <Suspense fallback={<StatsSkeleton />}>
        <Stats client={client} />
      </Suspense>
    </>
  );
}
