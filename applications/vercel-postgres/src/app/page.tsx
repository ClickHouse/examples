import { Suspense } from "react";
import { Todos, TodosSkeleton } from "@/components/todos";
import { deployUrl } from "@/lib/links";
import { getPool } from "@/lib/postgres";

export const dynamic = "force-dynamic";

export default function Page() {
  const pool = getPool();
  if (!pool) {
    return (
      <>
        <h1>Connect ClickHouse Postgres</h1>
        <p>
          Install ClickHouse from the Vercel Marketplace, add a Postgres
          service and connect it to this project. It sets{" "}
          <code>DATABASE_URL</code>.
        </p>
        <p>
          Running locally? Copy <code>.env.example</code> to{" "}
          <code>.env.local</code> and fill in your service’s connection
          string.
        </p>
      </>
    );
  }

  return (
    <>
      <section className="hero">
        <h1>Vercel with ClickHouse Postgres</h1>
        <p className="lead">
          Add, complete and delete todos. Every change is a Postgres
          transaction.
        </p>
        <div className="actions">
          <a className="button" href={deployUrl}>
            Deploy to Vercel
          </a>
          <span className="badge">Database connected</span>
        </div>
      </section>

      <Suspense fallback={<TodosSkeleton />}>
        <Todos pool={pool} />
      </Suspense>
    </>
  );
}
