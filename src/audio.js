/* ============================================================
   HIGH ROLLER — audio.js
   All sound is synthesized with the Web Audio API.
   ============================================================ */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.volumes = { master: 0.8, music: 0.45, sfx: 0.8, muted: false };
    this.musicTimer = null;
    this.musicStep = 0;
    this.nextNoteTime = 0;
    this.musicIntensity = 0;
  }

  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.connect(this.masterGain);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.connect(this.masterGain);
    this.applyVolumes();
  }

  resume() {
    this.ensure();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setVolumes(v) {
    this.volumes = { ...this.volumes, ...v };
    this.applyVolumes();
  }

  applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const master = this.volumes.muted ? 0 : this.volumes.master;
    this.masterGain.gain.setTargetAtTime(master, t, 0.03);
    this.musicGain.gain.setTargetAtTime(this.volumes.music * 0.4, t, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.volumes.sfx, t, 0.03);
  }

  tone({ freq, type = 'sine', dur = 0.2, gain = 0.15, when = 0, slideTo = null, attack = 0.006, dest = null }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(dest ?? this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  noise({ dur = 0.2, gain = 0.1, freq = 1500, q = 1, when = 0, dest = null }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(g).connect(dest ?? this.sfxGain);
    src.start(t);
  }

  /* ---------- SFX ---------- */
  click() {
    this.resume();
    this.tone({ freq: 520, type: 'square', dur: 0.05, gain: 0.045 });
  }

  flip() {
    this.resume();
    this.noise({ dur: 0.08, gain: 0.12, freq: 2200 });
    this.tone({ freq: 260, slideTo: 520, dur: 0.09, gain: 0.04, type: 'triangle' });
  }

  correct(streak = 0) {
    this.resume();
    const base = 392 * Math.pow(2, Math.min(streak, 9) / 12);
    [0, 4, 7].forEach((semi, i) => {
      this.tone({
        freq: base * Math.pow(2, semi / 12),
        type: 'triangle',
        dur: 0.16,
        gain: 0.1,
        when: i * 0.05,
      });
    });
    if (streak >= 3) {
      [12, 16, 19].forEach((semi, i) => {
        this.tone({
          freq: base * Math.pow(2, semi / 12),
          type: 'sine',
          dur: 0.22,
          gain: 0.05,
          when: 0.1 + i * 0.05,
        });
      });
    }
  }

  wrong() {
    this.resume();
    this.tone({ freq: 170, slideTo: 55, type: 'sawtooth', dur: 0.4, gain: 0.16 });
    this.noise({ dur: 0.25, gain: 0.1, freq: 380 });
  }

  push() {
    this.resume();
    this.tone({ freq: 320, type: 'triangle', dur: 0.1, gain: 0.08 });
    this.tone({ freq: 320, type: 'triangle', dur: 0.1, gain: 0.08, when: 0.14 });
  }

  /* Countdown tick; urgency 0..1 raises pitch and volume. */
  tick(urgency = 0) {
    this.resume();
    this.tone({ freq: 720 + urgency * 340, type: 'square', dur: 0.045, gain: 0.035 + urgency * 0.03 });
    this.noise({ dur: 0.02, gain: 0.018, freq: 4200 });
  }

  timeUp() {
    this.resume();
    this.tone({ freq: 260, slideTo: 90, type: 'sawtooth', dur: 0.55, gain: 0.16 });
    this.tone({ freq: 390, type: 'square', dur: 0.3, gain: 0.09, when: 0.06 });
    this.noise({ dur: 0.4, gain: 0.08, freq: 600 });
  }

  achievement() {
    this.resume();
    [523, 659, 784, 1047].forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 0.25, gain: 0.11, when: i * 0.09 });
    });
    this.tone({ freq: 1568, type: 'sine', dur: 0.4, gain: 0.06, when: 0.36 });
  }

  useItem() {
    this.resume();
    this.tone({ freq: 520, type: 'triangle', dur: 0.08, gain: 0.08 });
    this.tone({ freq: 780, type: 'triangle', dur: 0.12, gain: 0.08, when: 0.06 });
  }

  /* Chip snapped into the deck rack. */
  chip() {
    this.resume();
    this.tone({ freq: 1400, type: 'triangle', dur: 0.08, gain: 0.08 });
    this.tone({ freq: 1900, type: 'sine', dur: 0.12, gain: 0.06, when: 0.05 });
    this.noise({ dur: 0.04, gain: 0.03, freq: 5000 });
  }

  burn() {
    this.resume();
    this.noise({ dur: 0.5, gain: 0.14, freq: 900, q: 0.6 });
    this.tone({ freq: 200, slideTo: 60, type: 'sawtooth', dur: 0.5, gain: 0.08 });
  }

  cashout() {
    this.resume();
    [1047, 1319, 1568, 2093].forEach((f, i) => {
      this.tone({ freq: f, type: 'square', dur: 0.12, gain: 0.06, when: i * 0.06 });
    });
  }

  /* Big cashout (> $500): slot-machine jackpot. */
  jackpot() {
    this.resume();
    /* triumphant chord */
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 0.9, gain: 0.09, when: i * 0.03, attack: 0.01 });
    });
    /* coin cascade */
    for (let i = 0; i < 18; i += 1) {
      this.tone({
        freq: 1600 + Math.random() * 1800,
        type: 'square',
        dur: 0.08,
        gain: 0.03,
        when: 0.1 + i * 0.055,
      });
    }
    /* rising sparkle */
    [0, 0.12, 0.24, 0.36].forEach((t, i) => {
      this.tone({ freq: 880 * Math.pow(2, i / 4), type: 'sine', dur: 0.4, gain: 0.06, when: 0.2 + t });
    });
    /* bass boom */
    this.tone({ freq: 110, slideTo: 55, type: 'sine', dur: 0.5, gain: 0.16 });
  }

  /* Mega cashout (>= $1,500): the full casino explosion. */  megaJackpot() {
    this.resume();
    /* massive chord stack */
    [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 1.5, gain: 0.07, when: i * 0.02, attack: 0.01 });
    });
    /* bass drop */
    this.tone({ freq: 130.81, slideTo: 40, type: 'sine', dur: 0.95, gain: 0.22 });
    /* long coin cascade */
    for (let i = 0; i < 40; i += 1) {
      this.tone({
        freq: 1400 + Math.random() * 2400,
        type: 'square',
        dur: 0.07,
        gain: 0.024,
        when: 0.1 + i * 0.045,
      });
    }
    /* three rising arpeggio sweeps */
    [0, 0.5, 1.0].forEach((start, n) => {
      [0, 4, 7, 12, 16].forEach((semi, i) => {
        this.tone({
          freq: 440 * Math.pow(2, (semi + n * 5) / 12),
          type: 'sine',
          dur: 0.3,
          gain: 0.06,
          when: start + i * 0.06,
        });
      });
    });
    /* shimmer tail */
    this.noise({ dur: 1.2, gain: 0.05, freq: 6000, q: 1.5 });
  }

  /* Legendary cashout (>= 2x the stage quota): the full casino apocalypse. */
  legendaryJackpot() {
    this.resume();
    /* massive chord stack */
    [130.81, 164.81, 196, 261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 2.2, gain: 0.06, when: i * 0.02, attack: 0.01 });
    });
    /* sub bass drop + gong */
    this.tone({ freq: 110, slideTo: 32, type: 'sine', dur: 1.4, gain: 0.26 });
    this.tone({ freq: 65.41, type: 'sine', dur: 2.4, gain: 0.2, attack: 0.02 });
    /* long coin cascade */
    for (let i = 0; i < 60; i += 1) {
      this.tone({
        freq: 1200 + Math.random() * 2800,
        type: 'square',
        dur: 0.07,
        gain: 0.022,
        when: 0.1 + i * 0.035,
      });
    }
    /* five rising arpeggio sweeps */
    [0, 0.45, 0.9, 1.35, 1.8].forEach((start, n) => {
      [0, 4, 7, 12, 16, 19].forEach((semi, i) => {
        this.tone({
          freq: 440 * Math.pow(2, (semi + n * 5) / 12),
          type: 'sine',
          dur: 0.32,
          gain: 0.055,
          when: start + i * 0.055,
        });
      });
    });
    /* shimmer tail */
    this.noise({ dur: 1.8, gain: 0.05, freq: 6500, q: 1.5 });
  }

  win() {
    this.resume();
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 0.3, gain: 0.12, when: i * 0.12 });
    });
  }

  lose() {
    this.resume();
    [392, 330, 262, 196].forEach((f, i) => {
      this.tone({ freq: f, type: 'sawtooth', dur: 0.3, gain: 0.08, when: i * 0.15 });
    });
  }

  /* ---------- MUSIC ---------- */
  startMusic() {
    this.ensure();
    if (!this.ctx || this.musicTimer) return;
    this.musicStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.15;
    this.musicTimer = setInterval(() => this.scheduleMusic(), 120);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /* 0 = calm pad + bass, 1 = + hi-hat, 2 = + melody, 3 = + kick / brighter chord. */
  setMusicIntensity(level) {
    this.musicIntensity = Math.max(0, Math.min(3, Math.round(Number(level) || 0)));
  }

  scheduleMusic() {
    if (!this.ctx) return;
    const STEP = 0.22;
    while (this.nextNoteTime < this.ctx.currentTime + 0.35) {
      this.playMusicStep(this.musicStep, this.nextNoteTime);
      this.nextNoteTime += STEP;
      this.musicStep = (this.musicStep + 1) % 64;
    }
  }

  playMusicStep(step, time) {
    if (!this.ctx) return;
    const when = Math.max(0, time - this.ctx.currentTime);
    const chords = [
      { root: 220.0, notes: [261.63, 329.63, 392.0, 493.88] }, /* Am7  */
      { root: 146.83, notes: [174.61, 220.0, 261.63, 349.23] }, /* Dm7  */
      { root: 196.0, notes: [246.94, 293.66, 349.23, 440.0] },  /* G7   */
      { root: 130.81, notes: [164.81, 261.63, 329.63, 392.0] }, /* Cmaj7 */
    ];
    const chord = chords[Math.floor(step / 16) % 4];
    const inBar = step % 16;
    const level = this.musicIntensity;

    /* Pad + bass: always playing, the calm base layer. */
    if (inBar === 0) {
      this.tone({ freq: chord.root, type: 'sine', dur: 1.6, gain: 0.1, when, dest: this.musicGain });
      chord.notes.forEach((n) => {
        this.tone({ freq: n, type: 'triangle', dur: 3.6, gain: 0.018, when, attack: 0.4, dest: this.musicGain });
      });
      /* Level 3: a brighter octave voicing on top, kept very quiet. */
      if (level >= 3) {
        chord.notes.forEach((n) => {
          this.tone({ freq: n * 2, type: 'sine', dur: 2.2, gain: 0.008, when, attack: 0.25, dest: this.musicGain });
        });
      }
    }
    if (level >= 1 && inBar === 8) {
      this.tone({ freq: chord.notes[1], type: 'triangle', dur: 0.5, gain: 0.03, when, dest: this.musicGain });
    }
    /* Level 1: hi-hat keeps the pulse. */
    if (level >= 1 && inBar % 2 === 0) {
      this.noise({ dur: 0.03, gain: 0.012, freq: 7000, q: 2, when, dest: this.musicGain });
    }
    /* Level 2: plucked melody. */
    if (level >= 2 && inBar % 4 === 2) {
      const note = chord.notes[Math.floor(step / 8) % chord.notes.length];
      this.tone({ freq: note, type: 'sine', dur: 0.25, gain: 0.026, when: when + 0.11, dest: this.musicGain });
    }
    /* Level 3: punchy kick + percussive accent. */
    if (level >= 3 && inBar % 4 === 0) {
      this.tone({ freq: 140, slideTo: 45, type: 'sine', dur: 0.16, gain: 0.09, attack: 0.002, when, dest: this.musicGain });
      this.noise({ dur: 0.05, gain: 0.02, freq: 1800, q: 1.2, when, dest: this.musicGain });
    }
  }
}
