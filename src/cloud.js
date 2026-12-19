/* ============================================================
   HIGH ROLLER — cloud.js
   Player accounts + progress stored in Supabase.

   Deliberately open (friends-only): passwords are plain text and
   RLS lets the anon key do everything. No security guarantees.
   ============================================================ */

const CLOUD_SESSION_KEY = 'highroller.cloud.v1';
const CLOUD_SYNC_KEYS = [
  'highroller.achievements.v1',
  'highroller.cosmetics.v1',
  'highroller.stats.v1',
  'highroller.decks.v1',
];

function readLocal(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/*
 * Merge one synced key from the cloud and the local save.
 * A pull must never undo progress that has not reached the cloud yet:
 * unlocks (completed stakes, achievements, owned skins) are unions,
 * counters keep the higher value.
 */
function mergeProgress(key, cloud, local) {
  if (cloud === undefined) return local;
  if (local === undefined) return cloud;

  if (key === 'highroller.decks.v1') {
    const out = {};
    for (const deck of new Set([...Object.keys(cloud || {}), ...Object.keys(local || {})])) {
      out[deck] = { ...(cloud?.[deck] || {}), ...(local?.[deck] || {}) };
    }
    return out;
  }

  if (key === 'highroller.achievements.v1') {
    const out = { ...(cloud || {}) };
    for (const [id, at] of Object.entries(local || {})) {
      if (!out[id] || (at && at < out[id])) out[id] = at;
    }
    return out;
  }

  if (key === 'highroller.stats.v1') {
    const out = { ...(cloud || {}) };
    for (const [field, value] of Object.entries(local || {})) {
      out[field] = Math.max(Number(out[field]) || 0, Number(value) || 0);
    }
    return out;
  }

  if (key === 'highroller.cosmetics.v1') {
    const owned = [...new Set([...(cloud?.owned || []), ...(local?.owned || [])])];
    const equipped =
      local?.equipped && owned.includes(local.equipped) ? local.equipped : cloud?.equipped || 'classic';
    return {
      chips: Math.max(Number(cloud?.chips) || 0, Number(local?.chips) || 0),
      owned,
      equipped,
    };
  }

  return local;
}

const Cloud = {
  session: null,
  applying: false,
  pushTimer: null,
  /* True while the active leaderboard session is a guest: never touch the cloud. */
  localOnly: false,

  get active() {
    return Boolean(this.session) && !this.localOnly;
  },

  load() {
    try {
      this.session = JSON.parse(localStorage.getItem(CLOUD_SESSION_KEY)) || null;
    } catch {
      this.session = null;
    }
    this.normalizeSession();
    return this.session;
  },

  /* Older saved sessions may miss the key – derive it from the username. */
  normalizeSession() {
    const session = this.session;
    if (!session || session.key) return session;
    const key = String(session.username || '').toLowerCase();
    if (!key) return session;
    session.key = key;
    this.setSession(session);
    return session;
  },

  setSession(session) {
    this.session = session;
    if (session) localStorage.setItem(CLOUD_SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(CLOUD_SESSION_KEY);
  },

  async register(username, password) {
    const key = username.toLowerCase();
    const existing = await sbRequest(`players?username_key=eq.${encodeURIComponent(key)}&select=username_key`);
    if (existing.length) throw new Error('That name is already taken.');
    await sbRequest('players', {
      method: 'POST',
      prefer: 'return=minimal',
      body: [{ username_key: key, username, password }],
    });
    await sbRequest('player_data', {
      method: 'POST',
      prefer: 'return=minimal',
      body: [{ username_key: key, data: {} }],
    });
    const session = { username, key };
    this.setSession(session);
    return session;
  },

  async login(username, password) {
    const key = username.toLowerCase();
    const rows = await sbRequest(
      `players?username_key=eq.${encodeURIComponent(key)}&select=username,password`,
    );
    if (!rows.length) throw new Error('No account with that name.');
    if (rows[0].password !== password) throw new Error('Wrong password.');
    const session = { username: rows[0].username, key };
    this.setSession(session);
    return session;
  },

  logout() {
    this.setSession(null);
  },

  async pull() {
    const session = this.normalizeSession();
    if (!this.active || !session || !session.key) return {};
    const rows = await sbRequest(
      `player_data?username_key=eq.${encodeURIComponent(session.key)}&select=data`,
    );
    return rows.length ? rows[0].data || {} : {};
  },

  /*
   * Merge pulled data into localStorage without triggering a push.
   * Cloud values are merged with the local save – local progress is never dropped.
   */
  applyToLocal(data) {
    this.applying = true;
    try {
      for (const key of CLOUD_SYNC_KEYS) {
        if (data[key] === undefined) continue;
        localStorage.setItem(key, JSON.stringify(mergeProgress(key, data[key], readLocal(key))));
      }
    } finally {
      this.applying = false;
    }
  },

  /*
   * Pull, merge down, then upload anything the cloud is missing.
   * Returns the pulled cloud data.
   */
  async sync() {
    if (!this.active) return {};
    const data = await this.pull();
    this.applyToLocal(data);
    const local = this.snapshot();
    const cloudOutdated = CLOUD_SYNC_KEYS.some(
      (key) => local[key] !== undefined && JSON.stringify(local[key]) !== JSON.stringify(data[key]),
    );
    if (cloudOutdated) {
      try {
        await this.push();
      } catch {
        /* push() already logged a warning */
      }
    }
    return data;
  },

  snapshot() {
    const data = {};
    for (const key of CLOUD_SYNC_KEYS) {
      const raw = localStorage.getItem(key);
      if (raw === null) continue;
      try {
        data[key] = JSON.parse(raw);
      } catch {
        /* skip broken entries */
      }
    }
    return data;
  },

  schedulePush() {
    if (!this.active) return;
    clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(() => {
      this.pushTimer = null;
      this.push().catch(() => {});
    }, 800);
  },

  /* Upsert: works even when the player_data row does not exist yet. */
  async push({ keepalive = false } = {}) {
    const session = this.normalizeSession();
    if (!this.active || !session || !session.key) return;
    try {
      await sbRequest('player_data', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=minimal',
        body: {
          username_key: session.key,
          data: this.snapshot(),
          updated_at: new Date().toISOString(),
        },
        keepalive,
      });
    } catch (err) {
      console.warn('Cloud progress could not be saved:', err);
      throw err;
    }
  },

  /* Send a pending debounced push right away (page hide / tab switch). */
  flush() {
    if (!this.pushTimer) return;
    clearTimeout(this.pushTimer);
    this.pushTimer = null;
    this.push({ keepalive: true }).catch(() => {});
  },

  /* Wipes every player's progress (accounts and the leaderboard survive). */
  async resetAll() {
    await sbRequest('player_data?username_key=not.is.null', {
      method: 'DELETE',
      prefer: 'return=minimal',
    });
  },
};

Cloud.load();

/* Mirror local saves to Supabase while a player is logged in. */
const cloudSetItem = localStorage.setItem.bind(localStorage);
try {
  localStorage.setItem = (key, value) => {
    cloudSetItem(key, value);
    if (!Cloud.applying && CLOUD_SYNC_KEYS.includes(key)) Cloud.schedulePush();
  };
} catch {
  /* some browsers refuse patching Storage – cloud sync then only pushes on login */
}

/* Do not lose the last 800 ms of progress when the page is left. */
window.addEventListener('pagehide', () => Cloud.flush());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) Cloud.flush();
});
