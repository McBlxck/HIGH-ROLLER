/* ============================================================
   HIGH ROLLER — stats.js
   Persistent lifetime stats via localStorage.
   ============================================================ */

const STATS_KEY = 'highroller.stats.v1';

const DEFAULT_STATS = Object.freeze({
  playtime: 0,
  runs: 0,
  stagesCleared: 0,
  bestStage: 0,
  highestPot: 0,
  highestStreak: 0,
  biggestCashout: 0,
});

/* "1h 23m" / "12m 34s" / "42s" */
function formatPlaytime(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

const Stats = {
  data: { ...DEFAULT_STATS },
  /* Dev mode freezes stats without touching the stored values. */
  suspended: false,

  load() {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      this.data = { ...DEFAULT_STATS };
      Object.keys(DEFAULT_STATS).forEach((key) => {
        const value = Number(parsed[key]);
        if (Number.isFinite(value) && value >= 0) this.data[key] = value;
      });
    } catch {
      this.data = { ...DEFAULT_STATS };
    }
    return this.data;
  },

  save() {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(this.data));
    } catch {
      /* storage unavailable (private mode / file protocol quirks) */
    }
  },

  reset() {
    this.data = { ...DEFAULT_STATS };
    this.save();
    return this.data;
  },

  /* Seconds spent on the game screen. */
  addPlaytime(seconds) {
    if (this.suspended) return;
    this.data.playtime += Math.max(0, Number(seconds) || 0);
    this.save();
  },

  recordRun() {
    if (this.suspended) return;
    this.data.runs += 1;
    this.save();
  },

  recordStageClear(stage) {
    if (this.suspended) return;
    this.data.stagesCleared += 1;
    this.data.bestStage = Math.max(this.data.bestStage, Number(stage) || 0);
    this.save();
  },

  recordGuess(pot, streak) {
    if (this.suspended) return;
    this.data.highestPot = Math.max(this.data.highestPot, Math.round(Number(pot) || 0));
    this.data.highestStreak = Math.max(this.data.highestStreak, Number(streak) || 0);
    this.save();
  },

  recordCashout(amount) {
    if (this.suspended) return;
    this.data.biggestCashout = Math.max(this.data.biggestCashout, Math.round(Number(amount) || 0));
    this.save();
  },
};
