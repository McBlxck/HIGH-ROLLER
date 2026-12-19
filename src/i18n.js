/* ============================================================
   HIGH ROLLER — i18n.js
   English / German UI strings.
   HTML:  <span data-i18n="menu.play">PLAY</span>
   JS:    t('menu.play')
   ============================================================ */

const I18N = {
  en: {
    'menu.play': 'PLAY',
    'menu.leaderboard': 'LEADERBOARD',
    'menu.achievements': 'ACHIEVEMENTS',
    'menu.cardShop': 'CARD SHOP',
    'menu.howToPlay': 'HOW TO PLAY',
    'menu.settings': 'SETTINGS',

    'auth.welcome': 'WELCOME',
    'auth.sub': 'Log in to keep your progress online, or play as a guest.',
    'auth.username': 'Username',
    'auth.password': 'Password',
    'auth.login': 'LOG IN',
    'auth.register': 'CREATE ACCOUNT',
    'auth.guest': 'PLAY AS GUEST',
    'auth.note': 'Guest progress stays in this browser only.',

    'settings.title': 'SETTINGS',
    'settings.audio': 'AUDIO',
    'settings.display': 'DISPLAY',
    'settings.stats': 'STATS',
    'settings.master': 'Master Volume',
    'settings.music': 'Music',
    'settings.sfx': 'Sound Effects',
    'settings.mute': 'Mute All',
    'settings.fullscreen': 'Fullscreen',
    'settings.scale': 'UI Scale',
    'settings.crt': 'CRT Effect',
    'settings.shake': 'Screen Shake',
    'settings.reset': 'RESET DEFAULTS',
    'settings.language': 'Language',
    'settings.back': 'BACK',

    'pause.paused': 'PAUSED',
    'pause.resume': 'RESUME',
    'pause.howto': 'HOW TO PLAY',
    'pause.restart': 'RESTART RUN',
    'pause.settings': 'SETTINGS',
    'pause.mainMenu': 'MAIN MENU',
    'pause.skins': 'CARD SKINS',

    'hud.stage': 'STAGE',
    'hud.bankroll': 'BANKROLL',
    'hud.ante': 'ANTE',
    'hud.quota': 'QUOTA',
    'hud.pot': 'POT',
    'hud.higher': 'HIGHER',
    'hud.lower': 'LOWER',
    'hud.cashout': 'CASHOUT',
    'hud.double': 'DOUBLE DOWN',
    'hud.undoDouble': 'UNDO DOUBLE',
    'hud.rightClick': 'Right-click to toggle',

    'stage.cleared': 'STAGE {n} CLEARED',
    'stage.sub': 'The house takes its cut before the shop.',
    'stage.bankroll': 'Bankroll',
    'stage.interest': 'Interest',
    'stage.tax': 'Tax',
    'stage.payout': 'Payout',
    'stage.enterShop': 'ENTER SHOP',
    'stage.endless': 'ENDLESS MODE',
    'stage.finish': 'FINISH RUN',
    'stage.stakeComplete': 'STAKE COMPLETE · Stage 10 cleared',

    'lose.bankrupt': 'BANKRUPT',
    'lose.quit': 'Lacking ambition',
    'lose.complete': 'Run complete',
    'lose.bankruptSub': 'The house always wins… eventually.',
    'lose.quitSub': 'You walked away from the table.',
    'lose.completeSub': 'Stage 10 beaten – the stake is yours.',
    'lose.retry': 'TRY AGAIN',
    'lose.menu': 'MAIN MENU',

    'info.version': 'Version',
    'info.studio': 'Studio',

    'feedback.title': 'FEEDBACK',
    'feedback.sub': 'Bugs, ideas, anything – tell us what you think.',
    'feedback.placeholder': 'Your feedback…',
    'feedback.send': 'SEND',
    'feedback.close': 'CLOSE',

    'chips.title': 'CHIPS',
    'chips.sub': 'Complete stakes to earn chips.',
    'chips.easy': 'Easy stake',
    'chips.medium': 'Medium stake',
    'chips.hard': 'Hard stake',
    'chips.note': 'Spend them in the Card Shop on card skins.',
    'chips.close': 'CLOSE',

    'deck.title': 'YOUR DECK',
    'deck.burn': 'BURN A CARD',
    'deck.pickOne': 'pick one to destroy',
    'deck.close': 'CLOSE',

    'skinpicker.title': 'CARD SKINS',
    'skinpicker.close': 'CLOSE',

    'deckpick.back': 'BACK',

    'leaderboard.title': 'LEADERBOARD',
    'achievements.title': 'ACHIEVEMENTS',

    'cosmetics.title': 'CARD SHOP',
    'cosmetics.note': 'Only cosmetic – card skins never change gameplay.',
    'cosmetics.help': 'HOW DO I GET CHIPS?',
    'cosmetics.chips': 'CHIPS',
    'cosmetics.buy': 'BUY {n}',
    'cosmetics.equip': 'EQUIP',
    'cosmetics.equipped': 'EQUIPPED',
    'cosmetics.back': 'BACK',

    'shop.title': 'SHOP',
    'shop.stageCleared': 'Stage {n} cleared',
    'shop.nextAnte': 'next ante',
    'shop.nextQuota': 'quota',
    'shop.balance': 'BALANCE',
    'shop.consumables': 'CONSUMABLES',
    'shop.reroll': 'REROLL {n}',
    'shop.rerollFree': 'REROLL FREE',
    'shop.nextStage': 'NEXT STAGE',
    'shop.ownedNone': 'No items yet – your buffs will show up here.',
    'shop.sold': 'SOLD',
    'shop.full': 'FULL',

    'howto.title': 'HOW TO PLAY',
    'howto.close': 'CLOSE',

    'lang.english': 'English',
    'lang.german': 'Deutsch',

    'update.title': 'UPDATE AVAILABLE',
    'update.refresh': 'Press Ctrl + F5 to refresh',
    'update.refreshBtn': 'REFRESH',
  },

  de: {
    'menu.play': 'SPIELEN',
    'menu.leaderboard': 'RANGLISTE',
    'menu.achievements': 'ERFOLGE',
    'menu.cardShop': 'KARTEN-SHOP',
    'menu.howToPlay': 'SO SPIELST DU',
    'menu.settings': 'EINSTELLUNGEN',

    'auth.welcome': 'WILLKOMMEN',
    'auth.sub': 'Melde dich an, um deinen Fortschritt online zu speichern – oder spiele als Gast.',
    'auth.username': 'Benutzername',
    'auth.password': 'Passwort',
    'auth.login': 'ANMELDEN',
    'auth.register': 'KONTO ERSTELLEN',
    'auth.guest': 'ALS GAST SPIELEN',
    'auth.note': 'Gast-Fortschritt bleibt nur in diesem Browser.',

    'settings.title': 'EINSTELLUNGEN',
    'settings.audio': 'AUDIO',
    'settings.display': 'ANZEIGE',
    'settings.stats': 'STATISTIK',
    'settings.master': 'Gesamtlautstärke',
    'settings.music': 'Musik',
    'settings.sfx': 'Soundeffekte',
    'settings.mute': 'Alles stummschalten',
    'settings.fullscreen': 'Vollbild',
    'settings.scale': 'UI-Skalierung',
    'settings.crt': 'CRT-Effekt',
    'settings.shake': 'Bildschirm-Wackeln',
    'settings.reset': 'STANDARD ZURÜCKSETZEN',
    'settings.language': 'Sprache',
    'settings.back': 'ZURÜCK',

    'pause.paused': 'PAUSE',
    'pause.resume': 'WEITER',
    'pause.howto': 'SO SPIELST DU',
    'pause.restart': 'RUN NEU STARTEN',
    'pause.settings': 'EINSTELLUNGEN',
    'pause.mainMenu': 'HAUPTMENÜ',
    'pause.skins': 'KARTEN-SKINS',

    'hud.stage': 'STAGE',
    'hud.bankroll': 'GUTHABEN',
    'hud.ante': 'ANTE',
    'hud.quota': 'QUOTA',
    'hud.pot': 'POT',
    'hud.higher': 'HÖHER',
    'hud.lower': 'NIEDRIGER',
    'hud.cashout': 'AUSZAHLEN',
    'hud.double': 'VERDOPPELN',
    'hud.undoDouble': 'VERDOPPLUNG AUS',
    'hud.rightClick': 'Rechtsklick zum Umschalten',

    'stage.cleared': 'STAGE {n} GESCHAFFT',
    'stage.sub': 'Das Haus nimmt seinen Anteil, bevor du in den Shop kommst.',
    'stage.bankroll': 'Guthaben',
    'stage.interest': 'Zinsen',
    'stage.tax': 'Steuer',
    'stage.payout': 'Auszahlung',
    'stage.enterShop': 'ZUM SHOP',
    'stage.endless': 'ENDLESS-MODUS',
    'stage.finish': 'RUN BEENDEN',
    'stage.stakeComplete': 'STAKE ABGESCHLOSSEN · Stage 10 geschafft',

    'lose.bankrupt': 'BANKROTT',
    'lose.quit': 'Mangelnder Ehrgeiz',
    'lose.complete': 'Run abgeschlossen',
    'lose.bankruptSub': 'Das Haus gewinnt immer … irgendwann.',
    'lose.quitSub': 'Du bist vom Tisch aufgestanden.',
    'lose.completeSub': 'Stage 10 geschafft – der Stake gehört dir.',
    'lose.retry': 'NOCHMAL',
    'lose.menu': 'HAUPTMENÜ',

    'info.version': 'Version',
    'info.studio': 'Studio',

    'feedback.title': 'FEEDBACK',
    'feedback.sub': 'Bugs, Ideen, irgendwas – sag uns, was du denkst.',
    'feedback.placeholder': 'Dein Feedback…',
    'feedback.send': 'SENDEN',
    'feedback.close': 'SCHLIESSEN',

    'chips.title': 'CHIPS',
    'chips.sub': 'Schließe Stakes ab, um Chips zu verdienen.',
    'chips.easy': 'Easy-Stake',
    'chips.medium': 'Medium-Stake',
    'chips.hard': 'Hard-Stake',
    'chips.note': 'Gib sie im Karten-Shop für Karten-Skins aus.',
    'chips.close': 'SCHLIESSEN',

    'deck.title': 'DEIN DECK',
    'deck.burn': 'KARTE VERBRENNEN',
    'deck.pickOne': 'eine zum Zerstören wählen',
    'deck.close': 'SCHLIESSEN',

    'skinpicker.title': 'KARTEN-SKINS',
    'skinpicker.close': 'SCHLIESSEN',

    'deckpick.back': 'ZURÜCK',

    'leaderboard.title': 'RANGLISTE',
    'achievements.title': 'ERFOLGE',

    'cosmetics.title': 'KARTEN-SHOP',
    'cosmetics.note': 'Nur kosmetisch – Karten-Skins ändern nie das Gameplay.',
    'cosmetics.help': 'WIE BEKOMME ICH CHIPS?',
    'cosmetics.chips': 'CHIPS',
    'cosmetics.buy': 'KAUFEN {n}',
    'cosmetics.equip': 'AUSRÜSTEN',
    'cosmetics.equipped': 'AUSGERÜSTET',
    'cosmetics.back': 'ZURÜCK',

    'shop.title': 'SHOP',
    'shop.stageCleared': 'Stage {n} geschafft',
    'shop.nextAnte': 'nächste Ante',
    'shop.nextQuota': 'Quota',
    'shop.balance': 'GUTHABEN',
    'shop.consumables': 'VERBRAUCHSITEMS',
    'shop.reroll': 'REROLL {n}',
    'shop.rerollFree': 'REROLL GRATIS',
    'shop.nextStage': 'NÄCHSTE STAGE',
    'shop.ownedNone': 'Noch keine Items – deine Buffs erscheinen hier.',
    'shop.sold': 'VERKAUFT',
    'shop.full': 'VOLL',

    'howto.title': 'SO SPIELST DU',
    'howto.close': 'SCHLIESSEN',

    'lang.english': 'English',
    'lang.german': 'Deutsch',

    'update.title': 'UPDATE VERFÜGBAR',
    'update.refresh': 'Mit Strg + F5 aktualisieren',
    'update.refreshBtn': 'NEU LADEN',
  },
};

let currentLang = 'en';

function t(key, vars = null) {
  const dict = I18N[currentLang] || I18N.en;
  let text = dict[key] ?? I18N.en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replace(`{${name}}`, String(value));
    }
  }
  return text;
}

function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
}
