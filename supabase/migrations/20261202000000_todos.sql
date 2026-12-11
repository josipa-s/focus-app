-- To-do list rows for the floating to-do widget.
-- Rows belong to the Supabase user behind the (anonymous) session token.
-- Anonymous sessions carry the `authenticated` Postgres role, so grants and
-- policies target that role only.

create table if not exists public.todos (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  text text not null check (char_length(text) between 1 and 500),
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.todos enable row level security;

revoke all on table public.todos from anon, authenticated;
grant select, insert, update, delete on table public.todos to authenticated;

drop policy if exists "todos_owner_select" on public.todos;
create policy "todos_owner_select"
  on public.todos for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "todos_owner_insert" on public.todos;
create policy "todos_owner_insert"
  on public.todos for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "todos_owner_update" on public.todos;
create policy "todos_owner_update"
  on public.todos for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "todos_owner_delete" on public.todos;
create policy "todos_owner_delete"
  on public.todos for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create index if not exists todos_user_created_idx
  on public.todos (user_id, created_at);
