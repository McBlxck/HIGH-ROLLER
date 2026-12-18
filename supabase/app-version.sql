-- ============================================================
-- HIGH ROLLER — update checker
-- Run in: Supabase Dashboard → SQL Editor
-- Safe to run more than once.
--
-- The game reads the latest released version from this table
-- and shows a hint in the main menu when the open page is older.
-- Only the dashboard / service role can write it – the anon key
-- (the game) may only read.
-- ============================================================

create table if not exists public.app_meta (
  id integer primary key default 1,
  latest_version text not null,
  updated_at timestamptz not null default now(),
  constraint app_meta_single_row check (id = 1)
);

alter table public.app_meta enable row level security;

-- Everyone may read the version – nobody may write it from the game.
drop policy if exists "app version readable by everyone" on public.app_meta;
create policy "app version readable by everyone"
  on public.app_meta
  for select
  to anon, authenticated
  using (true);

grant select on public.app_meta to anon, authenticated;

-- Seed the row with the current release.
-- After a new release, update it here (or in Table Editor → app_meta):
--   update public.app_meta set latest_version = '0.47', updated_at = now() where id = 1;
insert into public.app_meta (id, latest_version)
values (1, '0.46')
on conflict (id) do update set latest_version = excluded.latest_version, updated_at = now();

-- Optional: verify
-- select * from public.app_meta;
