/* ============================================================
   HIGH ROLLER — update-check.js
   Asks Supabase for the latest released version and shows a
   hint in the main menu when this page is out of date.
   The latest version lives in public.app_meta (supabase/app-version.sql).
   ============================================================ */

const UPDATE_CHECK_INTERVAL = 5 * 60 * 1000;

/* "0.46" -> [0, 46, 0], "0.45.5" -> [0, 45, 5] */
function parseVersion(text) {
  const match = String(text || '').match(/(\d+)\.(\d+)(?:\.(\d+))?/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3] || 0)];
}

function compareVersions(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

const UpdateCheck = {
  currentRaw: '',

  versionLabel() {
    const el = document.getElementById('menu-version');
    const match = el ? el.textContent.match(/\d+\.\d+(?:\.\d+)?/) : null;
    return match ? match[0] : '';
  },

  banner() {
    return document.getElementById('update-banner');
  },

  /* Query the latest released version from Supabase. Fails silently. */
  async check() {
    if (typeof sbRequest !== 'function' || !Leaderboard.online) return;
    const current = parseVersion(this.versionLabel());
    if (!current) return;

    let rows;
    try {
      rows = await sbRequest('app_meta?select=latest_version&id=eq.1');
    } catch {
      /* Table missing or offline – never bother the player with it. */
      return;
    }
    const latestRaw = Array.isArray(rows) && rows.length ? String(rows[0].latest_version || '') : '';
    const latest = parseVersion(latestRaw);
    if (!latest) return;

    if (compareVersions(latest, current) > 0) this.show(latestRaw);
    else this.hide();
  },

  show(latestRaw) {
    const banner = this.banner();
    if (!banner) return;
    const versions = banner.querySelector('.update-versions');
    if (versions) versions.textContent = `${this.versionLabel()} → ${latestRaw}`;
    banner.classList.remove('hidden');
  },

  hide() {
    const banner = this.banner();
    if (banner) banner.classList.add('hidden');
  },

  /* Closest thing to Ctrl + F5 from a button: a reload with a cache-busting URL.
     Browsers do not let a page force a hard reload, so the query is the trick
     (it only works over http/https – file:// falls back to a normal reload). */
  refresh() {
    if (/^https?:$/.test(location.protocol)) {
      const url = new URL(location.href);
      url.searchParams.set('refresh', String(Date.now()));
      location.replace(url.toString());
    } else {
      location.reload();
    }
  },

  start() {
    const btn = document.getElementById('btn-update-refresh');
    if (btn) btn.addEventListener('click', () => this.refresh());
    this.check();
    setInterval(() => this.check(), UPDATE_CHECK_INTERVAL);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.check();
    });
  },
};

UpdateCheck.start();
