const LANG_KEY = 'mini-projekty-lang';
const TARGET_KEY = 'mini-projekty-target';
const COOLDOWN_MS = 2000;
const THROW_MS = 420;
const RELEASE_MS = 165;
const HIT_MS = 550;
const HAT_MS = 720;
const BALL_RADIUS = 31;

const i18n = {
  en: {
    title: 'Snowball Fight — Kubiczek2758',
    back: 'Back',
    hits: 'Hits',
    targetGroup: 'Choose target',
    targets: { snowman: 'Snowman', boy: 'Boy', girl: 'Girl', santa: 'Santa' },
    readyDesktop: 'Click or press Space to throw!',
    readyTouch: 'Tap on the screen to throw!',
    throwing: 'Throwing...',
    gathering: (s) => `Gathering snow... ${s}s`,
    miss: 'Miss!'
  },
  pl: {
    title: 'Bitwa na śnieżki — Kubiczek2758',
    back: 'Powrót',
    hits: 'Trafienia',
    targetGroup: 'Wybierz cel',
    targets: { snowman: 'Bałwan', boy: 'Chłopiec', girl: 'Dziewczyna', santa: 'Mikołaj' },
    readyDesktop: 'Kliknij lub wciśnij spację, aby rzucić!',
    readyTouch: 'Dotknij ekranu, aby rzucić śnieżką!',
    throwing: 'Rzucanie...',
    gathering: (s) => `Zbieranie śnieżki... ${s}s`,
    miss: 'Pudło!'
  }
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const backText = document.getElementById('backText');
const scoreBadge = document.getElementById('scoreBadge');
const scoreValue = document.getElementById('scoreValue');
const hitsLabel = document.getElementById('hitsLabel');
const langBtn = document.getElementById('langBtn');
const targetPicker = document.getElementById('targetPicker');
const targetButtons = document.querySelectorAll('[data-target]');
const targetLabels = document.querySelectorAll('[data-target-label]');
const statusText = document.getElementById('statusText');
const statusBar = document.getElementById('statusBar');
const statusPill = document.getElementById('statusPill');
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

let width = window.innerWidth;
let height = window.innerHeight;
let time = 0;
let lastTime = performance.now();
let lang = localStorage.getItem(LANG_KEY) === 'pl' ? 'pl' : 'en';
const savedTarget = localStorage.getItem(TARGET_KEY);
let targetType = ['snowman', 'boy', 'girl', 'santa'].includes(savedTarget) ? savedTarget : 'snowman';
let score = 0;
let cooldownRemaining = 0;
let isThrowing = false;
let throwTimer = 0;
let released = false;
let screenShake = 0;
let readyPulse = 0;
let hitstop = 0;

const aim = { x: width / 2, y: height * 0.5 };
const character = { hitTimer: 0, hatTimer: 0, blinkIn: 2600, blinkTimer: 0, knockDir: 1 };

let snowflakes = [];
let trees = [];
let clouds = [];
let projectiles = [];
let particles = [];
let floaters = [];
let splats = [];

function t(key, ...args) {
  const value = i18n[lang][key] ?? i18n.en[key] ?? key;
  return typeof value === 'function' ? value(...args) : value;
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutElastic(t) {
  if (t === 0 || t === 1) return t;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
}

function roundRectPath(x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  initScenery();
  aim.x = clamp(aim.x, 0, width);
  aim.y = clamp(aim.y, 0, height * 0.85);
}

function initScenery() {
  const flakeCount = clamp(Math.floor((width * height) / 9500), 65, 150);
  snowflakes = Array.from({ length: flakeCount }, () => ({
    x: rand(0, width),
    y: rand(-height, height),
    r: rand(1.2, 4.4),
    speed: rand(32, 105),
    sway: rand(12, 42),
    phase: rand(0, Math.PI * 2),
    freq: rand(0.5, 1.6),
    opacity: rand(0.35, 0.95),
    front: Math.random() > 0.55,
    rot: rand(0, Math.PI),
    spin: rand(-1.2, 1.2)
  }));

  clouds = Array.from({ length: 4 }, (_, i) => ({
    x: rand(0, width),
    y: rand(height * 0.08, height * 0.36),
    s: rand(0.7, 1.5),
    speed: rand(4, 11),
    opacity: rand(0.18, 0.38),
    offset: i * 200
  }));

  trees = [];
  const treeCount = Math.max(5, Math.floor(width / 160));
  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? 0 : 1;
    const x = side === 0
      ? rand(-30, width * 0.27)
      : rand(width * 0.73, width + 30);
    trees.push({
      x,
      y: rand(height * 0.77, height * 0.85),
      s: rand(0.55, 1.25),
      shade: Math.random()
    });
  }
  trees.sort((a, b) => a.y - b.y);
}

function getCharacterPose() {
  const s = clamp(Math.min(width, height) / 720, 0.5, 1.15);
  const maxSway = Math.min(width * 0.13, 130);
  const movePhase = time * 0.00065;
  const baseX = width / 2 + Math.sin(movePhase) * maxSway;
  const lean = Math.cos(movePhase) * 0.045;

  const breathe = Math.sin(time * 0.0032) * 0.014;

  const hitP = character.hitTimer > 0 ? character.hitTimer / HIT_MS : 0;
  const knock = hitP > 0 ? Math.sin(hitP * Math.PI) * 18 * s : 0;
  const hitShake = hitP > 0 ? Math.sin(hitP * 42) * 0.07 * hitP : 0;
  const hitSquash = hitP > 0 ? Math.sin(hitP * Math.PI) * 0.16 : 0;

  const x = baseX + knock * character.knockDir;
  const y = height * 0.81;
  const wobble = lean + hitShake;
  const scaleX = 1 + hitSquash * 0.5 + breathe;
  const scaleY = 1 - hitSquash * 0.4 + breathe;

  const lookX = clamp((aim.x - x) / (width * 0.35), -1, 1);
  const lookY = clamp((aim.y - (y - 170 * s)) / (height * 0.35), -1, 1);
  const hopVel = 0;

  if (targetType === 'snowman') {
    const rBottom = 64 * s;
    const rMid = 47 * s;
    const rHead = 35 * s;
    const bottomY = y - rBottom;
    const midY = bottomY - rBottom - rMid + 16 * s;
    const headY = midY - rMid - rHead + 12 * s;
    return { s, x, y, wobble, scaleX, scaleY, hitP, lookX, lookY, hopVel, rBottom, rMid, rHead, bottomY, midY, headY };
  }

  const headY = y - 206 * s;
  const midY = y - 124 * s;
  const bottomY = y - 44 * s;
  return { s, x, y, wobble, scaleX, scaleY, hitP, lookX, lookY, hopVel, rHead: 34 * s, rMid: 46 * s, rBottom: 38 * s, bottomY, midY, headY };
}

function getHandPose() {
  const idleX = width * 0.77 + Math.sin(time * 0.0016) * 7 + (aim.x - width / 2) * 0.04;
  const idleY = height * (width < 640 ? 0.85 : 0.93) + Math.cos(time * 0.002) * 9 + (aim.y - height / 2) * 0.03;

  if (isThrowing) {
    const p = clamp(throwTimer / THROW_MS, 0, 1);
    if (p < 0.32) {
      const k = easeOutCubic(p / 0.32);
      return { x: idleX + 38 * k, y: idleY + 26 * k, rot: -0.2 + 0.35 * k, ballRadius: BALL_RADIUS };
    }
    if (p < 0.62) {
      const k = easeOutCubic((p - 0.32) / 0.30);
      return {
        x: lerp(idleX + 38, width * 0.58, k),
        y: lerp(idleY + 26, height * 0.62, k),
        rot: lerp(0.15, -0.65, k),
        ballRadius: BALL_RADIUS
      };
    }
    const k = easeOutCubic((p - 0.62) / 0.38);
    return {
      x: lerp(width * 0.58, width * 0.65, k),
      y: lerp(height * 0.62, height * 1.0, k),
      rot: lerp(-0.65, 0.25, k),
      ballRadius: 0
    };
  }

  if (cooldownRemaining > 0) {
    const g = 1 - cooldownRemaining / COOLDOWN_MS;
    if (g < 0.38) {
      const k = g / 0.38;
      return {
        x: width * 0.65 + Math.sin(k * Math.PI * 2) * 30,
        y: height * 1.0 - Math.abs(Math.sin(k * Math.PI * 2)) * 34,
        rot: 0.25,
        ballRadius: 0
      };
    }
    const k = (g - 0.38) / 0.62;
    const e = easeOutCubic(k);
    return {
      x: lerp(width * 0.65, idleX, e),
      y: lerp(height * 1.0, idleY, e),
      rot: lerp(0.25, -0.2, e),
      ballRadius: BALL_RADIUS * clamp(easeOutBack(k), 0, 1.12)
    };
  }

  return { x: idleX, y: idleY, rot: -0.2, ballRadius: BALL_RADIUS };
}

function tryThrow() {
  if (cooldownRemaining > 0 || isThrowing) return;
  isThrowing = true;
  throwTimer = 0;
  released = false;
}

function spawnProjectile() {
  const hand = getHandPose();
  projectiles.push({
    startX: hand.x - 16,
    startY: hand.y - 48,
    x: hand.x - 16,
    y: hand.y - 48,
    targetX: aim.x,
    targetY: aim.y,
    t: 0,
    duration: 520,
    r: BALL_RADIUS - 3
  });
  cooldownRemaining = COOLDOWN_MS;
}

function spawnParticle(x, y, vx, vy, r, color, life, gravity = 220) {
  particles.push({ x, y, vx, vy, r, color, life, maxLife: life, gravity });
}

function burst(x, y, count, color, power = 220) {
  for (let i = 0; i < count; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(power * 0.25, power);
    spawnParticle(
      x, y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed - power * 0.25,
      rand(2, 5.5),
      color,
      rand(380, 750),
      320
    );
  }
}

function resolveProjectile(p) {
  const pose = getCharacterPose();
  const hitHead = Math.hypot(p.x - pose.x, p.y - pose.headY) <= pose.rHead * 1.15;
  const hitMid = Math.hypot(p.x - pose.x, p.y - pose.midY) <= pose.rMid * 1.1;
  const hitBottom = Math.hypot(p.x - pose.x, p.y - pose.bottomY) <= pose.rBottom * 1.1;

  if (hitHead || hitMid || hitBottom) {
    score++;
    scoreValue.textContent = score;
    scoreBadge.classList.remove('pop');
    void scoreBadge.offsetWidth;
    scoreBadge.classList.add('pop');

    hitstop = 45;
    character.hitTimer = HIT_MS;
    character.hatTimer = HAT_MS;
    character.knockDir = p.x < pose.x ? 1 : -1;
    screenShake = 7;
    particles.push({
      type: 'ring',
      x: p.x,
      y: p.y,
      r: 10,
      maxR: 64,
      life: 340,
      maxLife: 340,
      color: '#ffffff'
    });
    burst(p.x, p.y, 32, '#ffffff', 290);
    burst(p.x, p.y, 10, '#bae6fd', 190);
    splats.push({
      x: p.x - pose.x,
      y: p.y - pose.y,
      r: rand(11, 17),
      droplets: Array.from({ length: 5 }, () => ({
        angle: rand(0, Math.PI * 2),
        dist: rand(1.1, 1.9),
        size: rand(0.18, 0.36)
      })),
      life: 2600,
      maxLife: 2600
    });
    floaters.push({
      x: pose.x,
      y: pose.headY - pose.rHead - 16,
      text: '+1',
      color: '#0d9488',
      size: 28,
      life: 900,
      maxLife: 900
    });
  } else {
    burst(p.x, p.y, 12, '#f0f9ff', 140);
    floaters.push({
      x: p.x,
      y: p.y - 8,
      text: t('miss'),
      color: '#ffffff',
      size: 16,
      life: 700,
      maxLife: 700
    });
  }
}

function update(dt) {
  time += dt;

  if (cooldownRemaining > 0) {
    const prev = cooldownRemaining;
    cooldownRemaining = Math.max(0, cooldownRemaining - dt);
    if (prev > 0 && cooldownRemaining === 0) {
      readyPulse = 420;
      const hand = getHandPose();
      burst(hand.x - 14, hand.y - 52, 20, '#99f6e4', 170);
    } else if (!isThrowing) {
      const g = 1 - cooldownRemaining / COOLDOWN_MS;
      const hand = getHandPose();
      if (g < 0.38 && Math.random() < 0.4) {
        spawnParticle(
          hand.x + rand(-32, 22),
          Math.min(hand.y + 12, height - 6),
          rand(-50, 50),
          rand(-150, -55),
          rand(2, 4),
          '#ffffff',
          rand(350, 600),
          260
        );
      } else if (g >= 0.38 && Math.random() < 0.35) {
        const angle = rand(0, Math.PI * 2);
        spawnParticle(
          hand.x - 10 + Math.cos(angle) * 48,
          hand.y - 32 + Math.sin(angle) * 48,
          -Math.cos(angle) * 60,
          -Math.sin(angle) * 60,
          rand(1.5, 3.2),
          '#ccfbf1',
          rand(300, 500),
          0
        );
      }
    }
  }

  if (isThrowing) {
    const prev = throwTimer;
    throwTimer += dt;
    if (!released && prev < RELEASE_MS && throwTimer >= RELEASE_MS) {
      released = true;
      spawnProjectile();
    }
    if (throwTimer >= THROW_MS) {
      isThrowing = false;
      throwTimer = 0;
    }
  }

  if (character.hitTimer > 0) character.hitTimer = Math.max(0, character.hitTimer - dt);
  if (character.hatTimer > 0) character.hatTimer = Math.max(0, character.hatTimer - dt);
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 0.025);
  if (readyPulse > 0) readyPulse = Math.max(0, readyPulse - dt);

  character.blinkIn -= dt;
  if (character.blinkIn <= 0) {
    character.blinkTimer = 130;
    character.blinkIn = rand(2200, 4600);
  }
  if (character.blinkTimer > 0) character.blinkTimer -= dt;

  const dtSec = dt / 1000;
  const wind = Math.sin(time * 0.0004) * 24 + Math.sin(time * 0.00095) * 12;

  clouds.forEach(c => {
    c.x += (c.speed + wind * 0.15) * dtSec;
    if (c.x > width + 160 * c.s) c.x = -180 * c.s;
  });

  snowflakes.forEach(f => {
    f.y += f.speed * dtSec;
    f.x += (Math.sin(time * 0.001 * f.freq + f.phase) * f.sway + wind * (f.front ? 1 : 0.5)) * dtSec;
    f.rot += f.spin * dtSec;
    if (f.y > height + 10) {
      f.y = -10;
      f.x = rand(0, width);
    }
    if (f.x > width + 20) f.x = -20;
    if (f.x < -20) f.x = width + 20;
  });

  projectiles = projectiles.filter(p => {
    p.t += dt / p.duration;
    const t = clamp(p.t, 0, 1);
    p.x = lerp(p.startX, p.targetX, t);
    p.y = lerp(p.startY, p.targetY, t) - Math.sin(t * Math.PI) * 70;
    p.r = lerp(BALL_RADIUS - 3, 10, t);

    if (Math.random() < 0.65) {
      spawnParticle(p.x + rand(-3, 3), p.y + rand(-3, 3), rand(-12, 12), rand(-10, 20), rand(1.5, 3), '#ffffff', 320, 30);
    }

    if (p.t >= 1) {
      resolveProjectile(p);
      return false;
    }
    return true;
  });

  particles = particles.filter(p => {
    p.life -= dt;
    if (p.type === 'ring') {
      const k = 1 - p.life / p.maxLife;
      p.r = lerp(10, p.maxR, easeOutCubic(clamp(k, 0, 1)));
      return p.life > 0;
    }
    p.x += p.vx * dtSec;
    p.y += p.vy * dtSec;
    p.vy += p.gravity * dtSec;
    return p.life > 0;
  });

  floaters = floaters.filter(f => {
    f.life -= dt;
    f.y -= 42 * dtSec;
    return f.life > 0;
  });

  splats = splats.filter(s => {
    s.life -= dt;
    return s.life > 0;
  });

  updateHud();
}

function updateHud() {
  const progress = cooldownRemaining > 0 ? (1 - cooldownRemaining / COOLDOWN_MS) * 100 : 100;
  statusBar.style.width = progress + '%';

  if (isThrowing) {
    statusText.textContent = t('throwing');
    statusPill.classList.add('cooling');
  } else if (cooldownRemaining > 0) {
    statusText.textContent = t('gathering', (cooldownRemaining / 1000).toFixed(1));
    statusPill.classList.add('cooling');
  } else {
    statusText.textContent = t(isTouchDevice ? 'readyTouch' : 'readyDesktop');
    statusPill.classList.remove('cooling');
  }
}

function drawSky() {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#3b82f6');
  grad.addColorStop(0.55, '#7dd3fc');
  grad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const sunX = width * 0.78;
  const sunY = height * 0.17;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 140);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  glow.addColorStop(0.25, 'rgba(254, 249, 195, 0.35)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 140, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 28, 0, Math.PI * 2);
  ctx.fill();

  clouds.forEach(c => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.s, c.s);
    ctx.globalAlpha = c.opacity;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(-26, -10, 28, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -16, 34, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(34, -6, 24, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.globalAlpha = 1;
}

function drawMountains() {
  const baseY = height * 0.74;

  ctx.fillStyle = '#a5c8f5';
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  const peaks1 = [0.12, 0.28, 0.46, 0.63, 0.81, 0.95];
  peaks1.forEach((px, i) => {
    const peakY = baseY - height * (i % 2 === 0 ? 0.24 : 0.17);
    ctx.lineTo(width * px, peakY);
    ctx.lineTo(width * (px + 0.11), baseY);
  });
  ctx.lineTo(width, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#c7e0fb';
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  const peaks2 = [0.05, 0.22, 0.55, 0.74, 0.9];
  peaks2.forEach((px, i) => {
    const peakY = baseY - height * (i % 2 === 0 ? 0.14 : 0.1);
    ctx.lineTo(width * px, peakY);
    ctx.lineTo(width * (px + 0.14), baseY);
  });
  ctx.lineTo(width, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawTree(tree) {
  const { x, y, s } = tree;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.0011 + tree.x * 0.05) * 0.018);
  ctx.scale(s, s);

  ctx.fillStyle = '#78350f';
  ctx.fillRect(-4, -12, 8, 18);

  const layers = [
    { y: -12, w: 46, h: 34, color: tree.shade > 0.5 ? '#0f766e' : '#115e59' },
    { y: -34, w: 38, h: 30, color: '#0d9488' },
    { y: -54, w: 28, h: 26, color: '#14b8a6' }
  ];

  layers.forEach(layer => {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, layer.y - layer.h);
    ctx.lineTo(-layer.w / 2, layer.y);
    ctx.lineTo(layer.w / 2, layer.y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-layer.w * 0.28, layer.y - layer.h * 0.42);
    ctx.quadraticCurveTo(0, layer.y - layer.h * 0.3, layer.w * 0.28, layer.y - layer.h * 0.42);
    ctx.stroke();
  });

  ctx.restore();
}

function drawSnowdrifts() {
  const groundTop = height * 0.81;

  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.78);
  ctx.quadraticCurveTo(width * 0.3, height * 0.72, width * 0.6, height * 0.78);
  ctx.quadraticCurveTo(width * 0.82, height * 0.82, width, height * 0.76);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  const snowGrad = ctx.createLinearGradient(0, groundTop - 20, 0, height);
  snowGrad.addColorStop(0, '#ffffff');
  snowGrad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = snowGrad;
  ctx.beginPath();
  ctx.moveTo(0, groundTop + 6);
  ctx.quadraticCurveTo(width * 0.25, groundTop - 14, width * 0.52, groundTop + 4);
  ctx.quadraticCurveTo(width * 0.78, groundTop + 18, width, groundTop - 2);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.95);
  ctx.quadraticCurveTo(width * 0.35, height * 0.91, width * 0.7, height * 0.97);
  ctx.quadraticCurveTo(width * 0.86, height * 1.0, width, height * 0.96);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
}

function drawSnowLayer(front) {
  snowflakes.forEach(f => {
    if (f.front !== front) return;
    ctx.save();
    ctx.globalAlpha = f.opacity;
    ctx.translate(f.x, f.y);
    if (f.r > 3) {
      ctx.rotate(f.rot);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.moveTo(-f.r, 0);
        ctx.lineTo(f.r, 0);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
}

function drawSnowBall(x, y, r) {
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.75, '#f8fafc');
  grad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawSplats(s) {
  splats.forEach(sp => {
    const age = sp.maxLife - sp.life;
    const pop = age < 160 ? easeOutBack(age / 160) : 1;
    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.scale(pop, pop);
    ctx.globalAlpha = Math.min(1, sp.life / 600) * 0.94;
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const wobbleR = sp.r * s * (i % 2 === 0 ? 1 : 0.78);
      const px = Math.cos(a) * wobbleR;
      const py = Math.sin(a) * wobbleR;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    (sp.droplets || []).forEach(d => {
      ctx.beginPath();
      ctx.arc(Math.cos(d.angle) * sp.r * s * d.dist, Math.sin(d.angle) * sp.r * s * d.dist, sp.r * s * d.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  });
  ctx.globalAlpha = 1;
}

function drawDizzy(pose) {
  if (pose.hitP <= 0.05) return;
  const { s, headY, rHead, hitP } = pose;
  ctx.save();
  ctx.globalAlpha = Math.min(1, hitP * 2);
  for (let i = 0; i < 3; i++) {
    const angle = time * 0.012 + (i / 3) * Math.PI * 2;
    const dx = Math.cos(angle) * (rHead + 14 * s);
    const dy = Math.sin(angle) * 8 * s - 6 * s;
    const scale = 0.7 + (Math.sin(angle) + 1) * 0.25;
    ctx.save();
    ctx.translate(dx, headY - rHead - 8 * s + dy);
    ctx.rotate(angle * 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#f0f9ff';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let a = 0; a < 3; a++) {
      ctx.rotate(Math.PI / 3);
      ctx.moveTo(-5 * s, 0);
      ctx.lineTo(5 * s, 0);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function softBlush(x, y, r) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(244, 63, 94, 0.42)');
  g.addColorStop(0.6, 'rgba(244, 63, 94, 0.18)');
  g.addColorStop(1, 'rgba(244, 63, 94, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function glossyEye(x, y, r) {
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.32, y - r * 0.34, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.arc(x + r * 0.28, y + r * 0.3, r * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawPompom(x, y, r, tint = '#e2e8f0') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.05);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, tint);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBoot(x, y, w, h, s, color, soleColor, toeDir) {
  ctx.fillStyle = color;
  roundRectPath(x, y, w, h - 4 * s, 5 * s);
  ctx.fill();
  const toeX = toeDir < 0 ? x - 4 * s : x;
  roundRectPath(toeX, y + h - 12 * s, w + 4 * s, 9 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = soleColor;
  roundRectPath(toeX - 1 * s, y + h - 5 * s, w + 6 * s, 5 * s, 2.5 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  roundRectPath(x + 1 * s, y + 1 * s, w - 2 * s, 4 * s, 2 * s);
  ctx.fill();
}

function drawFurBand(x, y, w, h, s) {
  ctx.fillStyle = '#e2e8f0';
  roundRectPath(x, y + 1.5 * s, w, h, h * 0.45);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  roundRectPath(x, y, w, h - 1 * s, h * 0.45);
  ctx.fill();
  const count = Math.max(3, Math.floor(w / (9 * s)));
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i <= count; i++) {
    const px = x + (i / count) * w;
    ctx.beginPath();
    ctx.arc(px, y + h * 0.3, h * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSmallMitten(x, y, r, color, dir) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r * 1.2);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(15, 23, 42, 0.85)');
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - dir * r * 0.75, y - r * 0.2, r * 0.45, r * 0.3, dir * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.18, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawArm(x, y, dir, angle, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dir * (-0.65 + angle));
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#5c2d0c';
  ctx.lineWidth = 4.5 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(dir * 34 * s, -6 * s);
  ctx.lineTo(dir * 52 * s, -18 * s);
  ctx.moveTo(dir * 32 * s, -5 * s);
  ctx.lineTo(dir * 44 * s, 8 * s);
  ctx.moveTo(dir * 46 * s, -14 * s);
  ctx.lineTo(dir * 58 * s, -10 * s);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)';
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.moveTo(0, -1 * s);
  ctx.lineTo(dir * 33 * s, -7 * s);
  ctx.lineTo(dir * 50 * s, -19 * s);
  ctx.stroke();
  ctx.restore();
}

function drawKidArm(x, y, dir, angle, s, sleeveTop, sleeveBottom, mittenColor, furCuff) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dir * (-0.35 + angle));
  const g = ctx.createLinearGradient(0, -8 * s, 0, 52 * s);
  g.addColorStop(0, sleeveTop);
  g.addColorStop(1, sleeveBottom);
  ctx.fillStyle = g;
  roundRectPath(dir === -1 ? -17 * s : -3 * s, -8 * s, 20 * s, 54 * s, 10 * s);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(dir === -1 ? -14 * s : 0, 18 * s);
  ctx.lineTo(dir === -1 ? 0 : 14 * s, 18 * s);
  ctx.stroke();

  if (furCuff) {
    drawFurBand(dir === -1 ? -18 * s : -4 * s, 38 * s, 22 * s, 10 * s, s);
  } else {
    ctx.fillStyle = mittenColor;
    roundRectPath(dir === -1 ? -17 * s : -3 * s, 40 * s, 20 * s, 8 * s, 3 * s);
    ctx.fill();
  }

  drawSmallMitten(dir * 7 * s, 55 * s, 10.5 * s, mittenColor, dir);
  ctx.restore();
}

function drawKidFace(hy, s, eyelashes, pose) {
  const hitFace = character.hitTimer > HIT_MS * 0.15;
  const blinking = character.blinkTimer > 0;
  const lx = (pose?.lookX || 0) * 2.4 * s;
  const ly = (pose?.lookY || 0) * 1.8 * s;

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2 * s;
  ctx.lineCap = 'round';
  [-11, 11].forEach(ex => {
    if (hitFace) return;
    ctx.beginPath();
    ctx.moveTo((ex - 4.5) * s + lx * 0.4, hy - 12 * s + ly * 0.4);
    ctx.quadraticCurveTo(ex * s + lx * 0.4, hy - 15 * s + ly * 0.4, (ex + 4.5) * s + lx * 0.4, hy - 12 * s + ly * 0.4);
    ctx.stroke();
  });

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.4 * s;
  [-11, 11].forEach(ex => {
    if (hitFace) {
      ctx.beginPath();
      ctx.moveTo((ex - 4.2) * s, hy - 7 * s);
      ctx.lineTo((ex + 3.2) * s, hy - 3 * s);
      ctx.lineTo((ex - 4.2) * s, hy + 1 * s);
      ctx.stroke();
    } else if (blinking) {
      ctx.beginPath();
      ctx.moveTo((ex - 4) * s, hy - 3 * s);
      ctx.quadraticCurveTo(ex * s, hy - 1.5 * s, (ex + 4) * s, hy - 3 * s);
      ctx.stroke();
    } else {
      glossyEye(ex * s + lx, hy - 3 * s + ly, 4.1 * s);
      if (eyelashes) {
        ctx.beginPath();
        [-5.5, -3, -0.5].forEach((oy, idx) => {
          const dir = Math.sign(ex);
          ctx.moveTo((ex + dir * 3) * s + lx, hy + oy * s + ly);
          ctx.lineTo((ex + dir * (5.5 + idx)) * s + lx, (hy + oy - 2.5) * s + ly);
        });
        ctx.stroke();
      }
    }
  });

  softBlush(-18 * s, hy + 4 * s, 8 * s);
  softBlush(18 * s, hy + 4 * s, 8 * s);

  if (!hitFace) {
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.arc(0, hy + 3 * s, 2.2 * s, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  if (hitFace) {
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(0, hy + 11 * s, 5.2 * s, 6.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, hy + 14 * s, 3.2 * s, 2.4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.arc(0, hy + 6.5 * s, 6 * s, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
}

function drawSnowman(pose) {
  const { s, y, hitP } = pose;

  const armWave = Math.sin(time * 0.0042) * 0.2;
  const flail = hitP > 0 ? Math.sin(hitP * 34) * 0.75 * hitP : 0;
  drawArm(-pose.rMid * 0.82, pose.midY - y + 6 * s, -1, armWave + flail, s);
  drawArm(pose.rMid * 0.82, pose.midY - y + 6 * s, 1, -armWave - flail, s);

  drawSnowBall(0, pose.bottomY - y, pose.rBottom);

  let contact = ctx.createRadialGradient(0, pose.bottomY - y - pose.rBottom + 6 * s, 2 * s, 0, pose.bottomY - y - pose.rBottom + 6 * s, 34 * s);
  contact.addColorStop(0, 'rgba(100, 116, 139, 0.38)');
  contact.addColorStop(1, 'rgba(100, 116, 139, 0)');
  ctx.fillStyle = contact;
  ctx.beginPath();
  ctx.arc(0, pose.bottomY - y - pose.rBottom + 12 * s, 34 * s, 0, Math.PI * 2);
  ctx.fill();

  drawSnowBall(0, pose.midY - y, pose.rMid);

  contact = ctx.createRadialGradient(0, pose.midY - y - pose.rMid + 5 * s, 2 * s, 0, pose.midY - y - pose.rMid + 5 * s, 24 * s);
  contact.addColorStop(0, 'rgba(100, 116, 139, 0.4)');
  contact.addColorStop(1, 'rgba(100, 116, 139, 0)');
  ctx.fillStyle = contact;
  ctx.beginPath();
  ctx.arc(0, pose.midY - y - pose.rMid + 10 * s, 24 * s, 0, Math.PI * 2);
  ctx.fill();

  drawSnowBall(0, pose.headY - y, pose.rHead);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  [[-22, -20], [18, 12], [-14, 22]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(dx * s, pose.bottomY - y + dy * s, 1.4 * s, 0, Math.PI * 2);
    ctx.fill();
  });

  [-12, 4, 20].forEach(dy => {
    const bx = 0;
    const by = pose.midY - y + dy * s;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(bx, by, 4.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(bx - 1.2 * s, by - 1.2 * s, 1.2 * s, 0, Math.PI * 2);
    ctx.fill();
  });

  const neckY = pose.headY - y + pose.rHead * 0.68;
  const flutter = Math.sin(time * 0.0055) * 4.5 * s;
  const flutterY = Math.cos(time * 0.0055) * 1.5 * s;

  const topLX = -pose.rHead * 0.66;
  const topRX = -pose.rHead * 0.14;
  const topY = neckY + 2 * s;

  const midLX = -pose.rHead * 0.86 + flutter * 0.4;
  const midRX = -pose.rHead * 0.36 + flutter * 0.4;
  const midY = neckY + 27 * s + flutterY * 0.4;

  const botLX = -pose.rHead * 0.98 + flutter;
  const botRX = -pose.rHead * 0.46 + flutter;
  const botLY = neckY + 49 * s + flutterY;
  const botRY = neckY + 51.5 * s + flutterY;

  const tailPath = () => {
    ctx.beginPath();
    ctx.moveTo(topLX, topY);
    ctx.quadraticCurveTo(midLX, midY, botLX, botLY);
    ctx.lineTo(botRX, botRY);
    ctx.quadraticCurveTo(midRX, midY + 2 * s, topRX, topY + 2 * s);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = 'rgba(100, 116, 139, 0.35)';
  ctx.shadowBlur = 4 * s;
  ctx.shadowOffsetY = 2 * s;
  const tailGrad = ctx.createLinearGradient(0, topY, 0, botLY);
  tailGrad.addColorStop(0, '#14b8a6');
  tailGrad.addColorStop(1, '#0f766e');
  ctx.fillStyle = tailGrad;
  tailPath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  tailPath();
  ctx.clip();
  const t = 0.74;
  const mt = 1 - t;
  const q = (a, b, c) => mt * mt * a + 2 * mt * t * b + t * t * c;
  const slx = q(topLX, midLX, botLX);
  const sly = q(topY, midY, botLY);
  const srx = q(topRX, midRX, botRX);
  const sry = q(topY + 2 * s, midY + 2 * s, botRY);
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(slx - 2 * s, sly);
  ctx.lineTo(srx + 2 * s, sry);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(slx - 2 * s, sly - 3.5 * s);
  ctx.lineTo(srx + 2 * s, sry - 3.5 * s);
  ctx.stroke();
  ctx.restore();

  let tx = botLX - midLX;
  let ty = botLY - midY;
  const tailLen = Math.hypot(tx, ty) || 1;
  tx /= tailLen;
  ty /= tailLen;

  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 1.9 * s;
  ctx.lineCap = 'round';
  [0.08, 0.32, 0.56, 0.8, 0.96].forEach((f, i) => {
    const fx = lerp(botLX, botRX, f);
    const fy = lerp(botLY, botRY, f);
    const wiggle = Math.sin(time * 0.007 + i) * 1 * s;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 1 * s);
    ctx.lineTo(fx + tx * 6.5 * s + wiggle, fy + ty * 6.5 * s);
    ctx.stroke();
  });

  const scarfGrad = ctx.createLinearGradient(0, neckY - 6 * s, 0, neckY + 8 * s);
  scarfGrad.addColorStop(0, '#2dd4bf');
  scarfGrad.addColorStop(0.5, '#0d9488');
  scarfGrad.addColorStop(1, '#115e59');
  ctx.fillStyle = scarfGrad;
  roundRectPath(-pose.rHead * 0.86, neckY - 6 * s, pose.rHead * 1.72, 14 * s, 6 * s);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.5 * s;
  [-14, 0, 14].forEach(dx => {
    ctx.beginPath();
    ctx.moveTo(dx * s, neckY - 4 * s);
    ctx.lineTo(dx * s, neckY + 6 * s);
    ctx.stroke();
  });

  const headY = pose.headY - y;
  const hitFace = hitP > 0.15;
  const blinking = character.blinkTimer > 0;
  const lx = pose.lookX * 1.8 * s;
  const ly = pose.lookY * 1.4 * s;

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  [-11, 11].forEach(ex => {
    if (hitFace) {
      ctx.beginPath();
      ctx.moveTo((ex - 4) * s, headY - 9 * s);
      ctx.lineTo((ex + 3) * s, headY - 5 * s);
      ctx.lineTo((ex - 4) * s, headY - 1 * s);
      ctx.stroke();
    } else if (blinking) {
      ctx.beginPath();
      ctx.moveTo((ex - 4) * s, headY - 5 * s);
      ctx.lineTo((ex + 4) * s, headY - 5 * s);
      ctx.stroke();
    } else {
      glossyEye(ex * s + lx, headY - 5 * s + ly, 3.6 * s);
    }
  });

  softBlush(-18 * s, headY + 3 * s, 7.5 * s);
  softBlush(18 * s, headY + 3 * s, 7.5 * s);

  const carrotGrad = ctx.createLinearGradient(0, headY - 3 * s, 18 * s, headY + 1 * s);
  carrotGrad.addColorStop(0, '#fb923c');
  carrotGrad.addColorStop(1, '#ea580c');
  ctx.fillStyle = carrotGrad;
  ctx.beginPath();
  ctx.moveTo(-2 * s, headY - 3.5 * s);
  ctx.lineTo(19 * s, headY + 1 * s);
  ctx.lineTo(-1 * s, headY + 3.5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(154, 52, 18, 0.5)';
  ctx.lineWidth = 1 * s;
  [5, 10, 14].forEach(cx => {
    ctx.beginPath();
    ctx.moveTo(cx * s, headY - 1.5 * s + cx * 0.15 * s);
    ctx.lineTo((cx - 1) * s, headY + 2.5 * s - cx * 0.08 * s);
    ctx.stroke();
  });

  ctx.fillStyle = '#1e293b';
  if (hitFace) {
    ctx.beginPath();
    ctx.ellipse(0, headY + 10 * s, 5 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    [-9, -4.5, 0, 4.5, 9].forEach((mx, i) => {
      const my = headY + (11 - Math.abs(i - 2) * 1.9) * s;
      ctx.beginPath();
      ctx.arc(mx * s, my, 1.9 * s, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const hatP = character.hatTimer > 0 ? character.hatTimer / HAT_MS : 0;
  const hatJump = hatP > 0 ? Math.sin(hatP * Math.PI) * 44 * s : 0;
  const hatTilt = hatP > 0 ? Math.sin(hatP * Math.PI * 2) * 0.35 : -0.06;

  ctx.save();
  ctx.translate(0, headY - pose.rHead * 0.76 - hatJump);
  ctx.rotate(hatTilt);
  ctx.fillStyle = '#0f172a';
  roundRectPath(-28 * s, -4 * s, 56 * s, 7 * s, 3.5 * s);
  ctx.fill();

  const hatGrad = ctx.createLinearGradient(-17 * s, 0, 17 * s, 0);
  hatGrad.addColorStop(0, '#475569');
  hatGrad.addColorStop(0.35, '#1e293b');
  hatGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = hatGrad;
  roundRectPath(-17 * s, -29 * s, 34 * s, 27 * s, 4 * s);
  ctx.fill();

  ctx.fillStyle = '#0d9488';
  ctx.fillRect(-17 * s, -10 * s, 34 * s, 8 * s);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(8 * s, -10 * s, 9 * s, 8 * s);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(10.5 * s, -8 * s, 4 * s, 4 * s);
  ctx.restore();

  drawSplats(s);
  drawDizzy(pose);
}

function drawBoy(pose) {
  const { s, y, hitP } = pose;
  const armWave = Math.sin(time * 0.0042) * 0.16;
  const flail = hitP > 0 ? Math.sin(hitP * 34) * 0.8 * hitP : 0;
  const hy = pose.headY - y;
  const my = pose.midY - y;
  const r = pose.rHead;

  drawKidArm(-36 * s, my - 38 * s, -1, armWave + flail, s, '#38bdf8', '#0284c7', '#1e3a8a', false);
  drawKidArm(36 * s, my - 38 * s, 1, -armWave - flail, s, '#38bdf8', '#0284c7', '#1e3a8a', false);

  drawBoot(-27 * s, -22 * s, 22 * s, 22 * s, s, '#334155', '#0f172a', -1);
  drawBoot(5 * s, -22 * s, 22 * s, 22 * s, s, '#334155', '#0f172a', 1);

  const pantsGrad = ctx.createLinearGradient(0, -82 * s, 0, -16 * s);
  pantsGrad.addColorStop(0, '#1e40af');
  pantsGrad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = pantsGrad;
  roundRectPath(-23 * s, -82 * s, 18 * s, 66 * s, 7 * s);
  ctx.fill();
  roundRectPath(5 * s, -82 * s, 18 * s, 66 * s, 7 * s);
  ctx.fill();

  const jacketGrad = ctx.createLinearGradient(-30 * s, my - 56 * s, 34 * s, my + 62 * s);
  jacketGrad.addColorStop(0, '#7dd3fc');
  jacketGrad.addColorStop(0.5, '#0ea5e9');
  jacketGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = jacketGrad;
  roundRectPath(-40 * s, my - 56 * s, 80 * s, 118 * s, 26 * s);
  ctx.fill();

  ctx.save();
  roundRectPath(-40 * s, my - 56 * s, 80 * s, 118 * s, 26 * s);
  ctx.clip();

  [-22, 4, 30].forEach(dy => {
    const sy = my + dy * s;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-42 * s, sy - 2 * s);
    ctx.quadraticCurveTo(0, sy + 3 * s, 42 * s, sy - 2 * s);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(3, 105, 161, 0.45)';
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(-42 * s, sy + 0.5 * s);
    ctx.quadraticCurveTo(0, sy + 5.5 * s, 42 * s, sy + 0.5 * s);
    ctx.stroke();
  });

  ctx.fillStyle = '#0369a1';
  ctx.fillRect(-42 * s, my + 52 * s, 84 * s, 12 * s);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fillRect(-42 * s, my + 52 * s, 84 * s, 2.5 * s);

  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(0, my - 48 * s);
  ctx.lineTo(0, my + 52 * s);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(3, 105, 161, 0.6)';
  ctx.lineWidth = 2 * s;
  [-1, 1].forEach(dir => {
    ctx.beginPath();
    ctx.moveTo(dir * 14 * s, my + 24 * s);
    ctx.lineTo(dir * 28 * s, my + 32 * s);
    ctx.stroke();
  });
  ctx.restore();

  ctx.fillStyle = '#64748b';
  roundRectPath(-2.5 * s, my - 30 * s, 5 * s, 8 * s, 1.5 * s);
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  roundRectPath(-25 * s, my - 60 * s, 50 * s, 13 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  roundRectPath(-23 * s, my - 59 * s, 46 * s, 3 * s, 1.5 * s);
  ctx.fill();

  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(-r * 0.94, hy + 2 * s, 6 * s, 0, Math.PI * 2);
  ctx.arc(r * 0.94, hy + 2 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();

  const skinGrad = ctx.createRadialGradient(-9 * s, hy - 10 * s, 4 * s, 0, hy, r * 1.05);
  skinGrad.addColorStop(0, '#fff7ed');
  skinGrad.addColorStop(1, '#fed7aa');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.arc(0, hy, r, 0, Math.PI * 2);
  ctx.fill();

  const hairGrad = ctx.createLinearGradient(0, hy - r, 0, hy);
  hairGrad.addColorStop(0, '#92400e');
  hairGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.arc(0, hy - 6 * s, r * 0.98, Math.PI * 1.02, Math.PI * 1.98);
  ctx.lineTo(r * 0.7, hy - 12 * s);
  ctx.lineTo(r * 0.35, hy - 6 * s);
  ctx.lineTo(0, hy - 13 * s);
  ctx.lineTo(-r * 0.35, hy - 6 * s);
  ctx.lineTo(-r * 0.75, hy - 11 * s);
  ctx.closePath();
  ctx.fill();
  roundRectPath(-r * 0.98, hy - 12 * s, 7 * s, 14 * s, 3 * s);
  ctx.fill();
  roundRectPath(r * 0.98 - 7 * s, hy - 12 * s, 7 * s, 14 * s, 3 * s);
  ctx.fill();

  drawKidFace(hy, s, false, pose);

  const hatP = character.hatTimer > 0 ? character.hatTimer / HAT_MS : 0;
  const hatJump = hatP > 0 ? Math.sin(hatP * Math.PI) * 34 * s : 0;
  const hatTilt = hatP > 0 ? Math.sin(hatP * Math.PI * 2) * 0.3 : -0.04;
  const pomBounce = hitP > 0 ? Math.abs(Math.sin(hitP * 18)) * 8 * s * hitP : Math.sin(time * 0.003) * 1.5 * s;

  ctx.save();
  ctx.translate(0, hy - r * 0.45 - hatJump);
  ctx.rotate(hatTilt);

  const beanieGrad = ctx.createLinearGradient(-r, -r, r, 0);
  beanieGrad.addColorStop(0, '#f87171');
  beanieGrad.addColorStop(1, '#dc2626');
  ctx.fillStyle = beanieGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.03, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.4 * s;
  [-18, -9, 0, 9, 18].forEach(dx => {
    ctx.beginPath();
    ctx.moveTo(dx * s, -3 * s);
    ctx.quadraticCurveTo(dx * 0.85 * s, -r * 0.6, dx * 0.6 * s, -r * 0.92);
    ctx.stroke();
  });

  ctx.fillStyle = '#b91c1c';
  roundRectPath(-r * 1.08, -6 * s, r * 2.16, 14 * s, 6 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1.5 * s;
  for (let dx = -28; dx <= 28; dx += 6) {
    ctx.beginPath();
    ctx.moveTo(dx * s, -3 * s);
    ctx.lineTo(dx * s, 5 * s);
    ctx.stroke();
  }

  ctx.fillStyle = '#f8fafc';
  roundRectPath(14 * s, -2 * s, 10 * s, 6 * s, 1.5 * s);
  ctx.fill();

  drawPompom(0, -r - 6 * s - pomBounce, 10 * s);
  ctx.restore();

  drawSplats(s);
  drawDizzy(pose);
}

function drawGirl(pose) {
  const { s, y, hitP } = pose;
  const armWave = Math.sin(time * 0.0042) * 0.16;
  const flail = hitP > 0 ? Math.sin(hitP * 34) * 0.8 * hitP : 0;
  const hy = pose.headY - y;
  const my = pose.midY - y;
  const r = pose.rHead;

  const tailSwing = Math.sin(time * 0.0035) * 0.1 + (hitP > 0 ? Math.sin(hitP * 25) * 0.3 * hitP : 0);
  [-1, 1].forEach(dir => {
    ctx.save();
    ctx.translate(dir * r * 0.88, hy + 2 * s);
    ctx.rotate(dir * 0.35 + tailSwing * dir);
    const hairGrad = ctx.createLinearGradient(0, 0, dir * 10 * s, 42 * s);
    hairGrad.addColorStop(0, '#92400e');
    hairGrad.addColorStop(1, '#5c2d0c');
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.ellipse(dir * 6 * s, 20 * s, 10.5 * s, 23 * s, dir * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.ellipse(dir * 3 * s, 16 * s, 5 * s, 14 * s, dir * 0.1, Math.PI * 1.1, Math.PI * 1.6);
    ctx.stroke();

    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.moveTo(0, 2 * s);
    ctx.lineTo(-8 * s, -3 * s);
    ctx.lineTo(-7 * s, 7 * s);
    ctx.closePath();
    ctx.moveTo(0, 2 * s);
    ctx.lineTo(8 * s, -3 * s);
    ctx.lineTo(7 * s, 7 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f9a8d4';
    ctx.beginPath();
    ctx.arc(0, 2 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  drawKidArm(-34 * s, my - 38 * s, -1, armWave + flail, s, '#f472b6', '#db2777', '#ec4899', true);
  drawKidArm(34 * s, my - 38 * s, 1, -armWave - flail, s, '#f472b6', '#db2777', '#ec4899', true);

  drawBoot(-26 * s, -22 * s, 21 * s, 22 * s, s, '#6b21a8', '#3b0764', -1);
  drawBoot(5 * s, -22 * s, 21 * s, 22 * s, s, '#6b21a8', '#3b0764', 1);

  ctx.fillStyle = '#334155';
  roundRectPath(-22 * s, -82 * s, 17 * s, 66 * s, 7 * s);
  ctx.fill();
  roundRectPath(5 * s, -82 * s, 17 * s, 66 * s, 7 * s);
  ctx.fill();

  const coatGrad = ctx.createLinearGradient(-24 * s, my - 56 * s, 30 * s, my + 68 * s);
  coatGrad.addColorStop(0, '#f9a8d4');
  coatGrad.addColorStop(0.55, '#ec4899');
  coatGrad.addColorStop(1, '#be185d');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-31 * s, my - 52 * s);
  ctx.quadraticCurveTo(0, my - 62 * s, 31 * s, my - 52 * s);
  ctx.quadraticCurveTo(38 * s, my + 4 * s, 45 * s, my + 62 * s);
  ctx.quadraticCurveTo(0, my + 70 * s, -45 * s, my + 62 * s);
  ctx.quadraticCurveTo(-38 * s, my + 4 * s, -31 * s, my - 52 * s);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1.4 * s;
  ctx.setLineDash([3 * s, 3 * s]);
  ctx.beginPath();
  ctx.moveTo(-41 * s, my + 56 * s);
  ctx.quadraticCurveTo(0, my + 63 * s, 41 * s, my + 56 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  [-1, 1].forEach(dir => {
    ctx.fillStyle = '#be185d';
    roundRectPath(dir * 18 * s - 8 * s, my + 24 * s, 16 * s, 7 * s, 2 * s);
    ctx.fill();
  });

  [-12, 8, 28].forEach(dy => {
    glossyEye(0, my + dy * s, 3.4 * s);
  });

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-11 * s, my - 50 * s, 13 * s, 8 * s, 0.2, 0, Math.PI * 2);
  ctx.ellipse(11 * s, my - 50 * s, 13 * s, 8 * s, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();

  const skinGrad = ctx.createRadialGradient(-9 * s, hy - 10 * s, 4 * s, 0, hy, r * 1.05);
  skinGrad.addColorStop(0, '#fff7ed');
  skinGrad.addColorStop(1, '#fed7aa');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.arc(0, hy, r, 0, Math.PI * 2);
  ctx.fill();

  const hairGrad = ctx.createLinearGradient(0, hy - r, 0, hy);
  hairGrad.addColorStop(0, '#a16207');
  hairGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.arc(0, hy - 5 * s, r * 0.99, Math.PI * 1.02, Math.PI * 1.98);
  ctx.lineTo(r * 0.75, hy - 11 * s);
  ctx.quadraticCurveTo(r * 0.3, hy - 5 * s, 0, hy - 11 * s);
  ctx.quadraticCurveTo(-r * 0.3, hy - 5 * s, -r * 0.75, hy - 11 * s);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(0, hy - 6 * s, r * 0.8, Math.PI * 1.25, Math.PI * 1.65);
  ctx.stroke();

  drawKidFace(hy, s, true, pose);

  const hatP = character.hatTimer > 0 ? character.hatTimer / HAT_MS : 0;
  const hatJump = hatP > 0 ? Math.sin(hatP * Math.PI) * 34 * s : 0;
  const hatTilt = hatP > 0 ? Math.sin(hatP * Math.PI * 2) * 0.3 : 0.04;
  const pomBounce = hitP > 0 ? Math.abs(Math.sin(hitP * 18)) * 8 * s * hitP : Math.sin(time * 0.003) * 1.5 * s;

  ctx.save();
  ctx.translate(0, hy - r * 0.52 - hatJump);
  ctx.rotate(hatTilt);

  const creamGrad = ctx.createLinearGradient(-r, -r, r, 0);
  creamGrad.addColorStop(0, '#fffbeb');
  creamGrad.addColorStop(1, '#fde68a');
  ctx.fillStyle = creamGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.02, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(217, 119, 6, 0.18)';
  ctx.lineWidth = 1.4 * s;
  [-18, -9, 0, 9, 18].forEach(dx => {
    ctx.beginPath();
    ctx.moveTo(dx * s, -3 * s);
    ctx.quadraticCurveTo(dx * 0.85 * s, -r * 0.6, dx * 0.6 * s, -r * 0.9);
    ctx.stroke();
  });

  const pinkBrim = ctx.createLinearGradient(0, -5 * s, 0, 8 * s);
  pinkBrim.addColorStop(0, '#f9a8d4');
  pinkBrim.addColorStop(1, '#ec4899');
  ctx.fillStyle = pinkBrim;
  roundRectPath(-r * 1.07, -5 * s, r * 2.14, 13 * s, 6 * s);
  ctx.fill();

  drawPompom(0, -r - 5 * s - pomBounce, 9.5 * s, '#fbcfe8');
  ctx.restore();

  drawSplats(s);
  drawDizzy(pose);
}

function drawSanta(pose) {
  const { s, y, hitP } = pose;
  const armWave = Math.sin(time * 0.0042) * 0.14;
  const flail = hitP > 0 ? Math.sin(hitP * 34) * 0.8 * hitP : 0;
  const hy = pose.headY - y;
  const my = pose.midY - y;
  const r = pose.rHead;

  [-1, 1].forEach(dir => {
    const angle = dir === -1 ? armWave + flail : -armWave - flail;
    ctx.save();
    ctx.translate(dir * 42 * s, my - 36 * s);
    ctx.rotate(dir * (-0.32 + angle));
    const sleeveGrad = ctx.createLinearGradient(0, -8 * s, 0, 48 * s);
    sleeveGrad.addColorStop(0, '#ef4444');
    sleeveGrad.addColorStop(1, '#b91c1c');
    ctx.fillStyle = sleeveGrad;
    roundRectPath(dir === -1 ? -19 * s : -3 * s, -10 * s, 22 * s, 54 * s, 11 * s);
    ctx.fill();
    drawFurBand(dir === -1 ? -20 * s : -4 * s, 36 * s, 24 * s, 11 * s, s);
    drawSmallMitten(dir * 8 * s, 55 * s, 11 * s, '#1e293b', dir);
    ctx.restore();
  });

  drawBoot(-28 * s, -24 * s, 24 * s, 24 * s, s, '#1e293b', '#020617', -1);
  drawBoot(4 * s, -24 * s, 24 * s, 24 * s, s, '#1e293b', '#020617', 1);

  const pantsGrad = ctx.createLinearGradient(0, -62 * s, 0, -16 * s);
  pantsGrad.addColorStop(0, '#b91c1c');
  pantsGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = pantsGrad;
  roundRectPath(-24 * s, -62 * s, 19 * s, 46 * s, 7 * s);
  ctx.fill();
  roundRectPath(5 * s, -62 * s, 19 * s, 46 * s, 7 * s);
  ctx.fill();

  const coatGrad = ctx.createRadialGradient(-16 * s, my - 20 * s, 10 * s, 0, my + 10 * s, 86 * s);
  coatGrad.addColorStop(0, '#f87171');
  coatGrad.addColorStop(0.55, '#dc2626');
  coatGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-32 * s, my - 54 * s);
  ctx.quadraticCurveTo(0, my - 64 * s, 32 * s, my - 54 * s);
  ctx.quadraticCurveTo(52 * s, my - 20 * s, 51 * s, my + 22 * s);
  ctx.quadraticCurveTo(50 * s, my + 66 * s, 40 * s, my + 76 * s);
  ctx.quadraticCurveTo(0, my + 82 * s, -40 * s, my + 76 * s);
  ctx.quadraticCurveTo(-50 * s, my + 66 * s, -51 * s, my + 22 * s);
  ctx.quadraticCurveTo(-52 * s, my - 20 * s, -32 * s, my - 54 * s);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-32 * s, my - 54 * s);
  ctx.quadraticCurveTo(0, my - 64 * s, 32 * s, my - 54 * s);
  ctx.quadraticCurveTo(52 * s, my - 20 * s, 51 * s, my + 22 * s);
  ctx.quadraticCurveTo(50 * s, my + 66 * s, 40 * s, my + 76 * s);
  ctx.quadraticCurveTo(0, my + 82 * s, -40 * s, my + 76 * s);
  ctx.quadraticCurveTo(-50 * s, my + 66 * s, -51 * s, my + 22 * s);
  ctx.quadraticCurveTo(-52 * s, my - 20 * s, -32 * s, my - 54 * s);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-54 * s, my + 8 * s);
  ctx.quadraticCurveTo(0, my + 18 * s, 54 * s, my + 8 * s);
  ctx.lineTo(54 * s, my + 27 * s);
  ctx.quadraticCurveTo(0, my + 37 * s, -54 * s, my + 27 * s);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  roundRectPath(-6.5 * s, my - 58 * s, 13 * s, 132 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(203, 213, 225, 0.6)';
  roundRectPath(2 * s, my - 58 * s, 4.5 * s, 132 * s, 2 * s);
  ctx.fill();
  ctx.restore();

  drawFurBand(-45 * s, my + 67 * s, 90 * s, 14 * s, s);

  const buckleGrad = ctx.createLinearGradient(0, my + 8 * s, 0, my + 34 * s);
  buckleGrad.addColorStop(0, '#fde047');
  buckleGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = buckleGrad;
  roundRectPath(-11 * s, my + 9 * s, 22 * s, 25 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  roundRectPath(-6 * s, my + 14 * s, 12 * s, 15 * s, 2 * s);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, my + 20 * s, 6 * s, 2.5 * s);

  [-24, -38].forEach(dy => {
    glossyEye(0, my + dy * s, 3.4 * s);
  });

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(-r * 0.92, hy - 2 * s, 9.5 * s, 0, Math.PI * 2);
  ctx.arc(r * 0.92, hy - 2 * s, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();

  const skinGrad = ctx.createRadialGradient(-9 * s, hy - 10 * s, 4 * s, 0, hy, r * 1.05);
  skinGrad.addColorStop(0, '#fff7ed');
  skinGrad.addColorStop(1, '#fed7aa');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.arc(0, hy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(0, hy + 23 * s, 29 * s, 24 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const beardGrad = ctx.createRadialGradient(-6 * s, hy + 10 * s, 4 * s, 0, hy + 22 * s, 34 * s);
  beardGrad.addColorStop(0, '#ffffff');
  beardGrad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = beardGrad;
  ctx.beginPath();
  ctx.ellipse(0, hy + 20 * s, 27.5 * s, 22.5 * s, 0, 0, Math.PI * 2);
  ctx.arc(-23 * s, hy + 7 * s, 11 * s, 0, Math.PI * 2);
  ctx.arc(23 * s, hy + 7 * s, 11 * s, 0, Math.PI * 2);
  ctx.arc(-14 * s, hy + 25 * s, 12 * s, 0, Math.PI * 2);
  ctx.arc(14 * s, hy + 25 * s, 12 * s, 0, Math.PI * 2);
  ctx.arc(0, hy + 33 * s, 12 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 1.3 * s;
  [[-12, 20], [10, 24], [-2, 32]].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx * s, hy + cy * s, 4 * s, 0.2 * Math.PI, 1.3 * Math.PI);
    ctx.stroke();
  });

  const hitFace = character.hitTimer > HIT_MS * 0.15;
  const blinking = character.blinkTimer > 0;
  const lx = pose.lookX * 2.2 * s;
  const ly = pose.lookY * 1.6 * s;

  ctx.fillStyle = '#ffffff';
  [-11.5, 11.5].forEach(ex => {
    ctx.save();
    ctx.translate(ex * s + lx * 0.4, hy - 14 * s + ly * 0.4);
    ctx.rotate(Math.sign(ex) * -0.14);
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 * s, 3.4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  [-11.5, 11.5].forEach(ex => {
    if (hitFace) {
      ctx.beginPath();
      ctx.moveTo((ex - 3.8) * s + lx, hy - 6 * s + ly);
      ctx.lineTo((ex + 3) * s + lx, hy - 2.5 * s + ly);
      ctx.lineTo((ex - 3.8) * s + lx, hy + 1 * s + ly);
      ctx.stroke();
    } else if (blinking) {
      ctx.beginPath();
      ctx.moveTo((ex - 3.8) * s + lx, hy - 2.5 * s + ly);
      ctx.lineTo((ex + 3.8) * s + lx, hy - 2.5 * s + ly);
      ctx.stroke();
    } else {
      glossyEye(ex * s + lx, hy - 2.5 * s + ly, 3.4 * s);
    }
  });

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.7 * s;
  [-11.5, 11.5].forEach(ex => {
    ctx.beginPath();
    ctx.arc(ex * s + lx * 0.4, hy - 3 * s + ly * 0.4, 9.8 * s, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(-2 * s + lx * 0.4, hy - 3 * s + ly * 0.4);
  ctx.lineTo(2 * s + lx * 0.4, hy - 3 * s + ly * 0.4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.moveTo((-16 * s) + lx * 0.4, (hy - 7 * s) + ly * 0.4);
  ctx.lineTo((-9 * s) + lx * 0.4, (hy + 1 * s) + ly * 0.4);
  ctx.stroke();

  softBlush(-19 * s, hy + 5 * s, 8 * s);
  softBlush(19 * s, hy + 5 * s, 8 * s);

  if (hitFace) {
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(0, hy + 18 * s, 4.8 * s, 5.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(0, hy + 13 * s, 6 * s, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, hy + 17 * s, 3.5 * s, 2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  [-1, 1].forEach(dir => {
    ctx.save();
    ctx.translate(dir * 6.8 * s, hy + 9 * s);
    ctx.rotate(dir * 0.3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.5 * s, 4.4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const noseGrad = ctx.createRadialGradient(-1.2 * s, hy + 1.8 * s, 0.5 * s, 0, hy + 3 * s, 5 * s);
  noseGrad.addColorStop(0, '#fecdd3');
  noseGrad.addColorStop(1, '#fb7185');
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.arc(0, hy + 3 * s, 4.8 * s, 0, Math.PI * 2);
  ctx.fill();

  const hatP = character.hatTimer > 0 ? character.hatTimer / HAT_MS : 0;
  const hatJump = hatP > 0 ? Math.sin(hatP * Math.PI) * 36 * s : 0;
  const hatTilt = hatP > 0 ? Math.sin(hatP * Math.PI * 2) * 0.3 : -0.05;
  const pomBounce = hitP > 0 ? Math.abs(Math.sin(hitP * 18)) * 9 * s * hitP : Math.sin(time * 0.0032) * 2 * s;

  ctx.save();
  ctx.translate(0, hy - r * 0.48 - hatJump);
  ctx.rotate(hatTilt);

  const hatGrad = ctx.createLinearGradient(-r, -r - 20 * s, r + 16 * s, 0);
  hatGrad.addColorStop(0, '#f87171');
  hatGrad.addColorStop(0.6, '#dc2626');
  hatGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = hatGrad;
  ctx.beginPath();
  ctx.moveTo(-r * 1.02, 0);
  ctx.quadraticCurveTo(-r * 0.6, -r - 22 * s, 4 * s, -r - 24 * s);
  ctx.quadraticCurveTo(r * 0.95, -r - 24 * s, r + 16 * s, -r - 3 * s);
  ctx.lineTo(r + 10 * s, -r + 2 * s);
  ctx.quadraticCurveTo(r * 0.6, -r - 10 * s, r * 1.02, 0);
  ctx.closePath();
  ctx.fill();

  drawPompom(r + 15 * s, -r - 2 * s - pomBounce, 10 * s);
  drawFurBand(-r * 1.12, -6 * s, r * 2.24, 15 * s, s);
  ctx.restore();

  drawSplats(s);
  drawDizzy(pose);
}

function drawCharacter() {
  const pose = getCharacterPose();

  ctx.save();
  ctx.translate(pose.x, pose.y);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 4 * pose.s, pose.rBottom * 1.12, 11 * pose.s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(pose.wobble);
  ctx.scale(pose.scaleX, pose.scaleY);

  if (targetType === 'boy') {
    drawBoy(pose);
  } else if (targetType === 'girl') {
    drawGirl(pose);
  } else if (targetType === 'santa') {
    drawSanta(pose);
  } else {
    drawSnowman(pose);
  }

  ctx.restore();
}

function drawProjectiles() {
  projectiles.forEach(p => {
    drawSnowBall(p.x, p.y, p.r);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.t * 12);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, p.r * 0.55, 0.3, 2.1);
    ctx.stroke();
    ctx.restore();
  });
}

function drawParticles() {
  particles.forEach(p => {
    if (p.type === 'ring') {
      ctx.save();
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1) * 0.85;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3.5 * (p.life / p.maxLife) + 0.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.globalAlpha = clamp(p.life / (p.maxLife * 0.5), 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawFloaters() {
  floaters.forEach(f => {
    const alpha = clamp(f.life / (f.maxLife * 0.4), 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${f.size}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  });
}

function drawMittenShape(ballRadius, withShadow) {
  if (ballRadius > 0.5) {
    drawSnowBall(-10, -32, ballRadius);
  }

  if (withShadow) {
    ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
  }

  const mittenGrad = ctx.createLinearGradient(-34, 0, 42, 120);
  mittenGrad.addColorStop(0, '#14b8a6');
  mittenGrad.addColorStop(1, '#0f766e');
  ctx.fillStyle = mittenGrad;
  roundRectPath(-40, -12, 84, 130, 34);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.save();
  ctx.translate(-38, 36);
  ctx.rotate(-0.55);
  ctx.fillStyle = '#0d9488';
  roundRectPath(-14, -10, 28, 52, 13);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.save();
  ctx.translate(4, 62);
  ctx.beginPath();
  ctx.moveTo(0, -11); ctx.lineTo(0, 11);
  ctx.moveTo(-9.5, -5.5); ctx.lineTo(9.5, 5.5);
  ctx.moveTo(9.5, -5.5); ctx.lineTo(-9.5, 5.5);
  ctx.stroke();
  ctx.restore();

  const cuffGrad = ctx.createLinearGradient(0, 22, 0, 58);
  cuffGrad.addColorStop(0, '#ffffff');
  cuffGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = cuffGrad;
  roundRectPath(-47, 22, 98, 36, 16);
  ctx.fill();

  ctx.strokeStyle = 'rgba(13, 148, 136, 0.18)';
  ctx.lineWidth = 2.2;
  [-24, 0, 24].forEach(dx => {
    ctx.beginPath();
    ctx.moveTo(dx, 28);
    ctx.lineTo(dx, 52);
    ctx.stroke();
  });
}

function drawHand() {
  const h = getHandPose();
  const ms = clamp(Math.min(width, height) / 470, 0.95, 1.55);

  if (isThrowing) {
    const p = throwTimer / THROW_MS;
    if (p > 0.3 && p < 0.72) {
      [0.35, 0.18].forEach((alpha, i) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(h.x + 26 * (i + 1), h.y + 20 * (i + 1));
        ctx.rotate(h.rot + 0.12 * (i + 1));
        ctx.scale(ms, ms);
        drawMittenShape(0, false);
        ctx.restore();
      });
    }
  }

  let packSquash = 0;
  if (cooldownRemaining > 0 && !isThrowing) {
    const g = 1 - cooldownRemaining / COOLDOWN_MS;
    if (g >= 0.38) packSquash = Math.sin((g - 0.38) * 30) * 0.07 * (1 - g);
  }

  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(h.rot);
  ctx.scale(ms * (1 + packSquash * 0.5), ms * (1 - packSquash * 0.5));
  drawMittenShape(h.ballRadius, true);

  if (readyPulse > 0 && h.ballRadius > 0.5) {
    ctx.save();
    ctx.globalAlpha = readyPulse / 420;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-12, -34, h.ballRadius * 0.7, Math.PI * 1.1, Math.PI * 1.6);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawCrosshair() {
  const ready = cooldownRemaining <= 0 && !isThrowing;
  const r = 21;

  ctx.save();
  ctx.translate(aim.x, aim.y);

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  if (!ready) {
    const progress = isThrowing ? 0 : 1 - cooldownRemaining / COOLDOWN_MS;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.font = '700 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText((cooldownRemaining / 1000).toFixed(1) + 's', 0, 40);
  } else {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(dx * (r + 3), dy * (r + 3));
      ctx.lineTo(dx * (r + 8), dy * (r + 8));
      ctx.stroke();
    });
  }

  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = ready ? '#0d9488' : '#ffffff';
  ctx.fill();

  if (readyPulse > 0) {
    const rp = 1 - readyPulse / 420;
    ctx.beginPath();
    ctx.arc(0, 0, 21 + rp * 30, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(45, 212, 191, ${(1 - rp) * 0.85})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.restore();
}

function draw() {
  ctx.save();
  if (screenShake > 0) {
    ctx.translate(rand(-screenShake, screenShake), rand(-screenShake, screenShake));
  }

  drawSky();
  drawMountains();
  trees.forEach(drawTree);
  drawSnowdrifts();
  drawSnowLayer(false);
  drawCharacter();
  drawProjectiles();
  drawParticles();
  drawSnowLayer(true);
  drawHand();
  drawCrosshair();
  drawFloaters();

  ctx.restore();
}

function loop(now) {
  const dt = Math.min(now - lastTime, 50);
  lastTime = now;
  if (hitstop > 0) {
    hitstop -= dt;
  } else {
    update(dt);
  }
  draw();
  requestAnimationFrame(loop);
}

function updateTargetButtons() {
  targetButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.target === targetType);
  });
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t('title');
  backText.textContent = t('back');
  hitsLabel.textContent = t('hits');
  targetPicker.setAttribute('aria-label', t('targetGroup'));
  targetLabels.forEach(el => {
    el.textContent = t('targets')[el.dataset.targetLabel];
  });
  langBtn.textContent = lang === 'en' ? 'PL' : 'EN';
  updateTargetButtons();
  updateHud();
}

langBtn.addEventListener('click', () => {
  lang = lang === 'en' ? 'pl' : 'en';
  localStorage.setItem(LANG_KEY, lang);
  applyLanguage();
});

targetButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.target;
    if (!['snowman', 'boy', 'girl', 'santa'].includes(next) || next === targetType) return;
    targetType = next;
    localStorage.setItem(TARGET_KEY, targetType);
    character.hitTimer = 0;
    character.hatTimer = 0;
    splats = [];
    const pose = getCharacterPose();
    burst(pose.x, pose.midY, 26, '#ffffff', 210);
    updateTargetButtons();
  });
});

window.addEventListener('resize', resize);

window.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'mouse') {
    aim.x = event.clientX;
    aim.y = Math.min(event.clientY, height * 0.85);
  }
});

canvas.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse') {
    aim.x = event.clientX;
    aim.y = Math.min(event.clientY, height * 0.85);
  }
  tryThrow();
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    tryThrow();
  }
});

resize();
applyLanguage();
requestAnimationFrame(loop);
