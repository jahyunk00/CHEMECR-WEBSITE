"use server";

import { createClient } from "@/lib/supabase/server";
import { utcToday } from "@/lib/dates";
import { revalidatePath } from "next/cache";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error("Unauthorized");
  }
  return { supabase, user };
}

export async function addTask(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const { supabase, user } = await requireUser();
  await supabase.from("tasks").insert({ title, user_id: user.id });
  revalidatePath("/");
  revalidatePath("/tasks");
}

export async function toggleTask(id: string, done: boolean) {
  const { supabase, user } = await requireUser();
  await supabase
    .from("tasks")
    .update({ done })
    .eq("id", id)
    .eq("user_id", user.id);
  revalidatePath("/");
  revalidatePath("/tasks");
}

export async function toggleTaskFromForm(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const nextDone = String(formData.get("nextDone")) === "true";
  if (!id) return;
  await toggleTask(id, nextDone);
}

export async function deleteTask(id: string) {
  const { supabase, user } = await requireUser();
  await supabase.from("tasks").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/");
  revalidatePath("/tasks");
}

export async function deleteTaskFromForm(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await deleteTask(id);
}

export async function saveCheckIn(formData: FormData) {
  const note = String(formData.get("note") ?? "").trim();
  const day = String(formData.get("day") ?? utcToday());
  const { supabase, user } = await requireUser();

  await supabase.from("check_ins").upsert(
    { user_id: user.id, day, note: note || null },
    { onConflict: "user_id,day" },
  );
  revalidatePath("/");
  revalidatePath("/history");
}
