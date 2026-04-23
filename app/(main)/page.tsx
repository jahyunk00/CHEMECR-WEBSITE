import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { utcToday } from "@/lib/dates";
import { saveCheckIn, toggleTaskFromForm } from "@/app/actions";

export default async function TodayPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const day = utcToday();

  const { data: tasks } = await supabase
    .from("tasks")
    .select("id,title,done,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  const { data: checkIn } = await supabase
    .from("check_ins")
    .select("id,note,day")
    .eq("user_id", user.id)
    .eq("day", day)
    .maybeSingle();

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
        <p className="mt-1 text-sm text-neutral-600">{day} (UTC)</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-neutral-500">
          Check-in
        </h2>
        <form action={saveCheckIn} className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
          <input type="hidden" name="day" value={day} />
          <label className="block text-sm text-neutral-700" htmlFor="note">
            Note (optional)
          </label>
          <textarea
            id="note"
            name="note"
            rows={3}
            defaultValue={checkIn?.note ?? ""}
            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none ring-neutral-400 focus:ring-2"
            placeholder="One line about how today is going…"
          />
          <button
            type="submit"
            className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Save check-in
          </button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-neutral-500">
          Tasks
        </h2>
        <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
          {(tasks ?? []).length === 0 ? (
            <li className="px-4 py-6 text-sm text-neutral-500">
              No tasks yet. Add some on the{" "}
              <Link className="underline" href="/tasks">
                Tasks
              </Link>{" "}
              page.
            </li>
          ) : (
            (tasks ?? []).map((t) => (
              <li
                key={t.id}
                className="flex items-center gap-3 px-4 py-3 text-sm"
              >
                <form action={toggleTaskFromForm}>
                  <input type="hidden" name="id" value={t.id} />
                  <input
                    type="hidden"
                    name="nextDone"
                    value={String(!t.done)}
                  />
                  <button
                    type="submit"
                    className="flex h-5 w-5 items-center justify-center rounded border border-neutral-400 text-xs"
                    aria-label={t.done ? "Mark not done" : "Mark done"}
                  >
                    {t.done ? "✓" : ""}
                  </button>
                </form>
                <span
                  className={
                    t.done ? "text-neutral-400 line-through" : undefined
                  }
                >
                  {t.title}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
