/* ============================================================
   HIGH ROLLER — deck.js
   Rank deck: one card per rank (2 low … Ace high), plus extra
   copies from shop items and minus destroyed cards.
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

/* Ultimate stake: a rare cursed card. Drawing it burns the pot and takes twice the ante. */
const EVIL_JOKER = {
  rank: 0,
  label: 'J',
  suit: { key: 'joker', symbol: '☠', color: 'red' },
  joker: true,
};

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
    this.burnedRanks = {};
    this.drawPile = shuffleCards(this.buildCards());
  }

  /* Copies of a rank in the deck: 1 base + shop extras − burned. */
  countOf(rank) {
    return Math.max(0, 1 + (this.extraRanks[rank] || 0) - (this.burnedRanks[rank] || 0));
  }

  buildCards() {
    const cards = [];
    for (const rank of RANKS) {
      const copies = this.countOf(rank.value);
      for (let i = 0; i < copies; i += 1) {
        cards.push({ rank: rank.value, label: rank.label, suit: SUITS[i % SUITS.length] });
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

  /* Card Burner: destroy one copy of a rank. */
  burnRank(rank) {
    if (this.countOf(rank) <= 0) return false;
    this.burnedRanks[rank] = (this.burnedRanks[rank] || 0) + 1;
    const index = this.drawPile.findIndex((c) => c.rank === rank);
    if (index !== -1) this.drawPile.splice(index, 1);
    return true;
  }

  /* Peek at the next card without drawing it. */
  peek() {
    if (this.drawPile.length === 0) this.drawPile = shuffleCards(this.buildCards());
    return this.drawPile[this.drawPile.length - 1];
  }

  /* Dev mode helper: make the next draw satisfy the chosen direction when possible. */
  drawFavorable(direction, rank) {
    if (this.drawPile.length === 0) this.drawPile = shuffleCards(this.buildCards());
    const index = this.drawPile.findIndex((c) =>
      direction === 'higher' ? c.rank > rank : c.rank < rank,
    );
    if (index !== -1) {
      const [card] = this.drawPile.splice(index, 1);
      this.drawPile.push(card);
    }
    return this.draw();
  }

  draw() {
    if (this.drawPile.length === 0) this.drawPile = shuffleCards(this.buildCards());
    const card = this.drawPile.pop();
    /* Refill immediately: the stack never runs out, every draw is from a full deck. */
    this.drawPile = shuffleCards(this.buildCards());
    return card;
  }

  get remaining() {
    return this.drawPile.length;
  }
}
