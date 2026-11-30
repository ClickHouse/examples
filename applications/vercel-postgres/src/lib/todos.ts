import type { Pool } from "pg";

export type Todo = { id: string; title: string; done: boolean };

const listLimit = 8;

let schemaReady: Promise<void> | undefined;

// Concurrent CREATE TABLE IF NOT EXISTS can still fail with a unique violation
// on pg_type (23505) or pg_class (42P07); the table exists by then.
const raceCodes = new Set(["23505", "42P07"]);

function ensureSchema(pool: Pool): Promise<void> {
  schemaReady ??= pool
    .query(`CREATE TABLE IF NOT EXISTS todos (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
    done boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  )`)
    .then(
      () => undefined,
      (err: { code?: string }) => {
        if (err.code && raceCodes.has(err.code)) return;
        schemaReady = undefined;
        throw err;
      },
    );
  return schemaReady;
}

export async function addTodo(pool: Pool, title: string): Promise<void> {
  await ensureSchema(pool);
  await pool.query("INSERT INTO todos (title) VALUES ($1)", [title]);
}

export async function toggleTodo(pool: Pool, id: string): Promise<void> {
  await ensureSchema(pool);
  await pool.query("UPDATE todos SET done = NOT done WHERE id = $1", [id]);
}

export async function deleteTodo(pool: Pool, id: string): Promise<void> {
  await ensureSchema(pool);
  await pool.query("DELETE FROM todos WHERE id = $1", [id]);
}

export async function readTodos(pool: Pool) {
  await ensureSchema(pool);
  const [counts, latest] = await Promise.all([
    pool.query<{ total: number; done: number }>(
      `SELECT count(*)::int AS total,
              (count(*) FILTER (WHERE done))::int AS done
       FROM todos`,
    ),
    pool.query<Todo>(
      `SELECT id::text, title, done FROM todos
       ORDER BY todos.id DESC LIMIT ${listLimit}`,
    ),
  ]);

  return { ...counts.rows[0], latest: latest.rows };
}
