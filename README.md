# High Roller

A Higher/Lower card gambling game with a Balatro-inspired look. Pre-Release **V 0.45.2** by xmc studios.

## Run

Open `index.html` in a browser – no build step needed. For persistent settings and player name, serve it over HTTP (e.g. `python -m http.server 8000`) or just open the file.

## Rules

- You start with a bankroll. Every round costs an **ante**, which becomes the pot.
- The top card is face up. Guess **Higher** or **Lower** for the next card (2 is lowest, Ace is highest).
- A correct guess raises your streak and the pot. The payout scales with the risk: guessing against the odds pays much more than a safe call.
- A tie is a **push** – nothing happens, try again.
- Each decision has a **5 second timer** (3 seconds on The Hourglass deck) with a ticking countdown. Run out of time and the round is lost (the pot burns).
- **Cashout** banks the pot. A wrong guess burns it. Cashouts over $500 trigger a jackpot celebration.
- Reach the quota to clear a stage: you first earn **5% interest** (max $1,500) on your bankroll, then the house takes a **progressive tax** (25% up to $500, 40% up to $1,500, 49% above that). Then you enter the **shop** and can buy buffs (extra multiplier, flat cash per win, extra cards of certain ranks). Afterwards the **ante and quota go up** (ante ×1.5, quota ×1.65 per stage) and the next stage begins.
- Every 3rd stage is a **House Event** (Tight House, Cold Deck or Greedy House) that twists the rules for that stage – every 2nd stage on The Haunted House.
- If you can't pay the ante, you're bankrupt and the run ends.
- **Restart Run** in the pause menu (or `R`) resets the current run instantly.
- **Achievements** (main menu) unlock for streaks, a $2,000 pot and single-pot stage clears per difficulty. They are stored locally in your browser.

| Stake | Ante | Quota |
| --- | --- | --- |
| Easy | $10 | $300 |
| Medium | $15 | $500 |
| Hard | $20 | $1,000 |

Decks: **Standard Deck** (no modifier), **The Collector** (quota +50%), **The Hourglass** (3-second timer), **The Haunted House** (House Events every 2nd stage). Clear stage 10 to complete a stake; decks sparkle more with every completed stake. Completing stakes earns chips (5 / 10 / 15 for easy / medium / hard) for cosmetic card skins. Completing all three stakes of a deck also unlocks that deck's special card skin (Noir, Velvet Vault, Sands of Time, Phantom) – shown in the Card Shop but never for sale.

Controls: `↑`/`H` Higher · `↓`/`L` Lower · `Space`/`P` Cashout · `1`–`3` Use inventory item · `R` Restart run · `Esc` Pause

## Items

- **Shop upgrades** (permanent, max 3 each): Loaded Dice, Golden Touch, Fat Stack, Ace Magnet, Court Favor, High Bias, Low Bias, Free Reroll, Vault Keeper, Quick Draw, Sharp Eye, Piggy Bank, Hedge Fund.
- **One-use items** (2-slot inventory, one offer per shop): Peek (reveal the next 3 cards), Double Down (next win pays double, stacks up to ×4), Safety Net (next wrong guess or timeout keeps the pot), Heat Up (next win counts +3 heat).
- Click the deck in-game or in the shop to inspect your deck.

## Leaderboard (Supabase)

The global scoreboard is stored in Supabase and read/written directly from the browser with the **publishable (anon) key** – no server, no Docker. Row Level Security protects the data.

Setup:

1. Open your Supabase project → **SQL Editor** → New query.
2. Paste and run [`supabase/schema.sql`](supabase/schema.sql) (leaderboard + feedback) and [`supabase/players.sql`](supabase/players.sql) (accounts + cloud progress).
3. Already ran an older schema? Run [`supabase/leaderboard-update.sql`](supabase/leaderboard-update.sql) once – it adds the run-time column and clears the old leaderboard entries.
4. That's it – the game connects with the values in `src/supabase-config.js`.

The board ranks by **highest stage reached** and shows each run's **duration**. Rows are grouped so every player appears with their best run only.

What the schema does:

- creates `public.scores` (`id`, `username`, `score`, `difficulty`, `created_at`)
- enables **RLS** with exactly two policies:
  - `SELECT` for everyone (the board is public)
  - `INSERT` for everyone, but only with sane values (name 1–16 chars, score 0–1e9, valid difficulty)
  - no `UPDATE` / `DELETE` policies → entries are immutable for clients
- grants the `anon` role only `select` + `insert`
- creates `public.feedback` for the in-game feedback box: anyone may **insert**, nobody may read it via the game – read it yourself in **Table Editor → feedback** (or with the service role key on a trusted machine)

Players enter a display name (or play as guest – guest runs are not saved). Scores are inserted at the end of a run and the board is re-fetched when it's opened or after a new entry. Feedback is available from the main menu and the pause menu.

> The publishable key in `src/supabase-config.js` is public by design. **Never** put the `service_role` / secret key in the frontend.

## Structure

```
index.html · styles.css · README.md
src/  deck.js · events.js · game.js · shop.js · settings.js · audio.js · supabase-config.js · leaderboard.js · achievements.js · changelog.js · ui.js · main.js
supabase/  schema.sql
```

All graphics are generated with HTML/CSS/SVG and all sound is synthesized with the Web Audio API. Version bumps by 0.1 with every gameplay change.
