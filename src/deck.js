/* ============================================================
   HIGH ROLLER — deck.js
   Standard 52-card deck, 2 (low) to Ace (high).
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
    this.drawPile = shuffleCards(createDeck());
  }

  draw() {
    if (this.drawPile.length === 0) {
      this.drawPile = shuffleCards(createDeck());
    }
    return this.drawPile.pop();
  }

  get remaining() {
    return this.drawPile.length;
  }
}
