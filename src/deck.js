/* ============================================================
   HIGH ROLLER — deck.js
   Standard 52-card deck, 2 (low) to Ace (high).
   Supports extra copies of ranks (shop items).
   ============================================================ */

const SUITS = [
  { key: 'spades', symbol: '♠', color: 'black' },
  { key: 'hearts', symbol: '♥', color: 'red' },
  { key: 'diamonds', symbol: '♦', color: 'red' },
  { key: 'clubs', symbol: '♣', color: 'black' },
];

const RANKS = [
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
  { value: 6, label: '6' },
  { value: 7, label: '7' },
  { value: 8, label: '8' },
  { value: 9, label: '9' },
  { value: 10, label: '10' },
  { value: 11, label: 'J' },
  { value: 12, label: 'Q' },
  { value: 13, label: 'K' },
  { value: 14, label: 'A' },
];

function rankLabel(value) {
  const rank = RANKS.find((r) => r.value === value);
  return rank ? rank.label : String(value);
}

function createDeck() {
  const cards = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({ rank: rank.value, label: rank.label, suit });
    }
  }
  return cards;
}

function shuffleCards(cards) {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

class Deck {
  constructor() {
    this.extraRanks = {};
    this.drawPile = shuffleCards(this.buildCards());
  }

  buildCards() {
    const cards = createDeck();
    for (const [rank, extra] of Object.entries(this.extraRanks)) {
      const value = Number(rank);
      for (let i = 0; i < extra; i += 1) {
        cards.push({ rank: value, label: rankLabel(value), suit: SUITS[i % SUITS.length] });
      }
    }
    return cards;
  }

  /* Shop items add extra copies of a rank into the live deck. */
  addExtraRank(rank, count) {
    this.extraRanks[rank] = (this.extraRanks[rank] || 0) + count;
    for (let i = 0; i < count; i += 1) {
      this.drawPile.push({
        rank,
        label: rankLabel(rank),
        suit: SUITS[(this.extraRanks[rank] + i) % SUITS.length],
      });
    }
    this.drawPile = shuffleCards(this.drawPile);
  }

  /* Effective number of copies of a rank (used for odds). */
  countOf(rank) {
    return 4 + (this.extraRanks[rank] || 0);
  }

  draw() {
    if (this.drawPile.length === 0) {
      this.drawPile = shuffleCards(this.buildCards());
    }
    return this.drawPile.pop();
  }

  get remaining() {
    return this.drawPile.length;
  }
}
