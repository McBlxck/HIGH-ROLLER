-- ============================================================
-- HIGH ROLLER — one-time leaderboard update (V 0.27)
-- Run once in: Supabase Dashboard → SQL Editor
--
-- The leaderboard ranks by highest stage now and shows the
-- run time, so the old bankroll-based entries are cleared.
-- ============================================================

-- Store how long a run took (in seconds).
alter table public.scores add column if not exists duration_seconds integer;

-- WARNING: deletes every existing leaderboard entry.
delete from public.scores;

-- Optional: verify
-- select username, score as stage, difficulty, duration_seconds
-- from public.scores order by score desc limit 10;
