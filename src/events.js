/* ============================================================
   HIGH ROLLER — events.js
   House Events ("boss blinds"): every 3rd stage twists the rules.
   Data-driven definitions, rolled in Game.advanceStage().
   ============================================================ */

const HOUSE_EVENTS = [
  {
    id: 'tight_house',
    name: 'Tight House',
    desc: 'A tie counts as a wrong guess.',
  },
  {
    id: 'cold_deck',
    name: 'Cold Deck',
    desc: 'One random rank loses a copy.',
  },
  {
    id: 'greedy_house',
    name: 'Greedy House',
    desc: 'Ante is 50% higher this stage.',
  },
  {
    id: 'red_only',
    name: 'Red Only',
    desc: 'Only hearts and diamonds can win.',
  },
  {
    id: 'black_only',
    name: 'Black Only',
    desc: 'Only clubs and spades can win.',
  },
];

/* Pick a random house event, avoiding the given id when possible. */
function pickHouseEvent(excludeId = null) {
  const pool = HOUSE_EVENTS.filter((event) => event.id !== excludeId);
  const list = pool.length ? pool : HOUSE_EVENTS;
  return list[Math.floor(Math.random() * list.length)];
}
