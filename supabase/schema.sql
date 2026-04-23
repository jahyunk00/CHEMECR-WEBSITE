-- CHEMECR-WEBSITE: run this once in Supabase SQL Editor before first deploy.
-- After: enable Email + Magic Link in Authentication > Providers.

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, day)
);

alter table public.tasks enable row level security;
alter table public.check_ins enable row level security;

create policy "tasks_select_own"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "tasks_insert_own"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "tasks_update_own"
  on public.tasks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "tasks_delete_own"
  on public.tasks for delete
  using (auth.uid() = user_id);

create policy "check_ins_select_own"
  on public.check_ins for select
  using (auth.uid() = user_id);

create policy "check_ins_insert_own"
  on public.check_ins for insert
  with check (auth.uid() = user_id);

create policy "check_ins_update_own"
  on public.check_ins for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "check_ins_delete_own"
  on public.check_ins for delete
  using (auth.uid() = user_id);

create index if not exists tasks_user_created_at_idx
  on public.tasks (user_id, created_at);

create index if not exists check_ins_user_day_idx
  on public.check_ins (user_id, day desc);
