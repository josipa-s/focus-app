-- Tighten the ad-hoc public schema created from the dashboard:
--   * least-privilege grants (content tables are read-only for API roles)
--   * role-scoped RLS policies with `(select auth.uid())` initplans
--   * widget_layout default/check that match what the app writes
--   * covering indexes for foreign keys and the ambients listing
--   * server-side updated_at
-- Applied 2026-12-11 against project nyytmrhcbnzyzgsgyhpp.

-- 1. The RLS auto-enable helper is trigger-only; nobody needs EXECUTE on it.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- 2. Content tables are read-only through the Data API.
revoke all on table public.ambients, public.categories, public.channels from anon, authenticated;
grant select on table public.ambients, public.categories, public.channels to anon, authenticated;

-- 3. Per-user tables: anonymous (signed-out) requests get nothing; signed-in
--    users (including anonymous-auth users) get what the app actually uses.
revoke all on table public.user_settings, public.user_favorites from anon;
revoke truncate, references, trigger on table public.user_settings, public.user_favorites from authenticated;
revoke delete on table public.user_settings from authenticated;
grant select, insert, update on table public.user_settings to authenticated;
grant select, insert, delete on table public.user_favorites to authenticated;

-- 4. Policies: name the role and evaluate auth.uid() once per statement.
drop policy if exists "own settings" on public.user_settings;
create policy "own settings"
  on public.user_settings for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own favorites" on public.user_favorites;
create policy "own favorites"
  on public.user_favorites for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5. widget_layout is a JSON object keyed by widget id, not an array.
alter table public.user_settings
  alter column widget_layout set default '{}'::jsonb;
alter table public.user_settings
  drop constraint if exists user_settings_widget_layout_object;
alter table public.user_settings
  add constraint user_settings_widget_layout_object
  check (jsonb_typeof(widget_layout) = 'object');

-- 6. Indexes: covering foreign keys, plus the listing query's filter/sort.
create index if not exists ambients_category_id_idx on public.ambients (category_id);
create index if not exists ambients_channel_id_idx on public.ambients (channel_id);
create index if not exists ambients_active_sort_idx on public.ambients (sort_order) where is_active;
create index if not exists user_favorites_ambient_id_idx on public.user_favorites (ambient_id);
create index if not exists user_settings_last_ambient_id_idx on public.user_settings (last_ambient_id);

-- 7. Keep updated_at honest even when a client forgets to send it.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_settings_set_updated_at on public.user_settings;
create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

drop trigger if exists todos_set_updated_at on public.todos;
create trigger todos_set_updated_at
  before update on public.todos
  for each row execute function public.set_updated_at();
