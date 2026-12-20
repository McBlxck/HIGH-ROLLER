/* ============================================================
   HIGH ROLLER — leaderboard.js
   Global scoreboard backed by Supabase (REST + publishable key).
   RLS policies live in supabase/schema.sql:
     - everyone may read scores
     - everyone may insert a valid score
     - nobody may update or delete
   ============================================================ */

const SB_SESSION_KEY = 'highroller.player.v1';
const SB_CONFIG = window.HIGHROLLER_SUPABASE || {};
const SB_URL = String(SB_CONFIG.url || '').replace(/\/+$/, '');
const SB_KEY = SB_CONFIG.key || '';

function sbReadSession() {
  try {
    const raw = localStorage.getItem(SB_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function sbWriteSession(value) {
  try {
    if (value) localStorage.setItem(SB_SESSION_KEY, JSON.stringify(value));
    else localStorage.removeItem(SB_SESSION_KEY);
  } catch {
    /* storage unavailable */
  }
}

async function sbRequest(path, { method = 'GET', body = null, prefer = null, keepalive = false } = {}) {
  if (!SB_URL || !SB_KEY) throw new Error('Supabase is not configured.');
  const headers = {
    apikey: SB_KEY,
    Authorization: `Bearer ${SB_KEY}`,
  };
  if (body) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;

  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    keepalive,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const message = (data && data.message) || `Supabase error (${res.status})`;
    throw new Error(message);
  }
  return data;
}

/* Higher stakes win the tie on the same stage. */
const DIFFICULTY_RANK = { ultimate: 4, hard: 3, normal: 2, easy: 1 };

const Leaderboard = {
  get online() {
    return Boolean(SB_URL && SB_KEY);
  },

  getSession() {
    return sbReadSession();
  },

  setUser(username) {
    const session = { username, guest: false };
    sbWriteSession(session);
    return session;
  },

  playAsGuest() {
    const session = { username: 'Guest', guest: true };
    sbWriteSession(session);
    return session;
  },

  logout() {
    sbWriteSession(null);
  },

  /* Insert one score. Guests are never saved. */
  async submitScore(score, difficulty, duration = null) {
    const session = this.getSession();
    if (!session || session.guest) return null;
    const row = { username: session.username, score, difficulty };
    if (duration !== null) row.duration_seconds = duration;
    const rows = await sbRequest('scores', {
      method: 'POST',
      prefer: 'return=representation',
      body: [row],
    });
    return rows && rows[0];
  },

  /* Top scores, best run per player. difficulty: 'all' | 'easy' | 'normal' | 'hard' */
  async top(difficulty = 'all', limit = 20) {
    const params = new URLSearchParams({
      select: 'id,username,score,difficulty,duration_seconds,created_at',
      order: 'score.desc,duration_seconds.asc,created_at.asc',
      limit: '500',
    });
    if (difficulty !== 'all') params.set('difficulty', `eq.${difficulty}`);
    const rows = await sbRequest(`scores?${params.toString()}`);
    if (!Array.isArray(rows)) return [];

    /* keep only each player's best run (case-insensitive name) */
    const best = new Map();
    for (const row of rows) {
      /* One best entry per player and stake – all three can show up. */
      const key = `${row.username.toLowerCase()}::${row.difficulty}`;
      const current = best.get(key);
      if (!current || row.score > current.score) best.set(key, row);
    }

    return [...best.values()]
      .sort(
        (a, b) =>
          b.score - a.score ||
          (DIFFICULTY_RANK[b.difficulty] || 0) - (DIFFICULTY_RANK[a.difficulty] || 0) ||
          (a.duration_seconds == null ? Infinity : Number(a.duration_seconds)) -
            (b.duration_seconds == null ? Infinity : Number(b.duration_seconds)) ||
          new Date(a.created_at) - new Date(b.created_at),
      )
      .slice(0, limit);
  },

  /* Players who cleared an Ultimate Stake – names only, best run per player. */
  async ultimateGamblers(limit = 8) {
    const params = new URLSearchParams({
      select: 'username,score',
      difficulty: 'eq.ultimate',
      order: 'score.desc',
      limit: '200',
    });
    const rows = await sbRequest(`scores?${params.toString()}`);
    if (!Array.isArray(rows)) return [];
    const best = new Map();
    for (const row of rows) {
      const key = String(row.username).toLowerCase();
      const current = best.get(key);
      if (!current || row.score > current.score) best.set(key, row);
    }
    /* The table only knows the stage reached – reaching stage 10 means the stake was cleared. */
    return [...best.values()]
      .filter((row) => Number(row.score) >= STAKE_CLEAR_STAGE)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((row) => row.username);
  },

  /* Highest saved score for a player; used to avoid saving a run that is not a new personal best. */
  async bestFor(username, difficulty = null) {
    const params = new URLSearchParams({
      select: 'score',
      username: `eq.${username}`,
      order: 'score.desc',
      limit: '1',
    });
    if (difficulty) params.set('difficulty', `eq.${difficulty}`);
    const rows = await sbRequest(`scores?${params.toString()}`);
    if (!Array.isArray(rows) || !rows.length) return 0;
    return Number(rows[0].score);
  },

  /* Send feedback to the private feedback box (guests allowed). */
  async submitFeedback(message) {
    const session = this.getSession();
    const username = session && !session.guest ? session.username : 'Guest';
    const text = String(message).trim().slice(0, 1000);
    if (!text) throw new Error('Please write something first.');
    await sbRequest('feedback', {
      method: 'POST',
      body: [{ username, message: text }],
    });
    return true;
  },
};
