const LANG_KEY = 'mini-projekty-lang';
const THEME_KEY = 'mini-projekty-theme';

// Add new entries at the top. Keep them short and casual / Krótkie i konkretne wpisy.
const CHANGELOG = [
  {
    version: '1.1.0',
    date: '2026-12-29',
    tag: { pl: 'Aktualizacja', en: 'Update' },
    items: {
      pl: [
        'Nowa gra: Sky Stacker',
        'Nowy wygląd strony (MiniQuest) i gradientowe tło',
        'Klikalne karty gier z ikonami',
        'Zakładka Changelog',
        'Poprawki na telefonie'
      ],
      en: [
        'New game: Sky Stacker',
        'Fresh look (MiniQuest) and gradient background',
        'Clickable game cards with icons',
        'Added this Changelog tab',
        'Mobile fixes'
      ]
    }
  },
  {
    version: '1.0.0',
    date: '2026-12-18',
    tag: { pl: 'Premiera', en: 'Launch' },
    items: {
      pl: [
        'Start strony na GitHub Pages',
        'Pierwsze 3 gry: Bitwa na śnieżki, Papierowy samolocik, Mini Drift',
        'Język PL/EN i tryb ciemny'
      ],
      en: [
        'Site launch on GitHub Pages',
        'First 3 games: Snowball Fight, Paper Plane, Mini Drift',
        'PL/EN language switch and dark mode'
      ]
    }
  }
];

const translations = {
  pl: {
    pageTitle: 'MiniQuest — Małe gry i eksperymenty',
    title: 'MiniQuest',
    kicker: 'Arkada mini-gier',
    heroTitle: 'Wybierz grę i zagraj.',
    subtitle: 'Małe gry i eksperymenty — bez instalowania, otwierasz i grasz.',
    settings: 'Ustawienia',
    changelog: 'Dziennik zmian',
    close: 'Zamknij',
    searchPlaceholder: 'Szukaj gier...',
    searchAria: 'Szukaj gier',
    clearSearch: 'Wyczyść wyszukiwanie',
    openHint: 'Kliknij, aby otworzyć',
    language: 'Język',
    theme: 'Motyw',
    themeLight: 'Jasny',
    themeDark: 'Ciemny',
    themeSystem: 'Systemowy',
    openProject: 'Otwórz projekt',
    noLink: 'Ten projekt nie ma jeszcze ustawionego linku',
    noDescription: 'Brak opisu.',
    emptyTitle: 'Brak projektów',
    emptyDesc: 'Nie ma tu jeszcze żadnych projektów. Zajrzyj ponownie wkrótce!',
    noResultsTitle: 'Nie znaleziono projektów',
    noResultsDesc: 'Spróbuj wpisać inną nazwę w wyszukiwarce.',
    credit: 'Stworzone przez Kubiczek2758',
    total: (n) => `Łącznie: ${n} ${pluralizeProjects(n)}`,
    found: (visible, total) => `Znaleziono: ${visible} z ${total}`
  },
  en: {
    pageTitle: 'MiniQuest — Mini-Games & Experiments',
    title: 'MiniQuest',
    kicker: 'Mini-game arcade',
    heroTitle: 'Pick a game and play.',
    subtitle: 'A cozy corner for mini-games & experiments — no installs, just open and play.',
    settings: 'Settings',
    changelog: 'Changelog',
    close: 'Close',
    searchPlaceholder: 'Search games...',
    searchAria: 'Search games',
    clearSearch: 'Clear search',
    openHint: 'Click to open',
    language: 'Language',
    theme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    openProject: 'Open project',
    noLink: 'This project does not have a link yet',
    noDescription: 'No description.',
    emptyTitle: 'No projects yet',
    emptyDesc: 'There are no projects here yet. Check back soon!',
    noResultsTitle: 'No projects found',
    noResultsDesc: 'Try searching for a different name.',
    credit: 'Made by Kubiczek2758',
    total: (n) => `Total: ${n} ${n === 1 ? 'project' : 'projects'}`,
    found: (visible, total) => `Found: ${visible} of ${total}`
  }
};

const grid = document.getElementById('projectsGrid');
const emptyState = document.getElementById('emptyState');
const emptyTitle = document.getElementById('emptyTitle');
const emptyDesc = document.getElementById('emptyDesc');
const projectCount = document.getElementById('projectCount');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');

const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const langButtons = document.querySelectorAll('[data-lang]');
const themeButtons = document.querySelectorAll('[data-theme-mode]');
const toast = document.getElementById('toast');
const changelogBtn = document.getElementById('changelogBtn');
const changelogModal = document.getElementById('changelogModal');
const closeChangelogBtn = document.getElementById('closeChangelogBtn');
const changelogList = document.getElementById('changelogList');

const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

let currentLang = localStorage.getItem(LANG_KEY) === 'pl' ? 'pl' : 'en';
let currentThemeMode = localStorage.getItem(THEME_KEY) || 'system';
let toastTimeout = null;

function t(key, ...args) {
  const value = translations[currentLang][key] ?? translations.pl[key] ?? key;
  return typeof value === 'function' ? value(...args) : value;
}

function pickText(value) {
  if (value && typeof value === 'object') {
    return value[currentLang] || value.en || value.pl || '';
  }
  return value || '';
}

function pluralizeProjects(n) {
  if (n === 1) return 'projekt';
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 10 || lastTwo >= 20)) return 'projekty';
  return 'projektów';
}

function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.title = t('pageTitle');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });

  langButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });

  updateThemeButtons();
  renderProjects();
  renderChangelog();
}

function setLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'pl';
  localStorage.setItem(LANG_KEY, currentLang);
  applyTranslations();
}

function applyTheme() {
  const resolved = currentThemeMode === 'system'
    ? (systemDarkQuery.matches ? 'dark' : 'light')
    : currentThemeMode;
  document.documentElement.setAttribute('data-theme', resolved);
  updateThemeButtons();
}

function updateThemeButtons() {
  themeButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.themeMode === currentThemeMode);
  });
}

function setThemeMode(mode) {
  currentThemeMode = ['light', 'dark', 'system'].includes(mode) ? mode : 'system';
  localStorage.setItem(THEME_KEY, currentThemeMode);
  applyTheme();
}

function showToast(message) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add('show');
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2500);
}

function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');
}

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(currentLang === 'pl' ? 'pl-PL' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

function createFestiveDecoration() {
  const deco = document.createElement('div');
  deco.className = 'festive-deco';
  deco.setAttribute('aria-hidden', 'true');

  const colors = ['#ef4444', '#fbbf24', '#10b981', '#38bdf8', '#f472b6'];
  const count = 8;
  const sag = 15;
  let bulbs = '';

  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const x = 8 + t * 324;
    const u = t <= 0.5 ? t * 2 : (t - 0.5) * 2;
    const mt = 1 - u;
    const y = mt * mt * 3 + 2 * mt * u * (sag * 2 - 3) + u * u * 3;
    const c = colors[i % colors.length];
    bulbs += `<g class="festive-bulb" style="animation-delay:${(i % 5) * 0.22}s;animation-duration:${1.5 + (i % 3) * 0.25}s">` +
      `<rect x="${(x - 1.5).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="3" height="3.5" rx="0.8" fill="#334155"/>` +
      `<circle cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" r="6.5" fill="${c}" opacity="0.25"/>` +
      `<path d="M ${x.toFixed(1)} ${(y + 2.5).toFixed(1)} C ${(x - 3.6).toFixed(1)} ${(y + 4).toFixed(1)}, ${(x - 3.6).toFixed(1)} ${(y + 9.5).toFixed(1)}, ${x.toFixed(1)} ${(y + 11.5).toFixed(1)} C ${(x + 3.6).toFixed(1)} ${(y + 9.5).toFixed(1)}, ${(x + 3.6).toFixed(1)} ${(y + 4).toFixed(1)}, ${x.toFixed(1)} ${(y + 2.5).toFixed(1)} Z" fill="${c}"/>` +
      `<circle cx="${(x - 1.1).toFixed(1)}" cy="${(y + 6).toFixed(1)}" r="1" fill="#ffffff" opacity="0.9"/>` +
      `</g>`;
  }

  deco.innerHTML =
    `<svg class="festive-lights" viewBox="0 0 340 22" preserveAspectRatio="xMidYMin meet">` +
      `<path d="M 8 3 Q 85 ${sag * 2 - 3} 170 3 T 332 3" fill="none" stroke="#166534" stroke-width="1.4" vector-effect="non-scaling-stroke"/>` +
      bulbs +
    `</svg>` +
    `<svg class="festive-holly" viewBox="0 0 64 64">` +
      `<path d="M62 4 L22 24 M58 10 L30 38 M52 16 L38 48" stroke="#0f5132" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M48 14 L52 24 M40 19 L44 30 M32 24 L36 35 M50 22 L40 24 M42 30 L32 32 M34 38 L24 40" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M52 8 Q42 8 34 14 M46 20 Q40 28 34 32" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.9"/>` +
      `<path d="M46 30 Q56 36 50 46 Q40 46 38 38 Q32 48 22 42 Q24 30 36 28 Z" fill="#15803d" stroke="#0f5132" stroke-width="1.2"/>` +
      `<circle cx="50" cy="48" r="4.5" fill="#dc2626"/>` +
      `<circle cx="41" cy="52" r="4.2" fill="#ef4444"/>` +
      `<circle cx="54" cy="40" r="4" fill="#b91c1c"/>` +
      `<circle cx="48.5" cy="46.5" r="1.4" fill="#ffffff" opacity="0.85"/>` +
      `<circle cx="39.5" cy="50.5" r="1.3" fill="#ffffff" opacity="0.85"/>` +
    `</svg>`;

  return deco;
}

const PROJECT_ICONS = {
  blocks: '<rect x="3" y="13" width="18" height="7" rx="1.5"/><rect x="6" y="6" width="12" height="6" rx="1.5"/><path d="M3 13h18M12 6v7"/>',
  snowman: '<path d="M8 4h8M9 2h6v2H9z"/><circle cx="12" cy="8.5" r="3.2"/><circle cx="12" cy="16.5" r="5"/><path d="M11 8h.01M13 8h.01M11 10.2c.6.4 1.4.4 2 0"/>',
  plane: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  flag: '<path d="M4 22V3"/><path d="M4 3h13l-2.5 4.5L17 12H4"/>',
  gamepad: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7a4.7 4.7 0 0 0-4.6 5.6l1 4.6A2.8 2.8 0 0 0 5.8 17c.8 0 1.5-.3 2-.9l1.6-1.6h5.2l1.6 1.6c.5.6 1.2.9 2 .9a2.8 2.8 0 0 0 2.7-2.8l1-4.6A4.7 4.7 0 0 0 17.3 5z"/>'
};

function createCard(project, index = 0) {
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.color = project.color || 'teal';
  card.style.animationDelay = `${Math.min(index * 45, 220)}ms`;
  card.tabIndex = 0;
  card.setAttribute('role', 'link');

  const top = document.createElement('div');
  top.className = 'card-top';

  const name = pickText(project.name);
  const description = pickText(project.description);

  const icon = document.createElement('div');
  icon.className = 'card-icon';
  if (project.icon && PROJECT_ICONS[project.icon]) {
    icon.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${PROJECT_ICONS[project.icon]}</svg>`;
  } else {
    icon.textContent = getInitials(name) || '?';
  }

  const date = document.createElement('time');
  date.className = 'card-date';
  date.dateTime = project.date || '';
  date.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>`;
  const dateText = document.createElement('span');
  dateText.textContent = formatDate(project.date);
  date.appendChild(dateText);

  top.append(icon, date);

  const body = document.createElement('div');
  body.className = 'card-body';
  const title = document.createElement('h3');
  title.textContent = name;
  const desc = document.createElement('p');
  desc.textContent = description || t('noDescription');
  body.append(title, desc);

  const footer = document.createElement('div');
  footer.className = 'card-footer';

  const link = document.createElement('a');
  link.className = 'card-link';
  link.href = project.link || '#';
  link.innerHTML = `${t('openProject')} <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>`;
  if (/^https?:\/\//i.test(project.link || '')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  } else if (!project.link || project.link === '#') {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      showToast(t('noLink'));
    });
  }

  const hint = document.createElement('span');
  hint.className = 'card-action-hint';
  hint.textContent = t('openHint');

  footer.append(link, hint);
  card.append(top, body, footer);

  card.addEventListener('click', (event) => {
    if (event.target.closest('a')) return;
    link.click();
  });
  card.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target === card) {
      event.preventDefault();
      link.click();
    }
  });

  if (project.festive) {
    card.classList.add('card-festive');
    card.appendChild(createFestiveDecoration());
  }
  return card;
}

function renderProjects() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = projects.filter(p =>
    pickText(p.name).toLowerCase().includes(query) ||
    pickText(p.description).toLowerCase().includes(query)
  );

  grid.replaceChildren(...filtered.map((p, i) => createCard(p, i)));
  clearSearchBtn.hidden = query.length === 0;

  const total = projects.length;
  projectCount.textContent = total === 0
    ? ''
    : query
      ? t('found', filtered.length, total)
      : t('total', total);

  if (filtered.length === 0) {
    emptyState.hidden = false;
    if (total > 0) {
      emptyTitle.textContent = t('noResultsTitle');
      emptyDesc.textContent = t('noResultsDesc');
    } else {
      emptyTitle.textContent = t('emptyTitle');
      emptyDesc.textContent = t('emptyDesc');
    }
  } else {
    emptyState.hidden = true;
  }
}

function openSettings() {
  settingsModal.showModal();
}

function closeSettings() {
  settingsModal.close();
}

function renderChangelog() {
  const entries = CHANGELOG.map(entry => {
    const article = document.createElement('article');
    article.className = 'changelog-entry';

    const meta = document.createElement('div');
    meta.className = 'changelog-meta';

    const version = document.createElement('span');
    version.className = 'changelog-version';
    version.textContent = `v${entry.version}`;

    const date = document.createElement('time');
    date.className = 'changelog-date';
    date.dateTime = entry.date;
    date.textContent = formatDate(entry.date);

    meta.append(version, date);

    if (entry.tag) {
      const tag = document.createElement('span');
      tag.className = 'changelog-tag';
      tag.textContent = pickText(entry.tag);
      meta.appendChild(tag);
    }

    const list = document.createElement('ul');
    list.className = 'changelog-items';
    const items = Array.isArray(entry.items) ? entry.items : (entry.items?.[currentLang] || entry.items?.en || []);
    items.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });

    article.append(meta, list);
    return article;
  });

  changelogList.replaceChildren(...entries);
}

changelogBtn.addEventListener('click', () => changelogModal.showModal());
closeChangelogBtn.addEventListener('click', () => changelogModal.close());
changelogModal.addEventListener('click', (event) => {
  const rect = changelogModal.getBoundingClientRect();
  const isOutside =
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom;
  if (isOutside) changelogModal.close();
});

settingsBtn.addEventListener('click', openSettings);
closeSettingsBtn.addEventListener('click', closeSettings);
searchInput.addEventListener('input', renderProjects);
clearSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  renderProjects();
  searchInput.focus();
});

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});

themeButtons.forEach(btn => {
  btn.addEventListener('click', () => setThemeMode(btn.dataset.themeMode));
});

systemDarkQuery.addEventListener('change', () => {
  if (currentThemeMode === 'system') applyTheme();
});

settingsModal.addEventListener('click', (event) => {
  const rect = settingsModal.getBoundingClientRect();
  const isOutside =
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom;
  if (isOutside) closeSettings();
});

const topbar = document.querySelector('.topbar');
if (topbar) {
  const updateTopbar = () => topbar.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', updateTopbar, { passive: true });
  updateTopbar();
}

applyTheme();
applyTranslations();
