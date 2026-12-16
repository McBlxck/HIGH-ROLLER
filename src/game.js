/* ============================================================
   HIGH ROLLER — game.js
   Run state: bankroll, ante, pot, streak, quota.
   ============================================================ */

const DIFFICULTIES = {
  easy: {
    key: 'easy',
    label: 'EASY',
    tagline: 'A gentle shuffle',
    startBankroll: 100,
    ante: 5,
    quota: 300,
  },
  normal: {
    key: 'normal',
    label: 'NORMAL',
    tagline: 'The house edge',
    startBankroll: 100,
    ante: 10,
    quota: 500,
  },
  hard: {
    key: 'hard',
    label: 'HARD',
    tagline: 'All guts, no glory',
    startBankroll: 100,
    ante: 20,
    quota: 1000,
  },
};

/* index = current streak */
const MULTIPLIERS = [1, 1.5, 2, 3, 4, 5, 7, 10, 15];

/* Chance that the next card beats the current one (ties push, so they are
   excluded). Based on a full deck: 4 cards per rank, current card removed. */
function winChance(rank, direction) {
  const higher = 4 * (14 - rank);
  const lower = 4 * (rank - 2);
  const chosen = direction === 'higher' ? higher : lower;
  const opposite = direction === 'higher' ? lower : higher;
  if (chosen === 0) return 0;
  return chosen / (chosen + opposite);
}

/* Risky calls pay more, safe calls pay less. sqrt keeps the spread readable. */
function riskFactor(chance) {
  if (chance <= 0) return 0;
  const odds = Math.sqrt((1 - chance) / chance);
  return Math.max(0.35, Math.min(4, odds));
}

class Game {
  constructor(difficultyKey, deck = new Deck()) {
    this.difficulty = DIFFICULTIES[difficultyKey] ?? DIFFICULTIES.normal;
    this.deck = deck;
    this.bankroll = this.difficulty.startBankroll;
    this.ante = this.difficulty.ante;
    this.quota = this.difficulty.quota;
    this.peakBankroll = this.bankroll;
    this.pot = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.rounds = 0;
    this.cashouts = 0;
    this.peakPot = 0;
    this.topCard = null;
    this.roundActive = false;
    this.lastMultiplier = 1;
  }

  heatFor(streak) {
    return MULTIPLIERS[Math.min(streak, MULTIPLIERS.length - 1)];
  }

  get multiplier() {
    return this.lastMultiplier;
  }

  /* What the next win would pay for each direction (for button previews). */
  preview(direction) {
    if (!this.roundActive || !this.topCard) {
      return { possible: false, chance: 0, gain: 0, total: this.pot };
    }
    const chance = winChance(this.topCard.rank, direction);
    if (chance <= 0) return { possible: false, chance, gain: 0, total: this.pot };
    const gain = Math.round(this.ante * this.heatFor(this.streak + 1) * riskFactor(chance));
    return { possible: true, chance, gain, total: this.pot + gain };
  }

  startRound() {
    if (this.bankroll < this.ante) {
      return { ok: false, reason: 'bankrupt' };
    }
    this.bankroll -= this.ante;
    this.pot = this.ante;
    this.streak = 0;
    this.lastMultiplier = 1;
    this.rounds += 1;
    this.topCard = this.deck.draw();
    this.roundActive = true;
    return { ok: true, card: this.topCard };
  }

  guess(direction) {
    if (!this.roundActive) return null;

    const prevCard = this.topCard;
    const card = this.deck.draw();
    const cmp = card.rank - prevCard.rank;

    /* Tie: push (nothing happens) */
    if (cmp === 0) {
      return { outcome: 'push', card, prevCard, pot: this.pot };
    }

    const correct = direction === 'higher' ? cmp > 0 : cmp < 0;

    if (correct) {
      const chance = winChance(prevCard.rank, direction);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const heat = this.heatFor(this.streak);
      const multiplier = heat * riskFactor(chance);
      const gain = Math.round(this.ante * multiplier);
      this.pot += gain;
      this.peakPot = Math.max(this.peakPot, this.pot);
      this.topCard = card;
      this.lastMultiplier = multiplier;
      return {
        outcome: 'win',
        card,
        prevCard,
        gain,
        multiplier,
        chance,
        heat,
        pot: this.pot,
      };
    }

    const lost = this.pot;
    this.pot = 0;
    this.streak = 0;
    this.roundActive = false;
    return { outcome: 'lose', card, prevCard, lost };
  }

  cashOut() {
    if (!this.roundActive) return null;
    const amount = this.pot;
    this.cashouts += 1;
    this.bankroll += amount;
    this.peakBankroll = Math.max(this.peakBankroll, this.bankroll);
    this.pot = 0;
    this.streak = 0;
    this.lastMultiplier = 1;
    this.roundActive = false;
    return { amount, bankroll: this.bankroll, won: this.bankroll >= this.quota };
  }

  /* Decision timer ran out: the round is lost. */
  timeout() {
    if (!this.roundActive) return null;
    const lost = this.pot;
    this.pot = 0;
    this.streak = 0;
    this.lastMultiplier = 1;
    this.roundActive = false;
    return { lost };
  }
}
