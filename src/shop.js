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
    desc: '+2 extra Ace cards added.',
    basePrice: 100,
    max: 3,
    apply(game) {
      game.deck.addExtraRank(14, 2);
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
    desc: '+5% interest and +10% interest cap at stage clear.',
    basePrice: 170,
    max: 3,
    apply(game) {
      game.interestBonus += 0.05;
      game.interestCapFactor += 0.1;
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
    desc: 'A false guess returns 15% of the ante.',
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
  {
    id: 'tax_evasion',
    icon: '§',
    name: 'Tax Evasion',
    desc: '−5% tax at stage clear.',
    basePrice: 160,
    max: 3,
    apply(game) {
      game.taxRelief += 0.05;
    },
  },
  {
    id: 'high_leverage',
    icon: '⚖',
    name: 'High Leverage',
    desc: '+5% cashout while Double Down is active.',
    basePrice: 170,
    max: 3,
    apply(game) {
      game.leverageBonus += 0.05;
    },
  },
  {
    id: 'discounter',
    icon: '↓',
    name: 'Discounter',
    desc: 'Shop prices are 7% cheaper.',
    basePrice: 140,
    max: 3,
    apply(game) {
      game.shopDiscount += 0.07;
    },
  },
  {
    id: 'low_baller',
    icon: '2',
    name: 'Low Baller',
    desc: '+2 extra Rank 2 cards added.',
    basePrice: 120,
    max: 3,
    apply(game) {
      game.deck.addExtraRank(2, 2);
    },
  },
  /* Special upgrades: only one can be owned per run, and they are pricey. */
  {
    id: 'tie_breaker',
    icon: '=',
    name: 'Tie Breaker',
    desc: 'A tie counts as a correct guess. If the "Tight House" event is active, a tie counts as a push.',
    basePrice: 520,
    max: 1,
    special: true,
    apply(game) {
      game.tieBreaker = true;
      game.specialOwned = 'tie_breaker';
    },
  },
  {
    id: 'ninth_life',
    icon: '9',
    name: 'Ninth Life',
    desc: 'Once per stage, a false guess is a push instead of a loss.',
    basePrice: 480,
    max: 1,
    special: true,
    apply(game) {
      game.ninthLife = true;
      game.specialOwned = 'ninth_life';
    },
  },
  {
    id: 'devils_pact',
    icon: '☠',
    name: "Devil's Pact",
    desc: 'Every correct guess pays ×2 mult – but the Evil Joker appears with a 10% chance (instead of 4%).',
    basePrice: 600,
    max: 1,
    special: true,
    ultimateOnly: true,
    apply(game) {
      game.devilPact = true;
      game.specialOwned = 'devils_pact';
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

/* Permanent upgrades owned – specials have their own slot and do not count. */
function upgradeCount(game) {
  return Object.entries(game.ownedItems).reduce((sum, [id, n]) => {
    const def = SHOP_ITEMS.find((item) => item.id === id);
    return sum + (def && def.special ? 0 : n);
  }, 0);
}

const SHOP_PRICE_GROWTH = 1.35; /* 10% gentler than the old 1.5 per stage */

function shopPrice(item, stage, discount = 0) {
  const price = item.basePrice * Math.pow(SHOP_PRICE_GROWTH, stage - 1);
  return Math.round((price * (1 - discount)) / 5) * 5;
}

function shopRerollCost(stage) {
  return Math.round((50 * Math.pow(1.5, stage - 1)) / 5) * 5;
}

function rollShopOffers(owned, count = 3) {
  const pool = SHOP_ITEMS.filter((item) => !item.special && (owned[item.id] || 0) < item.max);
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

/* One special offer per shop – none once a special is owned. */
function rollSpecialOffer(game) {
  if (!game || game.specialOwned) return null;
  const pool = SHOP_ITEMS.filter(
    (item) =>
      item.special &&
      (!item.ultimateOnly || game.isUltimate) &&
      (game.ownedItems[item.id] || 0) < item.max,
  );
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}
