import { addTodoAction, deleteTodoAction, toggleTodoAction } from "./actions";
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
          <code>.env.local</code> and fill in your service&apos;s connection
          string.
        </p>
      </>
    );
  }

  const { total, done, latest } = await readTodos(pool);

  return (
    <>
      <h1>Todos</h1>
      <form action={addTodoAction}>
        <input name="title" maxLength={maxTitleLength} required />
        <button type="submit">Add</button>
      </form>
      <p className="total">{total}</p>
      <p>{done} done</p>
      <ul>
        {latest.map((todo) => (
          <li key={todo.id}>
            <form action={toggleTodoAction}>
              <input type="hidden" name="id" value={todo.id} />
              <button type="submit">{todo.done ? "Undo" : "Done"}</button>
            </form>
            <span>{todo.title}</span>
            <form action={deleteTodoAction}>
              <input type="hidden" name="id" value={todo.id} />
              <button type="submit">Delete</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
