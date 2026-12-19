/* ============================================================
   HIGH ROLLER — cosmetics.js
   Card skins bought with chips (earned from cleared stages).
   ============================================================ */

const COSMETICS_KEY = 'highroller.cosmetics.v1';
const CHIP_PRICE = 20;

const CARD_SKINS = [
  { id: 'classic', name: 'Default', price: 0, desc: 'The original cream card.' },
  { id: 'gold', name: 'Gold', price: CHIP_PRICE, desc: 'Polished gold foil.' },
  { id: 'diamond', name: 'Diamond', price: CHIP_PRICE, desc: 'Ice-cold brilliance.' },
  { id: 'ruby', name: 'Ruby', price: CHIP_PRICE, desc: 'Deep red gemstone.' },
  { id: 'emerald', name: 'Emerald', price: CHIP_PRICE, desc: 'Rich green facets.' },
  { id: 'amethyst', name: 'Amethyst', price: CHIP_PRICE, desc: 'Royal purple shimmer.' },
  { id: 'sapphire', name: 'Sapphire', price: CHIP_PRICE, desc: 'Midnight blue gloss.' },
  { id: 'galaxy', name: 'Galaxy', price: CHIP_PRICE, desc: 'An animated drifting starfield.' },
  /* Deck rewards: unlocked by clearing all three stakes of a deck – never sold. */
  { id: 'noir', name: 'Noir', price: 0, deckReward: 'parlor', desc: 'Standard Deck reward – ink black with soft white print.' },
  { id: 'velvet', name: 'Velvet Vault', price: 0, deckReward: 'collector', desc: 'The Collector reward – deep velvet red with gold trim.' },
  { id: 'sands', name: 'Sands of Time', price: 0, deckReward: 'hourglass', desc: 'The Hourglass reward – warm sand and amber ink.' },
  { id: 'phantom', name: 'Phantom', price: 0, deckReward: 'haunted', desc: 'The Haunted House reward – a ghostly mint glow.' },
  { id: 'allin', name: 'All In', price: 0, ultimateReward: true, desc: 'Ultimate Stake reward – clear any Ultimate Stake to unlock.' },
];

const Cosmetics = {
  chips: 0,
  owned: ['classic'],
  equipped: 'classic',

  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(COSMETICS_KEY) || '{}');
      this.chips = Math.max(0, Number(raw.chips) || 0);
      this.owned = Array.isArray(raw.owned)
        ? raw.owned.filter((id) => CARD_SKINS.some((s) => s.id === id))
        : [];
      if (!this.owned.includes('classic')) this.owned.push('classic');
      this.equipped =
        CARD_SKINS.some((s) => s.id === raw.equipped) && this.owned.includes(raw.equipped)
          ? raw.equipped
          : 'classic';
    } catch {
      this.chips = 0;
      this.owned = ['classic'];
      this.equipped = 'classic';
    }
  },

  save() {
    try {
      localStorage.setItem(
        COSMETICS_KEY,
        JSON.stringify({ chips: this.chips, owned: this.owned, equipped: this.equipped }),
      );
    } catch {
      /* storage unavailable */
    }
  },

  addChips(amount) {
    this.chips += Math.max(0, Math.round(Number(amount) || 0));
    this.save();
  },

  /* Buying a skin also equips it. Deck rewards can never be bought. */
  buy(id) {
    const skin = CARD_SKINS.find((s) => s.id === id);
    if (!skin || skin.deckReward || skin.ultimateReward || this.owned.includes(id) || this.chips < skin.price) return false;
    this.chips -= skin.price;
    this.owned.push(id);
    this.equipped = id;
    this.save();
    return true;
  },

  /* Unlock a deck-reward skin (called when a deck is fully completed). */
  grant(id) {
    const skin = CARD_SKINS.find((s) => s.id === id);
    if (!skin || this.owned.includes(id)) return false;
    this.owned.push(id);
    this.save();
    return true;
  },

  equip(id) {
    if (!this.owned.includes(id)) return false;
    this.equipped = id;
    this.save();
    return true;
  },
};

Cosmetics.load();
