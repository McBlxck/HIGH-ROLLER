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
  { id: 'galaxy', name: 'Galaxy', price: 35, desc: 'An animated drifting starfield.' },
];

/* Every cleared stage gives the same amount of chips. */
function chipsForStage() {
  return 5;
}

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

  /* Buying a skin also equips it. */
  buy(id) {
    const skin = CARD_SKINS.find((s) => s.id === id);
    if (!skin || this.owned.includes(id) || this.chips < skin.price) return false;
    this.chips -= skin.price;
    this.owned.push(id);
    this.equipped = id;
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
