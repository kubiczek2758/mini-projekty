const LANG_KEY = 'mini-projekty-lang';
const THEME_KEY = 'mini-projekty-theme';

const translations = {
  pl: {
    pageTitle: 'Moje Mini Projekty',
    title: 'Moje Mini Projekty',
    subtitle: 'Kolekcja moich małych projektów i eksperymentów.',
    settings: 'Ustawienia',
    close: 'Zamknij',
    searchPlaceholder: 'Szukaj projektu...',
    searchAria: 'Szukaj projektu',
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
    pageTitle: 'My Mini Projects',
    title: 'My Mini Projects',
    subtitle: 'A collection of my small projects and experiments.',
    settings: 'Settings',
    close: 'Close',
    searchPlaceholder: 'Search projects...',
    searchAria: 'Search projects',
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

const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const langButtons = document.querySelectorAll('[data-lang]');
const themeButtons = document.querySelectorAll('[data-theme-mode]');
const toast = document.getElementById('toast');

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

function createCard(project) {
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.color = project.color || 'teal';

  const top = document.createElement('div');
  top.className = 'card-top';

  const name = pickText(project.name);
  const description = pickText(project.description);

  const icon = document.createElement('div');
  icon.className = 'card-icon';
  icon.textContent = getInitials(name) || '?';
  top.append(icon);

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
  link.innerHTML = `${t('openProject')} <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>`;
  if (/^https?:\/\//i.test(project.link || '')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  } else if (!project.link || project.link === '#') {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      showToast(t('noLink'));
    });
  }

  const date = document.createElement('span');
  date.className = 'card-date';
  date.textContent = formatDate(project.date);

  footer.append(link, date);
  card.append(top, body, footer);
  return card;
}

function renderProjects() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = projects.filter(p =>
    pickText(p.name).toLowerCase().includes(query) ||
    pickText(p.description).toLowerCase().includes(query)
  );

  grid.replaceChildren(...filtered.map(createCard));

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

settingsBtn.addEventListener('click', openSettings);
closeSettingsBtn.addEventListener('click', closeSettings);
searchInput.addEventListener('input', renderProjects);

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

applyTheme();
applyTranslations();
