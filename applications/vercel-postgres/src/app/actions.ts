"use server";

import { revalidatePath } from "next/cache";
import { getPool } from "@/lib/postgres";
import { addTodo, deleteTodo, toggleTodo } from "@/lib/todos";
import { parseId, parseTitle } from "@/lib/validation";

export async function addTodoAction(formData: FormData): Promise<void> {
  const pool = getPool();
  const title = parseTitle(formData.get("title"));
  if (!pool || !title) return;
  await addTodo(pool, title);
  revalidatePath("/");
}

export async function toggleTodoAction(formData: FormData): Promise<void> {
  const pool = getPool();
  const id = parseId(formData.get("id"));
  if (!pool || !id) return;
  await toggleTodo(pool, id);
  revalidatePath("/");
}

export async function deleteTodoAction(formData: FormData): Promise<void> {
  const pool = getPool();
  const id = parseId(formData.get("id"));
  if (!pool || !id) return;
  await deleteTodo(pool, id);
  revalidatePath("/");
}
