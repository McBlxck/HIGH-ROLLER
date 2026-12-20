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
    bet: $('#hud-bet'),
    pot: $('#hud-pot'),
    quotaText: $('#hud-quota-text'),
    quotaFill: $('#quota-fill'),
    streakLabel: $('#streak-label'),
    multBadge: $('#mult-badge'),
    doubleBtn: $('#btn-double-down'),
    doubleLabel: $('.double-label'),
    doubleAmount: $('#double-amount'),
    langSwitch: $('#lang-switch'),
    languageBtn: $('#btn-language'),
    skinsGrid: $('#skins-grid'),
    gameWrap: $('.game-wrap'),
    devBadge: $('#dev-badge'),
    devToggle: $('#btn-dev-toggle'),
    devControls: $('#dev-controls'),
    devAlwaysWin: $('#dev-always-win'),
    devTimerOff: $('#dev-timer-off'),
    btnHigher: $('#btn-higher'),
    btnLower: $('#btn-lower'),
    btnPass: $('#btn-pass'),
    previewPass: $('#preview-pass'),
    timerRow: $('#timer-row'),
    timerFill: $('#timer-fill'),
    timerText: $('#timer-text'),
    stage: $('#hud-stage'),
    inventory: $('#inventory'),
    buffRow: $('#buff-row'),
    ownedShelf: $('#owned-shelf'),
    itemTip: $('#item-tip'),
    peekCard: $('#peek-card'),
    houseEvent: $('#house-event'),
    houseEventName: $('#house-event-name'),
    houseEventDesc: $('#house-event-desc'),
    shopConsumables: $('#shop-consumables'),
    bigWinFx: $('#big-win-fx'),
    deckTitle: $('#deck-title'),
    deckSub: $('#deck-sub'),
    deckGrid: $('#deck-grid'),
    accountChip: $('#account-chip'),
    accountName: $('#account-name'),
    authOverlay: $('#overlay-auth'),
    authUsername: $('#auth-username'),
    authPassword: $('#auth-password'),
    authError: $('#auth-error'),
    leaderboardList: $('#leaderboard-list'),
    leaderboardNote: $('#leaderboard-note'),
    achievementsGrid: $('#achievements-grid'),
    achievementsProgress: $('#achievements-progress'),
    changelogList: $('#changelog-list'),
    feedbackOverlay: $('#overlay-feedback'),
    statsList: $('#stats-list'),
    overlays: {
      pause: $('#overlay-pause'),
      stageClear: $('#overlay-stage-clear'),
      lose: $('#overlay-lose'),
      deck: $('#overlay-deck'),
      howto: $('#overlay-howto'),
      info: $('#overlay-info'),
      chips: $('#overlay-chips'),
      skinpicker: $('#overlay-skinpicker'),
      modifiers: $('#overlay-modifiers'),
      jokerIntro: $('#overlay-joker-intro'),
      deckpick: $('#overlay-deckpick'),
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
  let quitArmed = false;
  let quitTimer = null;
  let runRestartedTimeout = null;
  let shopOffers = [];
  let shopSold = new Set();
  let specialOffer = null;
  let specialSold = false;
  let shopRerollsUsed = 0;
  let consumableOffers = [];
  let consumableSold = new Set();
  let freeRerollsUsed = 0;
  let discardArmed = null;
  let discardTimer = null;
  let deckViewMode = 'view';
  let deckViewBurnSlot = null;
  let devAlwaysWin = false;
  let devTimerOff = false;
  let previewSkinId = null;
  let deckPickId = null;

  const DEFAULT_DECISION_SECONDS = 5;
  const decisionSeconds = () => (game && game.decisionSeconds ? game.decisionSeconds : DEFAULT_DECISION_SECONDS);
  /* Small grace added when a one-use item is played, so it never feels like a trap. */
  const ITEM_GRACE_MS = 1500;
  let timerRaf = null;
  let timerDeadline = 0;
  let timerActive = false;
  let timerLastFrame = 0;
  let timerLastTick = DEFAULT_DECISION_SECONDS;

  const HYPE_TIERS = [
    { min: 2, level: 1, label: null },
    { min: 4, level: 2, label: 'HOT!' },
    { min: 6, level: 3, label: 'ON FIRE!' },
    { min: 8, level: 4, label: 'UNSTOPPABLE!' },
  ];

  /* Locked teaser decks – they only fill the scrollable row for now. */
  const PLACEHOLDER_DECKS = 4;

  /* ============================================================
     Screens & overlays
     ============================================================ */
  function showScreen(id) {
    hideItemTip(tipOwner);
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
    updatePotHeat();
    stopDecisionTimer();
    hideItemTip(tipOwner);
    renderOwnedShelf();
    $('.menu-main').classList.remove('is-deck-picking');
    hideOverlays();
    showScreen('screen-menu');
    els.difficultyPanel.classList.add('hidden');
    els.menuButtons.classList.remove('hidden');
  }

  /* ============================================================
     Permanent item tooltip (shop + in-game shelf)
     ============================================================ */
  let tipOwner = null;

  /* The UI lives inside #app, which can be zoomed (UI scale setting).
     The tooltip is a body-level fixed element, so scale its font to match. */
  function uiZoom() {
    const zoom = parseFloat(getComputedStyle($('#app')).zoom);
    return Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
  }

  function showItemTip(owner) {
    if (!els.itemTip) return;
    const def = SHOP_ITEMS.find((item) => item.id === owner.dataset.itemId);
    if (!def) return;
    tipOwner = owner;
    els.itemTip.textContent = def.desc;

    const nameEl = owner.querySelector('.shop-item-name');
    const zoom = uiZoom();
    if (nameEl) {
      els.itemTip.style.fontSize = `${parseFloat(getComputedStyle(nameEl).fontSize) * zoom}px`;
    }

    /* Anchor below the item; flip above only when the viewport runs out of room. */
    const rect = owner.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 190 * zoom), window.innerWidth - 16);
    els.itemTip.style.width = `${width}px`;
    const tipHeight = els.itemTip.offsetHeight;
    let top = rect.bottom + 6;
    let flip = 'down';
    if (top + tipHeight > window.innerHeight - 8 && rect.top - tipHeight - 6 >= 8) {
      top = rect.top - tipHeight - 6;
      flip = 'up';
    }
    const left = Math.max(8, Math.min(rect.left + (rect.width - width) / 2, window.innerWidth - width - 8));
    els.itemTip.style.top = `${top}px`;
    els.itemTip.style.left = `${left}px`;
    els.itemTip.dataset.flip = flip;
    els.itemTip.setAttribute('aria-hidden', 'false');

    els.itemTip.classList.remove('is-open');
    void els.itemTip.offsetHeight; /* restart the drawer animation */
    els.itemTip.classList.add('is-open');
  }

  function hideItemTip(owner) {
    if (!owner || owner !== tipOwner || !els.itemTip) return;
    tipOwner = null;
    els.itemTip.classList.remove('is-open');
    els.itemTip.setAttribute('aria-hidden', 'true');
  }

  const tipTarget = (node) => (node && node.closest ? node.closest('.has-item-tip') : null);

  document.addEventListener('pointerover', (e) => {
    const owner = tipTarget(e.target);
    if (owner && owner !== tipOwner) showItemTip(owner);
  });

  document.addEventListener('pointerout', (e) => {
    const owner = tipTarget(e.target);
    if (!owner) return;
    if (e.relatedTarget && owner.contains(e.relatedTarget)) return;
    hideItemTip(owner);
  });

  document.addEventListener('focusin', (e) => {
    const owner = tipTarget(e.target);
    /* Only keyboard focus opens the tooltip – a mouse click should not pin it. */
    if (owner && e.target.matches(':focus-visible')) showItemTip(owner);
  });

  document.addEventListener('focusout', (e) => {
    const owner = tipTarget(e.target);
    if (!owner) return;
    if (e.relatedTarget && owner.contains(e.relatedTarget)) return;
    hideItemTip(owner);
  });

  /* The shop wrap scrolls – a stale fixed tooltip would drift away from its card. */
  document.addEventListener('scroll', () => hideItemTip(tipOwner), true);
  window.addEventListener('resize', () => hideItemTip(tipOwner));

  /* ============================================================
     Main menu
     ============================================================ */
  function renderDecks() {
    const sigils = ['♠', '♥', '♦', '♣'];
    const pending = DeckProgress.pending.slice();
    const chipClass = { easy: 'chip-green', medium: 'chip-yellow', hard: 'chip-red', ultimate: 'chip-pink' };

    const deckCards = DECKS.map((deck, i) => {
      const done = DeckProgress.deckCount(deck.id);
      const deckComplete = DeckProgress.isDeckComplete(deck.id);
      const ultimateDone = DeckProgress.isUltimateComplete(deck.id);
      const rewardSkin = CARD_SKINS.find((s) => s.deckReward === deck.id);
      const rewardStamped = rewardSkin && deckComplete;
      const rewardMini = rewardSkin
        ? `<span class="deck-reward-mini" aria-hidden="true">
            <span class="deck-reward-card ${rewardStamped ? 'is-stamped' : ''}">
              ${cardElement({ rank: 14, label: 'A', suit: SUITS[0] }, '', rewardSkin.id).outerHTML}
              ${rewardStamped ? '<span class="reward-stamp"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : ''}
            </span>
            <span class="reward-ribbon">DECK REWARD</span>
          </span>`
        : '';
      const chipRow = STAKES.map((stake) => {
        const filled = DeckProgress.isComplete(deck.id, stake.id);
        const isNew = pending.includes(`${deck.id}:${stake.id}`);
        const delay = isNew ? pending.indexOf(`${deck.id}:${stake.id}`) * 0.18 : 0;
        return `
          <span class="deck-chip-slot ${filled ? 'is-filled' : ''}">
            ${filled ? `<span class="chip-icon ${chipClass[stake.id] || ''} ${isNew ? 'chip-insert' : ''}" ${isNew ? `style="animation-delay: ${delay}s"` : ''} aria-hidden="true"><i class="spark spark-1">✦</i><i class="spark spark-2">✧</i><i class="spark spark-3">✦</i></span>` : ''}
          </span>`;
      }).join('');

      return `
        <button type="button" class="difficulty-card deck-card ${done > 0 ? `glow-${Math.min(done, 3)}` : ''} ${deckComplete ? 'is-complete' : ''} ${ultimateDone ? 'is-ultimate' : ''}" data-deck="${deck.id}">
          <span class="deck-sparkles" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></span>
          ${rewardMini}
          <span class="deck-sigil" aria-hidden="true">${sigils[i % sigils.length]}</span>
          <span class="diff-name">${deck.name}</span>
          <span class="diff-tagline">${deck.tagline}</span>
          <span class="deck-mod">${deck.modifierLabel}</span>
          <span class="deck-chip-row" aria-hidden="true">${chipRow}</span>
        </button>`;
    }).join('');

    const placeholderCards = Array.from({ length: PLACEHOLDER_DECKS }, () => `
      <button type="button" class="difficulty-card deck-card is-placeholder" disabled>
        <span class="deck-sigil" aria-hidden="true">?</span>
        <span class="diff-name">COMING SOON...</span>
        <span class="diff-tagline">???</span>
        <span class="deck-mod">LOCKED</span>
        <span class="deck-chip-row" aria-hidden="true">
          <span class="deck-chip-slot"></span><span class="deck-chip-slot"></span><span class="deck-chip-slot"></span>
        </span>
      </button>`).join('');

    els.difficultyList.innerHTML = deckCards + placeholderCards;

    $$('#difficulty-list .deck-card[data-deck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.click();
        openDeckPick(btn.dataset.deck);
      });
    });

    /* Play the chip-insert feedback once for newly completed stakes. */
    if (pending.length) {
      DeckProgress.takePending();
      pending.forEach((entry, i) => {
        setTimeout(() => audio.chip(), 320 + i * 180);
      });
    }

    requestAnimationFrame(updateDeckFades);
  }

  /* Soft fades on the deck row edges while there is content to scroll to. */
  function updateDeckFades() {
    const list = els.difficultyList;
    const max = list.scrollWidth - list.clientWidth;
    list.classList.toggle('fade-left', list.scrollLeft > 4);
    list.classList.toggle('fade-right', max > 4 && list.scrollLeft < max - 4);
  }

  /* Mouse wheel scrolls the deck row horizontally (quick eased animation). */
  let deckScrollTarget = null;
  let deckScrollTimer = null;
  let deckScrollRaf = null;

  function animateDeckScroll(target) {
    const list = els.difficultyList;
    cancelAnimationFrame(deckScrollRaf);
    const start = list.scrollLeft;
    const delta = target - start;
    if (Math.abs(delta) < 1) return;
    const duration = 170;
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      list.scrollLeft = start + delta * eased;
      if (t < 1) deckScrollRaf = requestAnimationFrame(step);
    };
    deckScrollRaf = requestAnimationFrame(step);
  }

  els.difficultyList.addEventListener('scroll', updateDeckFades);
  els.difficultyList.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const list = els.difficultyList;
      if (deckScrollTarget === null) deckScrollTarget = list.scrollLeft;
      deckScrollTarget = Math.max(0, Math.min(list.scrollWidth - list.clientWidth, deckScrollTarget + e.deltaY));
      animateDeckScroll(deckScrollTarget);
      clearTimeout(deckScrollTimer);
      deckScrollTimer = setTimeout(() => {
        deckScrollTarget = null;
      }, 250);
    },
    { passive: false },
  );

  function openDeckPick(deckId) {
    const deck = DECKS.find((d) => d.id === deckId);
    if (!deck) return;
    deckPickId = deckId;
    $('#deckpick-name').textContent = deck.name;
    $('#deckpick-desc').textContent = deck.desc;
    $('#deckpick-mod').textContent = deck.modifierLabel;
    const chipClass = { easy: 'chip-green', medium: 'chip-yellow', hard: 'chip-red', ultimate: 'chip-pink' };

    /* Chip stance summary at the top of the stake selection. */
    $('#stake-rack').innerHTML = STAKES.map((stake) => {
      const done = DeckProgress.isComplete(deckId, stake.id);
      return `
        <span class="deck-chip-slot ${done ? 'is-filled' : ''}" title="${stake.name} stake">
          ${done ? `<span class="chip-icon ${chipClass[stake.id] || ''}" aria-hidden="true"></span>` : ''}
        </span>`;
    }).join('');

    $('#stake-list').innerHTML = STAKES.map((stake) => {
      const done = DeckProgress.isComplete(deckId, stake.id);
      const lockedStake = Boolean(stake.ultimate) && !DeckProgress.isUltimateUnlocked(deckId);
      const quota = deck.modifier === 'quota' ? Math.round(stake.quota * 1.5) : stake.quota;
      const meta = lockedStake
        ? 'LOCKED · CLEAR ALL THREE STAKES'
        : stake.ultimate
          ? `BET ${money(stake.bet)} · QUOTA ${money(quota)}<em class="stake-joker">☠ EVIL JOKER</em>`
          : `BET ${money(stake.bet)} · QUOTA ${money(quota)}`;
      return `
        <button class="stake-btn stake-${stake.id} ${done ? 'is-complete' : ''} ${lockedStake ? 'is-locked' : ''}" data-stake="${stake.id}" ${lockedStake ? 'disabled' : ''}>
          <span class="chip-icon ${chipClass[stake.id] || ''}" aria-hidden="true"></span>
          <span class="stake-name">${stake.name} STAKE</span>
          <span class="stake-meta">${meta}</span>
          <span class="stake-state">${done ? '✓' : lockedStake ? '🔒' : ''}</span>
        </button>`;
    }).join('');
    $$('#stake-list .stake-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.click();
        startRun(deckId, btn.dataset.stake, true);
      });
    });
    renderDeckReward(deckId);
    els.overlays.deckpick.classList.remove('hidden');
  }

  /* The deck's reward skin, shown beside the stake selection in the shop format. */
  function renderDeckReward(deckId) {
    const container = $('#deckpick-reward');
    const skin = CARD_SKINS.find((s) => s.deckReward === deckId);
    if (!skin) {
      container.innerHTML = '';
      return;
    }
    const owned = Cosmetics.owned.includes(skin.id);
    const equipped = Cosmetics.equipped === skin.id;
    const preview = cardElement({ rank: 14, label: 'A', suit: SUITS[0] }, '', skin.id);
    container.innerHTML = `
      <div class="skin-item is-reward ${equipped ? 'is-equipped' : ''} ${owned ? '' : 'is-locked'}" data-skin="${skin.id}">
        <div class="skin-preview">${preview.outerHTML}<span class="preview-tag">PREVIEW</span><span class="reward-ribbon">DECK REWARD</span></div>
        <div class="skin-name">${skin.name}</div>
        <div class="skin-desc">${skin.desc}</div>
        <button class="btn ${owned ? 'btn-secondary' : 'btn-ghost'} skin-btn" ${owned && !equipped ? '' : 'disabled'}>
          ${equipped ? t('cosmetics.equipped') : owned ? t('cosmetics.equip') : 'LOCKED'}
        </button>
      </div>
      <p class="deckpick-reward-note">${owned ? 'All stakes complete – skin unlocked.' : 'Complete EASY, MEDIUM and HARD to unlock it.'}</p>`;

    const btn = container.querySelector('.skin-btn');
    if (btn && owned && !equipped) {
      btn.addEventListener('click', () => {
        Cosmetics.equip(skin.id);
        audio.click();
        renderDeckReward(deckId);
        renderCosmetics();
      });
    }

    /* The card opens the big preview – it works from here too. */
    const previewEl = container.querySelector('.skin-preview');
    if (previewEl) {
      const card = previewEl.querySelector('.card');
      previewEl.addEventListener('pointermove', (e) => {
        if (card) applyCardTilt(card, e.clientX, e.clientY);
      });
      previewEl.addEventListener('pointerleave', () => {
        if (card) resetCardTilt(card);
      });
      previewEl.addEventListener('click', () => openSkinPreview(skin.id));
    }
  }

  $('#btn-deckpick-close').addEventListener('click', () => {
    audio.click();
    els.overlays.deckpick.classList.add('hidden');
  });

  $('#btn-play').addEventListener('click', () => {
    audio.click();
    renderDecks();
    $('.menu-main').classList.add('is-deck-picking');
    els.menuButtons.classList.add('hidden');
    els.difficultyPanel.classList.remove('hidden');
  });

  $('#btn-difficulty-back').addEventListener('click', () => {
    audio.click();
    $('.menu-main').classList.remove('is-deck-picking');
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
      if (tab.dataset.tab === 'stats') renderStats();
      audio.click();
    });
  });

  /* ---------- dev mode ---------- */
  function devActive() {
    return Boolean(settings.dev);
  }

  function syncDevUI() {
    const on = devActive();
    document.body.classList.toggle('dev-mode', on);
    els.devBadge.classList.toggle('hidden', !on);
    els.devControls.classList.toggle('hidden', !on);
    els.devToggle.textContent = on ? 'DISABLE' : 'ENABLE';
    setToggle(els.devAlwaysWin, devAlwaysWin);
    setToggle(els.devTimerOff, devTimerOff);
    Stats.suspended = on;
    if (game) game.devAlwaysWin = on && devAlwaysWin;
  }

  function setDevMode(on) {
    const hadTimerOff = devTimerOff;
    settings.dev = on;
    if (!on) {
      devAlwaysWin = false;
      devTimerOff = false;
    }
    saveSettings(settings);
    syncDevUI();
    if (!on && hadTimerOff && game && game.roundActive) startDecisionTimer();
    audio.click();
  }

  els.devToggle.addEventListener('click', () => {
    if (devActive()) {
      setDevMode(false);
      return;
    }
    audio.click();
    $('#dev-password').value = '';
    $('#dev-error').textContent = '';
    $('#overlay-dev').classList.remove('hidden');
    setTimeout(() => $('#dev-password').focus(), 60);
  });

  $('#btn-dev-confirm').addEventListener('click', () => {
    if ($('#dev-password').value === 'highroller123') {
      $('#overlay-dev').classList.add('hidden');
      setDevMode(true);
      audio.win();
    } else {
      $('#dev-error').textContent = 'Wrong password.';
      audio.wrong();
    }
  });

  $('#btn-dev-cancel').addEventListener('click', () => {
    audio.click();
    $('#overlay-dev').classList.add('hidden');
  });

  $('#dev-password').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('#btn-dev-confirm').click();
  });

  els.devAlwaysWin.addEventListener('click', () => {
    devAlwaysWin = !devAlwaysWin;
    setToggle(els.devAlwaysWin, devAlwaysWin);
    if (game) game.devAlwaysWin = devActive() && devAlwaysWin;
    audio.click();
  });

  els.devTimerOff.addEventListener('click', () => {
    devTimerOff = !devTimerOff;
    setToggle(els.devTimerOff, devTimerOff);
    if (devTimerOff) stopDecisionTimer();
    else if (game && game.roundActive) startDecisionTimer();
    audio.click();
  });

  $('#dev-money').addEventListener('click', () => {
    if (!game) {
      toast('Start a run first.', 'push');
      return;
    }
    game.bankroll += 1000;
    updateHud();
    audio.cashout();
  });

  $('#dev-quota').addEventListener('click', () => {
    if (!game) {
      toast('Start a run first.', 'push');
      return;
    }
    game.bankroll = game.quota;
    updateHud();
    audio.cashout();
  });

  /* Instantly wins (and completes) the stake of the current run. */
  $('#dev-win-stake').addEventListener('click', () => {
    if (!game) {
      toast('Start a run first.', 'push');
      return;
    }
    game.stage = Math.max(game.stage, STAKE_CLEAR_STAGE);
    game.bankroll = game.quota;
    updateHud();
    handleStageClear();
  });

  $('#dev-unlock-all').addEventListener('click', () => {
    CARD_SKINS.forEach((skin) => {
      if (!Cosmetics.owned.includes(skin.id)) Cosmetics.owned.push(skin.id);
    });
    Cosmetics.save();
    renderCosmetics();
    toast('UNLOCKED ALL SKINS', 'win');
    audio.achievement();
  });

  /* Reset every player's cloud progress (accounts & leaderboard survive). */
  let resetStage = 0;
  let resetTimer = null;

  function disarmReset() {
    resetStage = 0;
    clearTimeout(resetTimer);
    const btn = $('#dev-reset-all');
    if (btn) {
      btn.textContent = 'RESET ALL PLAYERS';
      btn.classList.remove('is-armed');
    }
  }

  $('#dev-reset-all').addEventListener('click', async () => {
    const btn = $('#dev-reset-all');
    if (resetStage === 0) {
      resetStage = 1;
      btn.textContent = 'SURE?';
      btn.classList.add('is-armed');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(disarmReset, 4000);
      audio.click();
      return;
    }
    if (resetStage === 1) {
      resetStage = 2;
      btn.textContent = 'REALLY SURE?';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(disarmReset, 4000);
      audio.click();
      return;
    }
    disarmReset();
    try {
      await Cloud.resetAll();
      CLOUD_SYNC_KEYS.forEach((key) => localStorage.removeItem(key));
      refreshMetaUI();
      toast('ALL PLAYERS RESET', 'win');
      audio.cashout();
    } catch (err) {
      toast(`Reset failed: ${err.message}`, 'lose');
      audio.wrong();
    }
  });

  $('#btn-language').addEventListener('click', (e) => {
    e.stopPropagation();
    const open = els.langSwitch.classList.toggle('is-open');
    els.languageBtn.setAttribute('aria-expanded', String(open));
    audio.click();
  });

  $$('.lang-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.click();
      applyLanguage(btn.dataset.lang);
    });
  });

  $('#set-lang').addEventListener('change', (e) => applyLanguage(e.target.value));

  function applyLanguage(lang) {
    currentLang = lang;
    settings.lang = lang;
    saveSettings(settings);
    applyTranslations();
    $('#set-lang').value = lang;
    els.langSwitch.classList.remove('is-open');
    els.languageBtn.setAttribute('aria-expanded', 'false');
    disarmQuit();
    if (game) {
      updateHud();
      updateStreak(false);
      updatePreviews();
    }
  }

  function openSettings(returnTo) {
    settingsReturn = returnTo;
    syncSettingsUI();
    renderStats();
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

  /* ---------- stats ---------- */
  const STAT_LABELS = [
    ['playtime', 'Playtime', (v) => formatPlaytime(v)],
    ['runs', 'Runs Played', (v) => String(v)],
    ['stagesCleared', 'Stages Cleared', (v) => String(v)],
    ['bestStage', 'Best Stage', (v) => String(v)],
    ['highestPot', 'Highest Pot', (v) => money(v)],
    ['highestStreak', 'Highest Streak', (v) => String(v)],
    ['biggestCashout', 'Biggest Cashout', (v) => money(v)],
  ];

  let statsResetArmed = false;

  function disarmStatsReset() {
    statsResetArmed = false;
    const btn = $('#btn-stats-reset');
    btn.textContent = 'RESET STATS';
    btn.classList.remove('is-armed');
  }

  function renderStats() {
    const data = Stats.data;
    els.statsList.innerHTML = STAT_LABELS.map(
      ([key, label, format]) => `
        <div class="stats-row">
          <span class="stats-label">${label}</span>
          <strong class="stats-value">${format(data[key])}</strong>
        </div>`,
    ).join('');
  }

  $('#btn-stats-reset').addEventListener('click', () => {
    if (!statsResetArmed) {
      statsResetArmed = true;
      const btn = $('#btn-stats-reset');
      btn.textContent = 'SURE?';
      btn.classList.add('is-armed');
      audio.click();
      return;
    }
    Stats.reset();
    disarmStatsReset();
    renderStats();
    audio.push();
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
    els.authPassword.value = '';
    els.authOverlay.classList.remove('hidden');
    setTimeout(() => els.authUsername.focus(), 60);
  }

  function hideAuth() {
    els.authOverlay.classList.add('hidden');
  }

  function validateAuth(username, password) {
    if (!/^[A-Za-z0-9_]{2,16}$/.test(username)) return 'Username: 2–16 letters, numbers or underscore.';
    if (password.length < 3) return 'Password: at least 3 characters.';
    return null;
  }

  async function loginFlow(mode) {
    els.authError.textContent = '';
    const username = els.authUsername.value.trim();
    const password = els.authPassword.value;
    const problem = validateAuth(username, password);
    if (problem) {
      els.authError.textContent = problem;
      return;
    }
    try {
      const cloudSession =
        mode === 'login' ? await Cloud.login(username, password) : await Cloud.register(username, password);
      session = Leaderboard.setUser(cloudSession.username);
      Cloud.localOnly = false;
      updateAccountChip();
      /* Merge the cloud save down, then upload local-only progress. */
      await Cloud.sync();
      refreshMetaUI();
      hideAuth();
      audio.cashout();
    } catch (err) {
      els.authError.textContent = err.message || 'Could not log in.';
      audio.wrong();
    }
  }

  $('#btn-login').addEventListener('click', () => loginFlow('login'));
  $('#btn-register').addEventListener('click', () => loginFlow('register'));

  $('#btn-guest').addEventListener('click', () => {
    session = Leaderboard.playAsGuest();
    /* Guests stay fully local – no cloud reads or writes. */
    Cloud.localOnly = true;
    updateAccountChip();
    hideAuth();
    audio.click();
  });

  $('#btn-logout').addEventListener('click', () => {
    Cloud.logout();
    Cloud.localOnly = false;
    Leaderboard.logout();
    session = null;
    updateAccountChip();
    showAuth();
  });

  $('#auth-password').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loginFlow('login');
  });

  /* Re-read all locally stored meta state into the UI (after a cloud pull). */
  function refreshMetaUI() {
    Cosmetics.load();
    Stats.load();
    DeckProgress.load();
    grantDeckRewardSkins();
    updateAccountChip();
    renderDecks();
    renderAchievements();
    renderStats();
    renderCosmetics();
  }

  async function renderUltimateGamblers() {
    const listEl = $('#ultimate-gamblers-list');
    if (!listEl) return;
    listEl.innerHTML = '<li class="ultimate-gambler-empty">Loading…</li>';
    try {
      const names = await Leaderboard.ultimateGamblers(8);
      listEl.innerHTML = names.length
        ? names.map((name) => `<li class="ultimate-gambler">${escapeHtml(name)}</li>`).join('')
        : '<li class="ultimate-gambler-empty">Nobody yet – be the first.</li>';
    } catch {
      listEl.innerHTML = '<li class="ultimate-gambler-empty">Could not load.</li>';
    }
  }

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
              <span class="lb-score">STAGE ${Number(row.score) || 1}</span>
              <span class="lb-time">${formatPlaytime(Number(row.duration_seconds) || 0)}</span>
            </li>`,
          )
          .join('');
      }
      els.leaderboardNote.textContent = Leaderboard.online
        ? 'Global leaderboard · best run per player and stake.'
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
    renderUltimateGamblers();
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

    const groups = [];
    for (const ach of Achievements.list) {
      let group = groups.find((entry) => entry.name === ach.group);
      if (!group) {
        group = { name: ach.group, items: [] };
        groups.push(group);
      }
      group.items.push(ach);
    }

    const achCard = (a) => `
      <div class="achievement ${unlocked[a.id] ? 'is-unlocked' : 'is-locked'}">
        <div class="achievement-icon">${a.icon}</div>
        <div class="achievement-body">
          <div class="achievement-title">${a.title}</div>
          <div class="achievement-desc">${a.desc}</div>
        </div>
        <div class="achievement-state">${unlocked[a.id] ? 'UNLOCKED' : 'LOCKED'}</div>
      </div>`;

    els.achievementsGrid.innerHTML = groups
      .map((group) => {
        const done = group.items.filter((a) => unlocked[a.id]).length;
        return `
          <div class="ach-group">
            <h3 class="ach-group-title">${escapeHtml(group.name)}<span>${done} / ${group.items.length}</span></h3>
            <div class="ach-group-items">${group.items.map(achCard).join('')}</div>
          </div>`;
      })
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

  /* ---------- cosmetics shop ---------- */
  function rewardDeckName(skin) {
    const deck = DECKS.find((d) => d.id === skin.deckReward);
    return deck ? deck.name : 'Deck reward';
  }

  /* Players who completed decks before reward skins existed get them too. */
  function grantDeckRewardSkins() {
    CARD_SKINS.forEach((skin) => {
      if (skin.deckReward && DeckProgress.isDeckComplete(skin.deckReward)) Cosmetics.grant(skin.id);
    });
    grantUltimateRewardSkin();
  }

  /* The pink Ultimate skin unlocks with any completed Ultimate Stake. */
  function grantUltimateRewardSkin() {
    const skin = CARD_SKINS.find((s) => s.ultimateReward);
    if (!skin) return null;
    if (!DECKS.some((deck) => DeckProgress.isUltimateComplete(deck.id))) return null;
    return Cosmetics.grant(skin.id) ? skin : null;
  }

  function renderCosmetics() {
    $('#chips-balance').textContent = String(Cosmetics.chips);
    els.skinsGrid.innerHTML = CARD_SKINS.map((skin) => {
        const owned = Cosmetics.owned.includes(skin.id);
        const equipped = Cosmetics.equipped === skin.id;
        const isReward = Boolean(skin.deckReward || skin.ultimateReward);
        const affordable = Cosmetics.chips >= skin.price;
        const label = equipped
          ? t('cosmetics.equipped')
          : owned
            ? t('cosmetics.equip')
            : isReward
              ? 'LOCKED'
              : t('cosmetics.buy', { n: skin.price });
        const disabled = equipped || (!owned && (isReward || !affordable));
        const preview = cardElement({ rank: 14, label: 'A', suit: SUITS[0] }, '', skin.id);
        return `
          <div class="skin-item ${equipped ? 'is-equipped' : ''} ${isReward ? 'is-reward' : ''} ${isReward && !owned ? 'is-locked' : ''}" data-skin="${skin.id}">
            <div class="skin-preview">${preview.outerHTML}<span class="preview-tag">PREVIEW</span>${isReward ? `<span class="reward-ribbon">${skin.ultimateReward ? 'ULTIMATE REWARD' : 'DECK REWARD'}</span>` : ''}</div>
            <div class="skin-name">${skin.name}</div>
            <div class="skin-desc">${skin.desc}</div>
            <button class="btn ${owned ? 'btn-secondary' : isReward ? 'btn-ghost' : 'btn-gold'} skin-btn" data-skin="${skin.id}" ${disabled ? 'disabled' : ''}>${label}</button>
          </div>`;
      })
      .join('');
    $$('#skins-grid .skin-btn').forEach((btn) => {
      btn.addEventListener('click', () => chooseSkin(btn.dataset.skin));
    });

    /* Card wobbles with the pointer; clicking it opens the centered preview. */
    $$('#skins-grid .skin-preview').forEach((previewEl) => {
      const card = previewEl.querySelector('.card');
      const id = previewEl.closest('.skin-item').dataset.skin;
      previewEl.addEventListener('pointermove', (e) => {
        if (card) applyCardTilt(card, e.clientX, e.clientY);
      });
      previewEl.addEventListener('pointerleave', () => {
        if (card) resetCardTilt(card);
      });
      previewEl.addEventListener('click', () => openSkinPreview(id));
    });
  }

  function chooseSkin(id) {
    const skin = CARD_SKINS.find((s) => s.id === id);
    if (!skin) return;
    if (Cosmetics.owned.includes(id)) {
      Cosmetics.equip(id);
      toast(`${skin.name} equipped`, 'win');
      audio.click();
    } else if (skin.deckReward || skin.ultimateReward) {
      toast(skin.ultimateReward ? 'Clear any Ultimate Stake' : `Complete every stake of ${rewardDeckName(skin)}`, 'push', 2000);
      audio.wrong();
      return;
    } else if (Cosmetics.buy(id)) {
      toast(`${skin.name} unlocked & equipped!`, 'win');
      audio.jackpot();
    } else {
      audio.wrong();
      return;
    }
    renderCosmetics();
    if (deckPickId && !els.overlays.deckpick.classList.contains('hidden')) renderDeckReward(deckPickId);
  }

  /* ---------- centered skin preview ---------- */
  function openSkinPreview(id) {
    const skin = CARD_SKINS.find((s) => s.id === id);
    if (!skin) return;
    previewSkinId = id;

    const big = $('#skin-preview-big');
    big.innerHTML = `
      <div class="preview-flip" id="preview-flip">
        <div class="preview-flip-inner">
          <div class="preview-face preview-front"></div>
          <div class="preview-face preview-back">
            <div class="card back-card skin-${skin.id} back-${skin.id}">
              <div class="card-fx" aria-hidden="true"></div>
              <div class="back-emblem">
                <span class="back-logo">HIGH ROLLER</span>
                <span class="back-suits">♠ ♥ ♦ ♣</span>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    big.querySelector('.preview-front').append(cardElement({ rank: 14, label: 'A', suit: SUITS[0] }, '', id));
    big.querySelector('#preview-flip').addEventListener('click', () => {
      big.querySelector('#preview-flip').classList.toggle('is-flipped');
      audio.flip();
    });

    $('#skin-preview-name').textContent = skin.name;
    $('#skin-preview-desc').textContent = skin.desc;

    const owned = Cosmetics.owned.includes(id);
    const equipped = Cosmetics.equipped === id;
    const isReward = Boolean(skin.deckReward || skin.ultimateReward);
    const action = $('#btn-skin-preview-buy');
    action.textContent = equipped ? 'EQUIPPED' : owned ? 'EQUIP' : isReward ? 'DECK REWARD' : `BUY ${skin.price}`;
    action.disabled = equipped || (!owned && (isReward || Cosmetics.chips < skin.price));

    $('#skin-preview-layer').classList.remove('hidden');
  }

  function closeSkinPreview() {
    $('#skin-preview-layer').classList.add('hidden');
    previewSkinId = null;
  }

  $('#skin-preview-layer').addEventListener('pointermove', (e) => {
    $$('#skin-preview-big .card').forEach((card) => applyCardTilt(card, e.clientX, e.clientY, 1.5));
  });

  $('#skin-preview-layer').addEventListener('pointerleave', () => {
    $$('#skin-preview-big .card').forEach((card) => resetCardTilt(card));
  });

  $('#btn-skin-preview-buy').addEventListener('click', () => {
    if (!previewSkinId) return;
    chooseSkin(previewSkinId);
    closeSkinPreview();
  });

  $('#btn-skin-preview-back').addEventListener('click', () => {
    audio.click();
    closeSkinPreview();
  });

  $('#btn-cosmetics').addEventListener('click', () => {
    audio.click();
    renderCosmetics();
    showScreen('screen-cosmetics');
  });

  $('#btn-cosmetics-back').addEventListener('click', () => {
    audio.click();
    showScreen('screen-menu');
  });

  /* ---------- mid-run skin picker (pause menu) ---------- */
  function refreshTopCardSkin() {
    if (!game || !game.topCard) return;
    els.topCardSlot.innerHTML = '';
    els.topCardSlot.append(cardElement(game.topCard));
  }

  function renderSkinPicker() {
    const owned = CARD_SKINS.filter((skin) => Cosmetics.owned.includes(skin.id));
    $('#picker-grid').innerHTML = owned
      .map(
        (skin) => `
        <button class="picker-item ${Cosmetics.equipped === skin.id ? 'is-equipped' : ''}" data-skin="${skin.id}">
          ${cardElement({ rank: 14, label: 'A', suit: SUITS[0] }, '', skin.id).outerHTML}
          <span class="picker-name">${skin.name}</span>
        </button>`,
      )
      .join('');

    $$('#picker-grid .picker-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        Cosmetics.equip(btn.dataset.skin);
        renderSkinPicker();
        refreshTopCardSkin();
        audio.click();
      });
    });
  }

  $('#btn-pause-skins').addEventListener('click', () => {
    audio.click();
    renderSkinPicker();
    els.overlays.skinpicker.classList.remove('hidden');
  });

  $('#btn-picker-close').addEventListener('click', () => {
    audio.click();
    els.overlays.skinpicker.classList.add('hidden');
  });

  $('#btn-chips-help').addEventListener('click', () => {
    audio.click();
    els.overlays.chips.classList.remove('hidden');
  });

  $('#btn-chips-close').addEventListener('click', () => {
    audio.click();
    els.overlays.chips.classList.add('hidden');
  });

  /* ---------- modifier guide ---------- */
  $('#btn-overview-help').addEventListener('click', () => {
    audio.click();
    els.overlays.modifiers.classList.remove('hidden');
  });

  $('#btn-modifiers-close').addEventListener('click', () => {
    audio.click();
    els.overlays.modifiers.classList.add('hidden');
  });

  /* ---------- changelog ---------- */
  function renderChangelog() {
    const groups = [];
    for (const entry of CHANGELOG) {
      const major = entry.version.split('.').slice(0, 2).join('.');
      let group = groups.find((g) => g.major === major);
      if (!group) {
        group = { major, entries: [] };
        groups.push(group);
      }
      group.entries.push(entry);
    }

    const subEntry = (entry, isCurrent) => `
      <div class="changelog-sub">
        <div class="changelog-sub-head">
          <span class="changelog-sub-version">V ${escapeHtml(entry.version)}</span>
          ${isCurrent ? '<span class="changelog-current">CURRENT</span>' : ''}
        </div>
        <ul class="changelog-changes">
          ${entry.changes.map((change) => `<li>${escapeHtml(change)}</li>`).join('')}
        </ul>
      </div>`;

    els.changelogList.innerHTML = groups
      .map((group, index) => {
        const count = group.entries.length;
        return `
          <details class="changelog-group" ${index === 0 ? 'open' : ''}>
            <summary class="changelog-group-head">
              <span class="changelog-version">V ${escapeHtml(group.major)}</span>
              <span class="changelog-count">${count} update${count === 1 ? '' : 's'}</span>
            </summary>
            <div class="changelog-group-body">
              ${group.entries.map((entry) => subEntry(entry, entry === CHANGELOG[0])).join('')}
            </div>
          </details>`;
      })
      .join('');

    /* Accordion: the newest stays expanded, opening another closes it. */
    els.changelogList.querySelectorAll('.changelog-group').forEach((group) => {
      group.addEventListener('toggle', () => {
        if (!group.open) return;
        els.changelogList.querySelectorAll('.changelog-group').forEach((other) => {
          if (other !== group) other.open = false;
        });
      });
    });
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

  /* ---------- info ---------- */
  $('#btn-info').addEventListener('click', () => {
    audio.click();
    els.overlays.info.classList.remove('hidden');
  });

  $('#btn-info-close').addEventListener('click', () => {
    audio.click();
    els.overlays.info.classList.add('hidden');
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
    if (!game || settings.dev) return;
    const ids = [];
    if (game.streak >= 5) ids.push('streak_5');
    if (game.streak >= 10) ids.push('streak_10');
    if (game.streak >= 15) ids.push('streak_15');
    if (game.streak >= 50) ids.push('streak_50');
    if (game.peakPot >= 2000) ids.push('pot_2000');
    if (game.bankroll >= game.quota && game.stageCashouts === 1) ids.push(`single_${game.difficulty.key}`);
    if (game.stage >= 5) ids.push('stage_5');
    if (game.stage >= 10) ids.push('stage_10');
    /* The HUD badge shows pot ÷ bet, so that is what players see as "their" multiplier. */
    const shownMultiplier = game.roundBet > 0 ? Math.max(1, game.pot / game.roundBet) : 1;
    if (game.multiplier >= 20 || Math.round(shownMultiplier) >= 20) ids.push('mult_20');
    if (Object.values(game.ownedItems).reduce((sum, n) => sum + n, 0) >= 5) ids.push('collector');
    if (game.streak >= 25) ids.push('streak_25');
    if (game.stage >= 15) ids.push('stage_15');
    const fresh = Achievements.unlock(ids);
    if (fresh.length) notifyAchievements(fresh);
  }

  function setScoreStatus(text) {
    $('#lose-score-status').textContent = text;
  }

  async function submitRunScore() {
    if (!game) return;
    if (settings.dev) {
      setScoreStatus('Dev mode – score not saved.');
      return;
    }
    const score = game.stage;
    const duration = game.runSeconds;
    const difficulty = game.difficulty.key;
    if (!session || session.guest) {
      setScoreStatus('');
      return;
    }
    setScoreStatus('');
    try {
      const best = await Leaderboard.bestFor(session.username, difficulty);
      if (score <= best) return;
      await Leaderboard.submitScore(score, difficulty, duration);
      setScoreStatus(`New best! Stage ${score} in ${formatPlaytime(duration)} saved as ${session.username}.`);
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
  function startRun(deckId, stakeId, withIntro = false) {
    runId += 1;
    disarmQuit();
    document.querySelectorAll('.flip-wrap, .gain-popup').forEach((el) => el.remove());
    game = new Game(deckId, stakeId);
    game.devAlwaysWin = devActive() && devAlwaysWin;
    window.__game = game; /* debug hook */
    Stats.recordRun();
    window.__debug = {
      refresh: () => {
        updateHud();
        updateStreak(false);
        updatePreviews();
        renderHouseEvent();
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
    const started = startRound();
    /* The Ultimate Stake explains its Evil Joker once, when the run is started from the deck selection. */
    if (started && withIntro && game.isUltimate && game.stage === 1) openJokerIntro();
  }

  function openJokerIntro() {
    const visual = $('#joker-intro-visual');
    visual.innerHTML = '';
    visual.append(cardElement(EVIL_JOKER, 'large'));
    els.overlays.jokerIntro.classList.remove('hidden');
  }

  $('#btn-joker-continue').addEventListener('click', () => {
    audio.click();
    els.overlays.jokerIntro.classList.add('hidden');
  });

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
    game.peekCharges = 0;
    clearPeek();
    renderInventory();
    renderBuffs();
    renderOwnedShelf();
    renderHouseEvent();
    startDecisionTimer();
    return true;
  }

  function updateHud() {
    if (!game) return;
    els.stage.textContent = String(game.stage);
    els.bankroll.textContent = money(game.bankroll);
    els.bet.textContent = money(game.roundBet);
    els.pot.textContent = money(game.pot);
    els.quotaText.textContent = `${money(game.bankroll)} / ${money(game.quota)}`;
    const pct = Math.min(100, (game.bankroll / game.quota) * 100);
    els.quotaFill.style.width = `${pct}%`;
    els.previewPass.textContent = money(game.pot);
    /* Cashing out would reach the quota: set the button on fire. */
    const wouldClear = game.roundActive && game.quota > 0 && game.bankroll + game.pot >= game.quota;
    els.btnPass.classList.toggle('would-clear', wouldClear);
    els.bankroll.classList.toggle('is-low', game.bankroll < game.roundBet);
    const doubled = game.roundDoubled;
    els.doubleLabel.textContent = doubled ? t('hud.undoDouble') : t('hud.double');
    els.doubleAmount.textContent = money(doubled ? game.roundBet / 2 : game.pot * 2);
    els.doubleBtn.disabled = !(
      game.roundActive &&
      game.streak === 0 &&
      (doubled || game.doubleIntent || game.bankroll >= game.roundBet)
    );
    updatePotHeat();
  }

  /* Pot heat: the table shakes and burns harder as the pot grows. */
  function updatePotHeat() {
    const pot = game ? game.pot : 0;
    const tier = pot >= 1000 ? 4 : pot >= 500 ? 3 : pot >= 250 ? 2 : pot >= 100 ? 1 : 0;
    els.gameWrap.classList.remove('pot-heat-1', 'pot-heat-2', 'pot-heat-3', 'pot-heat-4');
    if (tier > 0) els.gameWrap.classList.add(`pot-heat-${tier}`);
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
    audio.setMusicIntensity(Math.min(3, level));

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

  /* Big cashout (worth a large share of the stage quota): gold flash, coin rain and jackpot sound.
     Tiers scale with the quota: hot ≥ 25 %, big ≥ 50 %, mega ≥ 100 %, legendary ≥ 200 %. */
  function bigWinCelebration(amount, tier = 'big') {
    const hot = tier === 'hot';
    const mega = tier === 'mega' || tier === 'legend';
    const legend = tier === 'legend';
    if (legend) audio.legendaryJackpot();
    else if (mega) audio.megaJackpot();
    else if (hot) audio.cashout();
    else audio.jackpot();
    thumpTable();
    coinRain(legend ? 200 : mega ? 120 : hot ? 26 : 70);
    confettiBurst(legend ? 140 : mega ? 90 : hot ? 12 : 50);
    if (legend) emberBurst(60);
    const btnRect = $('#btn-pass').getBoundingClientRect();
    coinBurst(btnRect.left + btnRect.width / 2, btnRect.top, legend ? 110 : mega ? 70 : hot ? 16 : 40);

    const fx = els.bigWinFx;
    fx.classList.toggle('mega', mega);
    fx.classList.toggle('legend', legend);
    fx.classList.toggle('hot', hot);
    fx.querySelector('.big-win-title').textContent = legend
      ? 'LEGENDARY JACKPOT'
      : mega
        ? 'MEGA JACKPOT'
        : hot
          ? 'HOT CASHOUT'
          : 'BIG CASHOUT';
    fx.querySelector('.big-win-amount').textContent = money(amount);
    fx.classList.remove('hidden', 'play');
    void fx.offsetWidth;
    fx.classList.add('play');
    clearTimeout(bigWinTimeout);
    bigWinTimeout = setTimeout(() => fx.classList.add('hidden'), legend ? 5200 : mega ? 3300 : hot ? 1300 : 1900);

    if (mega) {
      const waves = legend ? 7 : 3;
      for (let i = 0; i < waves; i += 1) {
        setTimeout(() => {
          coinRain(legend ? 100 : 70);
          confettiBurst(legend ? 80 : 50);
          emberBurst(legend ? 40 : 24);
          audio.cashout();
          if (i < waves - 1) thumpTable();
        }, 300 + i * (legend ? 450 : 350));
      }
    }
  }

  function updateStreak(pulse) {
    if (!game) return;
    els.streakLabel.textContent = `STREAK ${game.streak}`;
    /* Show the pot multiplier (pot ÷ bet): 1 at round start, e.g. 1.7 after a $7 win on a $10 bet. */
    const potMultiplier = game.roundBet > 0 ? Math.max(1, game.pot / game.roundBet) : 1;
    els.multBadge.textContent = `×${formatMult(potMultiplier)}`;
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
    if (settings.dev && devTimerOff) return;
    timerActive = true;
    timerLastTick = decisionSeconds();
    timerDeadline = performance.now() + decisionSeconds() * 1000;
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
    els.timerText.textContent = decisionSeconds().toFixed(1);
  }

  /* Push the deadline back (e.g. after using an item). The fixed 5s window stays the rule. */
  function extendDecisionTimer(ms) {
    if (!timerActive) return;
    timerDeadline += ms;
    timerLastTick = Math.ceil(Math.max(0, timerDeadline - performance.now()) / 1000);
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
    /* Grace can push the deadline past the original window: never show more than a full bar. */
    const ratio = Math.min(1, remaining / (decisionSeconds() * 1000));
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
    if (res.shielded) {
      toast('SAFETY NET USED', 'push');
      renderBuffs();
      updateHud();
      updateStreak(false);
      updatePreviews();
      refreshPeek();
      setLocked(false);
      startDecisionTimer();
      return;
    }
    game.peekCharges = 0;
    clearPeek();
    shakeTable();
    toast(res.salvaged ? `TIME'S UP · +${money(res.salvaged)} SAVED` : "TIME'S UP", 'lose');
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

  /* Pointer tilt + holo position for any card (shop, preview and in-game). */
  function applyCardTilt(card, clientX, clientY, strength = 1) {
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    card.style.setProperty('--angle', `${Math.round(px * 360)}deg`);
    card.style.setProperty('--ry', `${((px - 0.5) * 16 * strength).toFixed(1)}deg`);
    card.style.setProperty('--rx', `${((0.5 - py) * 12 * strength).toFixed(1)}deg`);
  }

  function resetCardTilt(card) {
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '50%');
    card.style.setProperty('--angle', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--rx', '0deg');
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
      refreshPeek();
      checkRunAchievements();
      Stats.recordGuess(game.pot, game.streak);
      renderBuffs();
      if (game.pot >= 100) emberBurst(Math.min(24, Math.floor(game.pot / 100) * 3));
      const rect = els.cardStage.getBoundingClientRect();
      sparkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
      setLocked(false);
      startDecisionTimer();
    } else if (res.outcome === 'push') {
      audio.push();
      toast(res.saved ? 'NINTH LIFE · PUSH' : 'PUSH', 'push');
      wrap.classList.add('discard');
      await wait(320);
      if (myRun !== runId) return;
      wrap.remove();
      if (res.saved) {
        els.topCardSlot.innerHTML = '';
        els.topCardSlot.append(cardElement(game.topCard));
        renderBuffs();
      }
      updateHud();
      updatePreviews();
      refreshPeek();
      setLocked(false);
      startDecisionTimer();
    } else if (res.outcome === 'shielded') {
      audio.push();
      toast(res.joker ? 'SAFETY NET · EVIL JOKER BLOCKED' : 'SAFETY NET USED', 'push');
      els.topCardSlot.innerHTML = '';
      els.topCardSlot.append(cardElement(game.topCard));
      wrap.remove();
      updateHud();
      updatePreviews();
      refreshPeek();
      renderBuffs();
      setLocked(false);
      startDecisionTimer();
    } else if (res.outcome === 'joker') {
      game.peekCharges = 0;
      clearPeek();
      audio.wrong();
      shakeTable();
      toast(`EVIL JOKER · BET LOST −${money(res.penalty)}`, 'lose', 2200);
      /* Keep the joker on the table – the player cannot guess against it. */
      wrap.classList.add('to-slot');
      await wait(260);
      if (myRun !== runId) return;
      els.topCardSlot.innerHTML = '';
      els.topCardSlot.append(cardElement(res.card));
      wrap.remove();
      updateHud();
      await wait(1000);
      if (myRun !== runId) return;
      const ok = startRound();
      if (ok) {
        const next = els.topCardSlot.querySelector('.card');
        if (next) next.classList.add('card-slide-in');
        setLocked(false);
      }
    } else {
      game.peekCharges = 0;
      clearPeek();
      audio.wrong();
      shakeTable();
      const saved = res.salvaged ? ` · +${money(res.salvaged)} SAVED` : '';
      toast(`${res.tie ? `TIE LOSES −${money(game.roundBet)}` : `BET LOST −${money(game.roundBet)}`}${saved}`, 'lose');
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
    game.peekCharges = 0;
    const myRun = runId;
    setLocked(true);
    const res = game.cashOut();
    if (!res) {
      setLocked(false);
      return;
    }

    const ratio = game.quota > 0 ? res.amount / game.quota : 0;
    const tier = ratio >= 2 ? 'legend' : ratio >= 1 ? 'mega' : ratio >= 0.5 ? 'big' : ratio >= 0.25 ? 'hot' : null;
    if (tier) {
      bigWinCelebration(res.amount, tier);
    } else {
      audio.cashout();
      const btnRect = $('#btn-pass').getBoundingClientRect();
      coinBurst(btnRect.left + btnRect.width / 2, btnRect.top, 18);
    }
    toast(`CASHED OUT +${money(res.amount)}`, 'win');
    Stats.recordCashout(res.amount);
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
      <div class="stat"><span>Stage</span><strong>${game.stage}</strong></div>
      <div class="stat"><span>Best streak</span><strong>${game.bestStreak}</strong></div>
      <div class="stat"><span>Run time</span><strong>${formatPlaytime(game.runSeconds)}</strong></div>
      <div class="stat"><span>Correct guesses</span><strong>${game.correctGuesses}</strong></div>
      <div class="stat"><span>False guesses</span><strong>${game.falseGuesses}</strong></div>`;
  }

  function showLose(reason = 'bankrupt') {
    const titles = { bankrupt: t('lose.bankrupt'), quit: t('lose.quit'), complete: t('lose.complete') };
    const subs = {
      bankrupt: t('lose.bankruptSub'),
      quit: t('lose.quitSub'),
      complete: t('lose.completeSub'),
    };
    if (reason === 'complete') audio.win();
    else audio.lose();
    $('#lose-title').textContent = titles[reason] || titles.bankrupt;
    $('#lose-title').classList.toggle('complete-title', reason === 'complete');
    $('#lose-sub').textContent = subs[reason] || subs.bankrupt;
    fillStats($('#lose-stats'));
    els.overlays.lose.classList.remove('hidden');
    submitRunScore();
  }

  function endRun(reason) {
    stopDecisionTimer();
    clearPeek();
    if (game) game.peekCharges = 0;
    paused = false;
    hideOverlays();
    showLose(reason);
  }

  /* ---------- stage clear → tax → shop ---------- */
  function handleStageClear() {
    stopDecisionTimer();
    audio.win();
    confettiBurst(90);
    checkRunAchievements();
    Stats.recordStageClear(game.stage);

    const newlyCompleted =
      game.stage >= STAKE_CLEAR_STAGE ? DeckProgress.complete(game.deckDef.id, game.stakeDef.id) : false;
    if (newlyCompleted) {
      const chipReward = game.stakeDef.chips;
      Cosmetics.addChips(chipReward);
      toast(`+${chipReward} CHIPS`, 'win', 1800);
      toast(`${game.deckDef.name} · ${game.stakeDef.name} STAKE COMPLETE`, 'achievement', 2600);
      /* All three stakes done: the deck's special card skin is unlocked. */
      if (DeckProgress.isDeckComplete(game.deckDef.id)) {
        const rewardSkin = CARD_SKINS.find((s) => s.deckReward === game.deckDef.id);
        if (rewardSkin && Cosmetics.grant(rewardSkin.id)) {
          toast(`SKIN UNLOCKED · ${rewardSkin.name}`, 'win', 2800);
          audio.achievement();
        }
      }
      if (game.stakeDef.ultimate) {
        const ultSkin = grantUltimateRewardSkin();
        if (ultSkin) {
          toast(`SKIN UNLOCKED · ${ultSkin.name}`, 'win', 2800);
          audio.achievement();
        }
      }
    }

    /* Deck achievements come from the saved deck state, not from "just completed",
       so legacy or dev-cleared stakes still unlock them (unlock() de-duplicates). */
    if (game.stage >= STAKE_CLEAR_STAGE && !settings.dev) {
      const ids = ['stake_first'];
      if (DeckProgress.isDeckComplete(game.deckDef.id)) ids.push('deck_master');
      if (DeckProgress.allComplete()) ids.push('all_decks');
      const fresh = Achievements.unlock(ids);
      if (fresh.length) notifyAchievements(fresh);
    }

    const tax = game.applyTax();
    updateHud();
    updateStreak(false);
    updatePreviews();
    openStageClear(tax);

    /* Stage 10 done: endless mode or finish the run. */
    $('#clear-stake-note').classList.toggle('hidden', !newlyCompleted);
    $('#btn-enter-shop').textContent = newlyCompleted ? t('stage.endless') : t('stage.enterShop');
    $('#btn-finish-run').classList.toggle('hidden', !newlyCompleted);
  }

  function openStageClear(tax) {
    const before = tax.before;
    const afterInterest = tax.afterInterest;
    const after = tax.after;
    $('#clear-stage').textContent = String(game.stage);
    $('#clear-interest-label').textContent = `Interest · ${Math.round(tax.interestRate * 100)}%`;
    $('#clear-tax-label').textContent = `Tax · ${Math.round(tax.rate * 100)}%`;
    $('#clear-before').textContent = money(before);
    $('#clear-interest').textContent = `+${money(tax.interest)}`;
    $('#clear-tax').textContent = '−$0';
    $('#clear-after').textContent = money(before);
    const fill = $('#clear-fill');
    fill.style.width = '100%';
    els.overlays.stageClear.classList.remove('hidden');

    const afterEl = $('#clear-after');
    const taxEl = $('#clear-tax');
    const duration = 1500;
    const startedAt = performance.now();
    /* First let the interest count up, then tax it back down. */
    const interestShare = tax.interest > 0 ? 0.22 : 0;

    const animate = (now) => {
      const t = Math.min(1, (now - startedAt) / duration);
      let current;
      if (t < interestShare) {
        current = before + (afterInterest - before) * (t / interestShare);
      } else {
        const p = (t - interestShare) / (1 - interestShare);
        const eased = 1 - Math.pow(1 - p, 3);
        current = afterInterest - (afterInterest - after) * eased;
      }
      afterEl.textContent = money(current);
      taxEl.textContent = `−${money(Math.max(0, afterInterest - Math.min(current, afterInterest)))}`;
      const ratio = before > 0 ? Math.min(1, current / before) : 0;
      fill.style.width = `${ratio * 100}%`;
      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        afterEl.textContent = money(after);
        taxEl.textContent = `−${money(tax.tax)}`;
        fill.style.width = `${before > 0 ? (after / before) * 100 : 0}%`;
      }
    };
    requestAnimationFrame(animate);
  }

  /* ---------- shop ---------- */
  function openShop() {
    shopSold = new Set();
    shopOffers = rollShopOffers(game.ownedItems);
    specialOffer = rollSpecialOffer(game);
    specialSold = false;
    consumableSold = new Set();
    consumableOffers = rollConsumableOffers();
    freeRerollsUsed = 0;
    shopRerollsUsed = 0;
    disarmDiscard();
    audio.setMusicIntensity(1);
    renderShop();
    showScreen('screen-shop');
  }

  function disarmDiscard() {
    discardArmed = null;
    clearTimeout(discardTimer);
  }

  /* First click arms the X ("Sure? – No refund"), the second one discards. */
  function handleDiscard(slot) {
    if (!game || !game.inventory[slot]) return;
    if (discardArmed === slot) {
      game.inventory.splice(slot, 1);
      disarmDiscard();
      audio.push();
      toast('Item discarded', 'push');
      renderShop();
      return;
    }
    discardArmed = slot;
    audio.click();
    clearTimeout(discardTimer);
    discardTimer = setTimeout(() => {
      disarmDiscard();
      if ($('#screen-shop').classList.contains('is-active')) renderShop();
    }, 2600);
    renderShop();
  }

  /* Keep enough money to pay the next bet. */
  function shopReserve() {
    return game ? Math.round(game.bet * STAGE_GROWTH) : 0;
  }

  /* Every reroll in the same shop costs 20% more than the one before. */
  function currentRerollCost() {
    const base = shopRerollCost(game.stage) * Math.pow(1.2, shopRerollsUsed);
    return Math.round(base / 5) * 5;
  }

  function renderShop() {
    hideItemTip(tipOwner);
    const reserve = shopReserve();
    const spendable = game.bankroll - reserve;
    const nextQuota = Math.round(game.quota * QUOTA_GROWTH);
    $('#shop-stage').textContent = String(game.stage);
    $('#shop-next-bet').textContent = money(reserve);
    $('#shop-next-quota').textContent = money(nextQuota);
    $('#shop-next-bet').classList.toggle('is-danger', spendable < 0);
    $('#shop-balance').textContent = money(game.bankroll);
    const reserveNote = $('#shop-reserve-note');
    reserveNote.textContent =
      spendable < 0 ? 'You are short of the next bet!' : `${money(spendable)} free to spend`;
    reserveNote.classList.toggle('is-danger', spendable < 0);

    const freeLeft = Math.max(0, (game.ownedItems.free_reroll || 0) - freeRerollsUsed);
    const rerollCost = currentRerollCost();
    const rerollBtn = $('#btn-shop-reroll');
    rerollBtn.textContent = freeLeft > 0 ? t('shop.rerollFree') : t('shop.reroll', { n: money(rerollCost) });
    rerollBtn.disabled = freeLeft === 0 && spendable < rerollCost;

    const atLimit = upgradeCount(game) >= UPGRADE_LIMIT;
    const discount = game.shopDiscount;

    const pipsFor = (item, owned) =>
      Array.from({ length: item.max }, (_, i) => `<span class="shop-pip ${i < owned ? 'is-filled' : ''}"></span>`).join('');

    const offerCards = shopOffers
      .map((item) => {
        const price = shopPrice(item, game.stage, discount);
        const sold = shopSold.has(item.id);
        const owned = game.ownedItems[item.id] || 0;
        const maxed = owned >= item.max;
        const affordable = spendable >= price;
        const disabled = sold || maxed || atLimit || !affordable;
        return `
          <article class="shop-card has-item-tip ${sold ? 'is-sold' : ''}" data-item-id="${item.id}" tabindex="0" aria-label="${item.name}">
            <div class="shop-card-top">
              <div class="shop-item-icon">${item.icon}</div>
              <div class="shop-pips" title="${owned} of ${item.max} owned">
                ${pipsFor(item, owned)}<span class="shop-pips-label">${owned}/${item.max}</span>
              </div>
            </div>
            <div class="shop-item-body">
              <div class="shop-item-name">${item.name}</div>
            </div>
            <div class="shop-card-foot">
              <span class="shop-price-tag ${!affordable && !sold ? 'is-short' : ''}">${money(price)}</span>
              <button class="btn btn-gold shop-buy" data-item="${item.id}" ${disabled ? 'disabled' : ''}>
                ${sold ? 'SOLD' : maxed ? 'MAX' : atLimit ? 'LIMIT' : 'BUY'}
              </button>
            </div>
          </article>`;
      })
      .join('');
    $('#shop-items').innerHTML =
      offerCards || '<div class="shop-empty">Everything is maxed out. The house is impressed.</div>';

    $$('#shop-items .shop-buy').forEach((btn) => {
      btn.addEventListener('click', () => buyShopItem(btn.dataset.item));
    });

    /* Special shelf: one offer, and only while no special is owned. */
    const specialSection = $('#shop-special-section');
    if (specialOffer && !specialSold) {
      const price = shopPrice(specialOffer, game.stage, discount);
      const affordable = spendable >= price;
      const disabled = atLimit || !affordable;
      specialSection.classList.remove('hidden');
      $('#shop-special').innerHTML = `
        <article class="shop-card is-special has-item-tip" data-item-id="${specialOffer.id}" tabindex="0" aria-label="${specialOffer.name}">
          <div class="shop-card-top">
            <div class="shop-item-icon">${specialOffer.icon}</div>
            <span class="special-tag">SPECIAL</span>
          </div>
          <div class="shop-item-body">
            <div class="shop-item-name">${specialOffer.name}</div>
          </div>
          <div class="shop-card-foot">
            <span class="shop-price-tag ${!affordable ? 'is-short' : ''}">${money(price)}</span>
            <button class="btn btn-gold shop-buy" data-item="${specialOffer.id}" ${disabled ? 'disabled' : ''}>
              ${atLimit ? 'LIMIT' : 'BUY'}
            </button>
          </div>
        </article>`;
      $$('#shop-special .shop-buy').forEach((btn) => {
        btn.addEventListener('click', () => buyShopItem(btn.dataset.item));
      });
    } else {
      specialSection.classList.add('hidden');
      $('#shop-special').innerHTML = '';
    }

    const consumableCards = consumableOffers
      .map((item) => {
        const price = shopPrice(item, game.stage, discount);
        const sold = consumableSold.has(item.id);
        const full = game.inventory.length >= INVENTORY_MAX;
        const affordable = spendable >= price;
        const disabled = sold || full || !affordable;
        const label = sold ? 'SOLD' : full ? 'FULL' : 'BUY';
        return `
          <article class="shop-card shop-card-consumable ${sold ? 'is-sold' : ''}">
            <div class="shop-card-top">
              <div class="shop-item-icon">${item.icon}</div>
              <span class="shop-consumable-tag">ONE USE</span>
            </div>
            <div class="shop-item-body">
              <div class="shop-item-name">${item.name}</div>
              <div class="shop-item-desc">${item.desc}</div>
            </div>
            <div class="shop-card-foot">
              <span class="shop-price-tag ${!affordable && !sold ? 'is-short' : ''}">${money(price)}</span>
              <button class="btn btn-gold shop-buy" data-consumable="${item.id}" ${disabled ? 'disabled' : ''}>${label}</button>
            </div>
          </article>`;
      })
      .join('');
    els.shopConsumables.innerHTML =
      consumableCards || '<div class="shop-empty">Nothing on the counter right now.</div>';

    $$('#shop-consumables .shop-buy').forEach((btn) => {
      btn.addEventListener('click', () => buyConsumable(btn.dataset.consumable));
    });

    $('#shop-pocket-slots').innerHTML = Array.from({ length: INVENTORY_MAX }, (_, i) => {
      const id = game.inventory[i];
      const def = id ? CONSUMABLES.find((c) => c.id === id) : null;
      const armed = Boolean(def) && discardArmed === i;
      return `
        <div class="shop-pocket ${def ? 'is-filled' : ''} ${armed ? 'is-armed' : ''}">
          <span class="shop-pocket-icon">${def ? def.icon : '·'}</span>
          <span class="shop-pocket-name ${armed ? 'pocket-confirm' : ''}">${armed ? 'Sure? – No refund' : def ? def.name : 'EMPTY SLOT'}</span>
          ${def ? `<button class="pocket-discard ${armed ? 'is-armed' : ''}" data-slot="${i}" title="Discard" aria-label="Discard ${def.name}">✕</button>` : ''}
        </div>`;
    }).join('');

    $$('#shop-pocket-slots .pocket-discard').forEach((btn) => {
      btn.addEventListener('click', () => handleDiscard(Number(btn.dataset.slot)));
    });

    /* Modifier overview: what the upgrades currently add to each modifier. */
    const baseSeconds = game.deckDef.modifier === 'timer' ? 2 : 5;
    const extraCards = Object.values(game.deck.extraRanks).reduce((sum, n) => sum + n, 0);
    const overview = [
      ['Bonus pay per guess', `+${Math.round(game.gainBonus * 100)}%`, game.gainBonus > 0],
      ['Streak mult', `+${game.multBonus}`, game.multBonus > 0],
      ['Total mult', `×${formatMult(game.multFactor)}`, game.multFactor > 1],
      ['Risky mult', `+${Math.round(game.oddsBonus * 100)}%`, game.oddsBonus > 0],
      ['Interest', `+${Math.round(game.interestBonus * 100)}%`, game.interestBonus > 0],
      ['Interest cap', `+${Math.round((game.interestCapFactor - 1) * 100)}%`, game.interestCapFactor > 1],
      ['Tax relief', `−${Math.round(game.taxRelief * 100)}%`, game.taxRelief > 0],
      ['Decision timer', `+${Math.max(0, game.decisionSeconds - baseSeconds)}s`, game.decisionSeconds > baseSeconds],
      ['Bet salvage', `+${Math.round(game.salvageRate * 100)}%`, game.salvageRate > 0],
      ['Cashout bonus', `+${Math.round(game.cashoutBonus * 100)}%`, game.cashoutBonus > 0],
      ['Free rerolls', `+${game.ownedItems.free_reroll || 0}`, (game.ownedItems.free_reroll || 0) > 0],
      ['Extra cards', `+${extraCards}`, extraCards > 0],
    ];
    $('#overview-list').innerHTML = overview
      .map(
        ([label, value, boosted]) => `
        <div class="overview-row ${boosted ? 'is-boosted' : ''}">
          <span class="overview-label">${label}</span>
          <strong class="overview-value">${value}</strong>
        </div>`,
      )
      .join('');
    $('#upgrade-count').textContent = `${upgradeCount(game)} / ${UPGRADE_LIMIT}`;
    $('#special-count').textContent = `${game.specialOwned ? 1 : 0} / 1`;

    const ownedEntries = Object.entries(game.ownedItems);
    $('#shop-owned').innerHTML = ownedEntries.length
      ? ownedEntries
          .map(([id, count]) => {
            const def = SHOP_ITEMS.find((i) => i.id === id);
            return `<span class="owned-chip ${def && def.special ? 'is-special' : ''}"><b>${def ? def.icon : '?'}</b>${def ? def.name : id}<i>×${count}</i></span>`;
          })
          .join('')
      : '<span class="owned-empty">No upgrades yet.</span>';
  }

  function buyShopItem(id) {
    const item =
      shopOffers.find((i) => i.id === id) || (specialOffer && specialOffer.id === id ? specialOffer : null);
    if (!item || shopSold.has(id)) return;
    if (upgradeCount(game) >= UPGRADE_LIMIT) {
      toast(`Upgrade limit reached (${UPGRADE_LIMIT})`, 'lose');
      return;
    }
    const price = shopPrice(item, game.stage, game.shopDiscount);
    if (game.bankroll - price < shopReserve()) return;
    if (!game.buyItem(item, price)) return;
    shopSold.add(id);
    if (item.special) {
      specialSold = true;
      specialOffer = null;
    }
    audio.cashout();
    toast(`${item.name} acquired!`, 'win');
    updateHud();
    renderOwnedShelf();
    renderShop();
  }

  $('#btn-shop-reroll').addEventListener('click', () => {
    if (!game) return;
    const freeLeft = Math.max(0, (game.ownedItems.free_reroll || 0) - freeRerollsUsed);
    const cost = currentRerollCost();
    if (freeLeft > 0) {
      freeRerollsUsed += 1;
    } else if (game.bankroll - cost >= shopReserve()) {
      game.bankroll -= cost;
    } else {
      return;
    }
    shopRerollsUsed += 1;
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
    /* The new stage is reached now – check stage achievements before the next round. */
    checkRunAchievements();
    updateHud();
    updateStreak(false);
    showScreen('screen-game');
    announceHouseEvent();
    const ok = startRound();
    if (ok) setLocked(false);
  });

  $('#btn-enter-shop').addEventListener('click', () => {
    audio.click();
    els.overlays.stageClear.classList.add('hidden');
    openShop();
  });

  $('#btn-finish-run').addEventListener('click', () => {
    audio.click();
    els.overlays.stageClear.classList.add('hidden');
    endRun('complete');
  });

  function buyConsumable(id) {
    const item = consumableOffers.find((c) => c.id === id);
    if (!item || consumableSold.has(id)) return;
    if (game.inventory.length >= INVENTORY_MAX) {
      toast('Inventory full', 'lose');
      return;
    }
    const price = shopPrice(item, game.stage);
    if (game.bankroll - price < shopReserve()) return;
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
    if (game.nextGainMultiplier > 1) {
      chips.push(`<span class="buff-chip double">×${game.nextGainMultiplier} NEXT CORRECT GUESS</span>`);
    }
    if (game.bonusMult > 0) {
      chips.push(`<span class="buff-chip heat">+${game.bonusMult} MULT NEXT CORRECT GUESS</span>`);
    }
    if (game.shieldActive) chips.push('<span class="buff-chip shield">SAFETY NET</span>');
    els.buffRow.innerHTML = chips.join('');
  }

  /* Permanent upgrades owned this run – same card look as the shop, mini variant. */
  function renderOwnedShelf() {
    if (!els.ownedShelf) return;
    hideItemTip(tipOwner);
    if (!game) {
      els.ownedShelf.innerHTML = '';
      return;
    }
    els.ownedShelf.innerHTML = SHOP_ITEMS.filter((item) => (game.ownedItems[item.id] || 0) > 0)
      .map((item) => {
        const owned = game.ownedItems[item.id];
        const pips = Array.from(
          { length: item.max },
          (_, i) => `<span class="shop-pip ${i < owned ? 'is-filled' : ''}"></span>`,
        ).join('');
        return `
          <article class="shop-card shop-card-mini ${item.special ? 'is-special' : ''} has-item-tip" data-item-id="${item.id}" tabindex="0" aria-label="${item.name}">
            <div class="shop-card-top">
              <div class="shop-item-icon">${item.icon}</div>
              <div class="shop-pips">${pips}<span class="shop-pips-label">×${owned}</span></div>
            </div>
            <div class="shop-item-body">
              <div class="shop-item-name">${item.name}</div>
            </div>
          </article>`;
      })
      .join('');
  }

  /* House Event chip in the table (stage 3, 6, 9 …). */
  function renderHouseEvent() {
    if (!game || !game.houseEvent) {
      els.houseEvent.classList.add('hidden');
      return;
    }
    const event = game.houseEvent;
    let desc = event.desc;
    if (event.id === 'cold_deck' && game.houseEventData && game.houseEventData.burnedRank) {
      desc = `${rankLabel(game.houseEventData.burnedRank)} lost a copy.`;
    }
    els.houseEventName.textContent = event.name;
    els.houseEventDesc.textContent = desc;
    els.houseEvent.classList.remove('hidden');
  }

  function announceHouseEvent() {
    if (!game || !game.houseEvent) return;
    const event = game.houseEvent;
    let text = `HOUSE EVENT · ${event.name}`;
    if (event.id === 'cold_deck' && game.houseEventData && game.houseEventData.burnedRank) {
      text += ` · ${rankLabel(game.houseEventData.burnedRank)} BURNED`;
    }
    toast(text, 'lose', 2400);
  }

  function clearPeek() {
    els.peekCard.classList.add('hidden');
    els.peekCard.innerHTML = '';
  }

  function showPeek(card) {
    els.peekCard.innerHTML = '';
    els.peekCard.append(cardElement(card, 'medium'));
    els.peekCard.dataset.label = `NEXT · ${game.peekCharges} LEFT`;
    els.peekCard.classList.remove('hidden');
  }

  /* Peek reveals the next 3 cards, one after another. */
  function refreshPeek() {
    if (!game || !game.roundActive || game.peekCharges <= 0) {
      clearPeek();
      return;
    }
    game.peekCharges -= 1;
    if (game.peekCharges <= 0) {
      clearPeek();
      return;
    }
    const card = game.peekNextCard();
    if (card) showPeek(card);
    else clearPeek();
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
      game.peekCharges = 3;
      const card = game.peekNextCard();
      if (card) showPeek(card);
      toast('PEEK ARMED · 3 CARDS', 'push');
    } else if (id === 'double') {
      game.nextGainMultiplier = Math.min(4, game.nextGainMultiplier * 2);
      toast(`ENCORE ×${game.nextGainMultiplier}`, 'win');
    } else if (id === 'mult_up') {
      game.bonusMult += 3;
      toast('MULT UP · +3 NEXT CORRECT GUESS', 'win');
    } else if (id === 'shield') {
      game.shieldActive = true;
      toast('SAFETY NET ARMED', 'win');
    }

    /* Using an item buys a little breathing room instead of eating the clock. */
    extendDecisionTimer(ITEM_GRACE_MS);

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
    els.deckTitle.textContent = burning ? t('deck.burn') : t('deck.title');
    els.deckSub.textContent = `${total} cards${burning ? ' · pick one to destroy' : ''}`;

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
    extendDecisionTimer(ITEM_GRACE_MS);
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

  /* In-game cards tilt and shift their holo with the pointer too. */
  els.table.addEventListener('pointermove', (e) => {
    const card = e.target.closest ? e.target.closest('.card') : null;
    if (card) applyCardTilt(card, e.clientX, e.clientY, 1.3);
  });

  els.table.addEventListener('pointerout', (e) => {
    const card = e.target.closest ? e.target.closest('.card') : null;
    if (!card || (e.relatedTarget && card.contains(e.relatedTarget))) return;
    resetCardTilt(card);
  });

  $('#btn-resume').addEventListener('click', () => {
    paused = false;
    disarmQuit();
    els.overlays.pause.classList.add('hidden');
    audio.click();
  });

  $('#btn-restart').addEventListener('click', () => {
    audio.click();
    restartRun();
  });

  function restartRun() {
    if (!game) return;
    startRun(game.deckDef.id, game.stakeDef.id);
  }

  /* Left click: double the stake of the current pot, a second click undoes it. */
  function doubleForPot() {
    if (!game || locked || paused || anyOverlayOpen()) return;
    const changed = game.roundDoubled ? game.undoDoubleDown() : game.doubleDown();
    if (!changed) {
      audio.wrong();
      return;
    }
    if (!game.roundDoubled) game.doubleIntent = false;
    audio.cashout();
    thumpTable();
    toast(game.roundDoubled ? 'DOUBLE DOWN!' : 'DOUBLE DOWN OFF', game.roundDoubled ? 'win' : 'push');
    updateHud();
    updateStreak(false);
    updatePreviews();
  }

  /* Right click: toggle the doubling (and its stage-wide intent) on/off. */
  function toggleDoubleDown() {
    if (!game || locked || paused || anyOverlayOpen()) return;
    let changed;
    if (game.roundDoubled) {
      changed = game.undoDoubleDown();
      if (changed) game.doubleIntent = false;
    } else if (game.doubleIntent) {
      /* Intent is on but this round could not double (low bankroll) – switch it off. */
      game.doubleIntent = false;
      changed = true;
    } else {
      changed = game.doubleDown();
      if (changed) game.doubleIntent = true;
    }
    if (!changed) {
      audio.wrong();
      return;
    }
    audio.cashout();
    thumpTable();
    toast(game.roundDoubled ? 'DOUBLE DOWN!' : 'DOUBLE DOWN OFF', game.roundDoubled ? 'win' : 'push');
    updateHud();
    updateStreak(false);
    updatePreviews();
  }

  $('#btn-double-down').addEventListener('click', doubleForPot);
  $('#btn-double-down').addEventListener('contextmenu', (e) => {
    e.preventDefault();
    toggleDoubleDown();
  });

  function showRunRestarted() {
    const el = $('#run-restarted');
    if (!el) return;
    el.classList.remove('is-visible');
    void el.offsetWidth; /* force reflow so the animation can replay */
    el.classList.add('is-visible');
    clearTimeout(runRestartedTimeout);
    runRestartedTimeout = setTimeout(() => el.classList.remove('is-visible'), 1550);
  }

  $('#btn-pause-settings').addEventListener('click', () => {
    audio.click();
    els.overlays.pause.classList.add('hidden');
    openSettings('pause');
  });

  $('#btn-quit').addEventListener('click', () => {
    if (!quitArmed) {
      quitArmed = true;
      const btn = $('#btn-quit');
      btn.textContent = 'SURE?';
      btn.classList.add('is-armed');
      clearTimeout(quitTimer);
      quitTimer = setTimeout(disarmQuit, 2600);
      audio.click();
      return;
    }
    disarmQuit();
    audio.click();
    endRun('quit');
  });

  function disarmQuit() {
    quitArmed = false;
    clearTimeout(quitTimer);
    const btn = $('#btn-quit');
    if (btn) {
      btn.textContent = t('pause.mainMenu');
      btn.classList.remove('is-armed');
    }
  }

  $('#btn-lose-retry').addEventListener('click', () => {
    audio.click();
    startRun(game.deckDef.id, game.stakeDef.id);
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
      if (!document.querySelector('#skin-preview-layer').classList.contains('hidden')) {
        closeSkinPreview();
        return;
      }
      if (!els.feedbackOverlay.classList.contains('hidden')) {
        closeFeedback();
        return;
      }
      if (!els.overlays.deck.classList.contains('hidden')) {
        closeDeckView();
        return;
      }
      if (!els.overlays.info.classList.contains('hidden')) {
        els.overlays.info.classList.add('hidden');
        return;
      }
      if (!els.overlays.chips.classList.contains('hidden')) {
        els.overlays.chips.classList.add('hidden');
        return;
      }
      if (!els.overlays.skinpicker.classList.contains('hidden')) {
        els.overlays.skinpicker.classList.add('hidden');
        return;
      }
      if (!els.overlays.modifiers.classList.contains('hidden')) {
        els.overlays.modifiers.classList.add('hidden');
        return;
      }
      if (!els.overlays.deckpick.classList.contains('hidden')) {
        els.overlays.deckpick.classList.add('hidden');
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
      showRunRestarted();
    } else if (key === '1' || key === '2' || key === '3') {
      e.preventDefault();
      useInventoryItem(Number(key) - 1);
    } else if (key === 'd') {
      e.preventDefault();
      doubleForPot();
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

  /* Playtime: one tick per second while the game screen is visible. */
  Stats.load();
  setInterval(() => {
    if (document.hidden) return;
    if (!$('#screen-game').classList.contains('is-active')) return;
    Stats.addPlaytime(1);
  }, 1000);

  grantDeckRewardSkins();
  renderDecks();
  syncSettingsUI();
  syncDevUI();
  currentLang = settings.lang || 'en';
  $('#set-lang').value = currentLang;
  applyTranslations();
  $('#info-version').textContent = $('#menu-version').textContent;
  showScreen('screen-menu');
  updateAccountChip();
  Cloud.localOnly = Boolean(session && session.guest);
  if (!session) {
    showAuth();
  } else if (Cloud.active) {
    Cloud.sync()
      .then(() => refreshMetaUI())
      .catch(() => {});
  }
})();
