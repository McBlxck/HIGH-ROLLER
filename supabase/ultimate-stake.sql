-- ============================================================
-- HIGH ROLLER — Ultimate Stake on the leaderboard
-- Run once in: Supabase Dashboard → SQL Editor
--
-- The scores table only allowed easy/normal/hard.
-- This adds 'ultimate' to the constraint and the insert policy.
-- ============================================================

alter table public.scores drop constraint if exists scores_difficulty_valid;

alter table public.scores
  add constraint scores_difficulty_valid
  check (difficulty in ('easy', 'normal', 'hard', 'ultimate'));

-- The insert policy checks the same values – recreate it.
drop policy if exists "anyone can add a score" on public.scores;
create policy "anyone can add a score"
  on public.scores
  for insert
  to anon, authenticated
  with check (
    char_length(username) between 1 and 16
    and score >= 0
    and score <= 1000000000
    and difficulty in ('easy', 'normal', 'hard', 'ultimate')
  );

-- Optional: verify
-- select difficulty, count(*) from public.scores group by difficulty;
