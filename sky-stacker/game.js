const LANG_KEY = 'mini-projekty-lang';
const BEST_KEY = 'mini-tower-best';
const BASE_SIZE = 128;
const BLOCK_H = 26;
const PEDESTAL_H = 120;
const PERFECT_TOLERANCE = 3.5;

const i18n = {
  en: {
    title: 'Tower Stack — Kubiczek2758',
    back: 'Back',
    height: 'Height',
    best: 'Best',
    combo: 'Perfect combo',
    drop: 'Drop block',
    hint: 'Tap anywhere or press Space',
    overTitle: 'Tower toppled!',
    blocks: (n) => n === 1 ? 'block' : 'blocks',
    bestCombo: 'Best combo',
    record: 'Record',
    newRecord: 'New height record!',
    retry: 'Stack again',
    perfect: 'PERFECT',
    bonus: 'Wider block'
  },
  pl: {
    title: 'Wieża — Kubiczek2758',
    back: 'Powrót',
    height: 'Wysokość',
    best: 'Rekord',
    combo: 'Combo idealnych',
    drop: 'Upuść klocek',
    hint: 'Dotknij ekranu lub wciśnij spację',
    overTitle: 'Wieża runęła!',
    blocks: (n) => n === 1 ? 'klocek' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'klocki' : 'klocków'),
    bestCombo: 'Najlepsze combo',
    record: 'Rekord',
    newRecord: 'Nowy rekord wysokości!',
    retry: 'Buduj ponownie',
    perfect: 'IDEALNIE',
    bonus: 'Szerszy klocek'
  }
};

const BLOCK_PALETTE = [
  [13, 148, 136],
  [8, 145, 178],
  [2, 132, 199],
  [59, 130, 246],
  [99, 102, 241],
  [124, 92, 191]
];

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const backText = document.getElementById('backText');
const heightLabel = document.getElementById('heightLabel');
const heightValue = document.getElementById('heightValue');
const bestLabel = document.getElementById('bestLabel');
const bestValue = document.getElementById('bestValue');
const comboPill = document.getElementById('comboPill');
const comboLabel = document.getElementById('comboLabel');
const comboValue = document.getElementById('comboValue');
const langBtn = document.getElementById('langBtn');
const bottomHint = document.getElementById('bottomHint');
const dropBtn = document.getElementById('dropBtn');
const dropText = document.getElementById('dropText');
const hintText = document.getElementById('hintText');
const overCard = document.getElementById('overCard');
const overTitle = document.getElementById('overTitle');
const finalHeight = document.getElementById('finalHeight');
const blocksLabel = document.getElementById('blocksLabel');
const statMaxComboLabel = document.getElementById('statMaxComboLabel');
const statMaxCombo = document.getElementById('statMaxCombo');
const statBestLabel = document.getElementById('statBestLabel');
const statBest = document.getElementById('statBest');
const recordMsg = document.getElementById('recordMsg');
const retryBtn = document.getElementById('retryBtn');
const retryText = document.getElementById('retryText');

let width = window.innerWidth;
let height = window.innerHeight;
let lang = localStorage.getItem(LANG_KEY) === 'pl' ? 'pl' : 'en';
let bestScore = Number(localStorage.getItem(BEST_KEY)) || 0;

let state = 'playing';
let blocks = [];
let moving = null;
let falling = [];
let particles = [];
let confetti = [];
let floaters = [];
let clouds = [];
let score = 0;
let combo = 0;
let maxCombo = 0;
let camY = 0;
let targetCamY = 0;
let time = 0;
let lastTime = performance.now();
let flashTimer = 0;

function t(key, ...args) {
  const value = i18n[lang][key] ?? i18n.en[key] ?? key;
  return typeof value === 'function' ? value(...args) : value;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function getBlockColor(layer) {
  const pos = clamp(layer * 0.32, 0, BLOCK_PALETTE.length - 1.001);
  const i = Math.floor(pos);
  const t = pos - i;
  const a = BLOCK_PALETTE[i];
  const b = BLOCK_PALETTE[Math.min(BLOCK_PALETTE.length - 1, i + 1)];
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t))
  ];
}

function rgba(c, alpha) {
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;
}

function getMovingScreenY() {
  return clamp(height * 0.42, 210, 340);
}

function getIslandScreenY() {
  return height * 0.76;
}

function worldToScreen(x, y) {
  return {
    x: width / 2 + x,
    y: getIslandScreenY() - (y - camY)
  };
}

function makeBaseBlock() {
  return { x: 0, y: PEDESTAL_H, w: BASE_SIZE, h: BLOCK_H, layer: 0, landAnim: 1, flash: 0 };
}

function spawnMovingBlock() {
  const prev = blocks[blocks.length - 1];
  const layer = blocks.length;
  const dir = layer % 2 === 1 ? 1 : -1;
  const range = Math.min(width * 0.42, prev.w * 0.95 + 95);
  moving = {
    x: prev.x - dir * range,
    y: prev.y + BLOCK_H,
    w: prev.w,
    h: BLOCK_H,
    layer,
    dir,
    range,
    speed: Math.min(185 + layer * 7, 420),
    landAnim: 0,
    flash: 0
  };
  targetCamY = Math.max(0, moving.y - (getIslandScreenY() - getMovingScreenY()));
}

function resetGame() {
  state = 'playing';
  blocks = [makeBaseBlock()];
  falling = [];
  particles = [];
  confetti = [];
  floaters = [];
  score = 0;
  combo = 0;
  maxCombo = 0;
  flashTimer = 0;
  spawnMovingBlock();
  camY = targetCamY;
  overCard.hidden = true;
  bottomHint.hidden = false;
  updateHud();
}

function addFloater(x, y, text, color, size = 15) {
  floaters.push({ x, y, text, color, size, life: 1, maxLife: 1 });
}

function spawnDust(x, y, color, count = 5, dir = 0) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x + rand(-4, 4),
      y: y + rand(0, 4),
      vx: (dir || (Math.random() < 0.5 ? -1 : 1)) * rand(25, 85),
      vy: rand(10, 60),
      size: rand(2.5, 5),
      color,
      life: rand(0.3, 0.6),
      maxLife: 0.6
    });
  }
}

function spawnConfetti() {
  const colors = ['#0d9488', '#38bdf8', '#fbbf24', '#6366f1', '#ffffff'];
  for (let i = 0; i < 42; i++) {
    confetti.push({
      x: rand(0, width),
      y: rand(-height * 0.25, -10),
      vx: rand(-25, 25),
      vy: rand(90, 170),
      size: rand(4, 7),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-4, 4),
      color: colors[i % colors.length]
    });
  }
}

function dropBlock() {
  if (state !== 'playing' || !moving) return;

  const prev = blocks[blocks.length - 1];
  const delta = moving.x - prev.x;
  const size = moving.w;
  const absDelta = Math.abs(delta);
  const overlap = size - absDelta;

  if (overlap <= 0) {
    falling.push({
      ...moving,
      vx: Math.sign(delta || 1) * 110,
      vy: -40,
      rot: 0,
      rotSpeed: Math.sign(delta || 1) * rand(2, 3.5)
    });
    moving = null;
    endGame();
    return;
  }

  const isPerfect = absDelta <= PERFECT_TOLERANCE;
  const color = getBlockColor(moving.layer);

  if (isPerfect) {
    moving.x = prev.x;
    moving.flash = 1;
    combo++;
    maxCombo = Math.max(maxCombo, combo);
    addFloater(moving.x, moving.y + BLOCK_H + 16, `${t('perfect')} ×${combo}`, '#b45309', 14);

    if (combo % 3 === 0) {
      const beforeW = moving.w;
      moving.w = Math.min(BASE_SIZE, moving.w + 10);
      if (moving.w > beforeW) {
        addFloater(moving.x, moving.y + BLOCK_H + 36, t('bonus'), '#0f766e', 13);
      }
    }
  } else {
    combo = 0;
    const s = Math.sign(delta);
    const cutW = absDelta;
    const cutX = moving.x + s * (overlap / 2 + cutW / 2);
    falling.push({
      x: cutX,
      y: moving.y,
      w: cutW,
      h: BLOCK_H,
      layer: moving.layer,
      landAnim: 0,
      flash: 0,
      vx: s * 75,
      vy: 10,
      rot: 0,
      rotSpeed: s * rand(1.6, 3)
    });

    moving.x = prev.x + delta / 2;
    moving.w = overlap;
    spawnDust(moving.x + s * (overlap / 2), moving.y + BLOCK_H, 'rgba(148, 163, 184, 0.8)', 4, s);
  }

  spawnDust(moving.x - moving.w / 2 + 4, moving.y, 'rgba(148, 163, 184, 0.6)', 3, -1);
  spawnDust(moving.x + moving.w / 2 - 4, moving.y, 'rgba(148, 163, 184, 0.6)', 3, 1);

  moving.landAnim = 1;
  blocks.push(moving);
  score = blocks.length - 1;

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem(BEST_KEY, String(bestScore));
  }

  spawnMovingBlock();
  updateHud();
}

function endGame() {
  state = 'over';
  const isRecord = score > 0 && score >= bestScore;
  if (isRecord) spawnConfetti();
  finalHeight.textContent = score;
  blocksLabel.textContent = t('blocks', score);
  statMaxCombo.textContent = `×${Math.max(1, maxCombo)}`;
  statBest.textContent = bestScore;
  recordMsg.textContent = isRecord ? t('newRecord') : '';
  setTimeout(() => {
    overCard.hidden = false;
  }, 380);
  bottomHint.hidden = true;
  updateHud();
}

function updateHud() {
  const prevCombo = Number(comboValue.textContent.replace('×', '')) || 0;
  heightValue.textContent = score;
  bestValue.textContent = bestScore;
  comboPill.hidden = combo < 2;
  comboValue.textContent = `×${combo}`;
  if (combo >= 2 && combo !== prevCombo) {
    comboPill.style.animation = 'none';
    void comboPill.offsetWidth;
    comboPill.style.animation = '';
  }
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t('title');
  backText.textContent = t('back');
  heightLabel.textContent = t('height');
  bestLabel.textContent = t('best');
  comboLabel.textContent = t('combo');
  dropText.textContent = t('drop');
  hintText.textContent = t('hint');
  overTitle.textContent = t('overTitle');
  blocksLabel.textContent = t('blocks', score);
  statMaxComboLabel.textContent = t('bestCombo');
  statBestLabel.textContent = t('record');
  retryText.textContent = t('retry');
  langBtn.textContent = lang === 'en' ? 'PL' : 'EN';
  updateHud();
}

function initClouds() {
  clouds = Array.from({ length: 8 }, (_, i) => ({
    x: rand(-80, width + 80),
    y: rand(height * 0.16, height * 0.92),
    s: rand(0.6, 1.5),
    speed: rand(4, 11),
    alpha: rand(0.3, 0.6),
    offset: i * 150
  }));
}

function update(dt) {
  time += dt;
  if (flashTimer > 0) flashTimer -= dt;

  if (state === 'playing' && moving) {
    moving.x += moving.dir * moving.speed * dt;
    const prev = blocks[blocks.length - 1];
    if (moving.dir > 0 && moving.x > prev.x + moving.range) {
      moving.x = prev.x + moving.range;
      moving.dir = -1;
    } else if (moving.dir < 0 && moving.x < prev.x - moving.range) {
      moving.x = prev.x - moving.range;
      moving.dir = 1;
    }
  }

  blocks.forEach(b => {
    if (b.landAnim > 0) b.landAnim = Math.max(0, b.landAnim - dt * 5);
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 3);
  });

  camY += (targetCamY - camY) * Math.min(1, dt * 5);

  falling.forEach(f => {
    f.vy += 820 * dt;
    f.y -= f.vy * dt;
    f.x += f.vx * dt;
    f.rot += f.rotSpeed * dt;
  });
  falling = falling.filter(f => f.y > camY - height * 0.5);

  particles.forEach(p => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
  });
  particles = particles.filter(p => p.life > 0);

  floaters.forEach(f => {
    f.life -= dt;
    f.y += 30 * dt;
  });
  floaters = floaters.filter(f => f.life > 0);

  confetti.forEach(c => {
    c.x += (c.vx + Math.sin(time * 2.5 + c.rot) * 14) * dt;
    c.y += c.vy * dt;
    c.rot += c.rotSpeed * dt;
  });
  confetti = confetti.filter(c => c.y < height + 20);

  clouds.forEach(c => {
    c.x += c.speed * dt;
    if (c.x > width + 130 * c.s) c.x = -150 * c.s;
  });
}

function roundRect(x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawBlock(b, alpha = 1) {
  const p = worldToScreen(b.x, b.y);
  const squashY = 1 - (b.landAnim || 0) * 0.14;
  const stretchX = 1 + (b.landAnim || 0) * 0.05;
  const w = b.w * stretchX;
  const h = b.h * squashY;
  const c = getBlockColor(b.layer);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y + b.h / 2);
  if (b.rot) ctx.rotate(b.rot);

  ctx.fillStyle = rgba(c, 1);
  roundRect(-w / 2, -h / 2, w, h, 4);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, 2.5, 1);
  ctx.fill();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  roundRect(-w / 2 + 2, h / 2 - 3.5, w - 4, 2.5, 1);
  ctx.fill();

  if (b.flash > 0) {
    ctx.strokeStyle = `rgba(251, 191, 36, ${b.flash})`;
    ctx.lineWidth = 2.5;
    roundRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2, 5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawMiniPine(x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-2, -4, 4, 6);
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(-9, -6);
  ctx.lineTo(9, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14b8a6';
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.lineTo(-11, -1);
  ctx.lineTo(11, -1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawIsland() {
  const base = blocks[0];
  const p = worldToScreen(base.x, base.y);
  if (p.y > height + 220) return;

  ctx.save();
  const w = BASE_SIZE * 1.55;

  const rockGrad = ctx.createLinearGradient(0, p.y, 0, p.y + 140);
  rockGrad.addColorStop(0, '#a8b5c2');
  rockGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(p.x - w / 2, p.y + 6);
  ctx.lineTo(p.x - w * 0.32, p.y + 68);
  ctx.lineTo(p.x - w * 0.12, p.y + 128);
  ctx.lineTo(p.x + w * 0.06, p.y + 142);
  ctx.lineTo(p.x + w * 0.28, p.y + 72);
  ctx.lineTo(p.x + w / 2, p.y + 6);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(p.x - w * 0.2, p.y + 18);
  ctx.lineTo(p.x - w * 0.08, p.y + 68);
  ctx.moveTo(p.x + w * 0.22, p.y + 18);
  ctx.lineTo(p.x + w * 0.12, p.y + 58);
  ctx.stroke();

  ctx.fillStyle = '#0f766e';
  roundRect(p.x - w / 2 - 4, p.y - 4, w + 8, 18, 8);
  ctx.fill();
  ctx.fillStyle = '#14b8a6';
  roundRect(p.x - w / 2 - 4, p.y - 4, w + 8, 7, 4);
  ctx.fill();

  drawMiniPine(p.x - w / 2 + 16, p.y - 4, 0.85);
  drawMiniPine(p.x + w / 2 - 14, p.y - 4, 0.65);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 2, base.w * 0.52, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (camY > 140) {
    ctx.save();
    ctx.globalAlpha = clamp((camY - 140) / 240, 0, 0.5);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 260 - camY * 0.25) % (width + 300)) - 100;
      const cy = height * 0.78 + Math.sin(i * 2.1) * 40 + (i % 2) * 70;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 110, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 50, cy - 12, 70, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCloud(c) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(c.s, c.s);
  ctx.globalAlpha = c.alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(-18, -7, 20, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(10, -10, 24, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(28, -4, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function draw() {
  const climb = clamp(score / 50, 0, 1);
  const topC = [Math.round(lerp(220, 214, climb)), Math.round(lerp(239, 224, climb)), Math.round(lerp(233, 244, climb))];
  const botC = [Math.round(lerp(246, 248, climb)), Math.round(lerp(250, 245, climb)), Math.round(lerp(248, 241, climb))];
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, rgba(topC, 1));
  grad.addColorStop(1, rgba(botC, 1));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  clouds.slice(0, 5).forEach(drawCloud);
  drawIsland();

  blocks.forEach((b, i) => {
    if (i === blocks.length - 1 && state === 'playing' && moving) {
      const prevP = worldToScreen(b.x, b.y + b.h);
      const movP = worldToScreen(moving.x, moving.y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      roundRect(movP.x - moving.w / 2, prevP.y + 1, moving.w, 3.5, 1.5);
      ctx.fill();
    }
    drawBlock(b, 1);
  });

  if (moving && state === 'playing') drawBlock(moving, 1);
  falling.forEach(f => drawBlock(f, 0.9));

  particles.forEach(p => {
    const sp = worldToScreen(p.x, p.y);
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.fillRect(sp.x - p.size / 2, sp.y - p.size / 2, p.size, p.size);
  });
  ctx.globalAlpha = 1;

  floaters.forEach(f => {
    const sp = worldToScreen(f.x, f.y);
    ctx.save();
    ctx.globalAlpha = clamp(f.life / (f.maxLife * 0.35), 0, 1);
    ctx.font = `700 ${f.size}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, sp.x, sp.y);
    ctx.restore();
  });

  clouds.slice(5).forEach(drawCloud);

  confetti.forEach(c => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.7);
    ctx.restore();
  });
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.04);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

langBtn.addEventListener('click', () => {
  lang = lang === 'en' ? 'pl' : 'en';
  localStorage.setItem(LANG_KEY, lang);
  applyLanguage();
});

dropBtn.addEventListener('click', (event) => {
  event.stopPropagation();
  dropBlock();
});

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  dropBlock();
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'Enter' || event.code === 'ArrowDown') {
    event.preventDefault();
    if (event.repeat) return;
    if (state === 'over') resetGame();
    else dropBlock();
  }
});

retryBtn.addEventListener('click', resetGame);

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  initClouds();
  if (moving) {
    targetCamY = Math.max(0, moving.y - (getIslandScreenY() - getMovingScreenY()));
  }
}
window.addEventListener('resize', resize);

resize();
applyLanguage();
resetGame();
requestAnimationFrame(loop);
