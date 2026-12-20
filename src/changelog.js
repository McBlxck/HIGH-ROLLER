/* ============================================================
   HIGH ROLLER — changelog.js
   Newest version first. Every release gets an entry.
   ============================================================ */

const CHANGELOG = [
  {
    version: '0.52.20',
    changes: ['All In is back to its very first design: the bright pink gradient card.'],
  },
  {
    version: '0.52.5',
    changes: ['The corner ornaments on the Ultimate Gamblers panel keep the bracket but lose the dot.'],
  },
  {
    version: '0.52.4',
    changes: ['Pink corner ornaments on the Ultimate Gamblers panel.'],
  },
  {
    version: '0.52.3',
    changes: [
      'A dotted separator under the Ultimate Gamblers title.',
      'Larger text in the Ultimate Gamblers panel, with an even bigger title.',
    ],
  },
  {
    version: '0.52.2',
    changes: [
      'Leaderboard: the ULTIMATE badge is pink.',
      'The Ultimate Gamblers panel spans the full height of the leaderboard now and uses larger text.',
    ],
  },
  {
    version: '0.52.1',
    changes: [
      'Stake selection: slightly larger bet/quota line, reward description and unlock hint ("Complete EASY, MEDIUM and HARD to unlock it").',
      'The Ultimate Gamblers panel is bigger, with larger text.',
      'Leaderboard: entries on the same stage are sorted by run time (faster ranks higher), and higher stakes rank above lower ones.',
    ],
  },
  {
    version: '0.52',
    changes: [
      'The Evil Joker shows a single line now: "EVIL JOKER · BET LOST −$X" (twice the bet).',
      'A Safety Net absorbs the Evil Joker: the pot and your bankroll stay, the round continues.',
      'Ultimate runs show up on the leaderboard (run supabase/ultimate-stake.sql if you have not).',
      'New "Ultimate Gamblers" panel beside the leaderboard with pink, glittering names of players who cleared an Ultimate Stake.',
    ],
  },
  {
    version: '0.51.1',
    changes: [
      'The Cashout button catches fire when cashing out would reach the stage quota.',
      'The in-game owned-upgrades shelf now wraps to a new line after five upgrades.',
    ],
  },
  {
    version: '0.51',
    changes: [
      'Low Bias removed from the shop.',
      'The LEGENDARY JACKPOT title stays on one line, with the amount below it.',
      'The House Event banner is a bit bigger and easier to read.',
      'The Hourglass now gives 2 seconds per decision.',
      'The chips help lists the Ultimate Stake (20 chips).',
      'New pink Ultimate skin "All In" – unlock it by clearing any Ultimate Stake. It sits at the bottom of the Card Shop.',
    ],
  },
  {
    version: '0.50.2',
    changes: [
      'Each reroll in a shop costs 20% more than the previous one.',
      'The Ultimate Stake pays 20 chips.',
      'D doubles down (same as left-clicking the button).',
      'Tie Breaker is 10% more expensive.',
      '"Ante" is called "Bet" everywhere now – the lost-round message reads "Bet lost".',
    ],
  },
  {
    version: '0.50.1',
    changes: [
      'Specials no longer show up in the normal upgrade offers, and a reroll keeps your special offer – a new one only comes in the next shop.',
      'Special upgrades have their own slot: 0/21 upgrades and 0/1 special upgrades in the overview, and they are pink in the active upgrades row.',
      'Tie Breaker: under Tight House a tie is a push instead of a win.',
      'Peek now reveals the Evil Joker – cash out to dodge it.',
      'Double Down can be switched off with a second left click again.',
    ],
  },
  {
    version: '0.50',
    changes: [
      'New HOT CASHOUT celebration at 25% of the stage quota.',
      "Special upgrades: only one per run, expensive and pink in the shop – Tie Breaker, Ninth Life and (Ultimate Stake only) Devil's Pact.",
      'New upgrades: Tax Evasion, High Leverage, Discounter and Low Baller.',
      'High Bias and Court Favor removed.',
      'Ace Magnet adds 2 Aces; Vault Keeper gives +5% interest and +10% interest cap.',
    ],
  },
  {
    version: '0.49',
    changes: [
      'The run-complete window shows your correct and false guesses for the run.',
      'Jackpot celebrations scale with the stage quota now (big at 50%, mega at 100%) – plus a new LEGENDARY JACKPOT at 200% with its own animation and sound.',
      'The Evil Joker intro only appears when a run is started from the deck selection – not after R or Restart Run.',
      'Piggy Bank: "A false guess returns 15% of the ante".',
    ],
  },
  {
    version: '0.48.2',
    changes: [
      'Piggy Bank returns a share of the ante now instead of the pot – it can no longer pay out more than you put in.',
      'The overview and the Modifier Guide call it "Ante salvage".',
    ],
  },
  {
    version: '0.48.1',
    changes: [
      'Ultimate Stake: the stake window is wider, with the Evil Joker note on its own line under the ante/quota line.',
      'Starting an Ultimate Stake run explains the Evil Joker – the timer waits until you press CONTINUE.',
      'The Evil Joker stays on the table, then the next card slides in automatically.',
      'Balance: Evil Joker chance is 4%, the Ultimate quota is $1,250 and the Easy quota is $250.',
    ],
  },
  {
    version: '0.48',
    changes: [
      'New Ultimate Stake for every deck: $25 ante, $2,000 quota – only selectable once Easy, Medium and Hard are cleared.',
      'In the Ultimate Stake a guess can draw the Evil Joker (5%): the pot burns and you lose twice the ante (four times after Double Down).',
      'Clearing the Ultimate Stake turns the deck card pink – pink hatching, border, glow and more sparkles.',
      'The Ultimate Stake has its own pink chip and a leaderboard tab (run supabase/ultimate-stake.sql once).',
      'Dev mode: a WIN STAKE button instantly wins and completes the current stake.',
    ],
  },
  {
    version: '0.47.8',
    changes: [
      'Fat Stack reads "Correct guesses pay 10% more".',
      'The Modifier Guide explains "Bonus pay per guess" as an extra percentage of money on top of every correct guess.',
    ],
  },
  {
    version: '0.47.7',
    changes: [
      'Loaded Dice reads "+1 mult on every correct guess" now – "win" could be mistaken for a cashout or a stage win.',
      'Mult Up is worded the same way ("next correct guess"), including its HUD chip and toast.',
      'The Encore toast uses the item name, and the How to Play item list shows the current names (Encore, Mult Up).',
    ],
  },
  {
    version: '0.47.6',
    changes: ['The permanent upgrade limit is 21 now (was 18).'],
  },
  {
    version: '0.47.5',
    changes: ['The Modifier Guide now only explains what each modifier does – no item names.'],
  },
  {
    version: '0.47.4',
    changes: [
      'The Modifier Guide is much wider now – three columns with larger explanations.',
      'The "?" button is a bit bigger.',
      'Consumable descriptions in the shop are slightly larger.',
    ],
  },
  {
    version: '0.47.3',
    changes: [
      'Fat Stack now reads "Right guesses pay 10% more".',
      'Upgrade overview: "Bonus pay per guess" and "Risky mult" instead of "Winning card bonus" and "Odds mult".',
      'A "?" button in the overview opens a styled Modifier Guide that explains every value.',
      'The shop window is a bit wider.',
    ],
  },
  {
    version: '0.47.2',
    changes: [
      'VIEW DECK is called VIEW CARDS now, and the deck window title says YOUR CARDS.',
      'The overview is called UPGRADE OVERVIEW, with larger text and numbers; "Extra deck cards" is now "Extra cards".',
      'Removed the "One use · keys 1–2" line and the "your bonuses will show up here" hint.',
    ],
  },
  {
    version: '0.47.1',
    changes: [
      'The Double Down consumable is called Encore now: "Next right guess counts double. Stacks two times."',
      'VIEW DECK moved from the shop header to the bottom right of the shop.',
    ],
  },
  {
    version: '0.47',
    changes: [
      'Shop: consumables in your pockets can be discarded with the X – a second click confirms ("Sure? – No refund"). You get nothing back, and it only works in the shop.',
      'Fat Stack pays 10% more on winning cards instead of a flat $25.',
      'New permanent-upgrade limit: 18 upgrades per run.',
      'New "Modifier overview" panel in the shop, showing what your upgrades add to each modifier.',
      'Shop polish: "Stage N cleared" without the house-cut line, "Active Upgrades", and a larger free-to-spend note.',
    ],
  },
  {
    version: '0.46.10',
    changes: ['Removed the REFRESH button from the update hint again.'],
  },
  {
    version: '0.46.9',
    changes: [
      'The update hint has a REFRESH button now – it reloads the page with a cache-busting URL, for players without F-keys.',
    ],
  },
  {
    version: '0.46.8',
    changes: [
      'The check in the deck reward stamp is thicker.',
      'Completed decks get a subtle golden diagonal hatching on their green card background – behind all text and graphics.',
    ],
  },
  {
    version: '0.46.7',
    changes: [
      'Completed decks show a gold check stamp on their reward skin in the deck selection – just there, not in the shop or the stake selection.',
    ],
  },
  {
    version: '0.46.6',
    changes: [
      'Multiplier wording unified: the "heat" and "risk" multipliers are simply called mult now – e.g. "+1 mult on every win" and "+20% mult for risky calls".',
      'The Heat Up consumable is now called Mult Up.',
    ],
  },
  {
    version: '0.46.5',
    changes: [
      'Deck achievements (Stake Claimed, Fully Polished, House Owner) are now granted from the saved deck state – old or dev-cleared stakes unlock them too.',
      'Stage achievements (5/10/15) are checked as soon as the next stage starts.',
      'Multiplier Maniac now also counts the multiplier shown in the HUD.',
    ],
  },
  {
    version: '0.46.4',
    changes: [
      'Left-clicking Double Down only doubles the current pot now – right-click toggles it (and the stage-wide intent) on and off.',
      'The Card Skins button in the pause menu moved below Settings.',
    ],
  },
  {
    version: '0.46.3',
    changes: ['The update hint now says "Press Ctrl + F5 to refresh".'],
  },
  {
    version: '0.46.2',
    changes: [
      'Won stakes, chips and other progress are no longer undone by the cloud sync – cloud and local saves are merged instead of overwriting each other.',
    ],
  },
  {
    version: '0.46.1',
    changes: ['The update hint now sits under the settings button in the main menu.'],
  },
  {
    version: '0.46',
    changes: [
      'Update checker: the main menu shows "UPDATE AVAILABLE · old → new · Press F5 to refresh" when Supabase reports a newer version.',
      'Run supabase/app-version.sql once to create the version table.',
    ],
  },
  {
    version: '0.45.5',
    changes: [
      'Every purchasable card skin costs 20 chips now (the default stays free).',
      'The Sands of Time card has a richer sand texture: two grain scales, dune arcs, more wind ripples and deeper shading.',
    ],
  },
  {
    version: '0.45.4',
    changes: ['Removed the "Chips and skins are saved in your browser" line from the chips help.'],
  },
  {
    version: '0.45.3',
    changes: [
      'The stake selection stays centered on screen, with the deck reward panel sitting beside it on the left.',
      'Every deck card in the deck selection shows its reward skin.',
      'The big card preview now also works from the stake selection – and Escape closes it.',
    ],
  },
  {
    version: '0.45.2',
    changes: [
      'Deck reward skins are shown beside the stake selection of their deck – complete all stakes to unlock the skin (and equip it right there).',
      'A "Scroll for more" hint under the Card Shop.',
      'The lost-round message now reads "Pot lost" and shows the actual pot that was lost.',
    ],
  },
  {
    version: '0.45.1',
    changes: [
      'Sands of Time card skin: a real sand texture with fine grain, wind ripples and dune shading.',
      'The Card Shop skin grid is now its own scroll window showing two rows at a time – more compact, scroll down for the deck rewards.',
    ],
  },
  {
    version: '0.45',
    changes: [
      'Four deck-reward card skins: clear all three stakes of a deck to unlock its skin – Noir (Standard Deck), Velvet Vault (The Collector), Sands of Time (The Hourglass) and Phantom (The Haunted House).',
      'Deck-reward skins are shown in the Card Shop but cannot be bought.',
      'Decks completed before this update unlock their skin automatically.',
    ],
  },
  {
    version: '0.44.4',
    changes: ['The interest cap at stage clear is now $1,500 instead of $150.'],
  },
  {
    version: '0.44.3',
    changes: [
      'Cloud progress no longer gets wiped when Supabase has no (or partial) data – local saves are merged, never deleted.',
      'Cloud saves now upsert, so a missing player row is created instead of silently dropping the upload.',
      'Local progress is uploaded after login when the cloud is missing it, and pending saves are flushed when the page closes.',
      'Guest sessions never push to the cloud anymore.',
    ],
  },
  {
    version: '0.44.2',
    changes: [
      'The shop window is a bit wider.',
      'Shop tooltips now share their item card\u2019s background.',
      'The pot is centered on the table with the Double Down button right beside it.',
      'Double Down now stays on for the whole stage – every new round is doubled again until you undo it or the stage ends.',
    ],
  },
  {
    version: '0.44.1',
    changes: [
      'Shop upgrade cards: the description now slides down in a hover tooltip instead of staying on the card.',
      'Owned permanent upgrades are shown at the bottom of the table during a run – same cards and hover tooltips as in the shop.',
    ],
  },
  {
    version: '0.44',
    changes: [
      'Shop redesign: upgrade cards with medallions, ownership pips and price tags, a consumables counter with your pocket slots, an active-bonuses row and a cleaner action bar.',
      'Five new upgrades: Vault Keeper (+2% interest, +$50 cap), Quick Draw (+1s decision timer), Sharp Eye (+20% risk payout), Piggy Bank (15% of a lost pot saved), Hedge Fund (+8% cashout).',
      'New consumable: Heat Up – your next win counts +3 heat.',
      'The stage-clear screen shows your actual interest rate.',
    ],
  },
  {
    version: '0.43.1',
    changes: [
      'Renamed the last "The Parlor" mentions to Standard Deck.',
      'Leaderboard note now says "best run per player and stake".',
    ],
  },
  {
    version: '0.43',
    changes: [
      'Shop purchases are blocked when they would leave you below the next ante – no more buying yourself into bankruptcy.',
      'Personal bests are tracked per stake, and the leaderboard can show all three best runs of a player.',
      'The Parlor is now called Standard Deck.',
    ],
  },
  {
    version: '0.42.4',
    changes: ['The language button is square with the same border as SETTINGS.'],
  },
  {
    version: '0.42.3',
    changes: ['The language button is exactly as tall as SETTINGS, sitting right next to it.'],
  },
  {
    version: '0.42.2',
    changes: ['Language button: SETTINGS is back to its original full-width size, with the globe poking out to its right and lifting on hover.'],
  },
  {
    version: '0.42.1',
    changes: [
      'Language switch: sits right next to SETTINGS, opens to the right without moving the menu, and the English option shows the Union Jack.',
    ],
  },
  {
    version: '0.42',
    changes: [
      'German language support: switch between English and Deutsch with the globe button in the main menu or in the settings.',
      'The UI is translated – the changelog itself stays English.',
    ],
  },
  {
    version: '0.41.17',
    changes: ['A subtle woven texture on the background.'],
  },
  {
    version: '0.41.16',
    changes: ['Joker cards removed from the decks, and the deck cards are a bit shorter again.'],
  },
  {
    version: '0.41.15',
    changes: ['Joker cards are bigger, upright and centred on the deck, with a new framed design.'],
  },
  {
    version: '0.41.14',
    changes: ['Each deck card shows a small themed joker card (purely visual).'],
  },
  {
    version: '0.41.13',
    changes: ['The deck selection shows the "Choose your deck" title again.'],
  },
  {
    version: '0.41.12',
    changes: [
      'The deck row has no visible scrollbar any more (scrolling still works).',
      'The Hard stake accent is red, matching its chip.',
    ],
  },
  {
    version: '0.41.11',
    changes: ['The deck row can scroll far enough to center the first and the last deck on screen.'],
  },
  {
    version: '0.41.10',
    changes: [
      'Deck cards are even taller and a little wider.',
      'The stake selection shows the chip rack too.',
    ],
  },
  {
    version: '0.41.9',
    changes: ['The game logo is hidden while the deck selection is open.'],
  },
  {
    version: '0.41.8',
    changes: ['Deck tagline, modifier and chip rack are anchored together at the bottom, so they no longer shift with the deck name length.'],
  },
  {
    version: '0.41.7',
    changes: [
      'Each earned chip now has several colored sparkles.',
      'The deck selection has no title any more, and the deck cards are taller.',
    ],
  },
  {
    version: '0.41.6',
    changes: [
      'The chip rack sits at the bottom edge of each deck card, and the stake counter text is gone.',
      'Earned chips sparkle in their own colour.',
      'The deck row scrolls a bit faster.',
    ],
  },
  {
    version: '0.41.5',
    changes: [
      'Every deck shows a dashed chip rack with its Easy / Medium / Hard chips; newly earned chips pop in with effects and a sound.',
      'The deck row fades softly at the screen edges instead of cutting off hard.',
    ],
  },
  {
    version: '0.41.4',
    changes: ['Fixed the top edge of deck cards being clipped while hovering.'],
  },
  {
    version: '0.41.3',
    changes: [
      'Placeholder decks just say COMING SOON... now.',
      'No score message at the end of a run when nothing is saved (guest or no new best).',
      'Main menu: the info button sits at the very bottom, with the studio and version text above it.',
      'Fixed the deck row overshooting the screen when UI scaling is active.',
    ],
  },
  {
    version: '0.41.2',
    changes: [
      'Deck cards are bigger and taller, and the deck row scrolls across the full screen width – with 4 locked placeholder decks.',
      'The "no new best" message at the end of a run is gone.',
    ],
  },
  {
    version: '0.41.1',
    changes: ['The deck row scrolls smoothly with the mouse wheel.'],
  },
  {
    version: '0.41',
    changes: [
      'The deck selection is a horizontal row of taller cards – scroll it with the mouse wheel.',
      'Stake chips: Easy green-black, Medium yellow-black, Hard red-black; the chip currency is purple-black.',
      'Card Shop shows an "Only cosmetic" note.',
      'How To Play rebuilt as a two-column card layout with complete, updated content.',
      'Small text corrections (the "Black Border" achievement is now "Fully Polished").',
    ],
  },
  {
    version: '0.40',
    changes: [
      'Player accounts: log in with a username and password to keep achievements, chips, skins, stats and deck progress in Supabase instead of the browser.',
      'Guests keep playing with browser-only progress.',
      'Dev mode: RESET ALL PLAYERS (Sure? → Really sure?) wipes every player progress – the leaderboard stays.',
    ],
  },
  {
    version: '0.39.3',
    changes: ['The medium stake chip is yellow-and-black.'],
  },
  {
    version: '0.39.2',
    changes: ['The medium stake chip is white-and-black now.'],
  },
  {
    version: '0.39.1',
    changes: ['The "Run complete" title is green now.'],
  },
  {
    version: '0.39',
    changes: [
      'Decks now sparkle instead of getting a black border – more completed stakes, more sparkle.',
      'Stakes complete at stage 10, with an ENDLESS MODE option afterwards.',
      'Stake overview with a casino chip per stake (green, yellow, purple).',
      'Chips are now earned by completing stakes: 5 / 10 / 15 for easy / medium / hard.',
      'The Collector deck has a 50% higher quota.',
    ],
  },
  {
    version: '0.38',
    changes: [
      'New deck system: four decks with their own modifier (fair table, quota +25%, 3-second timer, more House Events) and three stakes per deck.',
      'Clear stage 5 to complete a stake – finish all three stakes of a deck to give it a Black Border.',
      'Shop: items cap at 3, only one consumable per shop, two inventory slots, and a new Free Reroll upgrade.',
      'The quota grows 10% faster per stage.',
      'All card skins cost 5 chips more, and the in-game key hint was removed.',
      'New achievements for the deck system.',
    ],
  },
  {
    version: '0.37.10',
    changes: ['The changelog opens with the newest version expanded and keeps only one version open at a time.'],
  },
  {
    version: '0.37.9',
    changes: ['The changelog groups updates by version – expand a version to see its smaller updates.'],
  },
  {
    version: '0.37.8',
    changes: ['The dev UNLOCK ALL button no longer unlocks achievements – it only unlocks card skins.'],
  },
  {
    version: '0.37.7',
    changes: ['Achievements are shown 3 per row where possible, so the list is shorter.'],
  },
  {
    version: '0.37.6',
    changes: [
      'The achievements window is wider.',
      'Galaxy shooting stars now fall along their diagonal instead of almost straight down.',
    ],
  },
  {
    version: '0.37.5',
    changes: ['The Galaxy card now has a few fast shooting stars falling diagonally across it.'],
  },
  {
    version: '0.37.4',
    changes: ['Galaxy stars are bigger and drift more slowly.'],
  },
  {
    version: '0.37.3',
    changes: ['Galaxy stars got a very light blur, so they look like soft blobs.'],
  },
  {
    version: '0.37.2',
    changes: ['Galaxy stars are bigger again.'],
  },
  {
    version: '0.37.1',
    changes: [
      'The MAIN MENU button on the run summary is red now.',
      'Bigger "Right-click to toggle" hint and slightly larger Galaxy stars.',
    ],
  },
  {
    version: '0.37',
    changes: [
      'Removed the suit-locked House Events (Red Only / Black Only).',
      'Achievements are grouped into tidy sections: Streaks, Stages, Big Money, One and Done, Collection.',
      'How To Play restructured into clear sections and updated to the current rules.',
    ],
  },
  {
    version: '0.36.1',
    changes: [
      'Pause menu: MAIN MENU and SETTINGS swapped places, and the CARD SKINS button is right-aligned in the bottom row.',
    ],
  },
  {
    version: '0.36',
    changes: [
      'The card stack never runs out: every draw comes from a full deck (the deck overview no longer shows a remaining count).',
      'Card skins picker: removed the subtitle.',
      'Bigger "Right-click to toggle" hint.',
      'Settings buttons are grey now, and the pause menu MAIN MENU button is red.',
    ],
  },
  {
    version: '0.35.2',
    changes: ['The CARD SKINS button moved below MAIN MENU in the pause menu.'],
  },
  {
    version: '0.35.1',
    changes: [
      'Dark, skin-tinted rank and suit text on the Ruby, Emerald, Amethyst and Sapphire cards for better readability.',
      'The CARD SKINS button now sits above RESUME in the pause menu.',
    ],
  },
  {
    version: '0.35',
    changes: [
      'Card skin backs now use the full skin look – texture, holo and shimmer – with a HIGH ROLLER emblem.',
      'Cleaner chips explainer in the Card Shop.',
      'New CARD SKINS button in the pause menu to switch skins mid-run (only unlocked ones are shown).',
    ],
  },
  {
    version: '0.34.1',
    changes: [
      'In-game cards tilt a bit more on hover.',
      'Card skin previews now show a back that matches the skin.',
    ],
  },
  {
    version: '0.34',
    changes: [
      'Hover holo and card tilt now also work on the in-game cards.',
      'Card Shop preview: click the big card to flip it and see the back.',
      'Double Down has a "Right-click to toggle" hint, and right-click now toggles the doubling.',
      'Galaxy skin: sharper look with more black, and the same holo as the other skins on hover.',
    ],
  },
  {
    version: '0.33.1',
    changes: [
      'Galaxy holo: a broad iridescent sheen instead of a glowing blob stuck to the mouse.',
    ],
  },
  {
    version: '0.33',
    changes: [
      'Dev mode: an UNLOCK ALL button unlocks every achievement and card skin.',
      'Two new achievements: Quarter Century (25 in a row) and Kingpin (reach stage 15).',
      'Card Shop prices: Gold 10 chips, Galaxy 30 chips.',
      'Galaxy skin: an extra mouse-reactive aurora holo in the shop preview.',
    ],
  },
  {
    version: '0.32.1',
    changes: [
      'Galaxy skin: a subtle iridescent shimmer band that drifts across the card.',
    ],
  },
  {
    version: '0.32',
    changes: [
      'Galaxy skin: much deeper black, slower and slightly larger stars.',
    ],
  },
  {
    version: '0.31',
    changes: [
      'Galaxy skin reworked: deeper black with purple accents and a denser starfield.',
    ],
  },
  {
    version: '0.30',
    changes: [
      'New Galaxy card skin: an animated, slowly swirling starfield with drifting nebula colours.',
    ],
  },
  {
    version: '0.29',
    changes: [
      'Card Shop: the PREVIEW label only shows over the card, and the big preview opens on click instead of hover.',
      'The holo wobble follows the mouse on the small cards and in the big preview.',
    ],
  },
  {
    version: '0.28',
    changes: [
      'Every cleared stage gives 5 chips now (the shop explainer was updated).',
      'Easy starts with a $10 ante, Normal with $15.',
      'Card Shop preview reworked: hovering a card opens a centered, ingame-sized preview with the rest of the screen blurred, plus Buy and Back buttons.',
    ],
  },
  {
    version: '0.27',
    changes: [
      'Card Shop hover: removed the white glare at the mouse – the iridescent shine stays.',
      'In-game cards carry the same holo shine: it drifts while idle and sweeps with the flip.',
      'Leaderboard ranks by highest stage now and shows the run time; old entries were cleared.',
      'Shop prices scale 10% slower with each stage.',
    ],
  },
  {
    version: '0.26',
    changes: [
      'Fixed the Peek description: it reveals the next 3 cards, not the whole stage.',
      'Card Shop: hovering a card dims the rest and shows a large, tilting preview with a much richer iridescent holo shine.',
      'The round-lost message shows the stake you actually lost instead of the whole pot.',
      'Card Burner is out of the shop for now.',
    ],
  },
  {
    version: '0.25',
    changes: [
      'Card skins now shine: the gloss sweeps across the card during the flip and follows your mouse in the shop previews.',
      'Card skins cost 20 chips; the chip icon is a red-and-black casino chip and a "How do I get chips?" explainer was added to the shop.',
      'Removed the Card Shop button glow.',
    ],
  },
  {
    version: '0.24',
    changes: [
      'Leaving a run via the pause menu now asks first and ends it with a proper summary – "Lacking ambition" instead of "Bankrupt" – and the score counts for the leaderboard if it beats your personal best.',
      'The Card Shop button gives a subtle glow to draw you in.',
    ],
  },
  {
    version: '0.23',
    changes: [
      'Gem card skins now have a subtle crystalline facet texture.',
      'Card Shop: a casino chip icon next to your chip count, and a Default card option to return to the classic look.',
      'Double Down sits next to the pot: double your stake before your first win of a round – the doubled pot is shown on the button.',
    ],
  },
  {
    version: '0.22',
    changes: [
      'Ante toggle: double the ante for the next round to double the pot – and the risk.',
      'Two new House Events: Red Only and Black Only – only those suits can win, other suits push.',
      'Card Shop with six textured, glossy card skins (gold, diamond, ruby, emerald, amethyst, sapphire) for 15 chips each. Chips come from cleared stages, and the main menu is now a tidy button grid.',
    ],
  },
  {
    version: '0.21',
    changes: [
      'Mega jackpot for cashouts of $1,500 or more: spinning gold rays, extra coin and confetti waves, and an even grander fanfare.',
    ],
  },
  {
    version: '0.20',
    changes: [
      'Settings: Stats is now a third tab next to Audio and Display, shown inline.',
      'Dev Mode controls are visible on every settings tab.',
      'The bankroll pulses red when it drops below the ante.',
    ],
  },
  {
    version: '0.19',
    changes: [
      'Menu polish: Leaderboard and How To Play swapped places.',
      'New info button (bottom-left) with version, studio and an AI-assistance note.',
    ],
  },
  {
    version: '0.18',
    changes: [
      'Pot heat: from $100 the table starts to shake and burn, getting stronger at $250, $500 and $1,000.',
      'Dev mode in the settings (password-gated): always win, timer off, extra money. Achievements, stats and leaderboard entries are disabled while it is on.',
    ],
  },
  {
    version: '0.17',
    changes: [
      'Bigger HUD – stage, bankroll, ante and the quota readout are easier to read.',
      'The card count under the deck is gone: the deck stays clickable, open it to see what is left.',
    ],
  },
  {
    version: '0.16',
    changes: [
      'Peek now reveals the next 3 cards one after another instead of the whole round.',
      'The multiplier badge shows the pot multiplier (pot ÷ ante) – no more ×0.x after a win.',
      'Leaderboard: a run is only saved when it beats your personal best.',
      'How To Play: corrected the goal wording – cash out to reach the quota.',
    ],
  },
  {
    version: '0.15',
    changes: [
      'House Events every 3rd stage – Tight House, Cold Deck and Greedy House twist the rules.',
      'New economy: 5% interest (capped) at stage clear and a progressive tax (25/40/49%).',
      'Consumable rework: Peek lasts the whole round, Double Down stacks to ×4, Safety Net also stops timeouts.',
      'Timer fairness: using an item grants a short grace – the 5 second window itself stays fixed.',
      'Layered music that builds with your streak.',
      'Stats screen in the settings (playtime, runs, stages, best pot/streak/cashout) with reset.',
      'Four new achievements: Penthouse, High Society, Multiplier Maniac and Fully Loaded.',
    ],
  },
  {
    version: '0.14',
    changes: [
      'A subtle "Run restarted" note now springs in at the bottom-right of the table when you press R.',
    ],
  },
  {
    version: '0.13',
    changes: [
      'How To Play guide, openable from the main menu and the pause menu – covers the goal, ante and pot, streaks, stages, inventory and controls.',
      'Big cashouts over $500 now trigger a jackpot celebration: gold flash, coin rain and a slot-machine fanfare.',
    ],
  },
  {
    version: '0.12',
    changes: [
      'Stage tax lowered from 59% to 49% – more of your winnings survive the house.',
    ],
  },
  {
    version: '0.11',
    changes: [
      'Changelog screen (bottom-right in the main menu) so you always know what is new.',
      'Leaderboard now shows only your best run per player and difficulty.',
    ],
  },
  {
    version: '0.10',
    changes: [
      'One-use items with a 3-slot inventory: Peek, Double Down, Safety Net and Card Burner.',
      'Deck reworked to 13 base cards (2–Ace); upgrades and burned cards change its composition.',
      'Deck view from the table or the shop, including a burning animation when you destroy a card.',
    ],
  },
  {
    version: '0.9',
    changes: [
      'Roguelike stages: clear the quota, pay a 59% tax, shop for upgrades, then the ante and quota go up (×1.5).',
      'Shop with permanent upgrades and rerolls.',
    ],
  },
  {
    version: '0.8',
    changes: ['R hotkey for a quick run restart.'],
  },
  {
    version: '0.7',
    changes: [
      'Restart Run button in the pause menu.',
      'Achievements screen with 8 achievements and unlock notifications.',
    ],
  },
  {
    version: '0.6',
    changes: [
      '5-second decision timer per card with a ticking countdown sound.',
      'Running out of time loses the round.',
    ],
  },
  {
    version: '0.5',
    changes: ['Feedback button in the main and pause menu – stored in Supabase.'],
  },
  {
    version: '0.4',
    changes: ['Supabase integration for the global leaderboard.'],
  },
  {
    version: '0.3',
    changes: [
      'Online scoreboard with player names, guest mode and a leaderboard screen.',
      'Green Play button; Higher/Lower no longer show their payout.',
    ],
  },
  {
    version: '0.2',
    changes: [
      'CRT effect on by default.',
      'Hype effects that escalate with your streak (glow, embers, milestone popups).',
    ],
  },
  {
    version: '0.1',
    changes: [
      'Initial pre-release: Higher/Lower core loop with ante, pot and bankroll, quotas per difficulty.',
      'Main menu, settings (audio, display), Balatro-inspired visuals and synthesized sound.',
    ],
  },
];
