/* ============================================================
   HIGH ROLLER — game.js
   Run state: bankroll, bet, pot, streak, quota, stages, shop buffs.
   ============================================================ */

/* index = current streak */
const MULTIPLIERS = [1, 1.5, 2, 3, 4, 5, 7, 10, 15];

/* Each cleared stage raises the bet by this factor… */
const STAGE_GROWTH = 1.5;
/* …and the quota a bit steeper (10% more than before). */
const QUOTA_GROWTH = 1.65;

/* Progressive tax between stages: the first dollars are taxed gentler. */
const TAX_BRACKETS = [
  { upTo: 500, rate: 0.25 },
  { upTo: 1500, rate: 0.4 },
  { upTo: Infinity, rate: 0.49 },
];

/* Interest on the bankroll before tax (5%, capped). */
const INTEREST_RATE = 0.05;
const INTEREST_CAP = 1500;

/* Ultimate stake: chance that a guess draws the Evil Joker instead of a real card. */
const EVIL_JOKER_CHANCE = 0.04;

/* Pure progressive tax for an amount. */
function taxFor(amount) {
  let remaining = Math.max(0, amount);
  let floor = 0;
  let tax = 0;
  for (const bracket of TAX_BRACKETS) {
    const span = Math.min(remaining, bracket.upTo - floor);
    if (span <= 0) break;
    tax += span * bracket.rate;
    remaining -= span;
    floor = bracket.upTo;
  }
  return Math.round(tax);
}

/* Chance the next card beats the current one (ties push, so excluded).
   countOf(rank) returns how many copies of a rank are in play. */
function winChance(rank, direction, countOf = () => 1) {
  let higher = 0;
  let lower = 0;
  for (let r = rank + 1; r <= 14; r += 1) higher += countOf(r);
  for (let r = 2; r < rank; r += 1) lower += countOf(r);
  const chosen = direction === 'higher' ? higher : lower;
  const opposite = direction === 'higher' ? lower : higher;
  if (chosen === 0) return 0;
  return chosen / (chosen + opposite);
}

/* Risky calls pay more, safe calls pay less. sqrt keeps it readable. */
function oddsFactor(chance) {
  if (chance <= 0) return 0;
  const odds = Math.sqrt((1 - chance) / chance);
  return Math.max(0.35, Math.min(4, odds));
}

class Game {
  constructor(deckId, stakeId, deck = new Deck()) {
    this.deckDef = DECKS.find((d) => d.id === deckId) ?? DECKS[0];
    this.stakeDef = STAKES.find((s) => s.id === stakeId) ?? STAKES[1];
    this.deck = deck;
    this.bankroll = this.stakeDef.startBankroll;
    this.bet = this.stakeDef.bet;
    this.roundBet = this.bet;
    this.quota = this.stakeDef.quota;
    if (this.deckDef.modifier === 'quota') this.quota = Math.round(this.quota * 1.5);
    this.decisionSeconds = this.deckDef.modifier === 'timer' ? 2 : 5;
    this.eventInterval = this.deckDef.modifier === 'events' ? 2 : 3;
    this.peakBankroll = this.bankroll;
    this.pot = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.rounds = 0;
    this.cashouts = 0;
    this.stageCashouts = 0;
    this.peakPot = 0;
    this.correctGuesses = 0;
    this.falseGuesses = 0;
    this.topCard = null;
    this.roundActive = false;
    this.lastMultiplier = 1;
    /* Double Down stays on for the rest of the stage once activated. */
    this.doubleIntent = false;
    this.roundDoubled = false;

    /* roguelike progression */
    this.stage = 1;
    this.startedAt = Date.now();
    this.multBonus = 0;
    this.multFactor = 1;
    /* Shop buffs that hook into specific moments.
       A win's mult is: streak mult × odds mult × shop factor. */
    this.gainBonus = 0; /* Fat Stack: share bonus on every win */
    this.bonusMult = 0; /* Mult Up consumable: extra mult for the next correct guess */
    this.oddsBonus = 0; /* Sharp Eye: bonus on the odds mult */
    this.interestBonus = 0; /* Vault Keeper: extra interest rate */
    this.interestCapBonus = 0; /* extra interest cap in dollars */
    this.interestCapFactor = 1; /* Vault Keeper: interest cap multiplier */
    this.salvageRate = 0; /* Piggy Bank: share of the bet returned */
    this.cashoutBonus = 0; /* Hedge Fund: extra payout on cashout */
    /* Special upgrades – at most one per run. */
    this.specialOwned = null;
    this.tieBreaker = false; /* Tie Breaker: a tie counts as correct */
    this.ninthLife = false; /* Ninth Life: one false guess per stage is a push */
    this.ninthLifeUsed = false;
    this.devilPact = false; /* Devil's Pact: ×2 mult per win, but 10% Evil Joker */
    /* Extra upgrade effects. */
    this.taxRelief = 0; /* Tax Evasion */
    this.leverageBonus = 0; /* High Leverage */
    this.shopDiscount = 0; /* Discounter */
    this.ownedItems = {};
    this.inventory = [];
    this.nextGainMultiplier = 1;
    this.shieldActive = false;
    this.peekCharges = 0;
    this.jokerNext = null;
    this.devAlwaysWin = false;

    /* house events (boss blinds) */
    this.houseEvent = null;
    this.houseEventData = null;
    this.lastHouseEventId = null;
  }

  /* Compatibility for the leaderboard / achievements that use a difficulty key. */
  get difficulty() {
    return { key: this.stakeDef.difficultyKey, label: this.stakeDef.name };
  }

  get isUltimate() {
    return Boolean(this.stakeDef.ultimate);
  }

  countOf(rank) {
    return this.deck.countOf(rank);
  }

  chanceFor(rank, direction) {
    return winChance(rank, direction, (r) => this.countOf(r));
  }

  /* Mult for the current streak (grows with every correct guess). */
  streakMult(streak) {
    return MULTIPLIERS[Math.min(streak, MULTIPLIERS.length - 1)];
  }

  /* Mult for the odds of the call, with Sharp Eye's bonus (used by preview and guess). */
  oddsMult(chance) {
    return oddsFactor(chance) * (1 + this.oddsBonus);
  }

  /* Wall-clock length of the run in seconds. */
  get runSeconds() {
    return Math.max(0, Math.round((Date.now() - this.startedAt) / 1000));
  }

  get multiplier() {
    return this.lastMultiplier;
  }

  /* The bet actually paid this round (Greedy House raises it by 50%). */
  hasHouseEvent(id) {
    return Boolean(this.houseEvent && this.houseEvent.id === id);
  }

  /* What the next correct guess would pay for each direction (for button previews). */
  preview(direction) {
    if (!this.roundActive || !this.topCard) {
      return { possible: false, chance: 0, gain: 0, total: this.pot };
    }
    const chance = this.chanceFor(this.topCard.rank, direction);
    if (chance <= 0) return { possible: false, chance, gain: 0, total: this.pot };
    const mult = this.streakMult(this.streak + 1) + this.multBonus + this.bonusMult;
    const gain = Math.round(
      this.roundBet * mult * this.oddsMult(chance) * this.multFactor * (1 + this.gainBonus),
    );
    return { possible: true, chance, gain, total: this.pot + gain };
  }

  /* The Evil Joker roll for the next card – kept stable while it is shown by a peek. */
  rollJoker() {
    const chance = this.devilPact ? 0.1 : EVIL_JOKER_CHANCE;
    this.jokerNext = this.isUltimate && Math.random() < chance;
    return this.jokerNext;
  }

  /* The card a peek would show – the Evil Joker included. */
  peekNextCard() {
    if (this.isUltimate && this.jokerNext === null) this.rollJoker();
    return this.jokerNext ? EVIL_JOKER : this.deck.peek();
  }

  /* Uses the pending roll for this guess and prepares the next one. */
  takeJokerRoll() {
    if (!this.isUltimate) return false;
    if (this.jokerNext === null) this.rollJoker();
    const isJoker = this.jokerNext;
    this.jokerNext = null;
    return isJoker;
  }

  startRound() {
    const greedy = this.hasHouseEvent('greedy_house');
    this.roundBet = Math.round(this.bet * (greedy ? 1.5 : 1));
    this.roundDoubled = false;
    this.jokerNext = null;
    const bet = this.roundBet;
    if (this.bankroll < bet) {
      return { ok: false, reason: 'bankrupt' };
    }
    this.bankroll -= bet;
    this.pot = bet;
    /* Double Down intent survives cashouts, pushes and losses within a stage:
       every new round doubles itself while the bankroll can cover it. */
    if (this.doubleIntent && this.bankroll >= bet) {
      this.bankroll -= bet;
      this.pot += bet;
      this.roundBet *= 2;
      this.roundDoubled = true;
    }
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
    /* Ultimate stake: rarely the cursed Evil Joker shows up instead of a real card.
       The roll is kept while a peek shows the next card, so peeking and guessing agree. */
    const card = this.takeJokerRoll()
      ? EVIL_JOKER
      : this.devAlwaysWin
        ? this.deck.drawFavorable(direction, prevCard.rank)
        : this.deck.draw();
    if (card.joker) return this.evilJoker(card, prevCard);
    const cmp = card.rank - prevCard.rank;

    /* Tie: normally a push (Tight House makes it a wrong guess).
       Tie Breaker turns it into a correct guess – except under Tight House, where it stays a push. */
    if (cmp === 0) {
      if (this.tieBreaker) {
        if (this.hasHouseEvent('tight_house')) return { outcome: 'push', card, prevCard, pot: this.pot };
      } else if (this.hasHouseEvent('tight_house')) {
        if (this.shieldActive) {
          this.shieldActive = false;
          this.streak = 0;
          this.lastMultiplier = 1;
          this.topCard = card;
          return { outcome: 'shielded', card, prevCard, pot: this.pot, tie: true };
        }
        return { outcome: 'lose', card, prevCard, ...this.burnPot(), tie: true };
      } else {
        return { outcome: 'push', card, prevCard, pot: this.pot };
      }
    }

    const correct = cmp === 0 || (direction === 'higher' ? cmp > 0 : cmp < 0);

    if (correct) {
      const chance = this.chanceFor(prevCard.rank, direction);
      this.streak += 1;
      this.correctGuesses += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const mult = this.streakMult(this.streak) + this.multBonus + this.bonusMult;
      const multiplier = mult * this.oddsMult(chance) * this.multFactor * (this.devilPact ? 2 : 1);
      let gain = Math.round(this.roundBet * multiplier * (1 + this.gainBonus));
      this.bonusMult = 0;
      if (this.nextGainMultiplier > 1) {
        gain *= this.nextGainMultiplier;
        this.nextGainMultiplier = 1;
      }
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
        mult,
        pot: this.pot,
      };
    }

    /* Safety Net: a wrong guess keeps the pot and the round continues. */
    this.falseGuesses += 1;
    /* Ninth Life: the first false guess of a stage is a push instead of a loss. */
    if (this.ninthLife && !this.ninthLifeUsed) {
      this.ninthLifeUsed = true;
      this.streak = 0;
      this.lastMultiplier = 1;
      this.topCard = card;
      return { outcome: 'push', card, prevCard, pot: this.pot, saved: true };
    }
    if (this.shieldActive) {
      this.shieldActive = false;
      this.streak = 0;
      this.lastMultiplier = 1;
      this.topCard = card;
      return { outcome: 'shielded', card, prevCard, pot: this.pot };
    }

    return { outcome: 'lose', card, prevCard, ...this.burnPot() };
  }

  /* Burns the pot on a loss. Piggy Bank returns a share of the bet to the bankroll. */
  burnPot() {
    const lost = this.pot;
    const salvaged = Math.round(this.roundBet * this.salvageRate);
    if (salvaged > 0) {
      this.bankroll += salvaged;
      this.peakBankroll = Math.max(this.peakBankroll, this.bankroll);
    }
    this.pot = 0;
    this.streak = 0;
    this.lastMultiplier = 1;
    this.roundActive = false;
    return { lost, salvaged };
  }

  /* The Evil Joker burns the pot and takes twice the bet
     (the bet is already doubled after Double Down, so this takes double of that).
     A Safety Net absorbs it: no pot loss, no penalty, the round continues. */
  evilJoker(card, prevCard) {
    if (this.shieldActive) {
      this.shieldActive = false;
      this.streak = 0;
      this.lastMultiplier = 1;
      return { outcome: 'shielded', card, prevCard, pot: this.pot, joker: true };
    }
    const burned = this.burnPot();
    const penalty = this.roundBet * 2;
    const before = this.bankroll;
    this.bankroll = Math.max(0, before - penalty);
    return {
      outcome: 'joker',
      card,
      prevCard,
      lost: burned.lost,
      salvaged: burned.salvaged,
      penalty,
      taken: before - this.bankroll,
    };
  }

  /* Double the stake for this round – only before your first win. */
  doubleDown() {
    if (!this.roundActive || this.roundDoubled || this.streak > 0) return false;
    if (this.bankroll < this.roundBet) return false;
    this.bankroll -= this.roundBet;
    this.pot += this.roundBet;
    this.roundBet *= 2;
    this.roundDoubled = true;
    return true;
  }

  /* Undo the doubling (same restrictions as doubling). */
  undoDoubleDown() {
    if (!this.roundActive || !this.roundDoubled || this.streak > 0) return false;
    const half = this.roundBet / 2;
    this.pot -= half;
    this.roundBet = half;
    this.bankroll += half;
    this.roundDoubled = false;
    return true;
  }

  cashOut() {
    if (!this.roundActive) return null;
    const base = this.pot;
    const bonusRate = this.cashoutBonus + (this.roundDoubled ? this.leverageBonus : 0);
    const amount = Math.round(base * (1 + bonusRate));
    this.cashouts += 1;
    this.stageCashouts += 1;
    this.bankroll += amount;
    this.peakBankroll = Math.max(this.peakBankroll, this.bankroll);
    this.pot = 0;
    this.streak = 0;
    this.lastMultiplier = 1;
    this.roundActive = false;
    return { amount, bonus: amount - base, bankroll: this.bankroll, won: this.bankroll >= this.quota };
  }

  /* Decision timer ran out: the round is lost unless a Safety Net absorbs it. */
  timeout() {
    if (!this.roundActive) return null;
    if (this.shieldActive) {
      this.shieldActive = false;
      this.streak = 0;
      this.lastMultiplier = 1;
      return { shielded: true, pot: this.pot };
    }
    return this.burnPot();
  }

  /* Interest first, then the progressive tax on the bankroll. */
  applyTax() {
    const before = this.bankroll;
    const interestRate = INTEREST_RATE + this.interestBonus;
    const interestCap = (INTEREST_CAP + this.interestCapBonus) * this.interestCapFactor;
    const interest = Math.min(Math.round(before * interestRate), interestCap);
    this.bankroll += interest;
    const afterInterest = this.bankroll;
    const tax = Math.round(taxFor(afterInterest) * (1 - this.taxRelief));
    this.bankroll = afterInterest - tax;
    this.peakBankroll = Math.max(this.peakBankroll, this.bankroll);
    const rate = afterInterest > 0 ? tax / afterInterest : 0;
    return { before, interest, interestRate, afterInterest, tax, after: this.bankroll, rate };
  }

  advanceStage() {
    this.stage += 1;
    this.bet = Math.round(this.bet * STAGE_GROWTH);
    this.quota = Math.round(this.quota * QUOTA_GROWTH);
    this.pot = 0;
    this.streak = 0;
    this.stageCashouts = 0;
    this.lastMultiplier = 1;
    this.roundActive = false;
    /* A new stage means a fresh Double Down decision. */
    this.doubleIntent = false;
    this.roundDoubled = false;
    this.ninthLifeUsed = false;
    this.rollHouseEvent();
    return this.stage;
  }

  /* Every 3rd stage gets a House Event. Base bet is never modified. */
  /* House Events appear every `eventInterval` stages (2 on the Haunted deck). */
  rollHouseEvent() {
    if (this.stage % this.eventInterval !== 0) {
      this.houseEvent = null;
      this.houseEventData = null;
      return null;
    }
    const event = pickHouseEvent(this.lastHouseEventId);
    this.houseEvent = event;
    this.houseEventData = null;
    this.lastHouseEventId = event.id;

    if (event.id === 'cold_deck') {
      const candidates = [];
      for (let rank = 2; rank <= 14; rank += 1) {
        if (this.deck.countOf(rank) > 0) candidates.push(rank);
      }
      if (candidates.length) {
        const rank = candidates[Math.floor(Math.random() * candidates.length)];
        this.deck.burnRank(rank);
        this.houseEventData = { burnedRank: rank };
      }
    }
    return event;
  }

  buyItem(item, price) {
    if (this.bankroll < price) return false;
    this.bankroll -= price;
    this.ownedItems[item.id] = (this.ownedItems[item.id] || 0) + 1;
    item.apply(this);
    return true;
  }
}
