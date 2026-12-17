/* ============================================================
   HIGH ROLLER — achievements.js
   Definitions + persistent unlock state (localStorage).
   ============================================================ */

const ACH_STORAGE_KEY = 'highroller.achievements.v1';

const ACHIEVEMENTS = [
  { id: 'streak_5', icon: '♣', title: 'Five in a Row', desc: 'Guess right 5 times in a row.' },
  { id: 'streak_10', icon: '♦', title: 'Perfect Ten', desc: 'Guess right 10 times in a row.' },
  { id: 'streak_15', icon: '♥', title: 'On a Heater', desc: 'Guess right 15 times in a row.' },
  { id: 'streak_50', icon: '♠', title: 'Card Whisperer', desc: 'Guess right 50 times in a row.' },
  { id: 'pot_2000', icon: '★', title: 'Big Spender', desc: 'Reach a pot worth $2,000.' },
  { id: 'single_easy', icon: 'A', title: 'One and Done · Easy', desc: 'Clear an Easy stage with a single pot.' },
  { id: 'single_normal', icon: 'A', title: 'One and Done · Normal', desc: 'Clear a Normal stage with a single pot.' },
  { id: 'single_hard', icon: 'A', title: 'One and Done · Hard', desc: 'Clear a Hard stage with a single pot.' },
  { id: 'stage_5', icon: '5', title: 'Penthouse', desc: 'Reach stage 5 in a run.' },
  { id: 'stage_10', icon: '10', title: 'High Society', desc: 'Reach stage 10 in a run.' },
  { id: 'mult_20', icon: '×', title: 'Multiplier Maniac', desc: 'Hit a ×20 multiplier on a single win.' },
  { id: 'collector', icon: '✦', title: 'Fully Loaded', desc: 'Own 5 upgrades in a single run.' },
  { id: 'streak_25', icon: '25', title: 'Quarter Century', desc: 'Guess right 25 times in a row.' },
  { id: 'stage_15', icon: '15', title: 'Kingpin', desc: 'Reach stage 15 in a run.' },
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
