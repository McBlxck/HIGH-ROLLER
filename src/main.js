/* ============================================================
   HIGH ROLLER — main.js
   Wiring: screens, settings, game loop, input.
   ============================================================ */

(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
  const formatMult = (m) => {
    if (m >= 10) return String(Math.round(m));
    return Number.isInteger(m) ? String(m) : m.toFixed(1);
  };

  /* ---------------------------------------------------------- */
  const audio = new AudioEngine();
  const settings = loadSettings();
  audio.setVolumes(settings);
  applySettings(settings);

  const els = {
    screens: $$('.screen'),
    menuButtons: $('#menu-buttons'),
    difficultyPanel: $('#difficulty-panel'),
    difficultyList: $('#difficulty-list'),
    table: $('#table'),
    cardStage: $('#card-stage'),
    topCardSlot: $('#top-card-slot'),
    bankroll: $('#hud-bankroll'),
    ante: $('#hud-ante'),
    pot: $('#hud-pot'),
    quotaText: $('#hud-quota-text'),
    quotaFill: $('#quota-fill'),
    deckCount: $('#deck-count'),
    streakLabel: $('#streak-label'),
    multBadge: $('#mult-badge'),
    btnHigher: $('#btn-higher'),
    btnLower: $('#btn-lower'),
    previewPass: $('#preview-pass'),
    timerRow: $('#timer-row'),
    timerFill: $('#timer-fill'),
    timerText: $('#timer-text'),
    stage: $('#hud-stage'),
    inventory: $('#inventory'),
    buffRow: $('#buff-row'),
    peekCard: $('#peek-card'),
    shopConsumables: $('#shop-consumables'),
    bigWinFx: $('#big-win-fx'),
    deckTitle: $('#deck-title'),
    deckSub: $('#deck-sub'),
    deckGrid: $('#deck-grid'),
    accountChip: $('#account-chip'),
    accountName: $('#account-name'),
    authOverlay: $('#overlay-auth'),
    authUsername: $('#auth-username'),
    authError: $('#auth-error'),
    leaderboardList: $('#leaderboard-list'),
    leaderboardNote: $('#leaderboard-note'),
    achievementsGrid: $('#achievements-grid'),
    achievementsProgress: $('#achievements-progress'),
    changelogList: $('#changelog-list'),
    feedbackOverlay: $('#overlay-feedback'),
    overlays: {
      pause: $('#overlay-pause'),
      stageClear: $('#overlay-stage-clear'),
      lose: $('#overlay-lose'),
      deck: $('#overlay-deck'),
      howto: $('#overlay-howto'),
    },
  };

  let game = null;
  let locked = false;
  let paused = false;
  let settingsReturn = 'menu';
  let runId = 0;
  let hypeLevel = 0;
  let emberTimer = null;
  let bigWinTimeout = null;
  let shopOffers = [];
  let shopSold = new Set();
  let consumableOffers = [];
  let consumableSold = new Set();
  let deckViewMode = 'view';
  let deckViewBurnSlot = null;

  const DECISION_SECONDS = 5;
  let timerRaf = null;
  let timerDeadline = 0;
  let timerActive = false;
  let timerLastFrame = 0;
  let timerLastTick = DECISION_SECONDS;

  const HYPE_TIERS = [
    { min: 2, level: 1, label: null },
    { min: 4, level: 2, label: 'HOT!' },
    { min: 6, level: 3, label: 'ON FIRE!' },
    { min: 8, level: 4, label: 'UNSTOPPABLE!' },
  ];

  /* ============================================================
     Screens & overlays
     ============================================================ */
  function showScreen(id) {
    els.screens.forEach((s) => s.classList.toggle('is-active', s.id === id));
  }

  function hideOverlays() {
    Object.values(els.overlays).forEach((o) => o.classList.add('hidden'));
  }

  function anyOverlayOpen() {
    return Object.values(els.overlays).some((o) => !o.classList.contains('hidden'));
  }

  function goMenu() {
    game = null;
    paused = false;
    setLocked(false);
    setHype(0);
    stopDecisionTimer();
    hideOverlays();
    showScreen('screen-menu');
    els.difficultyPanel.classList.add('hidden');
    els.menuButtons.classList.remove('hidden');
  }

  /* ============================================================
     Main menu
     ============================================================ */
  function renderDifficulties() {
    els.difficultyList.innerHTML = '';
    Object.values(DIFFICULTIES).forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `difficulty-card diff-${d.key}`;
      btn.innerHTML = `
        <span class="diff-name">${d.label}</span>
        <span class="diff-tagline">${d.tagline}</span>
        <span class="diff-stats">
          <span>ANTE<strong>${money(d.ante)}</strong></span>
          <span>QUOTA<strong>${money(d.quota)}</strong></span>
        </span>`;
      btn.addEventListener('click', () => {
        audio.click();
        startRun(d.key);
      });
      els.difficultyList.append(btn);
    });
  }

  $('#btn-play').addEventListener('click', () => {
    audio.click();
    els.menuButtons.classList.add('hidden');
    els.difficultyPanel.classList.remove('hidden');
  });

  $('#btn-difficulty-back').addEventListener('click', () => {
    audio.click();
    els.difficultyPanel.classList.add('hidden');
    els.menuButtons.classList.remove('hidden');
  });

  $('#btn-settings').addEventListener('click', () => {
    audio.click();
    openSettings('menu');
  });

  /* ============================================================
     Settings
     ============================================================ */
  const volumeKeys = ['master', 'music', 'sfx'];

  function setToggle(el, on) {
    el.setAttribute('aria-checked', String(Boolean(on)));
  }

  function syncSettingsUI() {
    volumeKeys.forEach((key) => {
      const input = $(`#set-${key}`);
      input.value = Math.round(settings[key] * 100);
      $(`#out-${key}`).textContent = `${input.value}%`;
    });
    setToggle($('#set-muted'), settings.muted);
    setToggle($('#set-crt'), settings.crt);
    setToggle($('#set-shake'), settings.shake);
    setToggle($('#set-fullscreen'), Boolean(document.fullscreenElement));
    $('#set-scale').value = settings.scale;
  }

  volumeKeys.forEach((key) => {
    const input = $(`#set-${key}`);
    input.addEventListener('input', () => {
      settings[key] = Number(input.value) / 100;
      $(`#out-${key}`).textContent = `${input.value}%`;
      audio.setVolumes(settings);
      saveSettings(settings);
    });
  });

  $('#set-muted').addEventListener('click', () => {
    settings.muted = !settings.muted;
    setToggle($('#set-muted'), settings.muted);
    audio.setVolumes(settings);
    saveSettings(settings);
    audio.click();
  });

  $('#set-crt').addEventListener('click', () => {
    settings.crt = !settings.crt;
    setToggle($('#set-crt'), settings.crt);
    applySettings(settings);
    saveSettings(settings);
    audio.click();
  });

  $('#set-shake').addEventListener('click', () => {
    settings.shake = !settings.shake;
    setToggle($('#set-shake'), settings.shake);
    applySettings(settings);
    saveSettings(settings);
    audio.click();
  });

  $('#set-fullscreen').addEventListener('click', async () => {
    audio.click();
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      /* fullscreen not allowed */
    }
  });

  document.addEventListener('fullscreenchange', () => {
    setToggle($('#set-fullscreen'), Boolean(document.fullscreenElement));
  });

  $('#set-scale').addEventListener('change', (e) => {
    settings.scale = e.target.value;
    applySettings(settings);
    saveSettings(settings);
  });

  $('#btn-reset-settings').addEventListener('click', () => {
    Object.assign(settings, DEFAULT_SETTINGS);
    saveSettings(settings);
    applySettings(settings);
    audio.setVolumes(settings);
    syncSettingsUI();
    audio.click();
  });

  window.addEventListener('resize', () => {
    if (settings.scale === 'auto') applySettings(settings);
  });

  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.tab').forEach((t) => t.classList.toggle('is-active', t === tab));
      $$('.settings-panel').forEach((p) => {
        p.classList.toggle('is-active', p.dataset.panel === tab.dataset.tab);
      });
      audio.click();
    });
  });

  function openSettings(returnTo) {
    settingsReturn = returnTo;
    syncSettingsUI();
    showScreen('screen-settings');
  }

  $('#btn-settings-back').addEventListener('click', () => {
    audio.click();
    if (settingsReturn === 'pause') {
      showScreen('screen-game');
      els.overlays.pause.classList.remove('hidden');
    } else {
      showScreen('screen-menu');
    }
  });

  /* ============================================================
     Accounts & leaderboard
     ============================================================ */
  let session = Leaderboard.getSession();
  let boardFilter = 'all';

  const escapeHtml = (str) =>
    String(str).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );

  function updateAccountChip() {
    els.accountName.textContent = session ? (session.guest ? 'GUEST' : session.username) : 'GUEST';
    els.accountChip.classList.toggle('is-guest', !session || Boolean(session.guest));
  }

  function showAuth() {
    els.authError.textContent = '';
    els.authUsername.value = session && !session.guest ? session.username : '';
    els.authOverlay.classList.remove('hidden');
    setTimeout(() => els.authUsername.focus(), 60);
  }

  function hideAuth() {
    els.authOverlay.classList.add('hidden');
  }

  function validateName(username) {
    if (!/^[A-Za-z0-9_]{2,16}$/.test(username)) return 'Name: 2–16 letters, numbers or underscore.';
    return null;
  }

  function startWithName() {
    els.authError.textContent = '';
    const username = els.authUsername.value.trim();
    const problem = validateName(username);
    if (problem) {
      els.authError.textContent = problem;
      return;
    }
    session = Leaderboard.setUser(username);
    updateAccountChip();
    hideAuth();
    audio.cashout();
  }

  $('#btn-name-play').addEventListener('click', startWithName);

  $('#btn-guest').addEventListener('click', () => {
    session = Leaderboard.playAsGuest();
    updateAccountChip();
    hideAuth();
    audio.click();
  });

  $('#btn-logout').addEventListener('click', () => {
    Leaderboard.logout();
    session = null;
    updateAccountChip();
    showAuth();
  });

  els.authUsername.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startWithName();
  });

  async function renderLeaderboard(filter = 'all') {
    els.leaderboardList.innerHTML = '<li class="leaderboard-empty">Loading…</li>';
    try {
      const rows = await Leaderboard.top(filter, 20);
      if (!rows.length) {
        els.leaderboardList.innerHTML = '<li class="leaderboard-empty">No scores yet – go make history.</li>';
      } else {
        els.leaderboardList.innerHTML = rows
          .map(
            (row, i) => `
            <li class="leaderboard-row${session && row.username === session.username ? ' is-you' : ''}">
              <span class="lb-rank">${i + 1}</span>
              <span class="lb-name">${escapeHtml(row.username)}</span>
              <span class="lb-diff ${escapeHtml(row.difficulty)}">${escapeHtml(String(row.difficulty).toUpperCase())}</span>
              <span class="lb-score">${money(row.score)}</span>
            </li>`,
          )
          .join('');
      }
      els.leaderboardNote.textContent = Leaderboard.online
        ? 'Global leaderboard · one best run per player.'
        : 'Supabase is not configured.';
    } catch (err) {
      els.leaderboardList.innerHTML = `<li class="leaderboard-empty">Could not load scores: ${escapeHtml(err.message)}</li>`;
    }
  }

  $('#btn-leaderboard').addEventListener('click', () => {
    audio.click();
    showScreen('screen-leaderboard');
    $$('#screen-leaderboard .tab').forEach((t, i) => t.classList.toggle('is-active', i === 0));
    boardFilter = 'all';
    renderLeaderboard(boardFilter);
  });

  $$('#screen-leaderboard .tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('#screen-leaderboard .tab').forEach((t) => t.classList.toggle('is-active', t === tab));
      boardFilter = tab.dataset.board;
      renderLeaderboard(boardFilter);
      audio.click();
    });
  });

  $('#btn-leaderboard-back').addEventListener('click', () => {
    audio.click();
    showScreen('screen-menu');
  });

  /* ---------- achievements ---------- */
  function renderAchievements() {
    const unlocked = Achievements.unlocked();
    els.achievementsGrid.innerHTML = Achievements.list
      .map(
        (a) => `
        <div class="achievement ${unlocked[a.id] ? 'is-unlocked' : 'is-locked'}">
          <div class="achievement-icon">${a.icon}</div>
          <div class="achievement-body">
            <div class="achievement-title">${a.title}</div>
            <div class="achievement-desc">${a.desc}</div>
          </div>
          <div class="achievement-state">${unlocked[a.id] ? 'UNLOCKED' : 'LOCKED'}</div>
        </div>`,
      )
      .join('');
    const count = Achievements.list.filter((a) => unlocked[a.id]).length;
    els.achievementsProgress.textContent = `${count} / ${Achievements.list.length} unlocked`;
  }

  $('#btn-achievements').addEventListener('click', () => {
    audio.click();
    renderAchievements();
    showScreen('screen-achievements');
  });

  $('#btn-achievements-back').addEventListener('click', () => {
    audio.click();
    showScreen('screen-menu');
  });

  /* ---------- changelog ---------- */
  function renderChangelog() {
    els.changelogList.innerHTML = CHANGELOG.map(
      (entry, i) => `
        <div class="changelog-entry ${i === 0 ? 'is-current' : ''}">
          <div class="changelog-head">
            <span class="changelog-version">V ${escapeHtml(entry.version)}</span>
            ${i === 0 ? '<span class="changelog-current">CURRENT</span>' : ''}
          </div>
          <ul class="changelog-changes">
            ${entry.changes.map((change) => `<li>${escapeHtml(change)}</li>`).join('')}
          </ul>
        </div>`,
    ).join('');
  }

  $('#btn-changelog').addEventListener('click', () => {
    audio.click();
    renderChangelog();
    showScreen('screen-changelog');
  });

  $('#btn-changelog-back').addEventListener('click', () => {
    audio.click();
    showScreen('screen-menu');
  });

  function notifyAchievements(defs) {
    defs.forEach((def, i) => {
      setTimeout(() => {
        toast(`ACHIEVEMENT · ${def.title}`, 'achievement', 2600);
        audio.achievement();
      }, i * 500);
    });
  }

  function checkRunAchievements() {
    if (!game) return;
    const ids = [];
    if (game.streak >= 5) ids.push('streak_5');
    if (game.streak >= 10) ids.push('streak_10');
    if (game.streak >= 15) ids.push('streak_15');
    if (game.streak >= 50) ids.push('streak_50');
    if (game.peakPot >= 2000) ids.push('pot_2000');
    if (game.bankroll >= game.quota && game.stageCashouts === 1) ids.push(`single_${game.difficulty.key}`);
    const fresh = Achievements.unlock(ids);
    if (fresh.length) notifyAchievements(fresh);
  }

  function setScoreStatus(text) {
    $('#lose-score-status').textContent = text;
  }

  async function submitRunScore() {
    if (!game) return;
    const score = Math.round(game.peakBankroll);
    const difficulty = game.difficulty.key;
    if (!session || session.guest) {
      setScoreStatus('Guest run – score not saved.');
      return;
    }
    setScoreStatus('Saving score…');
    try {
      await Leaderboard.submitScore(score, difficulty);
      setScoreStatus(`Score ${money(score)} saved as ${session.username}.`);
      if ($('#screen-leaderboard').classList.contains('is-active')) {
        renderLeaderboard(boardFilter);
      }
    } catch (err) {
      setScoreStatus(`Score not saved: ${err.message}`);
    }
  }

  /* ---------- feedback ---------- */
  function openFeedback() {
    $('#feedback-text').value = '';
    const status = $('#feedback-status');
    status.textContent = '';
    status.classList.remove('is-success');
    els.feedbackOverlay.classList.remove('hidden');
    setTimeout(() => $('#feedback-text').focus(), 60);
  }

  function closeFeedback() {
    els.feedbackOverlay.classList.add('hidden');
  }

  $('#btn-feedback-menu').addEventListener('click', openFeedback);
  $('#btn-feedback-pause').addEventListener('click', openFeedback);
  $('#btn-feedback-close').addEventListener('click', closeFeedback);

  /* ---------- how to play ---------- */
  function openHowTo() {
    els.overlays.howto.classList.remove('hidden');
  }

  function closeHowTo() {
    els.overlays.howto.classList.add('hidden');
  }

  $('#btn-howto-menu').addEventListener('click', () => {
    audio.click();
    openHowTo();
  });

  $('#btn-howto-pause').addEventListener('click', () => {
    audio.click();
    openHowTo();
  });

  $('#btn-howto-close').addEventListener('click', () => {
    audio.click();
    closeHowTo();
  });

  $('#btn-feedback-send').addEventListener('click', async () => {
    const text = $('#feedback-text').value.trim();
    const status = $('#feedback-status');
    const sendBtn = $('#btn-feedback-send');
    if (!text) {
      status.textContent = 'Please write something first.';
      status.classList.remove('is-success');
      return;
    }
    sendBtn.disabled = true;
    status.textContent = 'Sending…';
    status.classList.remove('is-success');
    try {
      await Leaderboard.submitFeedback(text);
      status.textContent = 'Thanks! Your feedback was sent.';
      status.classList.add('is-success');
      audio.cashout();
      setTimeout(closeFeedback, 900);
    } catch (err) {
      status.textContent = `Could not send feedback: ${err.message}`;
      audio.wrong();
    } finally {
      sendBtn.disabled = false;
    }
  });

  /* ============================================================
     Game
     ============================================================ */
  function startRun(difficultyKey) {
    runId += 1;
    document.querySelectorAll('.flip-wrap, .gain-popup').forEach((el) => el.remove());
    game = new Game(difficultyKey, new Deck());
    window.__game = game; /* debug hook */
    window.__debug = {
      refresh: () => {
        updateHud();
        updateStreak(false);
        updatePreviews();
      },
      inventory: () => {
        renderInventory();
        renderBuffs();
      },
    };
    setLocked(false);
    paused = false;
    shopOffers = [];
    shopSold = new Set();
    hideOverlays();
    setScoreStatus('');
    updateHud();
    updateStreak(false);
    showScreen('screen-game');
    startRound();
  }

  function startRound() {
    if (!game) return false;
    els.topCardSlot.innerHTML = '';
    const res = game.startRound();
    if (!res.ok) {
      showLose();
      return false;
    }
    els.topCardSlot.append(cardElement(res.card));
    updateHud();
    updateStreak(false);
    updatePreviews();
    clearPeek();
    renderInventory();
    renderBuffs();
    startDecisionTimer();
    return true;
  }

  function updateHud() {
    if (!game) return;
    els.stage.textContent = String(game.stage);
    els.bankroll.textContent = money(game.bankroll);
    els.ante.textContent = money(game.ante);
    els.pot.textContent = money(game.pot);
    els.quotaText.textContent = `${money(game.bankroll)} / ${money(game.quota)}`;
    const pct = Math.min(100, (game.bankroll / game.quota) * 100);
    els.quotaFill.style.width = `${pct}%`;
    els.deckCount.textContent = String(game.deck.remaining);
    els.previewPass.textContent = money(game.pot);
  }

  function updatePreviews() {
    if (!game) return;
    [
      ['higher', els.btnHigher],
      ['lower', els.btnLower],
    ].forEach(([direction, btn]) => {
      btn.disabled = !game.preview(direction).possible;
    });
  }

  function setHype(level) {
    els.table.classList.remove('hype-1', 'hype-2', 'hype-3', 'hype-4');
    if (level > 0) els.table.classList.add(`hype-${level}`);
    hypeLevel = level;

    if (level >= 3 && !emberTimer) {
      emberTimer = setInterval(() => {
        if (!paused && !anyOverlayOpen()) emberBurst(3);
      }, 450);
    } else if (level < 3 && emberTimer) {
      clearInterval(emberTimer);
      emberTimer = null;
    }
  }

  function showHypePopup(text) {
    const el = document.createElement('div');
    el.className = 'hype-popup';
    el.textContent = text;
    els.table.append(el);
    setTimeout(() => el.remove(), 1250);
  }

  function thumpTable() {
    els.table.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.012)' }, { transform: 'scale(1)' }],
      { duration: 280, easing: 'ease-out' },
    );
  }

  /* Big cashout (> $500): gold flash, coin rain and jackpot sound. */
  function bigWinCelebration(amount) {
    audio.jackpot();
    thumpTable();
    coinRain(70);
    confettiBurst(50);
    const btnRect = $('#btn-pass').getBoundingClientRect();
    coinBurst(btnRect.left + btnRect.width / 2, btnRect.top, 40);

    const fx = els.bigWinFx;
    fx.querySelector('.big-win-amount').textContent = money(amount);
    fx.classList.remove('hidden', 'play');
    void fx.offsetWidth;
    fx.classList.add('play');
    clearTimeout(bigWinTimeout);
    bigWinTimeout = setTimeout(() => fx.classList.add('hidden'), 1900);
  }

  function updateStreak(pulse) {
    if (!game) return;
    els.streakLabel.textContent = `STREAK ${game.streak}`;
    els.multBadge.textContent = `×${formatMult(game.multiplier)}`;
    if (pulse) {
      els.multBadge.animate(
        [
          { transform: 'rotate(-3deg) scale(1)' },
          { transform: 'rotate(-3deg) scale(1.35)' },
          { transform: 'rotate(-3deg) scale(1)' },
        ],
        { duration: 400, easing: 'ease' },
      );
    }

    let tier = null;
    for (const t of HYPE_TIERS) if (game.streak >= t.min) tier = t;
    const level = tier ? tier.level : 0;
    const leveledUp = level > hypeLevel;
    setHype(level);

    if (leveledUp) {
      if (tier && tier.label) showHypePopup(tier.label);
      emberBurst(level * 14);
      thumpTable();
    } else if (pulse && level >= 2) {
      emberBurst(level * 5);
    }
  }

  function setLocked(value) {
    locked = value;
    els.table.classList.toggle('is-locked', value);
  }

  function shakeTable() {
    if (!settings.shake) return;
    els.table.classList.remove('shake');
    void els.table.offsetWidth;
    els.table.classList.add('shake');
  }

  /* ============================================================
     Decision timer (5s per card)
     ============================================================ */
  function startDecisionTimer() {
    if (!game || !game.roundActive) return;
    stopDecisionTimer();
    timerActive = true;
    timerLastTick = DECISION_SECONDS;
    timerDeadline = performance.now() + DECISION_SECONDS * 1000;
    timerLastFrame = performance.now();
    els.timerRow.classList.add('is-running');
    timerRaf = requestAnimationFrame(tickTimer);
  }

  function stopDecisionTimer() {
    timerActive = false;
    if (timerRaf) cancelAnimationFrame(timerRaf);
    timerRaf = null;
    els.timerRow.classList.remove('is-running', 'is-danger');
    els.timerFill.style.width = '0%';
    els.timerText.textContent = DECISION_SECONDS.toFixed(1);
  }

  function tickTimer(now) {
    if (!timerActive) return;
    const delta = now - timerLastFrame;
    timerLastFrame = now;

    /* Freeze while animations, overlays or a hidden tab hold the game. */
    const blocked = locked || paused || anyOverlayOpen() || !game || !game.roundActive;
    if (blocked || delta > 250) {
      timerDeadline += delta;
      timerRaf = requestAnimationFrame(tickTimer);
      return;
    }

    const remaining = Math.max(0, timerDeadline - now);
    const ratio = remaining / (DECISION_SECONDS * 1000);
    els.timerFill.style.width = `${ratio * 100}%`;
    els.timerText.textContent = (remaining / 1000).toFixed(1);
    els.timerRow.classList.toggle('is-danger', ratio <= 0.4);

    const sec = Math.ceil(remaining / 1000);
    if (sec < timerLastTick) {
      timerLastTick = sec;
      if (sec >= 1) audio.tick(Math.max(0, Math.min(1, (3 - sec) / 2)));
    }

    if (remaining <= 0) {
      stopDecisionTimer();
      handleTimeout();
      return;
    }
    timerRaf = requestAnimationFrame(tickTimer);
  }

  async function handleTimeout() {
    if (!game || locked || paused || anyOverlayOpen() || !game.roundActive) return;
    const myRun = runId;
    setLocked(true);
    audio.timeUp();
    const res = game.timeout();
    if (!res) {
      setLocked(false);
      return;
    }
    shakeTable();
    toast("TIME'S UP", 'lose');
    updateHud();
    updateStreak(false);
    updatePreviews();
    await wait(900);
    if (myRun !== runId) return;
    const ok = startRound();
    if (ok) setLocked(false);
  }

  function showGainPopup(text) {
    const el = document.createElement('div');
    el.className = 'gain-popup';
    el.textContent = text;
    els.cardStage.append(el);
    setTimeout(() => el.remove(), 950);
  }

  function createFlipCard(card) {
    const wrap = document.createElement('div');
    wrap.className = 'flip-wrap';
    const inner = document.createElement('div');
    inner.className = 'flip-inner';
    const back = document.createElement('div');
    back.className = 'flip-face flip-back card-back';
    const front = document.createElement('div');
    front.className = 'flip-face flip-front';
    front.append(cardElement(card, ''));
    inner.append(back, front);
    wrap.append(inner);
    return { wrap, inner };
  }

  async function handleGuess(direction) {
    if (!game || locked || paused || anyOverlayOpen() || !game.roundActive) return;
    if (!game.preview(direction).possible) return;

    stopDecisionTimer();
    clearPeek();
    const myRun = runId;
    setLocked(true);
    audio.flip();
    const res = game.guess(direction);
    if (!res) {
      setLocked(false);
      return;
    }

    const { wrap, inner } = createFlipCard(res.card);
    els.cardStage.append(wrap);
    await wait(40);
    if (myRun !== runId) return;
    inner.classList.add('flipped');
    await wait(480);
    if (myRun !== runId) return;

    if (res.outcome === 'win') {
      audio.correct(game.streak);
      showGainPopup(`+${money(res.gain)}`);
      wrap.classList.add('to-slot');
      await wait(260);
      if (myRun !== runId) return;
      els.topCardSlot.innerHTML = '';
      els.topCardSlot.append(cardElement(game.topCard));
      wrap.remove();
      updateHud();
      updateStreak(true);
      updatePreviews();
      checkRunAchievements();
      renderBuffs();
      const rect = els.cardStage.getBoundingClientRect();
      sparkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
      setLocked(false);
      startDecisionTimer();
    } else if (res.outcome === 'push') {
      audio.push();
      toast('PUSH', 'push');
      wrap.classList.add('discard');
      await wait(320);
      if (myRun !== runId) return;
      wrap.remove();
      updateHud();
      updatePreviews();
      setLocked(false);
      startDecisionTimer();
    } else if (res.outcome === 'shielded') {
      audio.push();
      toast('SAFETY NET USED', 'push');
      els.topCardSlot.innerHTML = '';
      els.topCardSlot.append(cardElement(game.topCard));
      wrap.remove();
      updateHud();
      updatePreviews();
      renderBuffs();
      setLocked(false);
      startDecisionTimer();
    } else {
      audio.wrong();
      shakeTable();
      toast(`ROUND LOST −${money(res.lost)}`, 'lose');
      updateHud();
      await wait(800);
      if (myRun !== runId) return;
      wrap.classList.add('discard');
      await wait(280);
      if (myRun !== runId) return;
      wrap.remove();
      const ok = startRound();
      if (ok) setLocked(false);
    }
  }

  async function handlePass() {
    if (!game || locked || paused || anyOverlayOpen() || !game.roundActive) return;

    stopDecisionTimer();
    clearPeek();
    const myRun = runId;
    setLocked(true);
    const res = game.cashOut();
    if (!res) {
      setLocked(false);
      return;
    }

    if (res.amount > 500) {
      bigWinCelebration(res.amount);
    } else {
      audio.cashout();
      const btnRect = $('#btn-pass').getBoundingClientRect();
      coinBurst(btnRect.left + btnRect.width / 2, btnRect.top, 18);
    }
    toast(`CASHED OUT +${money(res.amount)}`, 'win');
    updateHud();
    updateStreak(false);

    await wait(450);
    if (myRun !== runId) return;
    if (res.won) {
      handleStageClear();
      return;
    }
    const ok = startRound();
    if (ok) setLocked(false);
  }

  function fillStats(container) {
    container.innerHTML = `
      <div class="stat"><span>Rounds</span><strong>${game.rounds}</strong></div>
      <div class="stat"><span>Best streak</span><strong>${game.bestStreak}</strong></div>
      <div class="stat"><span>Peak pot</span><strong>${money(game.peakPot)}</strong></div>`;
  }

  function showLose() {
    audio.lose();
    fillStats($('#lose-stats'));
    els.overlays.lose.classList.remove('hidden');
    submitRunScore();
  }

  /* ---------- stage clear → tax → shop ---------- */
  function handleStageClear() {
    stopDecisionTimer();
    audio.win();
    confettiBurst(90);
    checkRunAchievements();
    const tax = game.applyTax();
    updateHud();
    updateStreak(false);
    updatePreviews();
    openStageClear(tax);
  }

  function openStageClear(tax) {
    const before = tax.before;
    const after = tax.after;
    $('#clear-stage').textContent = String(game.stage);
    $('#clear-tax-label').textContent = `Tax · ${Math.round(tax.rate * 100)}%`;
    $('#clear-before').textContent = money(before);
    $('#clear-tax').textContent = '−$0';
    $('#clear-after').textContent = money(before);
    const fill = $('#clear-fill');
    fill.style.width = '100%';
    els.overlays.stageClear.classList.remove('hidden');

    const afterEl = $('#clear-after');
    const taxEl = $('#clear-tax');
    const duration = 1500;
    const startedAt = performance.now();

    const animate = (now) => {
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(before - (before - after) * eased);
      afterEl.textContent = money(current);
      taxEl.textContent = `−${money(before - current)}`;
      fill.style.width = `${100 - (100 - (after / before) * 100) * eased}%`;
      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        afterEl.textContent = money(after);
        taxEl.textContent = `−${money(tax.tax)}`;
        fill.style.width = `${(after / before) * 100}%`;
      }
    };
    requestAnimationFrame(animate);
  }

  /* ---------- shop ---------- */
  function openShop() {
    shopSold = new Set();
    shopOffers = rollShopOffers(game.ownedItems);
    consumableSold = new Set();
    consumableOffers = rollConsumableOffers();
    renderShop();
    showScreen('screen-shop');
  }

  function renderShop() {
    $('#shop-stage').textContent = String(game.stage);
    $('#shop-next-ante').textContent = money(Math.round(game.ante * STAGE_GROWTH));
    $('#shop-next-quota').textContent = money(Math.round(game.quota * STAGE_GROWTH));
    $('#shop-next-ante').classList.toggle('is-danger', game.bankroll < Math.round(game.ante * STAGE_GROWTH));
    $('#shop-balance').textContent = money(game.bankroll);

    const rerollCost = shopRerollCost(game.stage);
    const rerollBtn = $('#btn-shop-reroll');
    rerollBtn.textContent = `REROLL ${money(rerollCost)}`;
    rerollBtn.disabled = game.bankroll < rerollCost;

    $('#shop-items').innerHTML = shopOffers
      .map((item) => {
        const price = shopPrice(item, game.stage);
        const sold = shopSold.has(item.id);
        const owned = game.ownedItems[item.id] || 0;
        const affordable = game.bankroll >= price;
        return `
          <div class="shop-item ${sold ? 'is-sold' : ''}">
            <div class="shop-item-icon">${item.icon}</div>
            <div class="shop-item-body">
              <div class="shop-item-name">${item.name}${owned ? ` · owned ×${owned}` : ''}</div>
              <div class="shop-item-desc">${item.desc}</div>
            </div>
            <button class="btn btn-gold shop-buy" data-item="${item.id}" ${sold || !affordable ? 'disabled' : ''}>
              ${sold ? 'SOLD' : `BUY ${money(price)}`}
            </button>
          </div>`;
      })
      .join('');

    $$('#shop-items .shop-buy').forEach((btn) => {
      btn.addEventListener('click', () => buyShopItem(btn.dataset.item));
    });

    const ownedEntries = Object.entries(game.ownedItems);
    $('#shop-owned').innerHTML = ownedEntries.length
      ? ownedEntries
          .map(([id, count]) => {
            const def = SHOP_ITEMS.find((i) => i.id === id);
            return `<span class="owned-chip">${def ? def.name : id} ×${count}</span>`;
          })
          .join('')
      : '<span class="owned-empty">No items yet – your buffs will show up here.</span>';

    els.shopConsumables.innerHTML = consumableOffers
      .map((item) => {
        const price = shopPrice(item, game.stage);
        const sold = consumableSold.has(item.id);
        const full = game.inventory.length >= INVENTORY_MAX;
        const affordable = game.bankroll >= price;
        const label = sold ? 'SOLD' : full ? 'FULL' : `BUY ${money(price)}`;
        return `
          <div class="shop-item ${sold ? 'is-sold' : ''}">
            <div class="shop-item-icon">${item.icon}</div>
            <div class="shop-item-body">
              <div class="shop-item-name">${item.name}</div>
              <div class="shop-item-desc">${item.desc}</div>
            </div>
            <button class="btn btn-gold shop-buy" data-consumable="${item.id}" ${sold || full || !affordable ? 'disabled' : ''}>${label}</button>
          </div>`;
      })
      .join('');

    $$('#shop-consumables .shop-buy').forEach((btn) => {
      btn.addEventListener('click', () => buyConsumable(btn.dataset.consumable));
    });
  }

  function buyShopItem(id) {
    const item = shopOffers.find((i) => i.id === id);
    if (!item || shopSold.has(id)) return;
    if (!game.buyItem(item, shopPrice(item, game.stage))) return;
    shopSold.add(id);
    audio.cashout();
    toast(`${item.name} acquired!`, 'win');
    updateHud();
    renderShop();
  }

  $('#btn-shop-reroll').addEventListener('click', () => {
    if (!game) return;
    const cost = shopRerollCost(game.stage);
    if (game.bankroll < cost) return;
    game.bankroll -= cost;
    shopSold = new Set();
    shopOffers = rollShopOffers(game.ownedItems);
    consumableSold = new Set();
    consumableOffers = rollConsumableOffers();
    audio.click();
    updateHud();
    renderShop();
  });

  $('#btn-next-stage').addEventListener('click', () => {
    if (!game) return;
    audio.click();
    game.advanceStage();
    updateHud();
    updateStreak(false);
    showScreen('screen-game');
    const ok = startRound();
    if (ok) setLocked(false);
  });

  $('#btn-enter-shop').addEventListener('click', () => {
    audio.click();
    els.overlays.stageClear.classList.add('hidden');
    openShop();
  });

  function buyConsumable(id) {
    const item = consumableOffers.find((c) => c.id === id);
    if (!item || consumableSold.has(id)) return;
    if (game.inventory.length >= INVENTORY_MAX) {
      toast('Inventory full', 'lose');
      return;
    }
    const price = shopPrice(item, game.stage);
    if (game.bankroll < price) return;
    game.bankroll -= price;
    game.inventory.push(id);
    consumableSold.add(id);
    audio.cashout();
    toast(`${item.name} added to inventory`, 'win');
    updateHud();
    renderShop();
  }

  /* ============================================================
     Inventory (one-use items) & deck view
     ============================================================ */
  function renderInventory() {
    if (!game) return;
    els.inventory.innerHTML = Array.from({ length: INVENTORY_MAX }, (_, i) => {
      const id = game.inventory[i];
      const def = id ? CONSUMABLES.find((c) => c.id === id) : null;
      return `
        <button class="inv-slot ${def ? 'is-filled' : ''}" data-slot="${i}" ${def ? `title="${def.name} – ${def.desc}"` : 'disabled'}>
          <span class="inv-icon">${def ? def.icon : '·'}</span>
          <span class="inv-name">${def ? def.name : ''}</span>
        </button>`;
    }).join('');

    els.inventory.querySelectorAll('.inv-slot.is-filled').forEach((btn) => {
      btn.addEventListener('click', () => useInventoryItem(Number(btn.dataset.slot)));
    });
  }

  function renderBuffs() {
    if (!game) return;
    const chips = [];
    if (game.nextGainMultiplier > 1) chips.push('<span class="buff-chip double">×2 NEXT WIN</span>');
    if (game.shieldActive) chips.push('<span class="buff-chip shield">SAFETY NET</span>');
    els.buffRow.innerHTML = chips.join('');
  }

  function clearPeek() {
    els.peekCard.classList.add('hidden');
    els.peekCard.innerHTML = '';
  }

  function showPeek(card) {
    els.peekCard.innerHTML = '';
    els.peekCard.append(cardElement(card, 'medium'));
    els.peekCard.classList.remove('hidden');
  }

  function useInventoryItem(slot) {
    if (!game || locked || paused || anyOverlayOpen() || !game.roundActive) return;
    const id = game.inventory[slot];
    if (!id) return;

    if (id === 'burner') {
      openDeckView({ mode: 'burn', slot });
      return;
    }

    game.inventory.splice(slot, 1);
    audio.useItem();

    if (id === 'peek') {
      const card = game.deck.peek();
      if (card) showPeek(card);
      toast('NEXT CARD REVEALED', 'push');
    } else if (id === 'double') {
      game.nextGainMultiplier = 2;
      toast('DOUBLE DOWN ARMED', 'win');
    } else if (id === 'shield') {
      game.shieldActive = true;
      toast('SAFETY NET ARMED', 'win');
    }

    renderInventory();
    renderBuffs();
  }

  function openDeckView({ mode = 'view', slot = null } = {}) {
    deckViewMode = mode;
    deckViewBurnSlot = slot;
    els.overlays.deck.classList.toggle('burn-mode', mode === 'burn');
    renderDeckView();
    els.overlays.deck.classList.remove('hidden');
  }

  function closeDeckView() {
    els.overlays.deck.classList.add('hidden');
    els.overlays.deck.classList.remove('burn-mode');
    deckViewMode = 'view';
    deckViewBurnSlot = null;
  }

  function renderDeckView() {
    if (!game) return;
    let total = 0;
    for (let rank = 2; rank <= 14; rank += 1) total += game.deck.countOf(rank);
    const burning = deckViewMode === 'burn';
    els.deckTitle.textContent = burning ? 'BURN A CARD' : 'YOUR DECK';
    els.deckSub.textContent = `${total} cards${burning ? ' · pick one to destroy' : ''} · ${game.deck.remaining} left in the pile`;

    els.deckGrid.innerHTML = '';
    for (let rank = 2; rank <= 14; rank += 1) {
      const copies = game.deck.countOf(rank);
      for (let i = 0; i < copies; i += 1) {
        const cell = document.createElement('div');
        cell.className = 'deck-cell';
        cell.dataset.rank = String(rank);
        cell.append(cardElement({ rank, label: rankLabel(rank), suit: SUITS[i % SUITS.length] }, 'small'));
        if (burning) cell.addEventListener('click', () => burnDeckCard(rank, cell));
        els.deckGrid.append(cell);
      }
    }
  }

  async function burnDeckCard(rank, cell) {
    if (cell.classList.contains('burning')) return;
    cell.classList.add('burning');
    const rect = cell.getBoundingClientRect();
    emberBurst(26, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    audio.burn();
    game.deck.burnRank(rank);

    if (deckViewBurnSlot !== null && game.inventory[deckViewBurnSlot] === 'burner') {
      game.inventory.splice(deckViewBurnSlot, 1);
      renderInventory();
    }

    await wait(800);
    closeDeckView();
    toast(`${rankLabel(rank)} burned`, 'win');
    updateHud();
    updatePreviews();
  }

  $('#deck-stack').addEventListener('click', () => {
    if (!game) return;
    audio.click();
    openDeckView();
  });

  $('#btn-shop-deck').addEventListener('click', () => {
    if (!game) return;
    audio.click();
    openDeckView();
  });

  $('#btn-deck-close').addEventListener('click', () => {
    audio.click();
    closeDeckView();
  });

  function togglePause() {
    if (!game) return;
    if (!els.overlays.stageClear.classList.contains('hidden') || !els.overlays.lose.classList.contains('hidden')) return;
    paused = !paused;
    els.overlays.pause.classList.toggle('hidden', !paused);
    audio.click();
  }

  /* ---------- game buttons ---------- */
  $('#btn-higher').addEventListener('click', () => handleGuess('higher'));
  $('#btn-lower').addEventListener('click', () => handleGuess('lower'));
  $('#btn-pass').addEventListener('click', handlePass);
  $('#btn-pause').addEventListener('click', togglePause);

  $('#btn-resume').addEventListener('click', () => {
    paused = false;
    els.overlays.pause.classList.add('hidden');
    audio.click();
  });

  $('#btn-restart').addEventListener('click', () => {
    audio.click();
    restartRun();
  });

  function restartRun() {
    if (!game) return;
    startRun(game.difficulty.key);
  }

  $('#btn-pause-settings').addEventListener('click', () => {
    audio.click();
    els.overlays.pause.classList.add('hidden');
    openSettings('pause');
  });

  $('#btn-quit').addEventListener('click', () => {
    audio.click();
    goMenu();
  });

  $('#btn-lose-retry').addEventListener('click', () => {
    audio.click();
    startRun(game.difficulty.key);
  });

  $('#btn-lose-menu').addEventListener('click', () => {
    audio.click();
    goMenu();
  });

  /* ============================================================
     Keyboard
     ============================================================ */
  document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const typing = e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

    if (e.key === 'Escape') {
      if (!els.feedbackOverlay.classList.contains('hidden')) {
        closeFeedback();
        return;
      }
      if (!els.overlays.deck.classList.contains('hidden')) {
        closeDeckView();
        return;
      }
      if (!els.overlays.howto.classList.contains('hidden')) {
        closeHowTo();
        return;
      }
      if (typing) return;
      if ($('#screen-game').classList.contains('is-active')) togglePause();
      return;
    }

    if (typing) return;
    if (!$('#screen-game').classList.contains('is-active')) return;
    if (!els.feedbackOverlay.classList.contains('hidden')) return;
    if (!els.overlays.stageClear.classList.contains('hidden')) return;

    const key = e.key.toLowerCase();
    if (e.key === 'ArrowUp' || key === 'h') {
      e.preventDefault();
      handleGuess('higher');
    } else if (e.key === 'ArrowDown' || key === 'l') {
      e.preventDefault();
      handleGuess('lower');
    } else if (e.key === ' ' || key === 'p') {
      e.preventDefault();
      handlePass();
    } else if (key === 'r') {
      e.preventDefault();
      audio.click();
      restartRun();
    } else if (key === '1' || key === '2' || key === '3') {
      e.preventDefault();
      useInventoryItem(Number(key) - 1);
    }
  });

  /* ============================================================
     Boot
     ============================================================ */
  document.addEventListener(
    'pointerdown',
    () => {
      audio.resume();
      audio.startMusic();
    },
    { once: true },
  );

  renderDifficulties();
  syncSettingsUI();
  showScreen('screen-menu');
  updateAccountChip();
  if (!session) showAuth();
})();
