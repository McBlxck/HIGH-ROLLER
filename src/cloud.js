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

const Cloud = {
  session: null,
  applying: false,
  pushTimer: null,

  load() {
    try {
      this.session = JSON.parse(localStorage.getItem(CLOUD_SESSION_KEY)) || null;
    } catch {
      this.session = null;
    }
    return this.session;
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
    if (!this.session) return {};
    const rows = await sbRequest(
      `player_data?username_key=eq.${encodeURIComponent(this.session.key)}&select=data`,
    );
    return rows.length ? rows[0].data || {} : {};
  },

  /* Write pulled data into localStorage without triggering a push. */
  applyToLocal(data) {
    this.applying = true;
    try {
      for (const key of CLOUD_SYNC_KEYS) {
        if (data[key] === undefined) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(data[key]));
      }
    } finally {
      this.applying = false;
    }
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
    if (!this.session) return;
    clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(() => {
      this.push().catch(() => {});
    }, 800);
  },

  async push() {
    if (!this.session) return;
    await sbRequest(`player_data?username_key=eq.${encodeURIComponent(this.session.key)}`, {
      method: 'PATCH',
      prefer: 'return=minimal',
      body: { data: this.snapshot(), updated_at: new Date().toISOString() },
    });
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
