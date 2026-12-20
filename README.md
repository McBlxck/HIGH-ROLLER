# High Roller

A Higher/Lower card gambling game with a Balatro-inspired look. Pre-Release **V 0.52.20** by xmc studios.

## Run

Open `index.html` in a browser – no build step needed. For persistent settings and player name, serve it over HTTP (e.g. `python -m http.server 8000`) or just open the file.

## Rules

- You start with a bankroll. Every round costs an **bet**, which becomes the pot.
- The top card is face up. Guess **Higher** or **Lower** for the next card (2 is lowest, Ace is highest).
- A correct guess raises your streak and the pot. The payout scales with the risk: guessing against the odds pays much more than a safe call.
- A tie is a **push** – nothing happens, try again.
- Each decision has a **5 second timer** (2 seconds on The Hourglass deck) with a ticking countdown. Run out of time and the round is lost (the pot burns).
- **Cashout** banks the pot. A wrong guess burns it. Cashouts worth a large share of the stage quota trigger a jackpot celebration (big, mega or legendary).
- Reach the quota to clear a stage: you first earn **5% interest** (max $1,500) on your bankroll, then the house takes a **progressive tax** (25% up to $500, 40% up to $1,500, 49% above that). Then you enter the **shop** and can buy buffs (extra multiplier, flat cash per win, extra cards of certain ranks). Afterwards the **bet and quota go up** (bet ×1.5, quota ×1.65 per stage) and the next stage begins.
- Every 3rd stage is a **House Event** (Tight House, Cold Deck or Greedy House) that twists the rules for that stage – every 2nd stage on The Haunted House.
- If you can't pay the bet, you're bankrupt and the run ends.
- **Restart Run** in the pause menu (or `R`) resets the current run instantly.
- **Achievements** (main menu) unlock for streaks, a $2,000 pot and single-pot stage clears per difficulty. They are stored locally in your browser.

| Stake | Bet | Quota |
| --- | --- | --- |
| Easy | $10 | $250 |
| Medium | $15 | $500 |
| Hard | $20 | $1,000 |
| Ultimate | $25 | $1,250 |

The **Ultimate Stake** unlocks once Easy, Medium and Hard are cleared on that deck. In it every guess has a **4% chance** to draw the **Evil Joker**: the pot burns and you lose twice the bet (four times the bet after Double Down). Clearing it turns the deck card pink.

Decks: **Standard Deck** (no modifier), **The Collector** (quota +50%), **The Hourglass** (2-second timer), **The Haunted House** (House Events every 2nd stage). Clear stage 10 to complete a stake; decks sparkle more with every completed stake. Completing stakes earns chips (5 / 10 / 15 / 20 for easy / medium / hard / ultimate) for cosmetic card skins. Completing all three stakes of a deck also unlocks that deck's special card skin (Noir, Velvet Vault, Sands of Time, Phantom) – shown in the Card Shop but never for sale. Clearing any Ultimate Stake unlocks the pink "All In" skin.

Controls: `↑`/`H` Higher · `↓`/`L` Lower · `Space`/`P` Cashout · `1`–`3` Use inventory item · `R` Restart run · `Esc` Pause

## Items

- **Shop upgrades** (permanent, max 3 each, 21 per run): Loaded Dice, Golden Touch, Fat Stack, Ace Magnet, Low Bias, Free Reroll, Vault Keeper, Quick Draw, Sharp Eye, Piggy Bank, Hedge Fund, Tax Evasion, High Leverage, Discounter, Low Baller.
- **Special upgrades** (only one per run, expensive): Tie Breaker, Ninth Life and – in Ultimate Stake runs only – Devil's Pact.
- **One-use items** (2-slot inventory, one offer per shop): Peek (reveal the next 3 cards), Encore (next correct guess pays double, stacks up to ×4), Safety Net (next wrong guess or timeout keeps the pot), Mult Up (next correct guess counts +3 mult).
- Click the deck in-game or in the shop to inspect your deck.

## Leaderboard (Supabase)

The global scoreboard is stored in Supabase and read/written directly from the browser with the **publishable (anon) key** – no server, no Docker. Row Level Security protects the data.

Setup:

1. Open your Supabase project → **SQL Editor** → New query.
2. Paste and run [`supabase/schema.sql`](supabase/schema.sql) (leaderboard + feedback), [`supabase/players.sql`](supabase/players.sql) (accounts + cloud progress), [`supabase/app-version.sql`](supabase/app-version.sql) (update checker) and [`supabase/ultimate-stake.sql`](supabase/ultimate-stake.sql) (Ultimate Stake on the leaderboard).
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

### Update checker

`public.app_meta` holds a single row with the latest released version. On start (and every few minutes) the game reads it and shows "UPDATE AVAILABLE · old → new · Press F5 to refresh" in the main menu when the open page is older. To announce a release, update the row:

```sql
update public.app_meta set latest_version = '0.47', updated_at = now() where id = 1;
```

> The publishable key in `src/supabase-config.js` is public by design. **Never** put the `service_role` / secret key in the frontend.

## Structure

```
index.html · styles.css · README.md
src/  deck.js · decks.js · events.js · game.js · shop.js · settings.js · audio.js · supabase-config.js · leaderboard.js · cloud.js · update-check.js · achievements.js · cosmetics.js · stats.js · i18n.js · changelog.js · ui.js · main.js
supabase/  schema.sql · players.sql · app-version.sql · ultimate-stake.sql · leaderboard-update.sql
```

All graphics are generated with HTML/CSS/SVG and all sound is synthesized with the Web Audio API. Version bumps by 0.1 with every gameplay change.
