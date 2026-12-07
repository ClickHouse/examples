import type { Pool } from "pg";
import {
  addTodoAction,
  deleteTodoAction,
  toggleTodoAction,
} from "@/app/actions";
import { DeleteButton } from "@/components/delete-button";
import { PendingButton } from "@/components/pending-button";
import { readTodos } from "@/lib/todos";
import { maxTitleLength } from "@/lib/validation";

type TodosProps = { pool: Pool };

export async function Todos({ pool }: TodosProps) {
  const { total, done, latest } = await readTodos(pool);

  return (
    <div className="grid">
      <section className="card">
        <h2>New todo</h2>
        <form className="add" action={addTodoAction}>
          <input
            name="title"
            aria-label="Todo title"
            placeholder="Write the release notes…"
            maxLength={maxTitleLength}
            pattern=".*\S.*"
            title="Enter a title that is not only spaces."
            autoComplete="off"
            required
          />
          <PendingButton>Add</PendingButton>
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
                  <PendingButton
                    className="toggle"
                    label={
                      todo.done
                        ? `Mark “${todo.title}” as not done`
                        : `Mark “${todo.title}” as done`
                    }
                  >
                    {todo.done ? "\u2713" : ""}
                  </PendingButton>
                </form>
                <span className="title" title={todo.title}>
                  {todo.title}
                </span>
                <form action={deleteTodoAction}>
                  <input type="hidden" name="id" value={todo.id} />
                  <DeleteButton title={todo.title} />
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function TodosSkeleton() {
  return (
    <div className="grid" aria-busy="true">
      <section className="card skeleton">
        <h2>New todo</h2>
        <p className="placeholder">Loading…</p>
      </section>
      <section className="card skeleton">
        <h2>Latest todos</h2>
        <p className="placeholder">Loading…</p>
      </section>
    </div>
  );
}
