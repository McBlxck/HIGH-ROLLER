/* ============================================================
   HIGH ROLLER — settings.js
   Persistent settings via localStorage.
   ============================================================ */

const SETTINGS_KEY = 'highroller.settings.v1';
const SETTINGS_VERSION = 2;

const DEFAULT_SETTINGS = Object.freeze({
  master: 0.8,
  music: 0.45,
  sfx: 0.8,
  muted: false,
  scale: 'auto',
  crt: true,
  shake: true,
  dev: false,
  lang: 'en',
});

function currentZoom(settings) {
  if (settings.scale !== 'auto') return Number(settings.scale) || 1;
  const z = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  return Math.max(0.75, Math.min(1.25, z));
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    /* migrate: CRT is on by default since v2 */
    if ((parsed.version ?? 1) < SETTINGS_VERSION) {
      parsed.crt = DEFAULT_SETTINGS.crt;
      parsed.version = SETTINGS_VERSION;
      saveSettings(parsed);
    }
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings, version: SETTINGS_VERSION }));
  } catch {
    /* storage unavailable (private mode / file protocol quirks) */
  }
}

function applySettings(settings) {
  document.documentElement.style.setProperty('--ui-zoom', String(currentZoom(settings)));
  document.body.classList.toggle('crt', Boolean(settings.crt));
  document.body.classList.toggle('no-shake', !settings.shake);
}
