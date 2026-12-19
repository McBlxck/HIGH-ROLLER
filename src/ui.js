/* ============================================================
   HIGH ROLLER — ui.js
   DOM helpers: cards, toasts, particle effects.
   ============================================================ */

function cardElement(card, size = 'large', skin = null) {
  const skinId = skin || (typeof Cosmetics !== 'undefined' ? Cosmetics.equipped : 'classic');
  const el = document.createElement('div');
  el.className = ['card', card.suit.color, size, `skin-${skinId}`].filter(Boolean).join(' ');
  if (card.joker) el.classList.add('is-joker');
  el.innerHTML = `
    <div class="card-fx" aria-hidden="true"></div>
    <div class="card-meteors" aria-hidden="true"></div>
    <div class="card-corner card-corner-tl">
      <span class="card-rank">${card.label}</span>
      <span class="card-suit">${card.suit.symbol}</span>
    </div>
    <div class="card-center" aria-hidden="true">${card.suit.symbol}</div>
    <div class="card-corner card-corner-br">
      <span class="card-rank">${card.label}</span>
      <span class="card-suit">${card.suit.symbol}</span>
    </div>
  `;
  return el;
}

function toast(text, variant = '', duration = 1400) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = ['toast', variant].filter(Boolean).join(' ');
  el.textContent = text;
  container.append(el);
  setTimeout(() => el.remove(), duration + 100);
}

/* ------------------------------------------------------------
   Particles (canvas overlay)
   ------------------------------------------------------------ */
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
let particles = [];
let rafId = null;

function resizeFxCanvas() {
  if (!fxCanvas || !fxCtx) return;
  fxCanvas.width = Math.floor(window.innerWidth * dpr);
  fxCanvas.height = Math.floor(window.innerHeight * dpr);
  fxCanvas.style.width = `${window.innerWidth}px`;
  fxCanvas.style.height = `${window.innerHeight}px`;
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resizeFxCanvas);
resizeFxCanvas();

function ensureTick() {
  if (!rafId) rafId = requestAnimationFrame(tickParticles);
}

function coinBurst(x, y, count = 16) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      g: 0.18,
      life: 1,
      decay: 0.012 + Math.random() * 0.01,
      size: 3 + Math.random() * 5,
      color: Math.random() < 0.7 ? '#f4b942' : '#ffe9a8',
      shape: 'coin',
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
    });
  }
  ensureTick();
}

function sparkBurst(x, y, count = 12, color = '#7dffb2') {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      g: 0.14,
      life: 1,
      decay: 0.02 + Math.random() * 0.015,
      size: 2 + Math.random() * 3,
      color: Math.random() < 0.5 ? color : '#ffffff',
      shape: 'spark',
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
    });
  }
  ensureTick();
}

function emberBurst(count = 20, origin = null) {
  const palette = ['#ffd76a', '#f4b942', '#ff9d4d', '#ff6b4a'];
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: origin ? origin.x + (Math.random() - 0.5) * 80 : Math.random() * window.innerWidth,
      y: origin ? origin.y + (Math.random() - 0.5) * 60 : window.innerHeight + 10 + Math.random() * 60,
      vx: (Math.random() - 0.5) * 1.2,
      vy: -(1.2 + Math.random() * 2.4),
      g: -0.004,
      life: 1,
      decay: 0.004 + Math.random() * 0.006,
      size: 2 + Math.random() * 4,
      color: palette[Math.floor(Math.random() * palette.length)],
      shape: 'ember',
      rot: 0,
      vr: 0,
    });
  }
  ensureTick();
}

function coinRain(count = 60) {
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.5,
      vx: (Math.random() - 0.5) * 1.5,
      vy: 2 + Math.random() * 3,
      g: 0.12,
      life: 1,
      decay: 0.004 + Math.random() * 0.003,
      size: 3 + Math.random() * 5,
      color: Math.random() < 0.7 ? '#f4b942' : '#ffe9a8',
      shape: 'coin',
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
    });
  }
  ensureTick();
}

function confettiBurst(count = 90) {
  const palette = ['#f4b942', '#e04848', '#3d79b8', '#2f9e6a', '#f6efdd'];
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 3,
      vy: 1 + Math.random() * 3,
      g: 0.06,
      life: 1,
      decay: 0.004 + Math.random() * 0.004,
      size: 4 + Math.random() * 6,
      color: palette[Math.floor(Math.random() * palette.length)],
      shape: 'confetti',
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.25,
    });
  }
  ensureTick();
}

function tickParticles() {
  rafId = null;
  if (!fxCtx) return;
  fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter((p) => p.life > 0);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.g;
    p.vx *= 0.99;
    p.life -= p.decay;
    p.rot += p.vr;

    fxCtx.save();
    fxCtx.translate(p.x, p.y);
    fxCtx.rotate(p.rot);
    fxCtx.globalAlpha = Math.max(0, p.life);
    fxCtx.fillStyle = p.color;

    if (p.shape === 'coin') {
      fxCtx.beginPath();
      fxCtx.ellipse(0, 0, p.size, p.size * 0.65, 0, 0, Math.PI * 2);
      fxCtx.fill();
    } else if (p.shape === 'spark') {
      fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    } else if (p.shape === 'ember') {
      fxCtx.shadowBlur = 8;
      fxCtx.shadowColor = p.color;
      fxCtx.beginPath();
      fxCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.shadowBlur = 0;
    } else {
      fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.7);
    }
    fxCtx.restore();
  }

  if (particles.length) {
    rafId = requestAnimationFrame(tickParticles);
  } else {
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}
