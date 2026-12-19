/* ============================================================
   HIGH ROLLER — shop.js
   Permanent upgrades and one-use consumables bought between stages.
   ============================================================ */

const SHOP_ITEMS = [
  {
    id: 'loaded_dice',
    icon: '+',
    name: 'Loaded Dice',
    desc: '+1 mult on every correct guess.',
    basePrice: 110,
    max: 3,
    apply(game) {
      game.multBonus += 1;
    },
  },
  {
    id: 'golden_touch',
    icon: '★',
    name: 'Golden Touch',
    desc: '×1.5 to your total multiplier.',
    basePrice: 220,
    max: 3,
    apply(game) {
      game.multFactor *= 1.5;
    },
  },
  {
    id: 'fat_stack',
    icon: '$',
    name: 'Fat Stack',
    desc: 'Correct guesses pay 10% more.',
    basePrice: 150,
    max: 3,
    apply(game) {
      game.gainBonus += 0.1;
    },
  },
  {
    id: 'ace_magnet',
    icon: 'A',
    name: 'Ace Magnet',
    desc: '3 extra Aces in the deck.',
    basePrice: 100,
    max: 3,
    apply(game) {
      game.deck.addExtraRank(14, 3);
    },
  },
  {
    id: 'court_favor',
    icon: 'KQ',
    name: 'Court Favor',
    desc: '1 extra King and Queen.',
    basePrice: 130,
    max: 3,
    apply(game) {
      game.deck.addExtraRank(13, 1);
      game.deck.addExtraRank(12, 1);
    },
  },
  {
    id: 'high_bias',
    icon: '▲',
    name: 'High Bias',
    desc: '1 extra card of every rank 10+.',
    basePrice: 180,
    max: 3,
    apply(game) {
      for (let r = 10; r <= 14; r += 1) game.deck.addExtraRank(r, 1);
    },
  },
  {
    id: 'low_bias',
    icon: '▼',
    name: 'Low Bias',
    desc: '1 extra card of every rank 2–6.',
    basePrice: 140,
    max: 3,
    apply(game) {
      for (let r = 2; r <= 6; r += 1) game.deck.addExtraRank(r, 1);
    },
  },
  {
    id: 'free_reroll',
    icon: '↻',
    name: 'Free Reroll',
    desc: 'One free reroll in every shop.',
    basePrice: 90,
    max: 3,
    apply() {},
  },
  {
    id: 'vault_keeper',
    icon: '¤',
    name: 'Vault Keeper',
    desc: '+2% interest and +$50 interest cap at stage clear.',
    basePrice: 170,
    max: 3,
    apply(game) {
      game.interestBonus += 0.02;
      game.interestCapBonus += 50;
    },
  },
  {
    id: 'quick_draw',
    icon: '⏱',
    name: 'Quick Draw',
    desc: '+1 second on every decision timer.',
    basePrice: 180,
    max: 3,
    apply(game) {
      game.decisionSeconds += 1;
    },
  },
  {
    id: 'sharp_eye',
    icon: '◆',
    name: 'Sharp Eye',
    desc: '+20% mult for risky calls.',
    basePrice: 150,
    max: 3,
    apply(game) {
      game.oddsBonus += 0.2;
    },
  },
  {
    id: 'piggy_bank',
    icon: '☂',
    name: 'Piggy Bank',
    desc: 'A lost pot returns 15% to your bankroll.',
    basePrice: 200,
    max: 3,
    apply(game) {
      game.salvageRate += 0.15;
    },
  },
  {
    id: 'hedge_fund',
    icon: '%',
    name: 'Hedge Fund',
    desc: '+8% extra on every cashout.',
    basePrice: 190,
    max: 3,
    apply(game) {
      game.cashoutBonus += 0.08;
    },
  },
];

/* One-use items: bought in the shop, stored in the 2-slot inventory. */
const CONSUMABLES = [
  {
    id: 'peek',
    icon: '◉',
    name: 'Peek',
    desc: 'Reveal the next 3 cards, one after another.',
    basePrice: 45,
  },
  {
    id: 'double',
    icon: '×2',
    name: 'Encore',
    desc: 'Next right guess counts double. Stacks two times.',
    basePrice: 60,
  },
  {
    id: 'shield',
    icon: '◈',
    name: 'Safety Net',
    desc: 'Your next wrong guess or timeout keeps the pot.',
    basePrice: 70,
  },
  {
    id: 'mult_up',
    icon: '♨',
    name: 'Mult Up',
    desc: '+3 mult on your next correct guess.',
    basePrice: 60,
  },
];

const INVENTORY_MAX = 2;
/* Absolute cap on permanent upgrades owned in one run. */
const UPGRADE_LIMIT = 21;

function upgradeCount(game) {
  return Object.values(game.ownedItems).reduce((sum, n) => sum + n, 0);
}

const SHOP_PRICE_GROWTH = 1.35; /* 10% gentler than the old 1.5 per stage */

function shopPrice(item, stage) {
  return Math.round((item.basePrice * Math.pow(SHOP_PRICE_GROWTH, stage - 1)) / 5) * 5;
}

function shopRerollCost(stage) {
  return Math.round((50 * Math.pow(1.5, stage - 1)) / 5) * 5;
}

function rollShopOffers(owned, count = 3) {
  const pool = SHOP_ITEMS.filter((item) => (owned[item.id] || 0) < item.max);
  const offers = [];
  while (offers.length < count && pool.length) {
    const index = Math.floor(Math.random() * pool.length);
    offers.push(pool.splice(index, 1)[0]);
  }
  return offers;
}

function rollConsumableOffers(count = 1) {
  const pool = [...CONSUMABLES];
  const offers = [];
  while (offers.length < count && pool.length) {
    const index = Math.floor(Math.random() * pool.length);
    offers.push(pool.splice(index, 1)[0]);
  }
  return offers;
}
