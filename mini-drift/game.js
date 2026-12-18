const LANG_KEY = 'mini-projekty-lang';
const MAP_KEY = 'mini-drift-map';
const BEST_KEY = 'mini-drift-best-v2';
const DEFAULT_TRACK_WIDTH = 152;
const WORLD_OFFSET = 800;
const MASK_SIZE = 1600;
const SAMPLES = 600;
const TOTAL_LAPS = 3;

const DEFAULT_THEME = {
  grass: '#0f766e',
  grassCheck: 'rgba(255, 255, 255, 0.035)',
  asphalt: '#334155',
  curb1: '#f8fafc',
  curb2: '#ef4444',
  tree1: '#115e59',
  tree2: '#0f5132',
  treeHi: 'rgba(94, 234, 212, 0.35)'
};

const MAPS = [
  {
    id: 'emerald-loop',
    name: { pl: 'Szmaragdowa Pętla', en: 'Emerald Loop' },
    difficulty: 1,
    points: [[0, -430], [250, -410], [430, -250], [470, -20], [350, 180], [390, 390], [170, 470], [-50, 350], [-250, 430], [-450, 290], [-420, 50], [-480, -180], [-290, -370], [-120, -310]],
    obstacles: [
      { type: 'cone', at: 0.28, offset: 0.2 },
      { type: 'cone', at: 0.72, offset: -0.3 }
    ]
  },
  {
    id: 'mint-coast',
    name: { pl: 'Miętowe Wybrzeże', en: 'Mint Coast' },
    difficulty: 1,
    theme: { grass: '#0d9488', tree1: '#0f766e', tree2: '#115e59' },
    points: [[0, -440], [280, -420], [460, -260], [420, -40], [490, 180], [300, 420], [40, 460], [-220, 400], [-440, 240], [-400, 20], [-460, -220], [-240, -400]],
    obstacles: [
      { type: 'cone', at: 0.18, offset: -0.5 },
      { type: 'cone', at: 0.2, offset: -0.3 },
      { type: 'barrel', at: 0.55, offset: 0.6 }
    ]
  },
  {
    id: 'pine-forest',
    name: { pl: 'Sosnowy Las', en: 'Pine Forest' },
    difficulty: 2,
    theme: { grass: '#115e59', asphalt: '#3f3f46', tree1: '#0f5132', tree2: '#052e16', treeHi: 'rgba(74, 222, 128, 0.3)' },
    points: [[0, -450], [220, -420], [380, -280], [300, -100], [460, 60], [420, 280], [200, 440], [-40, 420], [-180, 280], [-420, 320], [-470, 100], [-300, -40], [-440, -220], [-240, -410]],
    obstacles: [
      { type: 'tires', at: 0.22, offset: -0.55 },
      { type: 'cone', at: 0.48, offset: 0.4 },
      { type: 'tires', at: 0.76, offset: 0.55 }
    ]
  },
  {
    id: 'harbor-run',
    name: { pl: 'Portowy Zakręt', en: 'Harbor Run' },
    difficulty: 2,
    theme: { grass: '#0e7490', asphalt: '#475569', curb2: '#f59e0b', tree1: '#155e75', tree2: '#164e63' },
    points: [[0, -440], [360, -440], [440, -360], [440, -80], [340, 40], [440, 180], [400, 400], [120, 440], [-160, 380], [-420, 420], [-450, 140], [-360, -60], [-440, -280], [-300, -430]],
    obstacles: [
      { type: 'barrel', at: 0.12, offset: -0.45 },
      { type: 'barrel', at: 0.36, offset: 0.5 },
      { type: 'oil', at: 0.62, offset: 0.0 },
      { type: 'cone', at: 0.85, offset: -0.35 }
    ]
  },
  {
    id: 'canyon-sweep',
    name: { pl: 'Kanion', en: 'Canyon Sweep' },
    difficulty: 2,
    theme: { grass: '#57534e', grassCheck: 'rgba(255, 255, 255, 0.03)', asphalt: '#292524', curb2: '#f97316', tree1: '#78350f', tree2: '#451a03', treeHi: 'rgba(251, 191, 36, 0.25)' },
    points: [[0, -460], [320, -430], [490, -220], [430, 40], [480, 280], [240, 440], [-60, 400], [-300, 450], [-490, 240], [-430, -20], [-490, -260], [-240, -440]],
    obstacles: [
      { type: 'rock', at: 0.2, offset: 0.55 },
      { type: 'rock', at: 0.45, offset: -0.6 },
      { type: 'cone', at: 0.7, offset: 0.0 },
      { type: 'rock', at: 0.88, offset: 0.5 }
    ]
  },
  {
    id: 'frost-bite',
    name: { pl: 'Lodowy Mróz', en: 'Frost Bite' },
    difficulty: 2,
    theme: { grass: '#e0f2fe', grassCheck: 'rgba(255, 255, 255, 0.35)', asphalt: '#64748b', curb2: '#38bdf8', tree1: '#e2e8f0', tree2: '#bae6fd', treeHi: 'rgba(255, 255, 255, 0.9)' },
    points: [[0, -430], [300, -420], [450, -260], [390, -60], [450, 160], [360, 400], [80, 450], [-180, 400], [-440, 360], [-460, 80], [-360, -120], [-440, -320], [-200, -430]],
    obstacles: [
      { type: 'ice', at: 0.2, offset: 0.0 },
      { type: 'ice', at: 0.52, offset: -0.15 },
      { type: 'ice', at: 0.8, offset: 0.1 },
      { type: 'cone', at: 0.36, offset: -0.55 }
    ]
  },
  {
    id: 'neon-city',
    name: { pl: 'Neonowe Miasto', en: 'Neon City' },
    difficulty: 3,
    theme: { grass: '#0f172a', grassCheck: 'rgba(56, 189, 248, 0.05)', asphalt: '#1e293b', curb1: '#22d3ee', curb2: '#e879f9', tree1: '#1e293b', tree2: '#0f172a', treeHi: 'rgba(232, 121, 249, 0.3)' },
    points: [[0, -420], [240, -440], [420, -320], [400, -120], [460, 80], [320, 240], [360, 420], [80, 440], [-140, 340], [-380, 420], [-440, 180], [-340, -40], [-440, -240], [-220, -400]],
    obstacles: [
      { type: 'oil', at: 0.25, offset: 0.1 },
      { type: 'cone', at: 0.42, offset: -0.35 },
      { type: 'cone', at: 0.46, offset: 0.35 },
      { type: 'oil', at: 0.7, offset: -0.2 },
      { type: 'barrel', at: 0.9, offset: 0.55 }
    ]
  },
  {
    id: 'twin-hairpins',
    name: { pl: 'Bliźniacze Serpentyny', en: 'Twin Hairpins' },
    difficulty: 3,
    points: [[0, -440], [300, -420], [440, -240], [260, -80], [420, 120], [360, 360], [100, 440], [-120, 320], [-360, 420], [-460, 220], [-280, 40], [-460, -160], [-320, -380]],
    obstacles: [
      { type: 'tires', at: 0.16, offset: 0.45 },
      { type: 'tires', at: 0.17, offset: 0.1 },
      { type: 'tires', at: 0.5, offset: -0.45 },
      { type: 'tires', at: 0.51, offset: -0.1 },
      { type: 'oil', at: 0.78, offset: 0.0 }
    ]
  },
  {
    id: 'volcano-ridge',
    name: { pl: 'Wulkaniczny Grzbiet', en: 'Volcano Ridge' },
    difficulty: 3,
    theme: { grass: '#292524', grassCheck: 'rgba(249, 115, 22, 0.05)', asphalt: '#44403c', curb1: '#fed7aa', curb2: '#ea580c', tree1: '#57534e', tree2: '#292524', treeHi: 'rgba(251, 146, 60, 0.35)' },
    points: [[0, -450], [260, -380], [440, -440], [470, -160], [340, 20], [460, 240], [280, 440], [20, 380], [-220, 450], [-440, 260], [-380, 40], [-470, -200], [-240, -340]],
    obstacles: [
      { type: 'rock', at: 0.14, offset: -0.3 },
      { type: 'rock', at: 0.38, offset: 0.45 },
      { type: 'oil', at: 0.58, offset: 0.0 },
      { type: 'rock', at: 0.74, offset: -0.5 },
      { type: 'tires', at: 0.9, offset: 0.35 }
    ]
  },
  {
    id: 'grand-prix',
    name: { pl: 'Mistrzowski Tor', en: 'Grand Championship' },
    difficulty: 3,
    points: [[0, -460], [320, -450], [480, -300], [450, -80], [300, 60], [460, 240], [360, 430], [60, 460], [-180, 380], [-460, 420], [-490, 140], [-340, -60], [-460, -280], [-220, -450]],
    obstacles: [
      { type: 'cone', at: 0.1, offset: -0.3 },
      { type: 'cone', at: 0.13, offset: 0.3 },
      { type: 'oil', at: 0.3, offset: 0.1 },
      { type: 'tires', at: 0.44, offset: -0.5 },
      { type: 'ice', at: 0.56, offset: 0.0 },
      { type: 'barrel', at: 0.7, offset: 0.45 },
      { type: 'oil', at: 0.86, offset: -0.1 },
      { type: 'rock', at: 0.95, offset: -0.5 }
    ]
  }
];

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const backText = document.getElementById('backText');
const mapBtn = document.getElementById('mapBtn');
const mapBtnText = document.getElementById('mapBtnText');
const lapLabel = document.getElementById('lapLabel');
const lapValue = document.getElementById('lapValue');
const timeLabel = document.getElementById('timeLabel');
const timeValue = document.getElementById('timeValue');
const bestLabel = document.getElementById('bestLabel');
const bestValue = document.getElementById('bestValue');
const langBtn = document.getElementById('langBtn');
const speedLabel = document.getElementById('speedLabel');
const speedValue = document.getElementById('speedValue');
const deltaLabel = document.getElementById('deltaLabel');
const deltaValue = document.getElementById('deltaValue');
const touchLeft = document.getElementById('touchLeft');
const touchRight = document.getElementById('touchRight');
const mapCard = document.getElementById('mapCard');
const mapTitle = document.getElementById('mapTitle');
const mapSubtitle = document.getElementById('mapSubtitle');
const mapGrid = document.getElementById('mapGrid');
const startBtn = document.getElementById('startBtn');
const startBtnText = document.getElementById('startBtnText');
const overCard = document.getElementById('overCard');
const overTitle = document.getElementById('overTitle');
const finalMapName = document.getElementById('finalMapName');
const finalTime = document.getElementById('finalTime');
const statBestLapLabel = document.getElementById('statBestLapLabel');
const statBestLap = document.getElementById('statBestLap');
const statTopSpeedLabel = document.getElementById('statTopSpeedLabel');
const statTopSpeed = document.getElementById('statTopSpeed');
const recordMsg = document.getElementById('recordMsg');
const retryBtn = document.getElementById('retryBtn');
const retryText = document.getElementById('retryText');
const changeMapBtn = document.getElementById('changeMapBtn');
const changeMapText = document.getElementById('changeMapText');

const i18n = {
  en: {
    title: 'Mini Drift — Kubiczek2758',
    back: 'Back',
    maps: 'Maps',
    chooseTrack: 'Choose a track',
    start: 'Start race',
    lap: 'Lap',
    time: 'Time',
    bestLap: 'Best lap',
    speed: 'Speed',
    vsGhost: 'vs Ghost',
    overTitle: 'Race finished!',
    topSpeed: 'Top speed',
    newRecord: 'New track record!',
    retry: 'Race again',
    changeMap: 'Change map',
    finalLap: 'Final lap!',
    lapDone: (n) => `Lap ${n}/${TOTAL_LAPS}`
  },
  pl: {
    title: 'Mini Drift — Kubiczek2758',
    back: 'Powrót',
    maps: 'Mapy',
    chooseTrack: 'Wybierz tor',
    start: 'Start wyścigu',
    lap: 'Okrążenie',
    time: 'Czas',
    bestLap: 'Najlepsze',
    speed: 'Prędkość',
    vsGhost: 'vs Duch',
    overTitle: 'Koniec wyścigu!',
    topSpeed: 'Maks. prędkość',
    newRecord: 'Nowy rekord toru!',
    retry: 'Jedź ponownie',
    changeMap: 'Zmień mapę',
    finalLap: 'Ostatnie okrążenie!',
    lapDone: (n) => `Okrążenie ${n}/${TOTAL_LAPS}`
  }
};

let width = window.innerWidth;
let height = window.innerHeight;
let lang = localStorage.getItem(LANG_KEY) === 'pl' ? 'pl' : 'en';
let currentMapId = localStorage.getItem(MAP_KEY) || MAPS[0].id;
if (!MAPS.some(m => m.id === currentMapId)) currentMapId = MAPS[0].id;
let currentMap = MAPS.find(m => m.id === currentMapId);
let theme = { ...DEFAULT_THEME, ...(currentMap.theme || {}) };
let trackWidth = currentMap.width || DEFAULT_TRACK_WIDTH;
let halfTrack = trackWidth / 2;

let bestData = {};
try {
  bestData = JSON.parse(localStorage.getItem(BEST_KEY) || '{}') || {};
} catch (err) {
  bestData = {};
}

let trackPoints = [];
let maskData = null;
let trees = [];
let obstacles = [];
let state = 'menu';
let car = { x: 0, y: 0, angle: 0, vx: 0, vy: 0, steer: 0 };
let camX = 0;
let camY = 0;
let menuCamIdx = 0;
let lap = 1;
let lapTime = 0;
let totalTime = 0;
let topSpeedKmh = 0;
let trackIdx = 0;
let passedHalf = false;
let time = 0;
let lastTime = performance.now();
let recordTick = 0;
let currentRecording = [];
let bestGhost = bestData[currentMapId] || null;
let ghostPtr = 0;
let ghostCar = null;
let skids = [];
let particles = [];
let bannerText = '';
let bannerTimer = 0;
let screenShake = 0;
let oilTimer = 0;

const keys = { left: false, right: false };
const activePointers = new Map();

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

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
  ];
}

function sampleSpline(controlPoints, count) {
  const pts = [];
  const n = controlPoints.length;
  for (let i = 0; i < count; i++) {
    const globalT = (i / count) * n;
    const seg = Math.floor(globalT) % n;
    const localT = globalT - Math.floor(globalT);
    const p0 = controlPoints[(seg - 1 + n) % n];
    const p1 = controlPoints[seg];
    const p2 = controlPoints[(seg + 1) % n];
    const p3 = controlPoints[(seg + 2) % n];
    const [x, y] = catmullRom(p0, p1, p2, p3, localT);
    pts.push({ x, y, angle: 0 });
  }
  for (let i = 0; i < count; i++) {
    const prev = pts[(i - 1 + count) % count];
    const next = pts[(i + 1) % count];
    pts[i].angle = Math.atan2(next.y - prev.y, next.x - prev.x);
  }
  return pts;
}

function obstacleRadius(type) {
  if (type === 'oil') return 30;
  if (type === 'ice') return 54;
  if (type === 'cone') return 12;
  if (type === 'barrel') return 15;
  if (type === 'rock') return 17;
  return 16;
}

function buildTrack() {
  theme = { ...DEFAULT_THEME, ...(currentMap.theme || {}) };
  trackWidth = currentMap.width || DEFAULT_TRACK_WIDTH;
  halfTrack = trackWidth / 2;
  trackPoints = sampleSpline(currentMap.points, SAMPLES);

  trees = [];
  for (let i = 0; i < 95; i++) {
    const x = -720 + hash(i * 3.1 + currentMap.id.length) * 1440;
    const y = -700 + hash(i * 7.7 + currentMap.id.charCodeAt(0)) * 1400;
    let minDist = Infinity;
    for (let s = 0; s < SAMPLES; s += 4) {
      const d = Math.hypot(trackPoints[s].x - x, trackPoints[s].y - y);
      if (d < minDist) minDist = d;
    }
    if (minDist > halfTrack + 46) {
      trees.push({ x, y, r: 15 + hash(i * 5.3) * 15, shade: hash(i * 9.1) });
    }
  }

  obstacles = (currentMap.obstacles || []).map(o => {
    const idx = Math.floor(o.at * SAMPLES) % SAMPLES;
    const p = trackPoints[idx];
    const nx = -Math.sin(p.angle);
    const ny = Math.cos(p.angle);
    const dist = o.offset * (halfTrack - 18);
    return {
      ...o,
      r: obstacleRadius(o.type),
      baseX: p.x + nx * dist,
      baseY: p.y + ny * dist,
      x: p.x + nx * dist,
      y: p.y + ny * dist,
      vx: 0,
      vy: 0,
      rot: 0,
      spin: 0,
      hit: false,
      life: 1
    };
  });

  try {
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = MASK_SIZE;
    maskCanvas.height = MASK_SIZE;
    const mctx = maskCanvas.getContext('2d');
    mctx.fillStyle = '#000000';
    mctx.fillRect(0, 0, MASK_SIZE, MASK_SIZE);
    mctx.strokeStyle = '#ffffff';
    mctx.lineWidth = trackWidth;
    mctx.lineJoin = 'round';
    mctx.lineCap = 'round';
    mctx.beginPath();
    trackPoints.forEach((p, i) => {
      if (i === 0) mctx.moveTo(p.x + WORLD_OFFSET, p.y + WORLD_OFFSET);
      else mctx.lineTo(p.x + WORLD_OFFSET, p.y + WORLD_OFFSET);
    });
    mctx.closePath();
    mctx.stroke();
    maskData = mctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data;
  } catch (err) {
    maskData = null;
  }
}

function isOnTrack(x, y) {
  if (maskData) {
    const px = Math.floor(x + WORLD_OFFSET);
    const py = Math.floor(y + WORLD_OFFSET);
    if (px < 0 || py < 0 || px >= MASK_SIZE || py >= MASK_SIZE) return false;
    return maskData[(py * MASK_SIZE + px) * 4] > 127;
  }
  const limit = halfTrack * halfTrack;
  for (let i = 0; i < SAMPLES; i += 3) {
    const dx = trackPoints[i].x - x;
    const dy = trackPoints[i].y - y;
    if (dx * dx + dy * dy < limit) return true;
  }
  return false;
}

function nearestTrackIdx(x, y, fromIdx) {
  let best = fromIdx;
  let bestD = Infinity;
  for (let offset = -14; offset <= 14; offset++) {
    const idx = (fromIdx + offset + SAMPLES) % SAMPLES;
    const p = trackPoints[idx];
    const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
    if (d < bestD) {
      bestD = d;
      best = idx;
    }
  }
  if (bestD > 220 * 220) {
    for (let i = 0; i < SAMPLES; i += 2) {
      const p = trackPoints[i];
      const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
  }
  return best;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '--:--.--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.floor((seconds % 1) * 100);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function getSteer() {
  let left = keys.left;
  let right = keys.right;
  activePointers.forEach(side => {
    if (side === 'left') left = true;
    if (side === 'right') right = true;
  });
  return (right ? 1 : 0) - (left ? 1 : 0);
}

function resetRace() {
  state = 'ready';
  const startP = trackPoints[SAMPLES - 14];
  car = { x: startP.x, y: startP.y, angle: startP.angle, vx: 0, vy: 0, steer: 0 };
  camX = car.x;
  camY = car.y;
  lap = 1;
  lapTime = 0;
  totalTime = 0;
  topSpeedKmh = 0;
  trackIdx = SAMPLES - 14;
  passedHalf = false;
  recordTick = 0;
  currentRecording = [];
  ghostPtr = 0;
  ghostCar = null;
  skids = [];
  particles = [];
  bannerText = '';
  bannerTimer = 0;
  screenShake = 0;
  oilTimer = 0;
  obstacles.forEach(o => { o.hit = false; o.x = o.baseX; o.y = o.baseY; o.rot = 0; o.life = 1; });
  activePointers.clear();
  touchLeft.classList.remove('active');
  touchRight.classList.remove('active');
  mapCard.hidden = true;
  overCard.hidden = true;
  updateHud();
}

function selectMap(mapId, openMenu = false) {
  currentMapId = mapId;
  currentMap = MAPS.find(m => m.id === mapId) || MAPS[0];
  localStorage.setItem(MAP_KEY, currentMapId);
  bestGhost = bestData[currentMapId] || null;
  buildTrack();
  resetRace();
  renderMapGrid();
  if (openMenu) openMapMenu();
}

function openMapMenu() {
  state = 'menu';
  activePointers.clear();
  touchLeft.classList.remove('active');
  touchRight.classList.remove('active');
  overCard.hidden = true;
  renderMapGrid();
  mapCard.hidden = false;
}

function startRace() {
  if (state === 'racing' || state === 'finished') return;
  resetRace();
  state = 'racing';
}

function showBanner(text, duration = 1.6) {
  bannerText = text;
  bannerTimer = duration;
}

function completeLap() {
  const lapResult = lapTime;
  let newRecord = false;

  if (lapResult < (bestGhost?.time ?? Infinity) && passedHalf) {
    const idxTimes = new Array(SAMPLES).fill(null);
    for (const p of currentRecording) {
      if (idxTimes[p.idx] === null) idxTimes[p.idx] = p.t;
    }
    let lastTimeVal = 0;
    for (let s = 0; s < SAMPLES; s++) {
      if (idxTimes[s] === null) idxTimes[s] = lastTimeVal;
      else lastTimeVal = idxTimes[s];
    }
    bestGhost = {
      time: lapResult,
      samples: currentRecording.map(p => [Number(p.t.toFixed(2)), Math.round(p.x), Math.round(p.y), Number(p.a.toFixed(2)), p.idx]),
      idxTimes
    };
    bestData[currentMapId] = bestGhost;
    newRecord = true;
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(bestData));
    } catch (err) {
      // Ignore storage errors
    }
  }

  obstacles.forEach(o => { o.hit = false; o.x = o.baseX; o.y = o.baseY; o.rot = 0; o.life = 1; });

  if (lap >= TOTAL_LAPS) {
    finishRace(newRecord);
    return;
  }

  lap++;
  lapTime = 0;
  currentRecording = [];
  recordTick = 0;
  passedHalf = false;
  ghostPtr = 0;
  showBanner(newRecord ? t('newRecord') : (lap === TOTAL_LAPS ? t('finalLap') : t('lapDone', lap)), 1.8);
}

function finishRace(lastLapRecord) {
  state = 'finished';
  activePointers.clear();
  touchLeft.classList.remove('active');
  touchRight.classList.remove('active');
  finalMapName.textContent = currentMap.name[lang];
  finalTime.textContent = formatTime(totalTime);
  statBestLap.textContent = formatTime(bestGhost?.time ?? Infinity);
  statTopSpeed.textContent = `${topSpeedKmh} km/h`;
  recordMsg.textContent = lastLapRecord ? t('newRecord') : '';
  overCard.hidden = false;
  updateHud();
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t('title');
  backText.textContent = t('back');
  mapBtnText.textContent = t('maps');
  mapSubtitle.textContent = t('chooseTrack');
  startBtnText.textContent = t('start');
  lapLabel.textContent = t('lap');
  timeLabel.textContent = t('time');
  bestLabel.textContent = t('bestLap');
  speedLabel.textContent = t('speed');
  deltaLabel.textContent = t('vsGhost');
  overTitle.textContent = t('overTitle');
  statBestLapLabel.textContent = t('bestLap');
  statTopSpeedLabel.textContent = t('topSpeed');
  retryText.textContent = t('retry');
  changeMapText.textContent = t('changeMap');
  langBtn.textContent = lang === 'en' ? 'PL' : 'EN';
  if (!mapCard.hidden) renderMapGrid();
  updateHud();
}

function updateHud() {
  lapValue.textContent = `${Math.min(lap, TOTAL_LAPS)}/${TOTAL_LAPS}`;
  timeValue.textContent = formatTime(lapTime);
  bestValue.textContent = formatTime(bestGhost?.time ?? Infinity);

  const speed = Math.hypot(car.vx, car.vy);
  speedValue.textContent = `${Math.round(speed * 0.9)} km/h`;

  deltaValue.classList.remove('delta-ahead', 'delta-behind', 'delta-neutral');
  if (state === 'racing' && bestGhost && bestGhost.idxTimes) {
    const ghostT = bestGhost.idxTimes[trackIdx];
    if (Number.isFinite(ghostT) && ghostT >= 0) {
      const delta = lapTime - ghostT;
      deltaValue.textContent = `${delta >= 0 ? '+' : '-'}${Math.abs(delta).toFixed(2)}s`;
      deltaValue.classList.add(delta <= 0 ? 'delta-ahead' : 'delta-behind');
      return;
    }
  }
  deltaValue.textContent = '--';
  deltaValue.classList.add('delta-neutral');
}

function renderMapGrid() {
  mapGrid.replaceChildren();
  MAPS.forEach(map => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `map-option ${map.id === currentMapId ? 'selected' : ''}`;

    const preview = document.createElement('canvas');
    preview.className = 'map-preview';
    preview.width = 132;
    preview.height = 92;
    drawMapPreview(preview, map);

    const info = document.createElement('div');
    info.className = 'map-info';
    const name = document.createElement('span');
    name.className = 'map-name';
    name.textContent = map.name[lang];
    const stars = document.createElement('span');
    stars.className = 'map-stars';
    stars.textContent = '★'.repeat(map.difficulty) + '☆'.repeat(3 - map.difficulty);
    const best = document.createElement('span');
    best.className = 'map-best';
    best.textContent = formatTime(bestData[map.id]?.time ?? Infinity);
    info.append(name, stars, best);

    btn.append(preview, info);
    btn.addEventListener('click', () => selectMap(map.id, false));
    mapGrid.appendChild(btn);
  });
}

function drawMapPreview(previewCanvas, map) {
  const pctx = previewCanvas.getContext('2d');
  if (!pctx) return;
  const th = { ...DEFAULT_THEME, ...(map.theme || {}) };
  const pts = sampleSpline(map.points, 180);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  pts.forEach(p => {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  });
  const pad = 16;
  const scale = Math.min((previewCanvas.width - pad * 2) / (maxX - minX), (previewCanvas.height - pad * 2) / (maxY - minY));
  const ox = previewCanvas.width / 2 - ((minX + maxX) / 2) * scale;
  const oy = previewCanvas.height / 2 - ((minY + maxY) / 2) * scale;

  pctx.fillStyle = th.grass;
  pctx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);

  const path = () => {
    pctx.beginPath();
    pts.forEach((p, i) => {
      const x = p.x * scale + ox;
      const y = p.y * scale + oy;
      if (i === 0) pctx.moveTo(x, y);
      else pctx.lineTo(x, y);
    });
    pctx.closePath();
  };

  pctx.lineJoin = 'round';
  pctx.lineCap = 'round';
  path();
  pctx.strokeStyle = th.curb1;
  pctx.lineWidth = 9;
  pctx.stroke();
  path();
  pctx.strokeStyle = th.curb2;
  pctx.setLineDash([6, 6]);
  pctx.lineWidth = 9;
  pctx.stroke();
  pctx.setLineDash([]);
  path();
  pctx.strokeStyle = th.asphalt;
  pctx.lineWidth = 6.5;
  pctx.stroke();

  const sp = pts[0];
  pctx.fillStyle = '#ffffff';
  pctx.fillRect(sp.x * scale + ox - 2, sp.y * scale + oy - 2, 4, 4);
}

function spawnParticle(x, y, vx, vy, r, color, life) {
  particles.push({ x, y, vx, vy, r, color, life, maxLife: life });
}

function update(dt) {
  time += dt;
  if (bannerTimer > 0) bannerTimer -= dt;
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 18);

  if (state === 'menu') {
    menuCamIdx = (menuCamIdx + dt * 14) % SAMPLES;
    const p = trackPoints[Math.floor(menuCamIdx)];
    camX += (p.x - camX) * Math.min(1, dt * 2);
    camY += (p.y - camY) * Math.min(1, dt * 2);
  }

  if (state === 'racing') {
    lapTime += dt;
    totalTime += dt;
    oilTimer = Math.max(0, oilTimer - dt);

    const steer = getSteer();
    const speed = Math.hypot(car.vx, car.vy);
    const onTrack = isOnTrack(car.x, car.y);
    const maxSpeed = onTrack ? 305 : 135;
    const accel = onTrack ? 250 : 130;

    let onIce = false;
    for (const o of obstacles) {
      if (o.hit) {
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.rot += o.spin * dt;
        o.vx *= Math.pow(0.2, dt);
        o.vy *= Math.pow(0.2, dt);
        o.life -= dt * 0.8;
        continue;
      }
      const dx = car.x - o.x;
      const dy = car.y - o.y;
      const dist = Math.hypot(dx, dy);

      if (o.type === 'oil' && dist < o.r + 8) {
        oilTimer = 0.9;
        if (Math.random() < 0.4) spawnParticle(car.x, car.y, rand(-30, 30), rand(-30, 30), rand(3, 6), 'rgba(30, 27, 75, 0.6)', 0.5);
      } else if (o.type === 'ice' && dist < o.r + 10) {
        onIce = true;
        if (Math.random() < 0.35) spawnParticle(car.x - dx * 0.3, car.y - dy * 0.3, rand(-40, 40), rand(-40, 40), rand(2, 4), 'rgba(224, 242, 254, 0.9)', 0.45);
      } else if (o.type === 'cone' && dist < o.r + 13) {
        o.hit = true;
        o.vx = car.vx * 0.55 - (dx / (dist || 1)) * 70;
        o.vy = car.vy * 0.55 - (dy / (dist || 1)) * 70;
        o.spin = rand(-14, 14);
        car.vx *= 0.93;
        car.vy *= 0.93;
      } else if ((o.type === 'tires' || o.type === 'barrel' || o.type === 'rock') && dist < o.r + 15) {
        o.hit = true;
        o.vx = car.vx * 0.45 - (dx / (dist || 1)) * 90;
        o.vy = car.vy * 0.45 - (dy / (dist || 1)) * 90;
        o.spin = rand(-9, 9);
        car.vx *= 0.55;
        car.vy *= 0.55;
        screenShake = 6;
        for (let k = 0; k < 8; k++) {
          spawnParticle(o.x, o.y, rand(-90, 90), rand(-90, 90), rand(2, 5), o.type === 'rock' ? '#a8a29e' : '#f8fafc', rand(0.3, 0.6));
        }
      }
    }

    const fx = Math.cos(car.angle);
    const fy = Math.sin(car.angle);
    car.vx += fx * accel * dt;
    car.vy += fy * accel * dt;

    const speedFactor = clamp(speed / 130, 0.22, 1);
    const drifting = onTrack && Math.abs(steer) > 0 && speed > 175;
    car.angle += steer * 2.45 * speedFactor * dt;
    car.steer += (steer - car.steer) * Math.min(1, dt * 10);

    let grip = onTrack ? (drifting ? 3.1 : 8.5) : 4.5;
    if (onIce) grip *= 0.32;
    if (oilTimer > 0) grip = 0.65;

    const blend = Math.min(1, grip * dt);
    car.vx += (fx * speed - car.vx) * blend;
    car.vy += (fy * speed - car.vy) * blend;

    const drag = onTrack ? 0.5 : 1.9;
    let newSpeed = Math.hypot(car.vx, car.vy);
    if (newSpeed > 0) {
      let nextSpeed = newSpeed - drag * newSpeed * dt;
      if (nextSpeed > maxSpeed) nextSpeed = Math.max(maxSpeed, nextSpeed - 260 * dt);
      nextSpeed = Math.max(0, nextSpeed);
      car.vx = (car.vx / newSpeed) * nextSpeed;
      car.vy = (car.vy / newSpeed) * nextSpeed;
    }

    car.x += car.vx * dt;
    car.y += car.vy * dt;

    const kmh = Math.round(Math.hypot(car.vx, car.vy) * 0.9);
    if (kmh > topSpeedKmh) topSpeedKmh = kmh;

    const slip = Math.abs(Math.atan2(car.vy, car.vx) - car.angle);
    const normSlip = Math.min(slip, Math.PI * 2 - slip);
    if (((drifting && normSlip > 0.14) || oilTimer > 0) && onTrack) {
      const rx = -fx * 11;
      const ry = -fy * 11;
      const sx = -fy * 8;
      const sy = fx * 8;
      const lx = car.x + rx + sx;
      const ly = car.y + ry + sy;
      const rxPos = car.x + rx - sx;
      const ryPos = car.y + ry - sy;
      skids.push({ x1: lx - car.vx * dt, y1: ly - car.vy * dt, x2: lx, y2: ly, life: 5 });
      skids.push({ x1: rxPos - car.vx * dt, y1: ryPos - car.vy * dt, x2: rxPos, y2: ryPos, life: 5 });
      if (skids.length > 500) skids.splice(0, 2);
      if (Math.random() < 0.6) {
        spawnParticle(lx, ly, rand(-20, 20), rand(-20, 20), rand(4, 8), oilTimer > 0 ? 'rgba(49, 46, 129, 0.5)' : 'rgba(226, 232, 240, 0.55)', rand(0.4, 0.8));
      }
    } else if (!onTrack && speed > 60 && Math.random() < 0.5) {
      spawnParticle(car.x - fx * 12, car.y - fy * 12, rand(-30, 30), rand(-30, 30), rand(3, 6), 'rgba(187, 247, 208, 0.6)', rand(0.35, 0.7));
    }

    const prevIdx = trackIdx;
    trackIdx = nearestTrackIdx(car.x, car.y, trackIdx);
    const progress = trackIdx / SAMPLES;
    const prevProgress = prevIdx / SAMPLES;

    if (progress > 0.42 && progress < 0.58) passedHalf = true;
    if (passedHalf && prevProgress > 0.88 && progress < 0.12) {
      completeLap();
    }

    if (state === 'racing') {
      recordTick += dt;
      if (recordTick >= 0.05) {
        recordTick = 0;
        currentRecording.push({ t: lapTime, x: car.x, y: car.y, a: car.angle, idx: trackIdx });
      }

      if (bestGhost && bestGhost.samples.length > 1) {
        const samples = bestGhost.samples;
        while (ghostPtr < samples.length - 2 && samples[ghostPtr + 1][0] < lapTime) ghostPtr++;
        const a = samples[ghostPtr];
        const b = samples[Math.min(ghostPtr + 1, samples.length - 1)];
        const span = Math.max(0.001, b[0] - a[0]);
        const k = clamp((lapTime - a[0]) / span, 0, 1);
        let da = b[3] - a[3];
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        ghostCar = { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), angle: a[3] + da * k };
      } else {
        ghostCar = null;
      }
    }
  }

  skids.forEach(s => { s.life -= dt; });
  skids = skids.filter(s => s.life > 0);

  particles.forEach(p => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  });
  particles = particles.filter(p => p.life > 0);

  if (state !== 'menu') {
    const lookAhead = state === 'racing' ? 0.32 : 0;
    const targetCamX = car.x + car.vx * lookAhead;
    const targetCamY = car.y + car.vy * lookAhead;
    camX += (targetCamX - camX) * Math.min(1, dt * 4.5);
    camY += (targetCamY - camY) * Math.min(1, dt * 4.5);
  }

  updateHud();
}

function traceTrackPath(context, offsetX, offsetY) {
  context.beginPath();
  trackPoints.forEach((p, i) => {
    if (i === 0) context.moveTo(p.x + offsetX, p.y + offsetY);
    else context.lineTo(p.x + offsetX, p.y + offsetY);
  });
  context.closePath();
}

function drawCarShape(x, y, angle, steer, bodyTop, bodyBottom, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  ctx.beginPath();
  ctx.ellipse(-1, 3, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  [[-11, -10.5], [11, -10.5], [-11, 10.5], [11, 10.5]].forEach(([wx, wy], i) => {
    ctx.save();
    ctx.translate(wx, wy);
    if (i >= 2) ctx.rotate(steer * 0.45);
    ctx.fillRect(-4.8, -2.8, 9.6, 5.6);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-2, -2.8, 3.5, 5.6);
    ctx.restore();
  });

  ctx.fillStyle = bodyBottom;
  ctx.fillRect(-20.5, -10, 4, 20);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-21.5, -10.5, 2, 3);
  ctx.fillRect(-21.5, 7.5, 2, 3);

  const grad = ctx.createLinearGradient(-18, 0, 19, 0);
  grad.addColorStop(0, bodyBottom);
  grad.addColorStop(0.55, bodyTop);
  grad.addColorStop(1, bodyTop);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.quadraticCurveTo(19, -7.5, 13, -9);
  ctx.lineTo(-14, -9);
  ctx.quadraticCurveTo(-18.5, -8.5, -18.5, 0);
  ctx.quadraticCurveTo(-18.5, 8.5, -14, 9);
  ctx.lineTo(13, 9);
  ctx.quadraticCurveTo(19, 7.5, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(15.5, -6.8, 3, 3.2);
  ctx.fillRect(15.5, 3.6, 3, 3.2);

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-18, -7.2, 2.2, 4);
  ctx.fillRect(-18, 3.2, 2.2, 4);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillRect(-13, -3.6, 29, 2.3);
  ctx.fillRect(-13, 1.3, 29, 2.3);

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(9, -6.8);
  ctx.lineTo(12, -5.2);
  ctx.lineTo(12, 5.2);
  ctx.lineTo(9, 6.8);
  ctx.lineTo(3, 6.2);
  ctx.lineTo(3, -6.2);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-5, -6.2);
  ctx.lineTo(-9, -5.4);
  ctx.lineTo(-9, 5.4);
  ctx.lineTo(-5, 6.2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = bodyTop;
  ctx.fillRect(-4.5, -6.5, 7, 13);

  ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.beginPath();
  ctx.moveTo(9.5, -5.8);
  ctx.lineTo(11, -4.8);
  ctx.lineTo(11, -1);
  ctx.lineTo(5, -4.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-1, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = bodyBottom;
  ctx.fillRect(5, -11, 4, 2.2);
  ctx.fillRect(5, 8.8, 4, 2.2);

  ctx.restore();
}

function drawObstacle(o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.rotate(o.rot);
  if (o.hit) ctx.globalAlpha = clamp(o.life, 0, 1);

  if (o.type === 'oil') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = o.r * (i % 2 === 0 ? 1 : 0.78);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.8;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(129, 140, 248, 0.3)';
    ctx.beginPath();
    ctx.ellipse(-6, -4, 10, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'ice') {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.5)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = o.r * (i % 2 === 0 ? 1 : 0.84);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.85;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    [[-14, -8], [12, 6], [4, -16]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (o.type === 'cone') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.arc(2, 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'barrel') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.arc(2, 3, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'rock') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
    ctx.beginPath();
    ctx.arc(3, 3, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78716c';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(-5, -14);
    ctx.lineTo(9, -11);
    ctx.lineTo(15, 2);
    ctx.lineTo(6, 14);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a8a29e';
    ctx.beginPath();
    ctx.moveTo(-5, -14);
    ctx.lineTo(9, -11);
    ctx.lineTo(2, -1);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    for (let i = 2; i >= 0; i--) {
      ctx.fillStyle = i === 2 ? '#0f172a' : '#1e293b';
      ctx.beginPath();
      ctx.arc(-i * 1.5, -i * 1.5, 14 - i * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(-3, -3, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function draw() {
  const zoom = clamp(Math.min(width, height) / 640, 0.52, 1.12);
  ctx.save();

  ctx.fillStyle = theme.grass;
  ctx.fillRect(0, 0, width, height);

  if (screenShake > 0) {
    ctx.translate(rand(-screenShake, screenShake), rand(-screenShake, screenShake));
  }

  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  const gridSize = 90;
  const gx0 = Math.floor((camX - width / zoom) / gridSize);
  const gx1 = Math.ceil((camX + width / zoom) / gridSize);
  const gy0 = Math.floor((camY - height / zoom) / gridSize);
  const gy1 = Math.ceil((camY + height / zoom) / gridSize);
  ctx.fillStyle = theme.grassCheck;
  for (let gx = gx0; gx <= gx1; gx++) {
    for (let gy = gy0; gy <= gy1; gy++) {
      if ((gx + gy) % 2 === 0) ctx.fillRect(gx * gridSize, gy * gridSize, gridSize, gridSize);
    }
  }

  traceTrackPath(ctx, 3, 5);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.lineWidth = trackWidth + 20;
  ctx.stroke();

  traceTrackPath(ctx, 0, 0);
  ctx.strokeStyle = theme.curb1;
  ctx.lineWidth = trackWidth + 16;
  ctx.stroke();
  ctx.strokeStyle = theme.curb2;
  ctx.setLineDash([26, 26]);
  ctx.stroke();
  ctx.setLineDash([]);

  traceTrackPath(ctx, 0, 0);
  ctx.strokeStyle = theme.asphalt;
  ctx.lineWidth = trackWidth;
  ctx.stroke();

  traceTrackPath(ctx, 0, 0);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.lineWidth = trackWidth * 0.52;
  ctx.stroke();

  traceTrackPath(ctx, 0, 0);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 24]);
  ctx.stroke();
  ctx.setLineDash([]);

  const startP = trackPoints[0];
  ctx.save();
  ctx.translate(startP.x, startP.y);
  ctx.rotate(startP.angle);
  const sq = 10;
  for (let row = 0; row < 2; row++) {
    for (let col = -7; col < 8; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#0f172a';
      ctx.fillRect(-sq + row * sq, col * sq, sq, sq);
    }
  }
  ctx.restore();

  for (const tree of trees) {
    if (Math.abs(tree.x - camX) > width / zoom || Math.abs(tree.y - camY) > height / zoom) continue;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.arc(tree.x + 4, tree.y + 6, tree.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tree.shade > 0.5 ? theme.tree1 : theme.tree2;
    ctx.beginPath();
    ctx.arc(tree.x, tree.y, tree.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.treeHi;
    ctx.beginPath();
    ctx.arc(tree.x - tree.r * 0.28, tree.y - tree.r * 0.28, tree.r * 0.58, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const o of obstacles) {
    if (o.type === 'oil' || o.type === 'ice') {
      if (!o.hit) drawObstacle(o);
    }
  }

  ctx.lineCap = 'round';
  for (const s of skids) {
    ctx.strokeStyle = `rgba(15, 23, 42, ${Math.min(0.45, s.life * 0.12)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  }

  for (const o of obstacles) {
    if (o.type !== 'oil' && o.type !== 'ice' && o.life > 0) drawObstacle(o);
  }

  if (ghostCar && state === 'racing') {
    drawCarShape(ghostCar.x, ghostCar.y, ghostCar.angle, 0, '#bae6fd', '#38bdf8', 0.45);
  }

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (state !== 'menu') {
    drawCarShape(car.x, car.y, car.angle, car.steer, '#2dd4bf', '#0f766e', 1);
  }

  ctx.restore();

  if (bannerTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, bannerTimer * 2);
    ctx.font = '800 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeText(bannerText, width / 2, height * 0.26);
    ctx.fillStyle = '#0f766e';
    ctx.fillText(bannerText, width / 2, height * 0.26);
    ctx.restore();
  }
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.04);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

function bindHoldButton(el, side) {
  el.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (state !== 'racing') return;
    el.setPointerCapture?.(event.pointerId);
    activePointers.set(event.pointerId, side);
    el.classList.add('active');
  });
  const release = (event) => {
    activePointers.delete(event.pointerId);
    el.classList.remove('active');
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('lostpointercapture', release);
}

bindHoldButton(touchLeft, 'left');
bindHoldButton(touchRight, 'right');

canvas.addEventListener('pointerdown', (event) => {
  if (state !== 'racing') return;
  canvas.setPointerCapture?.(event.pointerId);
  const side = event.clientX < width / 2 ? 'left' : 'right';
  activePointers.set(event.pointerId, side);
  (side === 'left' ? touchLeft : touchRight).classList.add('active');
});

const releaseCanvasPointer = (event) => {
  const side = activePointers.get(event.pointerId);
  activePointers.delete(event.pointerId);
  if (side === 'left' && !keys.left) touchLeft.classList.remove('active');
  if (side === 'right' && !keys.right) touchRight.classList.remove('active');
};
window.addEventListener('pointerup', releaseCanvasPointer);
window.addEventListener('pointercancel', releaseCanvasPointer);

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
    event.preventDefault();
    keys.left = true;
    touchLeft.classList.add('active');
  } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
    event.preventDefault();
    keys.right = true;
    touchRight.classList.add('active');
  } else if (event.code === 'Space' || event.code === 'Enter') {
    if (!mapCard.hidden) startRace();
    else if (state === 'finished') resetRace();
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
    keys.left = false;
    if (![...activePointers.values()].includes('left')) touchLeft.classList.remove('active');
  } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
    keys.right = false;
    if (![...activePointers.values()].includes('right')) touchRight.classList.remove('active');
  }
});

langBtn.addEventListener('click', () => {
  lang = lang === 'en' ? 'pl' : 'en';
  localStorage.setItem(LANG_KEY, lang);
  applyLanguage();
});

startBtn.addEventListener('click', startRace);
retryBtn.addEventListener('click', resetRace);
mapBtn.addEventListener('click', openMapMenu);
changeMapBtn.addEventListener('click', openMapMenu);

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
window.addEventListener('resize', resize);

buildTrack();
resize();
applyLanguage();
resetRace();
openMapMenu();
requestAnimationFrame(loop);
