-- ============================================================
-- HIGH ROLLER — player accounts & cloud progress
-- Run in: Supabase Dashboard → SQL Editor
-- Deliberately open: plain-text passwords, RLS allows the anon key
-- full access. Meant for a small friends-only group, not production.
-- ============================================================

create table if not exists public.players (
  username_key text primary key,
  username text not null,
  password text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.player_data (
  username_key text primary key references public.players (username_key) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.players enable row level security;
alter table public.player_data enable row level security;

-- No security by design: everyone with the publishable key may do everything.
drop policy if exists "players open" on public.players;
create policy "players open"
  on public.players
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "player data open" on public.player_data;
create policy "player data open"
  on public.player_data
  for all
  to anon, authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.players to anon, authenticated;
grant select, insert, update, delete on public.player_data to anon, authenticated;

-- Optional: verify
-- select username, created_at from public.players order by created_at;
-- select username_key, updated_at, jsonb_pretty(data) from public.player_data;
