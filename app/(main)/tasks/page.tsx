import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addTask, deleteTaskFromForm, toggleTaskFromForm } from "@/app/actions";

export default async function TasksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: tasks } = await supabase
    .from("tasks")
    .select("id,title,done,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
        <p className="mt-1 text-sm text-neutral-600">
          <Link className="underline" href="/">
            Back to today
          </Link>
        </p>
      </div>

      <form
        action={addTask}
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="title" className="sr-only">
            New task
          </label>
          <input
            id="title"
            name="title"
            placeholder="Add a task…"
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none ring-neutral-400 focus:ring-2"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Add
        </button>
      </form>

      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
        {(tasks ?? []).length === 0 ? (
          <li className="px-4 py-6 text-sm text-neutral-500">No tasks yet.</li>
        ) : (
          (tasks ?? []).map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <form action={toggleTaskFromForm}>
                  <input type="hidden" name="id" value={t.id} />
                  <input
                    type="hidden"
                    name="nextDone"
                    value={String(!t.done)}
                  />
                  <button
                    type="submit"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-neutral-400 text-xs"
                    aria-label={t.done ? "Mark not done" : "Mark done"}
                  >
                    {t.done ? "✓" : ""}
                  </button>
                </form>
                <span
                  className={
                    t.done ? "truncate text-neutral-400 line-through" : "truncate"
                  }
                >
                  {t.title}
                </span>
              </div>
              <form action={deleteTaskFromForm}>
                <input type="hidden" name="id" value={t.id} />
                <button
                  type="submit"
                  className="shrink-0 text-xs text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </form>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
