import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function HistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: rows } = await supabase
    .from("check_ins")
    .select("id,day,note,created_at")
    .eq("user_id", user.id)
    .order("day", { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">History</h1>
        <p className="mt-1 text-sm text-neutral-600">
          <Link className="underline" href="/">
            Back to today
          </Link>
        </p>
      </div>

      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
        {(rows ?? []).length === 0 ? (
          <li className="px-4 py-6 text-sm text-neutral-500">
            No check-ins yet. Save one from the Today page.
          </li>
        ) : (
          (rows ?? []).map((r) => (
            <li key={r.id} className="space-y-1 px-4 py-4 text-sm">
              <div className="font-medium">{r.day}</div>
              {r.note ? (
                <p className="whitespace-pre-wrap text-neutral-700">{r.note}</p>
              ) : (
                <p className="text-neutral-400">No note</p>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
