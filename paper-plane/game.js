const LANG_KEY = 'mini-projekty-lang';
const BEST_KEY = 'mini-projekty-paper-best';
const GRAVITY = 340;
const MAX_PULL = 130;
const ALT_ZERO_Y = 430;
const CEILING_ALT_M = 60;
const CEILING_Y = ALT_ZERO_Y - CEILING_ALT_M * 10;

const i18n = {
  en: {
    title: 'Paper Plane — Kubiczek2758',
    back: 'Back',
    dist: 'Distance',
    best: 'Best',
    startTitle: 'Paper Plane',
    startDesc: 'Drag back and release to launch! Hold to dive, release to glide. Dodge birds, ride updrafts — and watch out, the paper gets heavy over time!',
    startHint: 'Hold mouse / touch / Space',
    overTitle: 'Flight over!',
    birdTitle: 'Bird strike!',
    heavyPaper: 'The paper is getting heavy — dive for speed!',
    thinAir: 'Thin air — too high!',
    speed: 'Speed',
    altitude: 'Altitude',
    wind: 'Wind',
    maxSpeed: 'Max speed',
    maxAlt: 'Max altitude',
    time: 'Time',
    overBest: (n) => `Best score: ${n}`,
    newBest: 'New record!',
    retry: 'Fly again',
    tailwind: (n) => `Tailwind +${n} m/s!`
  },
  pl: {
    title: 'Papierowy samolocik — Kubiczek2758',
    back: 'Powrót',
    dist: 'Dystans',
    best: 'Rekord',
    startTitle: 'Papierowy samolocik',
    startDesc: 'Przeciągnij wstecz i puść! Przytrzymaj, by nurkować, puść, by szybować. Omijaj ptaki, korzystaj z termików — uważaj, papier z czasem ciężknie!',
    startHint: 'Przytrzymaj mysz / palec / spację',
    overTitle: 'Koniec lotu!',
    birdTitle: 'Wleciałeś w ptaka!',
    heavyPaper: 'Papier ciężknie — nurkuj, by przyspieszyć!',
    thinAir: 'Zbyt wysoko — rzadkie powietrze!',
    speed: 'Prędkość',
    altitude: 'Wysokość',
    wind: 'Wiatr',
    maxSpeed: 'Maks. prędkość',
    maxAlt: 'Maks. wysokość',
    time: 'Czas',
    overBest: (n) => `Najlepszy wynik: ${n}`,
    newBest: 'Nowy rekord!',
    retry: 'Leć ponownie',
    tailwind: (n) => `Wiatr w plecy +${n} m/s!`
  }
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const backText = document.getElementById('backText');
const distLabel = document.getElementById('distLabel');
const distValue = document.getElementById('distValue');
const starsValue = document.getElementById('starsValue');
const bestLabel = document.getElementById('bestLabel');
const bestValue = document.getElementById('bestValue');
const langBtn = document.getElementById('langBtn');
const startCard = document.getElementById('startCard');
const startTitle = document.getElementById('startTitle');
const startDesc = document.getElementById('startDesc');
const startHint = document.getElementById('startHint');
const overCard = document.getElementById('overCard');
const overTitle = document.getElementById('overTitle');
const finalDist = document.getElementById('finalDist');
const finalStars = document.getElementById('finalStars');
const overBest = document.getElementById('overBest');
const retryBtn = document.getElementById('retryBtn');
const retryText = document.getElementById('retryText');
const starsPill = document.querySelector('.stars-pill');
const windBanner = document.getElementById('windBanner');
const windText = document.getElementById('windText');
const noticeBanner = document.getElementById('noticeBanner');
const noticeText = document.getElementById('noticeText');
const speedLabel = document.getElementById('speedLabel');
const speedValue = document.getElementById('speedValue');
const altLabel = document.getElementById('altLabel');
const altValue = document.getElementById('altValue');
const altBar = document.getElementById('altBar');
const windLabel = document.getElementById('windLabel');
const windValue = document.getElementById('windValue');
const statMaxSpeedLabel = document.getElementById('statMaxSpeedLabel');
const statMaxSpeed = document.getElementById('statMaxSpeed');
const statMaxAltLabel = document.getElementById('statMaxAltLabel');
const statMaxAlt = document.getElementById('statMaxAlt');
const statTimeLabel = document.getElementById('statTimeLabel');
const statTime = document.getElementById('statTime');

let width = window.innerWidth;
let height = window.innerHeight;
let lang = localStorage.getItem(LANG_KEY) === 'pl' ? 'pl' : 'en';
let bestScore = Number(localStorage.getItem(BEST_KEY)) || 0;

let state = 'ready';
let time = 0;
let lastTime = performance.now();
let camera = { x: 0, y: 0 };
let plane = { x: 0, y: 0, vx: 0, vy: 0, angle: 0 };
let startX = 0;
let startY = 0;
let stars = 0;
let trail = [];
let particles = [];
let worldItems = [];
let generatedUntilX = 0;
let dragging = false;
let dragX = 0;
let dragY = 0;
let input = { dive: false, pointerId: null };
let wind = { x: 0, y: 0, targetX: 0, targetY: 0, timer: 5, active: false, shownSpeed: 0 };
let windStreaks = [];
let flightTime = 0;
let fatigue = 0;
let heavyWarned = false;
let noticeTimer = 0;
let screenShake = 0;
let maxSpeedKmh = 0;
let maxAltM = 0;
let thinAir = 0;

function t(key, ...args) {
  const value = i18n[lang][key] ?? i18n.en[key] ?? key;
  return typeof value === 'function' ? value(...args) : value;
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function groundY(x) {
  return 430 - Math.sin(x * 0.0011) * 45 - Math.sin(x * 0.0032 + 1.2) * 18;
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
}

function generateChunk(chunkX) {
  const seed = chunkX / 500;
  const r1 = hash(seed);
  const r2 = hash(seed + 0.5);
  const r3 = hash(seed + 0.9);

  if (chunkX > 0) {
    const starCount = r1 > 0.35 ? 3 : 2;
    const baseY = groundY(chunkX) - (140 + r2 * 200);
    for (let i = 0; i < starCount; i++) {
      const sx = chunkX + 90 + i * 75;
      worldItems.push({
        type: 'star',
        x: sx,
        y: baseY - Math.sin((i / Math.max(1, starCount - 1)) * Math.PI) * 36,
        r: 11,
        phase: hash(sx) * Math.PI * 2
      });
    }

    if (r3 > 0.25) {
      const ux = chunkX + 260;
      const gy = groundY(ux);
      worldItems.push({
        type: 'updraft',
        x: ux,
        yTop: gy - (280 + r1 * 140),
        yBottom: gy - 6,
        r: 68
      });
    }

    if (chunkX > 400 && r2 > 0.48) {
      const bx = chunkX + 130 + r1 * 260;
      const by = groundY(bx) - (130 + r3 * 220);
      const flockSize = r1 > 0.82 ? 2 : 1;
      for (let b = 0; b < flockSize; b++) {
        worldItems.push({
          type: 'bird',
          x: bx + b * 58,
          baseY: by + b * 32,
          y: by + b * 32,
          vx: -(30 + r2 * 55),
          r: 16,
          s: 0.85 + r3 * 0.35,
          phase: hash(bx + b) * Math.PI * 2
        });
      }
    }
  }

  for (let c = 0; c < 2; c++) {
    const cx = chunkX + hash(seed + c * 3.3) * 500;
    worldItems.push({
      type: 'cloud',
      x: cx,
      y: 50 + hash(seed + c * 7.7) * 240,
      s: 0.6 + hash(seed + c * 5.1) * 0.9,
      speed: 6 + hash(seed + c * 2.2) * 10,
      alpha: 0.55 + hash(seed + c) * 0.35
    });
  }
}

function ensureWorld(untilX) {
  while (generatedUntilX < untilX) {
    generateChunk(generatedUntilX);
    generatedUntilX += 500;
  }
}

function resetGame() {
  state = 'ready';
  stars = 0;
  trail = [];
  particles = [];
  worldItems = [];
  generatedUntilX = -500;

  startX = 0;
  startY = groundY(0) - 24;
  plane = { x: startX, y: startY, vx: 0, vy: 0, angle: -0.25 };
  camera.x = startX - width * 0.28;
  camera.y = startY - height * 0.52;

  dragging = false;
  dragX = 0;
  dragY = 0;
  input.dive = false;
  input.pointerId = null;
  wind = { x: 0, y: 0, targetX: 0, targetY: 0, timer: rand(9, 14), active: false, shownSpeed: 0 };
  windStreaks = [];
  windBanner.hidden = true;
  flightTime = 0;
  fatigue = 0;
  heavyWarned = false;
  noticeTimer = 0;
  screenShake = 0;
  maxSpeedKmh = 0;
  maxAltM = 0;
  thinAir = 0;
  noticeBanner.hidden = true;

  ensureWorld(width + 1200);
  startCard.hidden = false;
  overCard.hidden = true;
  updateHud();
}

function launch() {
  const pull = Math.hypot(dragX, dragY);
  if (pull < 14) {
    plane.vx = 490;
    plane.vy = -290;
  } else {
    plane.vx = clamp(-dragX * 5.4, 160, 760);
    plane.vy = clamp(-dragY * 5.4, -680, 560);
  }
  plane.angle = Math.atan2(plane.vy, plane.vx);
  flightTime = 0;
  state = 'flying';
  dragging = false;
  dragX = 0;
  dragY = 0;
  startCard.hidden = true;
}

function endFlight(reason = 'ground') {
  state = 'over';
  input.dive = false;
  windBanner.hidden = true;
  noticeBanner.hidden = true;
  overTitle.textContent = t(reason === 'bird' ? 'birdTitle' : 'overTitle');
  if (reason === 'bird') {
    screenShake = 10;
  } else {
    plane.y = groundY(plane.x) - 6;
  }

  const dist = Math.max(0, Math.floor((plane.x - startX) / 10));
  const total = dist + stars * 25;
  const isRecord = total > bestScore;
  if (isRecord) {
    bestScore = total;
    localStorage.setItem(BEST_KEY, String(bestScore));
  }

  const colors = reason === 'bird' ? ['#1e293b', '#475569', '#ffffff'] : ['#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = rand(0, Math.PI * 2);
    const sp = rand(40, 220);
    particles.push({
      x: plane.x,
      y: plane.y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 40,
      r: rand(2, 5),
      color: colors[i % colors.length],
      life: rand(0.4, 0.9),
      maxLife: 0.9
    });
  }

  finalDist.textContent = `${dist} m`;
  finalStars.textContent = stars;
  statMaxSpeed.textContent = `${maxSpeedKmh} km/h`;
  statMaxAlt.textContent = `${maxAltM} m`;
  statTime.textContent = `${flightTime.toFixed(1)} s`;
  overBest.textContent = isRecord ? `${t('newBest')} ${bestScore}` : t('overBest', bestScore);
  overCard.hidden = false;
  updateHud();
}

function updateHud() {
  const dist = state === 'ready' ? 0 : Math.max(0, Math.floor((plane.x - startX) / 10));
  distValue.textContent = `${dist} m`;
  starsValue.textContent = stars;
  bestValue.textContent = bestScore;

  const speed = state === 'ready' ? 0 : Math.hypot(plane.vx, plane.vy);
  const altM = state === 'ready' ? 0 : (ALT_ZERO_Y - plane.y) / 10;
  speedValue.textContent = `${Math.round(speed * 0.36)} km/h`;
  altValue.textContent = `${Math.max(0, Math.round(altM))} m`;
  windValue.textContent = `+${Math.max(0, Math.round(wind.x / 10))} m/s`;
  altBar.style.width = `${clamp(altM / CEILING_ALT_M, 0, 1) * 100}%`;
  altBar.classList.toggle('high', altM > CEILING_ALT_M * 0.8);
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t('title');
  backText.textContent = t('back');
  distLabel.textContent = t('dist');
  bestLabel.textContent = t('best');
  startTitle.textContent = t('startTitle');
  startDesc.textContent = t('startDesc');
  startHint.textContent = t('startHint');
  overTitle.textContent = t('overTitle');
  retryText.textContent = t('retry');
  speedLabel.textContent = t('speed');
  altLabel.textContent = t('altitude');
  windLabel.textContent = t('wind');
  statMaxSpeedLabel.textContent = t('maxSpeed');
  statMaxAltLabel.textContent = t('maxAlt');
  statTimeLabel.textContent = t('time');
  langBtn.textContent = lang === 'en' ? 'PL' : 'EN';
  if (wind.active) windText.textContent = t('tailwind', wind.shownSpeed);
  if (noticeTimer > 0) noticeText.textContent = t('heavyPaper');
  else if (thinAir > 0.05) noticeText.textContent = t('thinAir');
  updateHud();
}

function spawnStarBurst(x, y) {
  for (let i = 0; i < 12; i++) {
    const a = rand(0, Math.PI * 2);
    const sp = rand(50, 170);
    particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      r: rand(2, 4),
      color: '#fbbf24',
      life: rand(0.35, 0.65),
      maxLife: 0.65
    });
  }
}

function update(dt) {
  time += dt;

  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 24);
  if (noticeTimer > 0) {
    noticeTimer -= dt;
    if (noticeTimer <= 0) noticeBanner.hidden = true;
  }

  if (state === 'ready') {
    plane.y = startY + Math.sin(time * 2.2) * 3;
    plane.angle = -0.25 + Math.sin(time * 2.2) * 0.04;
  }

  if (state === 'flying') {
    const speed = Math.hypot(plane.vx, plane.vy);
    flightTime += dt;
    fatigue = clamp((flightTime - 12) / 25, 0, 1);

    if (flightTime >= 12 && !heavyWarned) {
      heavyWarned = true;
      noticeTimer = 3.4;
      noticeText.textContent = t('heavyPaper');
      noticeBanner.hidden = false;
    }

    thinAir = clamp((CEILING_Y - plane.y) / 160, 0, 1);
    if (noticeTimer <= 0) {
      if (thinAir > 0.05) {
        noticeText.textContent = t('thinAir');
        noticeBanner.hidden = false;
      } else {
        noticeBanner.hidden = true;
      }
    }

    wind.timer -= dt;
    if (wind.timer <= 0) {
      if (!wind.active) {
        wind.active = true;
        wind.targetX = rand(110, 185);
        wind.targetY = rand(-55, -15);
        wind.shownSpeed = Math.round(wind.targetX / 10);
        wind.timer = rand(3, 5);
        windText.textContent = t('tailwind', wind.shownSpeed);
        windBanner.hidden = false;
      } else {
        wind.active = false;
        wind.targetX = 0;
        wind.targetY = 0;
        wind.timer = rand(14, 24);
        windBanner.hidden = true;
      }
    }
    const windEase = 1 - Math.pow(0.08, dt);
    wind.x += (wind.targetX - wind.x) * windEase;
    wind.y += (wind.targetY - wind.y) * windEase;

    if (wind.x > 8 && Math.random() < 0.55) {
      windStreaks.push({
        x: -80,
        y: rand(20, height * 0.82),
        len: rand(50, 150),
        speed: rand(380, 720) + wind.x * 2.5,
        life: rand(0.5, 1.1),
        maxLife: 1.1
      });
    }

    const baseGlide = speed > 320 ? -0.18 : 0.14;
    let targetAngle = input.dive ? 0.6 : lerp(baseGlide, 0.38, fatigue);
    targetAngle = lerp(targetAngle, 0.55, thinAir);
    let diff = targetAngle - plane.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const turnRate = input.dive ? 3.4 : 2.4;
    plane.angle += clamp(diff, -turnRate * dt, turnRate * dt);

    let newSpeed = speed;
    newSpeed += GRAVITY * 1.1 * Math.sin(plane.angle) * dt;
    if (input.dive) newSpeed += 80 * dt;
    newSpeed += wind.x * 1.1 * dt;
    newSpeed += wind.y * 0.35 * dt;
    newSpeed -= (input.dive ? 0.04 : 0.08) * newSpeed * dt;
    newSpeed = clamp(newSpeed, 140, wind.active ? 960 : 820);

    plane.vx = Math.cos(plane.angle) * newSpeed;
    plane.vy = Math.sin(plane.angle) * newSpeed + fatigue * 95 + thinAir * 180;
    if (plane.y < CEILING_Y - 140) {
      plane.vy = Math.max(plane.vy, 140);
    }

    maxSpeedKmh = Math.max(maxSpeedKmh, Math.round(newSpeed * 0.36));
    maxAltM = Math.max(maxAltM, Math.max(0, Math.round((ALT_ZERO_Y - plane.y) / 10)));

    for (const item of worldItems) {
      if (item.type === 'updraft' && plane.x > item.x - item.r && plane.x < item.x + item.r && plane.y > item.yTop && plane.y < item.yBottom) {
        const centerFactor = 1 - Math.abs(plane.x - item.x) / item.r;
        plane.vy -= 520 * (1 - fatigue * 0.45) * centerFactor * dt;
        if (Math.random() < 0.35) {
          particles.push({
            x: plane.x + rand(-20, 20),
            y: plane.y + rand(0, 18),
            vx: rand(-15, 15),
            vy: rand(-120, -60),
            r: rand(1.5, 3),
            color: '#99f6e4',
            life: 0.6,
            maxLife: 0.6
          });
        }
      }
    }

    plane.x += plane.vx * dt;
    plane.y += plane.vy * dt;

    trail.push({ x: plane.x - Math.cos(plane.angle) * 18, y: plane.y - Math.sin(plane.angle) * 18, life: 1 });
    if (trail.length > 46) trail.shift();

    for (const item of worldItems) {
      if (item.type === 'bird') {
        item.x += item.vx * dt;
        item.y = item.baseY + Math.sin(time * 2.6 + item.phase) * 12;
        if (Math.hypot(plane.x - item.x, plane.y - item.y) < item.r + 13) {
          endFlight('bird');
          break;
        }
      } else if (item.type === 'star' && !item.collected && Math.hypot(plane.x - item.x, plane.y - item.y) < item.r + 18) {
        item.collected = true;
        stars++;
        spawnStarBurst(item.x, item.y);
        starsPill.classList.remove('pop');
        void starsPill.offsetWidth;
        starsPill.classList.add('pop');
      }
    }

    ensureWorld(plane.x + width * 1.5);
    worldItems = worldItems.filter(item => item.x > plane.x - width);

    const gy = groundY(plane.x);
    if (state === 'flying' && plane.y >= gy - 6) {
      endFlight('ground');
    }
  }

  trail.forEach(p => { p.life -= dt * 0.85; });
  trail = trail.filter(p => p.life > 0);

  windStreaks.forEach(s => {
    s.life -= dt;
    s.x += s.speed * dt;
  });
  windStreaks = windStreaks.filter(s => s.life > 0 && s.x < width + 200);

  particles.forEach(p => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
  });
  particles = particles.filter(p => p.life > 0);

  if (state !== 'ready') {
    const targetX = plane.x - width * 0.3 - plane.vx * 0.16;
    const targetY = plane.y - height * 0.45;
    camera.x += (targetX - camera.x) * Math.min(1, dt * 3.5);
    camera.y += (targetY - camera.y) * Math.min(1, dt * 3);
    const maxCamY = groundY(plane.x) - height * 0.68;
    if (camera.y > maxCamY) camera.y = maxCamY;
  }

  updateHud();
}

function drawSky() {
  const alt = clamp(-camera.y / 600, 0, 1);
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, alt > 0.4 ? '#2563eb' : '#38bdf8');
  grad.addColorStop(0.6, '#7dd3fc');
  grad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const sunX = width * 0.78;
  const sunY = height * 0.2;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
  glow.addColorStop(0.3, 'rgba(254, 249, 195, 0.35)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
  ctx.fill();
}

function drawMountains() {
  const horizon = height * 0.72 - camera.y * 0.08;

  const drawRange = (factor, color, snowColor, spacing, minH, maxH) => {
    const offset = camera.x * factor;
    const startIdx = Math.floor(offset / spacing) - 1;
    const endIdx = startIdx + Math.ceil(width / spacing) + 3;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-50, height);
    ctx.lineTo(-50, horizon);
    for (let i = startIdx; i <= endIdx; i++) {
      const px = i * spacing - offset;
      const peakH = minH + hash(i * 1.7) * (maxH - minH);
      const py = horizon - peakH;
      ctx.lineTo(px, py);
      ctx.lineTo(px + spacing * 0.55, horizon + 10);
    }
    ctx.lineTo(width + 50, height);
    ctx.closePath();
    ctx.fill();

    if (snowColor) {
      ctx.fillStyle = snowColor;
      for (let i = startIdx; i <= endIdx; i++) {
        const px = i * spacing - offset;
        const peakH = minH + hash(i * 1.7) * (maxH - minH);
        const py = horizon - peakH;
        const capW = spacing * 0.11;
        const capH = peakH * 0.22;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - capW, py + capH);
        ctx.lineTo(px - capW * 0.3, py + capH * 0.75);
        ctx.lineTo(px, py + capH);
        ctx.lineTo(px + capW * 0.35, py + capH * 0.7);
        ctx.lineTo(px + capW, py + capH);
        ctx.closePath();
        ctx.fill();
      }
    }
  };

  drawRange(0.1, '#bfdbfe', 'rgba(255, 255, 255, 0.85)', 260, 90, 200);
  drawRange(0.24, '#a5f3eb', null, 210, 45, 110);
}

function drawCloudShape(x, y, s, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(-22, -9, 24, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(8, -14, 30, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(30, -5, 22, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawClouds(layerFactor) {
  for (const item of worldItems) {
    if (item.type !== 'cloud') continue;
    const isFront = item.s > 1.05;
    if ((layerFactor > 0.5) !== isFront) continue;
    const sx = item.x - camera.x * layerFactor + time * item.speed;
    const sy = item.y - camera.y * 0.25;
    const wrappedX = ((sx % (width + 400)) + (width + 400)) % (width + 400) - 200;
    if (sy > -80 && sy < height * 0.75) {
      drawCloudShape(wrappedX, sy, item.s, item.alpha);
    }
  }
}

function drawWorldItems() {
  for (const item of worldItems) {
    const sx = item.x - camera.x;
    if (sx < -150 || sx > width + 150) continue;

    if (item.type === 'updraft') {
      const topY = item.yTop - camera.y;
      const botY = item.yBottom - camera.y;
      const h = botY - topY;
      if (botY < -50 || topY > height + 50) continue;

      const grad = ctx.createLinearGradient(0, botY, 0, topY);
      grad.addColorStop(0, 'rgba(45, 212, 191, 0.22)');
      grad.addColorStop(0.7, 'rgba(94, 234, 212, 0.1)');
      grad.addColorStop(1, 'rgba(94, 234, 212, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(sx, botY, item.r, 12, 0, 0, Math.PI * 2);
      ctx.lineTo(sx + item.r * 0.7, topY);
      ctx.lineTo(sx - item.r * 0.7, topY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(13, 148, 136, 0.4)';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < 4; i++) {
        const progress = ((time * 0.35 + i * 0.25) % 1);
        const ay = botY - progress * h;
        const aw = 14 * (1 - progress * 0.4);
        ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.8;
        ctx.beginPath();
        ctx.moveTo(sx - aw, ay + 10);
        ctx.lineTo(sx, ay);
        ctx.lineTo(sx + aw, ay + 10);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (item.type === 'bird') {
      const sy = item.y - camera.y;
      if (sx > width && sx < width + 340 && sy > 20 && sy < height - 20) {
        const warnY = clamp(sy, 80, height - 70);
        ctx.save();
        ctx.globalAlpha = 0.55 + Math.sin(time * 7) * 0.3;
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(width - 10, warnY);
        ctx.lineTo(width - 24, warnY - 8);
        ctx.lineTo(width - 24, warnY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (sy < -60 || sy > height + 60 || sx < -80) continue;
      drawBird(sx, sy, item.s, time * 13 + item.phase);
    } else if (item.type === 'star' && !item.collected) {
      const sy = item.y - camera.y + Math.sin(time * 2.5 + item.phase) * 5;
      if (sy < -40 || sy > height + 40) continue;
      const pulse = 1 + Math.sin(time * 4 + item.phase) * 0.12;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 12 : 5.4;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawTerrain() {
  const startWorldX = camera.x - 20;
  const endWorldX = camera.x + width + 20;

  ctx.beginPath();
  ctx.moveTo(-20, height + 20);
  for (let x = startWorldX; x <= endWorldX; x += 14) {
    ctx.lineTo(x - camera.x, groundY(x) - camera.y);
  }
  ctx.lineTo(width + 20, height + 20);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, height * 0.45, 0, height);
  grad.addColorStop(0, '#ccfbf1');
  grad.addColorStop(0.4, '#99f6e4');
  grad.addColorStop(1, '#5eead4');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = startWorldX; x <= endWorldX; x += 14) {
    const sx = x - camera.x;
    const sy = groundY(x) - camera.y;
    if (x === startWorldX) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  const treeStart = Math.floor(startWorldX / 170);
  const treeEnd = Math.ceil(endWorldX / 170);
  for (let i = treeStart; i <= treeEnd; i++) {
    const h = hash(i * 4.7);
    if (h < 0.35) continue;
    const wx = i * 170 + h * 90;
    const sx = wx - camera.x;
    const sy = groundY(wx) - camera.y;
    const s = 0.5 + h * 0.55;

    ctx.save();
    ctx.translate(sx, sy + 2);
    ctx.scale(s, s);
    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(-16, -14);
    ctx.lineTo(16, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(-20, -2);
    ctx.lineTo(20, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -25);
    ctx.lineTo(8, -25);
    ctx.moveTo(-10, -12);
    ctx.lineTo(10, -12);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBird(x, y, s, flapPhase) {
  const flap = Math.sin(flapPhase);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(-10, -3.5, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(-13.5, -4.5);
  ctx.lineTo(-19, -3);
  ctx.lineTo(-13.5, -1.8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(9, -1);
  ctx.lineTo(17, -5);
  ctx.lineTo(14, 1);
  ctx.lineTo(17, 4);
  ctx.lineTo(9, 2);
  ctx.closePath();
  ctx.fill();

  const wingY = -flap * 15;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-4, -1);
  ctx.quadraticCurveTo(0, wingY * 0.6 - 4, 8, wingY);
  ctx.quadraticCurveTo(3, wingY * 0.5 + 2, -4, 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-2, 1);
  ctx.quadraticCurveTo(3, -wingY * 0.4 + 5, 11, -wingY * 0.7 + 4);
  ctx.quadraticCurveTo(4, 5, -2, 3);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPlaneShape(x, y, angle, scale = 1, tired = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.fillStyle = tired > 0.3 ? '#94a3b8' : '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(-22, 1);
  ctx.lineTo(26, 0);
  ctx.lineTo(-15, 9);
  ctx.closePath();
  ctx.fill();

  const wingGrad = ctx.createLinearGradient(-18, -12, 20, 2);
  wingGrad.addColorStop(0, tired > 0.3 ? '#cbd5e1' : '#e0f2fe');
  wingGrad.addColorStop(1, tired > 0.5 ? '#e2e8f0' : '#ffffff');
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(-15, -13);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-14, -8);
  ctx.lineTo(-12, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(26, 0);
  ctx.stroke();

  ctx.restore();
}

function drawSlingshot() {
  const px = plane.x - camera.x;
  const py = plane.y - camera.y;

  if (dragging) {
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + dragX, py + dragY);
    ctx.stroke();
    ctx.setLineDash([]);

    const pull = Math.hypot(dragX, dragY);
    let vx = pull < 14 ? 490 : clamp(-dragX * 5.4, 160, 760);
    let vy = pull < 14 ? -290 : clamp(-dragY * 5.4, -680, 560);
    let tx = plane.x;
    let ty = plane.y;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 22; i++) {
      const step = 0.045;
      vy += GRAVITY * step;
      tx += vx * step;
      ty += vy * step;
      if (ty >= groundY(tx)) break;
      ctx.globalAlpha = 1 - i / 24;
      ctx.beginPath();
      ctx.arc(tx - camera.x, ty - camera.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPlaneShape(px + (dragging ? dragX * 0.35 : 0), py + (dragging ? dragY * 0.35 : 0), plane.angle, 1.15);
}

function drawPlane() {
  if (trail.length > 1) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < trail.length; i++) {
      const p0 = trail[i - 1];
      const p1 = trail[i];
      ctx.strokeStyle = `rgba(255, 255, 255, ${p1.life * 0.55})`;
      ctx.lineWidth = (i / trail.length) * 5;
      ctx.beginPath();
      ctx.moveTo(p0.x - camera.x, p0.y - camera.y);
      ctx.lineTo(p1.x - camera.x, p1.y - camera.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  const alt = groundY(plane.x) - plane.y;
  if (alt < 220 && state !== 'ready') {
    const gy = groundY(plane.x) - camera.y;
    ctx.fillStyle = `rgba(15, 61, 84, ${(1 - alt / 220) * 0.22})`;
    ctx.beginPath();
    ctx.ellipse(plane.x - camera.x, gy + 2, 22 * (1 - alt / 350), 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPlaneShape(plane.x - camera.x, plane.y - camera.y, plane.angle, 1, fatigue);
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x - camera.x, p.y - camera.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWindStreaks() {
  ctx.save();
  ctx.lineCap = 'round';
  for (const s of windStreaks) {
    const alpha = Math.sin(clamp(s.life / s.maxLife, 0, 1) * Math.PI) * 0.55;
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.len, s.y + 2);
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
  drawClouds(0.3);
  drawWorldItems();
  drawTerrain();
  drawClouds(0.65);
  drawWindStreaks();
  drawParticles();

  if (state === 'ready') {
    drawSlingshot();
  } else if (state === 'flying') {
    drawPlane();
  }

  ctx.restore();

  if (thinAir > 0.02 && state !== 'ready') {
    const frost = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.28, width / 2, height / 2, Math.max(width, height) * 0.72);
    frost.addColorStop(0, 'rgba(255, 255, 255, 0)');
    frost.addColorStop(1, `rgba(224, 242, 254, ${thinAir * 0.75})`);
    ctx.fillStyle = frost;
    ctx.fillRect(0, 0, width, height);
  }
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.04);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== undefined && event.button !== 0) return;
  canvas.setPointerCapture?.(event.pointerId);

  if (state === 'ready') {
    dragging = true;
    dragX = 0;
    dragY = 0;
    input.pointerId = event.pointerId;
    input.startPX = event.clientX;
    input.startPY = event.clientY;
  } else if (state === 'flying') {
    input.dive = true;
  }
});

window.addEventListener('pointermove', (event) => {
  if (state === 'ready' && dragging) {
    let dx = event.clientX - input.startPX;
    let dy = event.clientY - input.startPY;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      dx = (dx / dist) * MAX_PULL;
      dy = (dy / dist) * MAX_PULL;
    }
    dragX = dx;
    dragY = dy;
  }
});

window.addEventListener('pointerup', () => {
  if (state === 'ready' && dragging) {
    launch();
  }
  input.dive = false;
});

window.addEventListener('pointercancel', () => {
  dragging = false;
  input.dive = false;
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'ArrowDown') {
    event.preventDefault();
    if (state === 'ready') {
      launch();
    } else if (state === 'flying') {
      input.dive = true;
    } else if (state === 'over' && event.code === 'Space') {
      resetGame();
    }
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'Space' || event.code === 'ArrowDown') {
    input.dive = false;
  }
});

langBtn.addEventListener('click', () => {
  lang = lang === 'en' ? 'pl' : 'en';
  localStorage.setItem(LANG_KEY, lang);
  applyLanguage();
});

retryBtn.addEventListener('click', resetGame);
window.addEventListener('resize', resize);

resize();
applyLanguage();
resetGame();
requestAnimationFrame(loop);
