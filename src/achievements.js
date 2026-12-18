/* ============================================================
   HIGH ROLLER — achievements.js
   Definitions (grouped) + persistent unlock state (localStorage).
   ============================================================ */

const ACH_STORAGE_KEY = 'highroller.achievements.v1';

const ACHIEVEMENTS = [
  { id: 'streak_5', icon: '5', title: 'Five in a Row', desc: 'Guess right 5 times in a row.', group: 'Streaks' },
  { id: 'streak_10', icon: '10', title: 'Perfect Ten', desc: 'Guess right 10 times in a row.', group: 'Streaks' },
  { id: 'streak_15', icon: '15', title: 'On a Heater', desc: 'Guess right 15 times in a row.', group: 'Streaks' },
  { id: 'streak_25', icon: '25', title: 'Quarter Century', desc: 'Guess right 25 times in a row.', group: 'Streaks' },
  { id: 'streak_50', icon: '50', title: 'Card Whisperer', desc: 'Guess right 50 times in a row.', group: 'Streaks' },

  { id: 'stage_5', icon: '5', title: 'Penthouse', desc: 'Reach stage 5 in a run.', group: 'Stages' },
  { id: 'stage_10', icon: '10', title: 'High Society', desc: 'Reach stage 10 in a run.', group: 'Stages' },
  { id: 'stage_15', icon: '15', title: 'Kingpin', desc: 'Reach stage 15 in a run.', group: 'Stages' },

  { id: 'pot_2000', icon: '★', title: 'Big Spender', desc: 'Reach a pot worth $2,000.', group: 'Big Money' },
  { id: 'mult_20', icon: '×', title: 'Multiplier Maniac', desc: 'Hit a ×20 multiplier on a single win.', group: 'Big Money' },

  { id: 'single_easy', icon: 'A', title: 'One and Done · Easy', desc: 'Clear an Easy stage with a single pot.', group: 'One and Done' },
  { id: 'single_normal', icon: 'A', title: 'One and Done · Normal', desc: 'Clear a Normal stage with a single pot.', group: 'One and Done' },
  { id: 'single_hard', icon: 'A', title: 'One and Done · Hard', desc: 'Clear a Hard stage with a single pot.', group: 'One and Done' },

  { id: 'collector', icon: '✦', title: 'Fully Loaded', desc: 'Own 5 upgrades in a single run.', group: 'Collection' },

  { id: 'stake_first', icon: '✓', title: 'Stake Claimed', desc: 'Complete a stake by clearing stage 10.', group: 'Decks' },
  { id: 'deck_master', icon: '❖', title: 'Fully Polished', desc: 'Complete all three stakes of one deck.', group: 'Decks' },
  { id: 'all_decks', icon: '♛', title: 'House Owner', desc: 'Complete every stake of every deck.', group: 'Decks' },
];

function achLoad() {
  try {
    return JSON.parse(localStorage.getItem(ACH_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

const Achievements = {
  list: ACHIEVEMENTS,

  unlocked() {
    return achLoad();
  },

  /* Unlocks the given ids, returns the newly unlocked definitions. */
  unlock(ids) {
    const unlocked = achLoad();
    const fresh = [];
    for (const id of ids) {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def && !unlocked[id]) {
        unlocked[id] = new Date().toISOString();
        fresh.push(def);
      }
    }
    if (fresh.length) {
      try {
        localStorage.setItem(ACH_STORAGE_KEY, JSON.stringify(unlocked));
      } catch {
        /* storage unavailable */
      }
    }
    return fresh;
  },
};
