/* ============================================================
   HIGH ROLLER — decks.js
   Four decks (each with a modifier) and three stakes per deck.
   ============================================================ */

const DECKS = [
  {
    id: 'parlor',
    name: 'Standard Deck',
    tagline: 'A fair table',
    desc: 'The standard deck. No tricks, no modifiers.',
    modifierLabel: 'NO MODIFIER',
    modifier: 'none',
  },
  {
    id: 'collector',
    name: 'The Collector',
    tagline: 'The house takes more',
    desc: 'The house wants a bigger cut: the quota is 50% higher.',
    modifierLabel: 'QUOTA +50%',
    modifier: 'quota',
  },
  {
    id: 'hourglass',
    name: 'The Hourglass',
    tagline: 'No time to think',
    desc: 'The sand runs fast: only 3 seconds per decision.',
    modifierLabel: 'TIMER 3s',
    modifier: 'timer',
  },
  {
    id: 'haunted',
    name: 'The Haunted House',
    tagline: 'The boss is always near',
    desc: 'House Events appear far more often – every 2nd stage instead of every 3rd.',
    modifierLabel: 'MORE HOUSE EVENTS',
    modifier: 'events',
  },
];

const STAKES = [
  { id: 'easy', name: 'EASY', difficultyKey: 'easy', ante: 10, quota: 250, startBankroll: 100, chips: 5 },
  { id: 'medium', name: 'MEDIUM', difficultyKey: 'normal', ante: 15, quota: 500, startBankroll: 100, chips: 10 },
  { id: 'hard', name: 'HARD', difficultyKey: 'hard', ante: 20, quota: 1000, startBankroll: 100, chips: 15 },
  {
    id: 'ultimate',
    name: 'ULTIMATE',
    difficultyKey: 'ultimate',
    ante: 25,
    quota: 1250,
    startBankroll: 100,
    chips: 25,
    ultimate: true,
  },
];

/* The three regular stakes – the Ultimate Stake unlocks once all of them are done. */
const BASE_STAKES = STAKES.filter((stake) => !stake.ultimate);

/* A stake is completed once stage 10 is cleared on that deck + stake. */
const STAKE_CLEAR_STAGE = 10;

const DECK_PROGRESS_KEY = 'highroller.decks.v1';
const DECK_PENDING_KEY = 'highroller.decks.pending.v1';

const DeckProgress = {
  data: {},
  /* Completed stakes whose chip animation has not played yet. */
  pending: [],

  load() {
    try {
      this.data = JSON.parse(localStorage.getItem(DECK_PROGRESS_KEY)) || {};
      this.pending = JSON.parse(localStorage.getItem(DECK_PENDING_KEY)) || [];
    } catch {
      this.data = {};
      this.pending = [];
    }
  },

  save() {
    try {
      localStorage.setItem(DECK_PROGRESS_KEY, JSON.stringify(this.data));
    } catch {
      /* storage unavailable */
    }
  },

  savePending() {
    try {
      localStorage.setItem(DECK_PENDING_KEY, JSON.stringify(this.pending));
    } catch {
      /* storage unavailable */
    }
  },

  isComplete(deckId, stakeId) {
    return Boolean(this.data[deckId] && this.data[deckId][stakeId]);
  },

  /* Marks a stake complete; returns true when it was new. */
  complete(deckId, stakeId) {
    if (!this.data[deckId]) this.data[deckId] = {};
    if (this.data[deckId][stakeId]) return false;
    this.data[deckId][stakeId] = true;
    this.pending.push(`${deckId}:${stakeId}`);
    this.save();
    this.savePending();
    return true;
  },

  takePending() {
    const list = this.pending.slice();
    this.pending = [];
    this.savePending();
    return list;
  },

  deckCount(deckId) {
    const entry = this.data[deckId] || {};
    return STAKES.filter((stake) => entry[stake.id]).length;
  },

  isDeckComplete(deckId) {
    return BASE_STAKES.every((stake) => this.isComplete(deckId, stake.id));
  },

  /* The Ultimate Stake can only be picked after the three regular stakes. */
  isUltimateUnlocked(deckId) {
    return this.isDeckComplete(deckId);
  },

  isUltimateComplete(deckId) {
    return this.isComplete(deckId, 'ultimate');
  },

  allComplete() {
    return DECKS.every((deck) => this.isDeckComplete(deck.id));
  },
};

DeckProgress.load();
