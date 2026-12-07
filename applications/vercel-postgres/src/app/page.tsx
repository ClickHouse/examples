import { addTodoAction, deleteTodoAction, toggleTodoAction } from "./actions";
import { deployUrl } from "@/lib/links";
import { getPool } from "@/lib/postgres";
import { readTodos } from "@/lib/todos";
import { maxTitleLength } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function Page() {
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

  const { total, done, latest } = await readTodos(pool);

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

      <div className="grid">
        <section className="card">
          <h2>New todo</h2>
          <form className="add" action={addTodoAction}>
            <label htmlFor="title" className="visually-hidden">
              Todo title
            </label>
            <input
              id="title"
              name="title"
              placeholder="Write the release notes…"
              maxLength={maxTitleLength}
              pattern=".*\S.*"
              title="Enter a title that is not only spaces."
              autoComplete="off"
              required
            />
            <button type="submit">Add</button>
          </form>
          <div className="counts">
            <div>
              <p className="total">{total}</p>
              <p className="label">Total</p>
            </div>
            <div>
              <p className="total">{done}</p>
              <p className="label">Done</p>
            </div>
          </div>
        </section>

        <section className="card">
          <h2>Latest todos</h2>
          {latest.length === 0 ? (
            <p className="empty">Nothing yet. Add your first todo.</p>
          ) : (
            <ul className="todos">
              {latest.map((todo) => (
                <li key={todo.id} className={todo.done ? "todo done" : "todo"}>
                  <form action={toggleTodoAction}>
                    <input type="hidden" name="id" value={todo.id} />
                    <button
                      type="submit"
                      className="toggle"
                      aria-label={
                        todo.done ? "Mark as not done" : "Mark as done"
                      }
                    >
                      {todo.done ? "\u2713" : ""}
                    </button>
                  </form>
                  <span className="title" title={todo.title}>
                    {todo.title}
                  </span>
                  <form action={deleteTodoAction}>
                    <input type="hidden" name="id" value={todo.id} />
                    <button type="submit" className="delete">
                      Delete
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
