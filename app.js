'use strict';

// Настройки владельца сайта. Укажите свои данные и логин GitHub перед публикацией.
const CONFIG = {
  name: 'Александр',
  bio: [
    'Мои проекты обычно начинаются с фразы «опять это вручную». Из таких задач вырастают приложения, инструменты для разработки и автоматизация. Особенно люблю момент, когда длинная цепочка действий превращается в одну команду.',
    'ИИ-агентов я собираю как небольшую команду. У каждого своя работа: найти источники, проверить выводы, подготовить результат. Доступы, правила передачи задач и момент, когда нужно позвать человека, закладываю сразу.',
    'Для меня хорошая программа выдерживает передачу из рук в руки: другой человек может её запустить, понять результат и разобраться, если что-то пойдёт не по плану. Поэтому я вкладываюсь в ясный интерфейс, читаемый код и понятные способы исправить сбой.',
  ],
  stack: ['JavaScript', 'Python', 'Swift', 'C++', 'HTML5 Canvas', 'Git'],
  username: 'Slipcast-dev',
  excludedRepos: ['Slipcast-dev/Slipcast-dev', 'Slipcast-dev/Slipcast-dev.github.io'],
  telegramUrl: 'tg://resolve?domain=slipcast666',
  mainRepo: { name: 'Slipcast-dev', url: 'https://github.com/Slipcast-dev' },
  // Укажите 'ambient.mp3', чтобы заменить синтезатор локальной зацикленной записью.
  ambientFile: '',
  mobileAmbientFile: 'assets/ambient.m4a',
};

// Интерфейс переключается без перезагрузки и не зависит от данных GitHub.
const LANGUAGE_KEY = 'cosmic.galaxy.language.v1';
const TRANSLATIONS = {
  ru: {
    title: 'Галактика разработчика',
    meta: 'Интерактивная галактика проектов разработчика',
    universe: 'Галактика проектов разработчика', controls: 'Управление системой',
    intro: 'Спиральная галактика. Нажмите Enter или кликните по галактике, чтобы открыть звёзды.',
    scene: 'Галактика репозиториев. Перетаскивание или стрелки — вращение камеры, колесо или плюс и минус — масштаб, Home — исходный вид, Enter — профиль.',
    repositories: 'Репозитории', close: 'Закрыть',
    faqStarTitle: 'Звёзды — репозитории', faqStarText: 'Каждая звезда представляет один публичный проект на GitHub. Нажмите на звезду, чтобы открыть карточку проекта. Новые репозитории автоматически появляются в галактике.',
    faqSunTitle: 'Солнце — разработчик', faqSunText: 'Центральное солнце представляет автора галактики. Нажмите на него, чтобы узнать об авторе, стеке и способах связи.',
    faqSizeTitle: 'Размер звёзд', faqSizeText: 'Чем больше звёздочек на GitHub у проекта, тем крупнее его звезда.',
    developer: 'Разработчик · Открытый код', stack: 'Стек',
    githubOpen: 'Открыть на GitHub', telegramWrite: 'Написать в Telegram',
    stars: 'Звёзды', forks: 'Форки', updated: 'Обновлено', clone: 'Клонирование',
    copy: 'Копировать команду', copied: 'Команда скопирована',
    copyManual: 'Команда выделена. Скопируйте её вручную.',
    repository: 'РЕПОЗИТОРИЙ', demoRepository: 'ДЕМО-РЕПОЗИТОРИЙ',
    unknownLanguage: 'Язык не указан', noDescription: 'Описание отсутствует.',
    name: CONFIG.name, bio: CONFIG.bio,
    soundOn: 'Звук: ВКЛ', soundOff: 'Звук: ВЫКЛ', soundUnavailable: 'Звук недоступен.',
    soundWaiting: 'Коснитесь экрана, чтобы запустить музыку.',
    audioUnsupported: 'Web Audio не поддерживается этим браузером.',
    languageLabel: 'Переключить язык на английский', languageNext: 'EN',
    revealed: 'Система звёзд раскрыта.',
    githubNotFound: 'Пользователь GitHub не найден.',
    githubLimit: retry => `Лимит GitHub API временно исчерпан. Следующая проверка после ${new Date(retry).toLocaleTimeString(locale(), {hour: '2-digit', minute: '2-digit'})}.`,
    githubError: status => `GitHub вернул ошибку ${status}.`,
    invalidLogin: 'Введите корректный логин GitHub.',
    rateLimited: 'Лимит GitHub API временно исчерпан. Автоматическая проверка будет возобновлена.',
    invalidCatalog: 'GitHub вернул некорректный каталог.',
    noRepos: 'Публичных репозиториев пока нет. Автоматическое обновление включено.',
    newRepos: (added, count) => `Новых звёзд: ${formatNumber(added)}. Всего репозиториев: ${formatNumber(count)}.`,
    loaded: count => `Загружено: ${formatNumber(count)}. Автоматическое обновление включено.`,
    timeout: 'Время ожидания GitHub истекло. Повторите запрос.',
    networkError: 'Не удалось подключиться к GitHub. Проверьте сеть.',
  },
  en: {
    title: 'Developer Galaxy',
    meta: 'An interactive galaxy of developer projects',
    universe: 'Developer project galaxy', controls: 'Galaxy controls',
    intro: 'Spiral galaxy. Press Enter or click the galaxy to reveal the stars.',
    scene: 'Repository galaxy. Drag or use arrow keys to rotate, scroll or use plus and minus to zoom, Home to reset, Enter for the profile.',
    repositories: 'Repositories', close: 'Close',
    faqStarTitle: 'Stars are repositories', faqStarText: 'Each star represents one public project on GitHub. Select a star to open its project card. New repositories appear in the galaxy automatically.',
    faqSunTitle: 'The Sun is the developer', faqSunText: 'The central Sun represents the creator of the galaxy. Select it to learn about the author, their tech stack and contact options.',
    faqSizeTitle: 'Star sizes', faqSizeText: 'The more GitHub stars a project receives, the larger its star becomes.',
    developer: 'Developer · Open source', stack: 'Tech stack',
    githubOpen: 'Open on GitHub', telegramWrite: 'Message on Telegram',
    stars: 'Stars', forks: 'Forks', updated: 'Updated', clone: 'Clone',
    copy: 'Copy command', copied: 'Command copied',
    copyManual: 'Command selected. Copy it manually.',
    repository: 'REPOSITORY', demoRepository: 'DEMO REPOSITORY',
    unknownLanguage: 'Language unspecified', noDescription: 'No description available.',
    name: 'Alexander',
    bio: [
      'My projects usually start with the thought, “Here I go doing this manually again.” These problems turn into applications, developer tools, and automation. I especially enjoy the moment when a long sequence of actions becomes a single command.',
      'I build AI agents as a small team. Each has a distinct role: finding sources, checking conclusions, and preparing results. I define access permissions, task handoffs, and when to involve a human from the start.',
      'To me, quality software can be handed from one person to another: someone else can run it, understand the result, and troubleshoot when things go wrong. That is why I invest in clear interfaces, readable code, and understandable ways to recover from failures.',
    ],
    soundOn: 'Sound: ON', soundOff: 'Sound: OFF', soundUnavailable: 'Sound is unavailable.',
    soundWaiting: 'Tap or click to start the music.',
    audioUnsupported: 'Web Audio is not supported by this browser.',
    languageLabel: 'Switch language to Russian', languageNext: 'RU',
    revealed: 'The star system is revealed.',
    githubNotFound: 'GitHub user not found.',
    githubLimit: retry => `GitHub API rate limit reached. Next check after ${new Date(retry).toLocaleTimeString(locale(), {hour: '2-digit', minute: '2-digit'})}.`,
    githubError: status => `GitHub returned error ${status}.`,
    invalidLogin: 'Enter a valid GitHub username.',
    rateLimited: 'GitHub API rate limit reached. Automatic checks will resume.',
    invalidCatalog: 'GitHub returned an invalid repository list.',
    noRepos: 'No public repositories yet. Auto-sync is enabled.',
    newRepos: (added, count) => `New stars: ${formatNumber(added)}. Total repositories: ${formatNumber(count)}.`,
    loaded: count => `Loaded: ${formatNumber(count)}. Auto-sync is enabled.`,
    timeout: 'The GitHub request timed out. Please try again.',
    networkError: 'Could not connect to GitHub. Check your network.',
  },
};

function initialLanguage() {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_KEY);
    if (saved === 'ru' || saved === 'en') return saved;
  } catch { /* Настройка недоступна в приватном режиме. */ }
  const system = navigator.languages?.[0] || navigator.language || 'en';
  return system.toLowerCase().split('-')[0] === 'ru' ? 'ru' : 'en';
}

let language = initialLanguage();
let lastAnnouncement = null;
let activeRepo = null;
const locale = () => language === 'ru' ? 'ru-RU' : 'en-US';
let numberFormat = new Intl.NumberFormat(locale());
const formatNumber = value => numberFormat.format(value);
const t = (key, ...args) => {
  const value = TRANSLATIONS[language][key];
  return typeof value === 'function' ? value(...args) : value;
};

class LocalizedError extends Error {
  constructor(key, ...args) {
    super(t(key, ...args));
    this.key = key;
    this.args = args;
  }
}

function translateElements(root) {
  for (const [attribute, property] of [['data-text', 'textContent'], ['data-aria', 'aria-label'], ['data-title', 'title']]) {
    root.querySelectorAll(`[${attribute}]`).forEach(element => {
      const value = t(element.getAttribute(attribute));
      if (property === 'textContent') element.textContent = value;
      else element.setAttribute(property, value);
    });
  }
}

class CosmicRenderer {
  constructor(canvas, backgroundCanvas = null, needsIntro = true) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.backgroundCanvas = backgroundCanvas;
    this.backgroundContext = backgroundCanvas?.getContext('2d', { alpha: false }) || null;
    this.seed = 12871;
    this.photoBackground = null;
    this.photoGalaxy = null;
    this.onAssetReady = null;
    this.loadAsset('assets/deep-space.jpg', (image) => {
      this.photoBackground = image;
      if (this.width && this.height) this.paintBackground();
      this.onAssetReady?.();
    });
    if (needsIntro) {
      this.loadAsset('assets/galaxy.webp', (image) => {
        this.photoGalaxy = this.prepareGalaxyPhoto(image);
        this.onAssetReady?.();
      });
    }
    this.sun = this.makeSun();
    this.galaxy = needsIntro ? this.makeGalaxy() : null;
    // Кеш спектральных классов: каждая звезда рисуется одной текстурой.
    this.spectralColors = [
      [118, 183, 255], [255, 111, 81], [255, 212, 135],
      [171, 222, 255], [255, 154, 76], [249, 240, 200], [132, 163, 255],
    ];
    this.starSprites = this.spectralColors.map((color, index) => this.makeStar(color, index));
    this.mindNotesSprite = this.makeStar([143, 47, 237], 7, true);
    this.corona = this.makeCorona();
    this.nebula = null;
    this.effectsStart = null;
    this.cometSprite = null;
    this.flareSprite = null;
    this.lastParallax = '';
    this.galaxyStart = null;
    this.basisCache = new Map();
    this.orbits = Array.from({ length: 36 }, (_, slot) => this.makeOrbit(slot));
    this.scale = 1;
    this.sunRadius = 65;
  }

  /** Подготавливаем локальные изображения асинхронно, не блокируя интерфейс. */
  loadAsset(url, onReady) {
    if (typeof Image === 'undefined') return;
    const image = new Image();
    image.decoding = 'async';
    image.onload = async () => {
      try { if (image.decode) await image.decode(); } catch { /* Уже загруженное изображение пригодно для Canvas. */ }
      if (image.naturalWidth > 0 && image.naturalHeight > 0) onReady(image);
    };
    image.onerror = () => {}; // Процедурные резервные изображения уже доступны.
    image.src = url;
  }

  /** Ограничиваем размер спрайта и мягко растворяем края в прозрачности. */
  prepareGalaxyPhoto(image) {
    const side = Math.min(1440, Math.max(image.naturalWidth, image.naturalHeight));
    const result = this.buffer(side, side);
    const ctx = result.getContext('2d');
    const scale = side / Math.max(image.naturalWidth, image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    ctx.drawImage(image, (side - w) / 2, (side - h) / 2, w, h);
    const radius = side / 2;
    const mask = ctx.createRadialGradient(radius, radius, radius * 0.86, radius, radius, radius);
    mask.addColorStop(0, 'rgba(255,255,255,1)');
    mask.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, side, side);
    return result;
  }

  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  buffer(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  hash(x, y, seed = 0) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  noise(x, y, seed = 0) {
    const i = Math.floor(x), j = Math.floor(y);
    const u = x - i, v = y - j;
    const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    const l = this.hash(i, j, seed) * (1 - a) + this.hash(i + 1, j, seed) * a;
    const r = this.hash(i, j + 1, seed) * (1 - a) + this.hash(i + 1, j + 1, seed) * a;
    return l * (1 - b) + r * b;
  }

  fbm(x, y, seed = 0, octaves = 5) {
    let result = 0, amplitude = 0.52, total = 0;
    for (let i = 0; i < octaves; i++) {
      result += this.noise(x, y, seed + i * 31) * amplitude;
      total += amplitude;
      x *= 2.09;
      y *= 2.09;
      amplitude *= 0.49;
    }
    return result / total;
  }

  blend(a, b, t) {
    t = Math.max(0, Math.min(1, t));
    return a.map((value, i) => value + (b[i] - value) * t);
  }

  resize(width, height, dpr = 1) {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.scale = Math.min(width / 790, height / 690, 1.4);
    this.baseSunRadius = Math.max(23, this.scale * 61);
    this.sunRadius = this.baseSunRadius;
    this.entryRadius = Math.max(76, Math.min(width, height) * 0.43);
    if (this.backgroundContext) {
      this.backgroundCanvas.width = this.canvas.width;
      this.backgroundCanvas.height = this.canvas.height;
      this.backgroundContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    this.paintBackground();
  }

  /** Полноэкранное изображение с кадрированием cover. Фон обновляется лишь при resize/загрузке. */
  paintBackground() {
    const { width, height } = this;
    const photo = this.photoBackground;
    if (!photo) {
      const fallback = this.makeBackground(width, height);
      if (this.backgroundContext) {
        this.backgroundContext.drawImage(fallback, 0, 0, width, height);
        this.background = null;
      } else this.background = fallback;
      return;
    }
    const target = this.backgroundContext || this.buffer(Math.ceil(width), Math.ceil(height)).getContext('2d');
    // Поворот широкого кадра на вертикальном экране сохраняет туманности в поле зрения.
    const portrait = height > width * 1.1;
    const renderWidth = portrait ? height : width;
    const renderHeight = portrait ? width : height;
    const scale = Math.max(renderWidth / photo.naturalWidth, renderHeight / photo.naturalHeight);
    const w = photo.naturalWidth * scale, h = photo.naturalHeight * scale;
    target.fillStyle = '#020306';
    target.fillRect(0, 0, width, height);
    target.save();
    target.translate(width / 2, height / 2);
    if (portrait) target.rotate(Math.PI / 2);
    target.drawImage(photo, -w / 2, -h / 2, w, h);
    target.restore();
    // Нейтральная затемняющая вуаль сохраняет контраст звёзд и интерфейса.
    target.fillStyle = 'rgba(1,3,8,0.06)';
    target.fillRect(0, 0, width, height);
    if (!this.backgroundContext) this.background = target.canvas;
  }

  makeBackground(width, height) {
    const canvas = this.buffer(Math.ceil(width), Math.ceil(height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#020306';
    ctx.fillRect(0, 0, width, height);
    // Облака газа, поглощающая пыль и звёздные скопления из многомасштабного шума.
    const grain = this.buffer(750, Math.max(240, Math.min(800, Math.round(750 * height / Math.max(1, width)))));
    const g = grain.getContext('2d');
    const pixels = g.createImageData(grain.width, grain.height);
    const aspect = width / Math.max(height, 1);
    for (let y = 0; y < grain.height; y++) {
      for (let x = 0; x < grain.width; x++) {
        const u = x / grain.width, v = y / grain.height;
        const X = u * Math.min(aspect, 2.5), Y = v;
        const bend = 0.14 + u * 0.72 + Math.sin(u * 5) * 0.11;
        const band = Math.exp(-Math.pow(v - bend, 2) * 20);
        const dx = this.fbm(X * 3.4, Y * 3.4, 57, 3);
        const dy = this.fbm(X * 2.9, Y * 2.9, 18, 3);
        const gas = this.fbm(X * 4.8 + dx * 1.8, Y * 4.8 + dy * 1.8, 37, 5);
        const dust = this.fbm(X * 12 + dy * 2.1, Y * 12 + dx * 2.1, 80, 5);
        const filament = Math.pow(1 - Math.min(1, Math.abs(dust - 0.52) * 5.0), 2.5);
        const emission = Math.pow(Math.max(0, gas - 0.24) * 1.8, 2.2) * band * (0.34 + filament * 0.8);
        const extinction = Math.max(0.12, 1 - Math.pow(Math.max(0, 0.58 - dust) * 2.4, 1.6) * 1.45);
        const wave = this.noise(X * 2.4 + 0.7, Y * 4, 31);
        const cool = emission * extinction * (0.45 + wave * 0.72);
        const warm = emission * extinction * Math.max(0, (1 - wave) * 1.4 - 0.32);
        const vignette = 0.67 + Math.max(0, 1 - Math.hypot(u - .5, v - .5) * 1.6) * .33;
        const k = (y * grain.width + x) * 4;
        pixels.data[k] = (2 + cool * 73 + warm * 134) * vignette;
        pixels.data[k + 1] = (3 + cool * 109 + warm * 50) * vignette;
        pixels.data[k + 2] = (7 + cool * 173 + warm * 86) * vignette;
        pixels.data[k + 3] = 255;
      }
    }
    g.putImageData(pixels, 0, 0);
    ctx.drawImage(grain, 0, 0, width, height);
    this.seed = 11338;
    const count = Math.min(10500, Math.max(1700, width * height / 190));
    for (let i = 0; i < count; i++) {
      const x = this.random() * width, y = this.random() * height;
      const band = Math.exp(-Math.pow(y / height - (0.13 + x / width * 0.68), 2) * 42);
      const chance = this.random();
      if (chance > 0.65 + band * 0.35) continue;
      const bright = this.random();
      const radius = 0.12 + bright ** 10 * 1.25;
      const alpha = 0.10 + bright ** 4 * 0.78;
      const palette = ['184,207,255','225,230,248','255,221,177','169,190,231'];
      const color = palette[Math.floor(this.random() * palette.length)];
      if (bright > 0.995) {
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 5);
        glow.addColorStop(0, `rgba(${color},${alpha * 0.38})`);
        glow.addColorStop(1, `rgba(${color},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(x - radius * 5, y - radius * 5, radius * 10, radius * 10);
      }
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color},${alpha})`;
      ctx.fill();
    }
    return canvas;
  }

  /** Спиральная галактика: свет звёздных рукавов, пылевые полосы и плотное ядро. */
  makeGalaxy() {
    const side = 640;
    const image = this.buffer(side, side), ctx = image.getContext('2d');
    const pixels = ctx.createImageData(side, side);
    const angle = -0.35, c = Math.cos(angle), s = Math.sin(angle);
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      const dx = (x + 0.5) / side * 2 - 1, dy = (y + 0.5) / side * 2 - 1;
      const X = dx * c + dy * s, Y = (-dx * s + dy * c) * 1.65;
      const r = Math.hypot(X, Y);
      if (r > 1) continue;
      const phi = Math.atan2(Y, X);
      const rough = this.fbm(X * 6, Y * 6, 44, 4);
      const detail = this.fbm(X * 24, Y * 24, 87, 4);
      const warp = (rough - 0.5) * 0.8;
      const armPhase = 2 * (phi + 1.92 * Math.log(r + 0.10) + warp);
      const arm = Math.exp(-(1 - Math.cos(armPhase)) * (4.9 + r * 2.7));
      const branch = Math.exp(-(1 - Math.cos(armPhase + Math.sin(phi * 3) * 0.55 + 0.7)) * 6.5) * 0.4;
      const lane = Math.exp(-(1 - Math.cos(armPhase - 0.65)) * 7.5);
      const taper = Math.max(0, 1 - r) ** 1.2;
      const haze = Math.exp(-r * 5.5) * 0.32;
      const nucleus = Math.exp(-(r ** 1.15) * 13) * 2.1;
      const spiral = (arm + branch) * taper * (0.24 + rough * 1.28) * (0.32 + detail * 0.75);
      const dust = (0.94 - lane * 0.63) * (0.58 + detail * 0.57);
      const clump = Math.max(0, detail - 0.55) * 1.6 * arm * taper;
      const red = nucleus * 250 + haze * 186 + spiral * (82 + rough * 44) * dust + clump * 117;
      const green = nucleus * 206 + haze * 157 + spiral * (105 + rough * 41) * dust + clump * 49;
      const blue = nucleus * 150 + haze * 179 + spiral * (159 + rough * 54) * dust + clump * 105;
      const k = (y * side + x) * 4;
      const brightness = Math.max(red, green, blue);
      const opacity = Math.min(1, brightness / 165);
      if (opacity > 0.003) {
        pixels.data[k] = red / opacity; pixels.data[k + 1] = green / opacity;
        pixels.data[k + 2] = blue / opacity; pixels.data[k + 3] = opacity * 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    this.seed = 77111;
    for (let i = 0; i < 14000; i++) {
      const r = 0.045 + Math.pow(this.random(), 0.85) * 0.91;
      const arm = (i % 2) * Math.PI;
      const spread = (this.random() + this.random() + this.random() - 1.5) * (0.38 + r * 0.3);
      const phi = arm - 1.92 * Math.log(r + 0.10) + spread;
      const X = Math.cos(phi) * r, Y = Math.sin(phi) * r / 1.65;
      const x = side / 2 * (1 + X * c - Y * s), y = side / 2 * (1 + X * s + Y * c);
      const bright = this.random();
      const radius = 0.24 + bright ** 12 * 1.15;
      const alpha = (0.08 + bright ** 3 * 0.70) * Math.min(1, (1 - r) * 4);
      const tone = this.random();
      ctx.fillStyle = `rgba(${tone > 0.83 ? '255,198,160' : '176,211,255'},${alpha})`;
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    }
    return image;
  }

  drawGalaxy(cx, cy, progress, time) {
    const image = this.photoGalaxy || this.galaxy;
    if (!image) return;
    const ctx = this.ctx, r = this.entryRadius * (1 + progress * 0.33);
    ctx.save();
    ctx.globalAlpha = (1 - progress) ** 1.6;
    if (time > 0 && this.galaxyStart === null) this.galaxyStart = time;
    const angle = time === 0 ? 0 : (time - this.galaxyStart) * 0.022;
    ctx.translate(cx, cy);
    ctx.scale(1.12, 1);
    ctx.rotate(angle);
    ctx.drawImage(image, -r, -r, r * 2, r * 2);
    ctx.restore();
  }

  entryHit(x, y, cx, cy) {
    return Math.hypot((x - cx) / 1.12, y - cy) <= this.entryRadius;
  }

  /** Текстура газового облака создаётся однократно при первом приближении. */
  makeNebula() {
    const width = 360, height = 240;
    const image = this.buffer(width, height), ctx = image.getContext('2d');
    const pixels = ctx.createImageData(width, height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width * 2 - 1, v = (y + 0.5) / height * 2 - 1;
      const edge = Math.max(0, 1 - u * u - v * v);
      if (!edge) continue;
      const warp = this.fbm(u * 3, v * 3, 123, 3);
      const gas = this.fbm(u * 5 + warp * 2.4, v * 5 - warp * 1.8, 47, 4);
      const dust = this.fbm(u * 18 + warp, v * 18, 81, 3);
      const band = Math.exp(-((v - 0.3 * Math.sin(u * 4) - 0.25 * u) ** 2) * 3.8);
      const density = Math.max(0, gas - 0.22) ** 1.5 * (0.5 + dust) * band * edge;
      const tint = this.noise(u * 3, v * 3, 99);
      const k = (y * width + x) * 4;
      pixels.data[k] = 82 + tint * 82;
      pixels.data[k + 1] = 105 + tint * 25;
      pixels.data[k + 2] = 168 + tint * 57;
      pixels.data[k + 3] = Math.min(255, density * 460);
    }
    ctx.putImageData(pixels, 0, 0);
    return image;
  }

  drawNebula(cx, cy, progress, yaw, pitch, zoom) {
    // При приближении облако разрастается, проходит мимо камеры и растворяется.
    const approach = Math.max(0, Math.min(1, (zoom - 1.04) / 0.7));
    const departure = Math.max(0, Math.min(1, (zoom - 2.25) / 0.75));
    const opacity = approach * approach * (1 - departure * 0.7) * progress;
    if (opacity < 0.012) return;
    this.nebula ??= this.makeNebula();
    const ctx = this.ctx;
    const size = Math.max(this.width, this.height) * (0.8 + zoom * 0.52);
    const x = cx + (zoom - 1.6) * this.width * 0.26 - Math.sin(yaw) * this.width * 0.16;
    const y = cy - Math.sin(pitch) * this.height * 0.14;
    ctx.save();
    ctx.globalAlpha = opacity * 0.86;
    ctx.translate(x, y);
    ctx.rotate(-0.27 + Math.sin(yaw) * 0.15);
    ctx.drawImage(this.nebula, -size / 2, -size / 3, size, size * 2 / 3);
    ctx.restore();
  }

  /** Отдельный фоновый холст перемещается композитором без перерисовки фотографии. */
  drawBackground(yaw, pitch, zoom) {
    const driftX = Math.sin(yaw) * this.width * -0.035;
    const driftY = Math.sin(pitch) * this.height * -0.035;
    const scale = 1 + Math.max(Math.abs(driftX) / this.width, Math.abs(driftY) / this.height) * 2
      + Math.max(0, Math.min(2, zoom - 1)) * 0.04;
    if (this.backgroundContext) {
      this.ctx.clearRect(0, 0, this.width, this.height);
      const transform = `translate(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px) scale(${scale.toFixed(4)})`;
      if (this.backgroundCanvas && transform !== this.lastParallax) {
        this.backgroundCanvas.style.transform = transform;
        this.lastParallax = transform;
      }
    } else {
      const w = this.width * scale, h = this.height * scale;
      this.ctx.drawImage(this.background, (this.width - w) / 2 + driftX, (this.height - h) / 2 + driftY, w, h);
    }
  }

  /** Спрайт кометы с рассеянным хвостом, узким ионным следом и ярким ядром. */
  makeComet() {
    const image = this.buffer(240, 52), ctx = image.getContext('2d');
    const tail = ctx.createLinearGradient(0, 0, 214, 0);
    tail.addColorStop(0, 'rgba(130,172,255,0)');
    tail.addColorStop(.45, 'rgba(114,176,255,.10)');
    tail.addColorStop(.85, 'rgba(165,206,255,.38)');
    tail.addColorStop(1, 'rgba(245,252,255,.90)');
    ctx.fillStyle = tail;
    ctx.beginPath(); ctx.moveTo(0, 15); ctx.quadraticCurveTo(140, 21, 214, 25);
    ctx.quadraticCurveTo(140, 35, 0, 37); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tail;
    ctx.fillRect(4, 25, 210, 2);
    const glow = ctx.createRadialGradient(214, 26, 0, 214, 26, 24);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(.15, 'rgba(223,245,255,.94)');
    glow.addColorStop(.4, 'rgba(126,195,255,.35)');
    glow.addColorStop(1, 'rgba(86,159,255,0)');
    ctx.fillStyle = glow; ctx.fillRect(190, 2, 48, 48);
    return image;
  }

  drawComet(time, mobile) {
    if (!time) return;
    const elapsed = time - this.effectsStart;
    const interval = 31;
    const cycle = Math.floor(elapsed / interval);
    const phase = (elapsed % interval - 6) / 2.8;
    if (phase <= 0 || phase >= 1) return;
    this.cometSprite ??= this.makeComet();
    const ctx = this.ctx;
    const reverse = cycle % 2 ? -1 : 1;
    const x = this.width * (reverse > 0 ? -0.12 + phase * 1.24 : 1.12 - phase * 1.24);
    const startY = this.height * (0.12 + this.hash(cycle, 7, 91) * 0.23);
    const dy = this.height * (0.19 + this.hash(cycle, 17, 91) * .2);
    const tailLength = Math.min(mobile ? 126 : 232, Math.max(80, this.width * .23));
    ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * phase) ** .65 * .9;
    ctx.translate(x, startY + dy * phase);
    ctx.rotate(Math.atan2(dy, reverse * this.width * 1.24));
    const h = tailLength * 52 / 240;
    ctx.drawImage(this.cometSprite, -tailLength * 214 / 240, -h / 2, tailLength, h);
    ctx.restore();
  }

  /** Корональная петля с несколькими нитями плазмы рисуется один раз в текстуру. */
  makeFlare() {
    const image = this.buffer(160, 112), ctx = image.getContext('2d');
    const glow = ctx.createLinearGradient(0, 112, 0, 0);
    glow.addColorStop(0, 'rgba(255,94,28,.9)');
    glow.addColorStop(.55, 'rgba(255,160,56,.9)');
    glow.addColorStop(1, 'rgba(255,226,149,.25)');
    ctx.lineCap = 'round';
    for (let layer = 0; layer < 4; layer++) {
      ctx.strokeStyle = glow;
      ctx.globalAlpha = [.10, .22, .42, .74][layer];
      ctx.lineWidth = [16, 8, 3.2, 1.1][layer];
      for (let strand = 0; strand < 3; strand++) {
        const o = strand * 8;
        ctx.beginPath(); ctx.moveTo(36 + o, 111);
        ctx.bezierCurveTo(8 + o, 40 - o, 118 - o, 5 + o, 123 + o, 103);
        ctx.stroke();
      }
    }
    return image;
  }

  drawFlare(cx, cy, time) {
    if (!time) return;
    const elapsed = time - this.effectsStart;
    const interval = 14;
    const cycle = Math.floor(elapsed / interval);
    const phase = (elapsed % interval - 3) / 3.2;
    if (phase <= 0 || phase >= 1) return;
    this.flareSprite ??= this.makeFlare();
    const ctx = this.ctx, r = this.sunRadius;
    const intensity = Math.sin(Math.PI * phase);
    const w = r * .78, h = r * (.24 + intensity * .35);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(cycle * 2.4 + .48);
    ctx.globalAlpha *= intensity * .9;
    ctx.drawImage(this.flareSprite, -w / 2, -r - h * .92, w, h);
    ctx.restore();
  }

  /** При увеличении видна мелкая пыль; фиксированный бюджет и без хранения траекторий. */
  drawDust(time, yaw, pitch, zoom, mobile) {
    if (zoom < 1.25) return;
    const strength = Math.min(1, (zoom - 1.25) / 1.25);
    const ctx = this.ctx, count = mobile ? 18 : 36;
    ctx.save();
    ctx.fillStyle = '#c7e1ff';
    for (let i = 0; i < count; i++) {
      const depth = .35 + this.hash(i, 31, 68) * .65;
      const u = this.hash(i, 21, 68) + Math.sin(yaw) * depth * .13 + time * .002 * depth;
      const v = this.hash(i, 25, 68) + Math.sin(pitch) * depth * .14 + time * .001 * depth;
      const x = (((u % 1 + 1) % 1 - .5) * zoom * depth + .5) * this.width;
      const y = (((v % 1 + 1) % 1 - .5) * zoom * depth + .5) * this.height;
      if (x < 0 || y < 0 || x > this.width || y > this.height) continue;
      ctx.globalAlpha = strength * (.12 + depth * .35);
      const size = .7 + depth * zoom * .5;
      ctx.fillRect(x, y, size, size);
    }
    ctx.restore();
  }

  makeSun() {
    const side = 480;
    const canvas = this.buffer(side, side), ctx = canvas.getContext('2d');
    const img = ctx.createImageData(side, side);
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const u = (x + 0.5) / side * 2 - 1, v = (y + 0.5) / side * 2 - 1;
        const r2 = u * u + v * v;
        if (r2 >= 1) continue;
        const z = Math.sqrt(1 - r2);
        const lon = Math.atan2(u, z) / Math.PI, lat = Math.asin(v) / Math.PI;
        const w = this.fbm(lon * 7, lat * 7, 51, 4);
        const warp = this.noise(lon * 18, lat * 18, 29);
        const fil = this.fbm(lon * 75 + warp * 3, lat * 75 + w * 3, 3, 5);
        const gran = this.noise(lon * 146, lat * 146, 19);
        const value = Math.max(0, Math.min(1, (fil * 0.69 + gran * 0.12 + w * 0.19 - 0.2) * 1.7));
        const hot = this.blend([112, 13, 1], [255, 174, 33], value);
        const color = this.blend(hot, [255, 237, 142], Math.max(0, value - 0.72) * 1.9);
        const limb = 0.59 + 0.41 * z ** 0.52;
        const k = (y * side + x) * 4;
        for (let c = 0; c < 3; c++) img.data[k + c] = color[c] * limb;
        img.data[k + 3] = Math.min(255, (1 - Math.sqrt(r2)) * side * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  /** Светящийся фотосферный диск, корона и слабые лучи дифракции. */
  makeStar(spectrum, index, violet = false) {
    const side = 280;
    const canvas = this.buffer(side, side);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(side, side);
    const disk = side / 6.4;
    const seed = 339 + index * 71;
    const coreColor = violet ? [159, 71, 225] : spectrum.map((channel) => channel * 0.35 + 255 * 0.65);
    const theta = index * 0.48;
    const cos = Math.cos(theta), sin = Math.sin(theta);
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      const u = (x + 0.5 - side / 2) / disk, v = (y + 0.5 - side / 2) / disk;
      const distance = Math.hypot(u, v);
      if (distance > 3.2) continue;
      const fade = Math.min(1, Math.max(0, (3.2 - distance) * 2.3));
      // Экспоненциальная корона, отдельно узкий лучевой ореол оптического изображения.
      const narrow = Math.exp(-Math.max(0, distance - 0.9) * 6.5) * (violet ? 0.76 : 0.43);
      const glow = Math.exp(-Math.max(0, distance - 0.8) * 2.5) * (violet ? 0.56 : 0.32);
      const halo = violet ? Math.exp(-Math.max(0, distance - 1) * 1.4) * 0.12 : 0;
      const rx = Math.abs(u * cos + v * sin), ry = Math.abs(-u * sin + v * cos);
      const diffraction = 0.17 * (Math.exp(-rx * 9) + Math.exp(-ry * 9)) * Math.exp(-distance * 0.68);
      const k = (y * side + x) * 4;
      const outside = Math.min(1, (narrow + glow + diffraction + halo) * fade);
      let alpha = outside;
      let thermal = 0.2;
      let brightness = 1;
      if (distance < 1) {
        const mu = Math.sqrt(1 - distance * distance);
        const longitude = Math.atan2(u, mu);
        const latitude = Math.asin(v);
        const broad = this.fbm(longitude * 5, latitude * 5, seed, 4);
        const cells = this.fbm(longitude * 36 + broad * 2, latitude * 36, seed + 99, 4);
        const grain = this.noise(longitude * 105, latitude * 105, seed + 9);
        const granulation = broad * 0.18 + cells * 0.65 + grain * 0.17;
        thermal = 0.42 + granulation * 0.56;
        brightness = violet
          ? 0.38 + granulation * 0.3 + Math.exp(-((distance - 0.93) ** 2) * 230) * 0.36
          : (0.74 + 0.26 * Math.pow(mu, 0.45)) * (0.87 + granulation * 0.17);
        alpha = outside + (1 - outside) * Math.min(1, (1 - distance) * disk);
      }
      image.data[k] = (spectrum[0] + (coreColor[0] - spectrum[0]) * thermal) * brightness;
      image.data[k + 1] = (spectrum[1] + (coreColor[1] - spectrum[1]) * thermal) * brightness;
      image.data[k + 2] = (spectrum[2] + (coreColor[2] - spectrum[2]) * thermal) * brightness;
      image.data[k + 3] = alpha * 255;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  /** Нормаль плоскости и два ортогональных базисных вектора окружности. */
  makeOrbit(slot) {
    const tilts = [0.58, 0.93, 0.35, 1.25, 0.83, 1.48, 0.62];
    const nodes = [-0.22, 0.37, -0.67, 1.24, -1.10, 0.14, 0.85];
    const inclination = slot < 7 ? tilts[slot] : 0.36 + (slot % 6) * 0.23;
    const node = slot < 7 ? nodes[slot] : slot * 2.399963;
    const radius = slot < 7 ? 114 + slot * 32 : 123 + (slot % 8) * 29;
    const n = Math.cos(node), m = Math.sin(node), c = Math.cos(inclination), s = Math.sin(inclination);
    return { radius, a: [n, m, 0], b: [-m * c, n * c, s] };
  }

  projectBasis(orbit, cosYaw, sinYaw, cosPitch, sinPitch, scale) {
    const rotate = (v) => {
      const x = v[0] * cosYaw + v[2] * sinYaw;
      const z = -v[0] * sinYaw + v[2] * cosYaw;
      return [x * scale * 1.12, (v[1] * cosPitch - z * sinPitch) * scale,
        (v[1] * sinPitch + z * cosPitch) * scale];
    };
    return { a: rotate(orbit.a), b: rotate(orbit.b), radius: orbit.radius };
  }

  /** Полуокружности разделены в точках пересечения наблюдаемой плоскости z=0. */
  drawArc(basis, front, progress, cx, cy, highlighted, density) {
    const ctx = this.ctx;
    const { a, b } = basis;
    const midpoint = Math.atan2(b[2], a[2]);
    const start = midpoint + (front ? -Math.PI / 2 : Math.PI / 2);
    const steps = density > 22 ? 24 : 45;
    const cacheKey = Number(front);
    const cached = basis.paths?.[cacheKey];
    const useCache = cached && cached.cx === cx && cached.cy === cy && cached.steps === steps;
    let path = useCache ? cached.path : null;
    if (!path) {
      path = typeof Path2D === 'undefined' ? null : new Path2D();
      const target = path || ctx;
      if (!path) ctx.beginPath();
      for (let j = 0; j <= steps; j++) {
        const angle = start + j / steps * Math.PI;
        const c = Math.cos(angle), s = Math.sin(angle);
        const x = cx + a[0] * c + b[0] * s, y = cy + a[1] * c + b[1] * s;
        if (j === 0) target.moveTo(x, y); else target.lineTo(x, y);
      }
      if (path) {
        basis.paths ??= [];
        basis.paths[cacheKey] = { path, cx, cy, steps };
      }
    }
    ctx.strokeStyle = highlighted ? `rgba(197,227,255,${0.78 * progress})` :
      `rgba(153,183,213,${(front ? 0.29 : 0.15) * progress * Math.min(1, 13 / density)})`;
    ctx.lineWidth = highlighted ? 1.3 : 0.7;
    if (path) ctx.stroke(path); else ctx.stroke();
  }

  makeCorona() {
    const side = 512;
    const image = this.buffer(side, side);
    const ctx = image.getContext('2d');
    const center = side / 2;
    const r = center / 2.8;
    const glow = ctx.createRadialGradient(center, center, r * 0.86, center, center, center);
    glow.addColorStop(0, 'rgba(255,181,68,.72)');
    glow.addColorStop(0.11, 'rgba(250,112,21,.32)');
    glow.addColorStop(0.32, 'rgba(214,64,2,.11)');
    glow.addColorStop(0.67, 'rgba(135,40,3,.035)');
    glow.addColorStop(1, 'rgba(120,35,2,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, side, side);
    return image;
  }

  drawSun(cx, cy, time, progress, highlighted) {
    const ctx = this.ctx, r = this.sunRadius;
    ctx.drawImage(this.corona, cx - r * 2.8, cy - r * 2.8, r * 5.6, r * 5.6);
    this.drawFlare(cx, cy, time);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.011);
    ctx.drawImage(this.sun, -r, -r, r * 2, r * 2);
    if (highlighted) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= 0.32;
      ctx.drawImage(this.sun, -r, -r, r * 2, r * 2);
      ctx.drawImage(this.corona, -r * 3.1, -r * 3.1, r * 6.2, r * 6.2);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,174,62,0.72)';
    ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    if (progress > 0) {
      ctx.save();
      ctx.setLineDash([2, 7]);
      ctx.strokeStyle = `rgba(255,188,92,${progress * 0.52})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(cx, cy, r + 9 * this.scale, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  /** Самосветящиеся звёзды без фазового затенения; ореол включён в спрайт. */
  drawStar(p, progress, hovered, time = 0) {
    const ctx = this.ctx, { x, y, r, index, slot, alpha, mindNotes } = p;
    if (r < 0.15) return;
    const spectrum = slot % this.starSprites.length;
    const size = r * 6.4;
    const shimmer = time && !mindNotes ? .92 + .08 * Math.sin(time * .84 + slot * 2.4) : 1;
    ctx.globalAlpha = Math.min(1, progress * 1.5) * alpha * shimmer;
    ctx.drawImage(mindNotes ? this.mindNotesSprite : this.starSprites[spectrum], x - size / 2, y - size / 2, size, size);
    if (!mindNotes && p.birthAge >= 0 && p.birthAge < 2.4) {
      // Расширяющийся световой фронт рождения, без изменения размера области клика.
      const phase = p.birthAge / 2.4;
      ctx.save();
      ctx.globalAlpha = (1 - phase) ** 2 * .6;
      ctx.strokeStyle = 'rgba(196,226,255,.8)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, r * (1.1 + phase * 4), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (hovered === index) {
      if (!mindNotes) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha *= 0.38;
        ctx.drawImage(this.starSprites[spectrum], x - size / 2, y - size / 2, size, size);
        ctx.restore();
      }
      ctx.strokeStyle = mindNotes ? 'rgba(215,167,255,.94)' : 'rgba(198,224,255,.86)';
      ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /** Все репозитории отображаются; многочисленные спутники делят близкие орбиты. */
  draw({cx, cy, progress, stars, hovered, time, yaw = 0, pitch = 0, zoom = 1, mobile = false}) {
    const ctx = this.ctx;
    this.drawBackground(yaw, pitch, zoom);
    if (time && this.effectsStart == null) this.effectsStart = time;
    this.drawComet(time, mobile);
    this.sunRadius = this.baseSunRadius * zoom;
    if (progress < 1) this.drawGalaxy(cx, cy, progress, time);
    if (progress <= 0.001) return [];
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const unit = this.scale * progress * zoom;
    if (this.basisYaw !== yaw || this.basisPitch !== pitch || this.basisUnit !== unit) {
      this.basisCache.clear();
      this.basisYaw = yaw;
      this.basisPitch = pitch;
      this.basisUnit = unit;
    }
    const bases = new Map();
    const crowd = Math.max(0.25, Math.min(1, (17 / Math.max(1, stars.length)) ** 0.38));
    const positions = [];
    this.drawNebula(cx, cy, progress, yaw, pitch, zoom);
    this.drawDust(time, yaw, pitch, zoom, mobile);
    for (let index = 0; index < stars.length; index++) {
      const star = stars[index], slot = star.slot ?? index, plane = slot % this.orbits.length;
      let basis = bases.get(plane);
      if (!basis) {
        const orbit = this.orbits[plane];
        basis = this.basisCache.get(plane);
        if (!basis) {
          basis = this.projectBasis(orbit, cyaw, syaw, cp, sp, orbit.radius * unit);
          this.basisCache.set(plane, basis);
        }
        bases.set(plane, basis);
      }
      const c = Math.cos(star.angle), s = Math.sin(star.angle);
      const {a, b} = basis;
      const birth = star.birth;
      const birthAge = birth == null || !time ? -1 : time - birth;
      const alpha = birthAge < 0 ? 1 : Math.max(0.07, Math.min(1, birthAge * .85));
      const pop = 1 - (1 - alpha) ** 3;
      const x = cx + (a[0] * c + b[0] * s) * pop, y = cy + (a[1] * c + b[1] * s) * pop;
      const z = (a[2] * c + b[2] * s) * pop;
      const perspective = 1 + 0.16 * z / Math.max(1, basis.radius * this.scale * zoom);
      const mindNotes = star.mindNotes === true;
      const githubStars = Math.max(0, Number(star.githubStars) || 0);
      const popularity = Math.log1p(githubStars);
      const baseRadius = mindNotes ? 23 : (13 + 12 * popularity / (popularity + 3)) * (mobile ? 1.3 : 1);
      const r = Math.max(2.4, baseRadius * Math.max(0.56, this.scale) * zoom * crowd * perspective)
        * Math.min(1, progress * 1.45) * pop;
      if (x + r * 3.2 < 0 || y + r * 3.2 < 0 || x - r * 3.2 > this.width || y - r * 3.2 > this.height) continue;
      positions.push({ x, y, z, r, slot, index, alpha, mindNotes, birthAge });
    }
    positions.sort((a, b) => a.z - b.z);
    const highlighted = hovered >= 0 ? (stars[hovered]?.slot ?? hovered) % this.orbits.length : -1;
    for (const [plane, basis] of bases) this.drawArc(basis, false, progress, cx, cy, plane === highlighted, bases.size);
    for (const point of positions) if (point.z < 0) this.drawStar(point, progress, hovered, time);
    ctx.save();
    ctx.globalAlpha = Math.min(1, progress * 1.5);
    this.drawSun(cx, cy, time, progress, hovered === -2);
    ctx.restore();
    for (const [plane, basis] of bases) this.drawArc(basis, true, progress, cx, cy, plane === highlighted, bases.size);
    for (const point of positions) if (point.z >= 0) this.drawStar(point, progress, hovered, time);
    return positions;
  }
}
const $ = (id) => document.getElementById(id);
const canvas = $('space');
const panel = $('panel');
const INTRO_KEY = 'cosmic.galaxy.entered.v1';

function hasEnteredGalaxy() {
  for (const storageName of ['localStorage', 'sessionStorage']) {
    try {
      if (window[storageName].getItem(INTRO_KEY) === '1') return true;
    } catch {
      // В приватном режиме хранилище может быть недоступно.
    }
  }
  return false;
}

function rememberGalaxyEntry() {
  for (const storageName of ['localStorage', 'sessionStorage']) {
    try {
      window[storageName].setItem(INTRO_KEY, '1');
    } catch {
      // При отключённом хранилище галактика остаётся доступна при новом входе.
    }
  }
}

const returningVisitor = hasEnteredGalaxy();
const renderer = new CosmicRenderer(canvas, $('space-background'), !returningVisitor);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const demoData = [
  ['orbit-ui', 'JavaScript', 'RU: Эксперименты с интерактивной графикой, геометрией и визуальными интерфейсами. | EN: Experiments with interactive graphics, geometry and visual interfaces.', 128, 14, ['canvas', 'creative-coding', 'ui']],
  ['neural-toolkit', 'Python', 'RU: Набор инструментов для обработки данных и экспериментов с нейронными сетями. | EN: A toolkit for data processing and neural network experiments.', 96, 12, ['machine-learning', 'python']],
  ['mac-automation', 'Swift', 'RU: Коллекция утилит и сценариев для автоматизации повседневных процессов macOS. | EN: A collection of utilities and scripts for automating everyday macOS workflows.', 74, 8, ['macos', 'automation']],
  ['deep-space', 'JavaScript', 'RU: Процедурная генерация космических ландшафтов и динамические системы частиц. | EN: Procedural generation of cosmic landscapes and dynamic particle systems.', 51, 5, ['graphics', 'canvas']],
  ['nexus-core', 'C++', 'RU: Исследовательское ядро для высокопроизводительных системных вычислений. | EN: An experimental core for high-performance systems computing.', 42, 6, ['cpp', 'systems']],
  ['signal-lab', 'Python', 'RU: Визуализация сигналов, цифровая обработка звука и аналитические эксперименты. | EN: Signal visualization, digital audio processing and analytical experiments.', 33, 4, ['audio', 'dsp']],
  ['zen-workspace', 'TypeScript', 'RU: Минималистичные инструменты для организации рабочего пространства и проектов. | EN: Minimalist tools for organizing workspaces and projects.', 19, 2, ['productivity', 'typescript']],
];
const demoRepos = demoData.map(([name, language, description, stars, forks, topics], index) => ({
  name, language, description, stars, forks, topics, demo: true,
  updated: new Date(Date.UTC(2026, 10, 22 - index * 3)).toISOString(),
  url: `https://github.com/your-username/${name}`,
  clone: `https://github.com/your-username/${name}.git`,
}));

/** На телефонах используется нативное медиавоспроизведение; генеративный Web Audio остаётся резервом. */
class AmbientSound {
  constructor() {
    this.enabled = true;
    this.context = null;
    this.audio = null;
    this.timer = null;
    this.graphReady = false;
    this.activated = false;
    this.onChange = null;
    this.mediaPath = CONFIG.ambientFile || (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && /iPad|iPhone|Android|Macintosh/i.test(navigator.userAgent)
      ? CONFIG.mobileAmbientFile : '');
  }

  get playing() {
    if (!this.enabled) return false;
    return this.audio ? !this.audio.paused : this.activated && this.context?.state === 'running';
  }

  configurePlayback() {
    try {
      // Safari использует режим медиа, если эта возможность доступна.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch { /* Опциональный API отсутствует или ограничен браузером. */ }
  }

  ensureMedia() {
    if (this.audio) return this.audio;
    const audio = new Audio(this.mediaPath);
    audio.loop = true;
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    for (const event of ['playing', 'pause', 'ended', 'error']) {
      audio.addEventListener(event, () => this.onChange?.());
    }
    this.audio = audio;
    return audio;
  }

  ensureContext() {
    if (this.context && this.context.state !== 'closed') return this.context;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) throw new LocalizedError('audioUnsupported');
    if (this.timer !== null) clearInterval(this.timer);
    this.context = new AudioContext();
    const ac = this.context;
    this.graphReady = false;
    this.activated = false;
    this.master = ac.createGain();
    this.master.gain.value = 0;
    this.master.connect(ac.destination);
    ac.addEventListener('statechange', () => {
      if (this.context !== ac) return;
      if (ac.state === 'running' && this.enabled && !this.activated) {
        void this.start(false).catch(() => this.onChange?.());
      }
      this.onChange?.();
    });
    return ac;
  }

  async start(userGesture = false) {
    if (!this.enabled) return false;
    if (userGesture) this.configurePlayback();
    if (this.mediaPath) {
      const audio = this.ensureMedia();
      try {
        // play() вызывается непосредственно внутри доверенного касания, до первого await.
        if (audio.paused) await audio.play();
        if (!this.enabled) { audio.pause(); return false; }
        this.configurePlayback();
        return this.audio === audio && !audio.paused;
      } catch (error) {
        if (error.name !== 'NotSupportedError' && !audio.error) throw error;
        if (this.audio !== audio) return false;
        audio.pause();
        this.audio = null;
        this.mediaPath = '';
        // Резерв для браузеров, не поддерживающих AAC или локальную запись.
      }
    }

    const ac = this.ensureContext();
    // При запрещённом автозапуске ждём реального жеста, сохраняя включённую настройку.
    if (ac.state !== 'running' && !userGesture && !this.activated) return false;
    if (!this.graphReady) {
      this.buildSynth();
      this.graphReady = true;
      this.timer = window.setInterval(() => this.arpeggio(), 230);
    }
    if (ac.state !== 'running') await ac.resume();
    // Запоздавший resume не должен отменять выключение, сделанное пользователем.
    if (!this.enabled || this.context !== ac || ac.state !== 'running') return false;
    if (!this.activated) {
      this.configurePlayback();
      this.activated = true;
      this.fade(true, 2.2);
    }
    return true;
  }

  buildSynth() {
    const ac = this.context;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 570;
    filter.Q.value = 0.5;
    const pad = ac.createGain();
    pad.gain.value = 0.24;
    filter.connect(pad).connect(this.master);
    const lfo = ac.createOscillator();
    const breathing = ac.createGain();
    lfo.frequency.value = 0.04;
    breathing.gain.value = 180;
    lfo.connect(breathing).connect(filter.frequency);
    lfo.start();
    [55, 82.41, 110, 130.81, 164.81, 220, 261.63, 329.63].forEach((frequency, index) => {
      for (const detune of [-4, 4]) {
        const oscillator = ac.createOscillator();
        oscillator.type = index % 2 ? 'triangle' : 'sine';
        oscillator.frequency.value = frequency;
        oscillator.detune.value = detune;
        const gain = ac.createGain();
        gain.gain.value = index < 5 ? 0.08 : 0.055;
        oscillator.connect(gain).connect(filter);
        oscillator.start();
      }
    });
    this.delay = ac.createDelay(2);
    this.delay.delayTime.value = 0.63;
    const feedback = ac.createGain();
    feedback.gain.value = 0.39;
    const echoFilter = ac.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1300;
    this.delay.connect(echoFilter).connect(feedback).connect(this.delay);
    echoFilter.connect(this.master);
    this.nextNote = ac.currentTime + 0.25;
    this.step = 0;
  }

  arpeggio() {
    if (!this.enabled || this.context.state !== 'running') return;
    const ac = this.context;
    if (this.nextNote < ac.currentTime) this.nextNote = ac.currentTime + 0.05;
    const sequence = [0, 7, 12, 3, 10, 15, 7, 12, 0, 10, 7, 3, 12, 19, 15, 7];
    while (this.nextNote < ac.currentTime + 0.35) {
      const semitones = sequence[this.step++ % sequence.length];
      this.note(220 * 2 ** (semitones / 12), this.nextNote, 0.64, 0.05, true);
      this.nextNote += 0.48;
    }
  }

  note(frequency, when, duration, volume, echo = false) {
    const ac = this.context;
    const oscillator = ac.createOscillator();
    const envelope = ac.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(volume, when + 0.09);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope).connect(this.master);
    if (echo && this.delay) envelope.connect(this.delay);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.02);
  }

  chime(index = 0) {
    if (!this.enabled || !this.context || this.context.state !== 'running') return;
    const semitones = [0, 3, 5, 7, 10, 12, 15, 19][index % 8];
    const frequency = 330 * 2 ** (semitones / 12);
    this.note(frequency, this.context.currentTime, 0.85, 0.055, true);
    this.note(frequency * 2, this.context.currentTime + 0.04, 0.65, 0.022, true);
  }

  fade(enabled, duration = 0.7) {
    this.enabled = enabled;
    if (!enabled) {
      this.activated = false;
      this.audio?.pause();
    }
    if (!this.context) return;
    const now = this.context.currentTime;
    const gain = this.master.gain;
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now);
    else {
      const current = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(current, now);
    }
    gain.linearRampToValueAtTime(enabled ? 0.7 : 0, now + duration);
  }
}

const sound = new AmbientSound();
const mobileLayout = window.matchMedia('(pointer: coarse), (max-width: 600px)');
const state = {
  revealed: false, progress: 0, openedAt: 0,
  width: 0, height: 0, cx: 0, cy: 0,
  yaw: 0, pitch: 0, zoom: 1, zoomTarget: 1,
  vx: 0, vy: 0, returning: false, pointer: null, pinch: null, mobile: mobileLayout.matches,
  flight: null,
  mouse: null, hovered: -1, hits: [], repos: [], stars: [],
  redraw: true,
};

let frameHandle = null;

// При открытом диалоге и в скрытой вкладке цикл Canvas полностью останавливается.
function scheduleFrame() {
  if (frameHandle === null && !panel.open && !document.hidden) {
    frameHandle = requestAnimationFrame(frame);
  }
}
function invalidateScene() {
  state.redraw = true;
  scheduleFrame();
}
function pauseScene() {
  if (frameHandle !== null) cancelAnimationFrame(frameHandle);
  frameHandle = null;
}
renderer.onAssetReady = invalidateScene;

// Подлёт меняет только ракурс отрисовки. Пользовательская камера сохраняется для возврата.
function cancelFlight() {
  if (!state.flight) return;
  state.flight = null;
  invalidateScene();
}

function startFlight(repo, index) {
  if (!state.revealed || state.progress < 0.95 || panel.open || reducedMotion.matches || document.hidden) return false;
  const hit = state.hits.find(item => item.index === index);
  if (!hit || hit.alpha < 0.99 || hit.x < 0 || hit.x > state.width || hit.y < 0 || hit.y > state.height) return false;
  state.flight = {
    key: repoKey(repo), dx: state.cx - hit.x, dy: state.cy - hit.y,
    magnification: Math.min(1.32, Math.max(1, 3.25 / state.zoom)),
    phase: 'approach', startedAt: performance.now(), progress: 0,
  };
  state.returning = false;
  state.vx = state.vy = 0;
  state.zoomTarget = state.zoom;
  state.mouse = null;
  state.hovered = -1;
  $('tooltip').hidden = true;
  invalidateScene();
  return true;
}

function advanceFlight(now, instant) {
  const flight = state.flight;
  if (!flight || flight.phase === 'arrived') return false;
  const returning = flight.phase === 'return';
  const duration = returning ? 260 : 380;
  const fraction = instant ? 1 : clamp((now - flight.startedAt) / duration, 0, 1);
  const eased = fraction * fraction * (3 - 2 * fraction);
  flight.progress = returning ? 1 - eased : eased;
  state.redraw = true;
  if (fraction < 1) return false;
  if (returning) state.flight = null;
  else flight.phase = 'arrived';
  return !returning;
}

const repoKey = (repo) => repo.id ?? repo.url;
const isMindNotes = repo => Number(repo.id) === 1461694197 || repo.fullName?.toLowerCase() === 'slipcast-dev/mindnotes';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const defaultAngles = [-0.83, 1.57, 3.97, 6.37, 8.77, 11.17, 13.57];
const KNOWN_REPOS_KEY = 'cosmic.galaxy.known-repos.v1';
const REPO_CATALOG_KEY = 'cosmic.galaxy.catalog.v1';
const excludedRepos = new Set(CONFIG.excludedRepos.map((name) => name.toLowerCase()));
let knownRepoKeys = null;
try {
  const stored = JSON.parse(window.localStorage.getItem(KNOWN_REPOS_KEY));
  if (Array.isArray(stored)) knownRepoKeys = new Set(stored.filter(key => typeof key === 'string'));
} catch { /* При недоступном хранилище отслеживаем новые звёзды в пределах сеанса. */ }

// Резервный каталог содержит только публичные проекты владельца и те же поля, что GitHub API.
function publicRepoRecord(repo) {
  if (!repo || repo.private !== false || repo.visibility !== 'public' ||
      typeof repo.owner?.login !== 'string' || repo.owner.login.toLowerCase() !== CONFIG.username.toLowerCase() ||
      !Number.isSafeInteger(repo.id) || typeof repo.name !== 'string' || !/^[\w.-]+$/.test(repo.name) ||
      excludedRepos.has(`${repo.owner.login}/${repo.name}`.toLowerCase())) return null;
  return {
    id: repo.id, name: repo.name, owner: { login: repo.owner.login },
    private: false, visibility: 'public',
    language: typeof repo.language === 'string' ? repo.language : null,
    description: typeof repo.description === 'string' ? repo.description : null,
    stargazers_count: Number.isSafeInteger(repo.stargazers_count) ? Math.max(0, repo.stargazers_count) : 0,
    forks_count: Number.isSafeInteger(repo.forks_count) ? Math.max(0, repo.forks_count) : 0,
    updated_at: typeof repo.updated_at === 'string' && Number.isFinite(Date.parse(repo.updated_at)) ? repo.updated_at : null,
    topics: Array.isArray(repo.topics) ? repo.topics.filter(topic => typeof topic === 'string') : [],
  };
}

function readRepoCatalog() {
  let cached = null;
  try { cached = JSON.parse(window.localStorage.getItem(REPO_CATALOG_KEY)); } catch { /* Хранилище недоступно. */ }
  const valid = [window.GALAXY_REPOSITORY_CATALOG, cached]
    .filter(item => item && Number.isFinite(item.generatedAt) && Array.isArray(item.repos))
    .sort((a, b) => b.generatedAt - a.generatedAt);
  for (const catalog of valid) {
    const records = catalog.repos.map(publicRepoRecord);
    if (records.every(Boolean)) return records.map(normalizeGithubRepo);
  }
  return [];
}

function saveRepoCatalog(records) {
  try {
    window.localStorage.setItem(REPO_CATALOG_KEY, JSON.stringify({ generatedAt: Date.now(), repos: records }));
  } catch { /* Сайт продолжает использовать встроенный каталог. */ }
}

function rememberRepos(repos) {
  const keys = new Set(repos.map(repo => String(repoKey(repo))));
  if (knownRepoKeys && keys.size === knownRepoKeys.size && [...keys].every(key => knownRepoKeys.has(key))) return;
  knownRepoKeys = keys;
  try { window.localStorage.setItem(KNOWN_REPOS_KEY, JSON.stringify([...keys])); } catch { /* Сеанс остаётся рабочим. */ }
}

// Стабильные идентификаторы сохраняют положение уже существующих звёзд.
function replaceRepos(repos) {
  const previous = new Map(state.repos.map((repo, index) => [repoKey(repo), state.stars[index]]));
  const occupied = new Set(repos.map((repo) => previous.get(repoKey(repo))?.slot).filter(Number.isInteger));
  let freeSlot = 0;
  state.stars = repos.map((repo) => {
    const existing = previous.get(repoKey(repo));
    if (existing) {
      existing.mindNotes = isMindNotes(repo);
      existing.githubStars = repo.stars;
      return existing;
    }
    while (occupied.has(freeSlot)) freeSlot++;
    const slot = freeSlot++;
    occupied.add(slot);
    return {
      angle: defaultAngles[slot] ?? (-0.83 + slot * 2.399963), slot, speed: 1,
      mindNotes: isMindNotes(repo), githubStars: repo.stars,
      // -1 откладывает рождение до первого видимого кадра, если карточка открыта.
      birth: !reducedMotion.matches && knownRepoKeys && !knownRepoKeys.has(String(repoKey(repo)))
        ? -1 : null,
    };
  });
  const sameOrder = state.repos.length === repos.length && repos.every((repo, i) => repoKey(repo) === repoKey(state.repos[i]));
  state.repos = repos;
  if (state.flight && !repos.some(repo => repoKey(repo) === state.flight.key)) cancelFlight();
  state.hovered = -1;
  state.hits = [];
  invalidateScene();
  $('tooltip').hidden = true;
  if (panel.open && panel.dataset.kind === 'catalog') openCatalog();
  if (sameOrder) return;
  const fragment = document.createDocumentFragment();
  for (const repo of repos) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = repo.name;
    button.addEventListener('click', () => openRepo(state.repos.findIndex((item) => repoKey(item) === repoKey(repo))));
    fragment.append(button);
  }
  $('keyboard-repos').replaceChildren(fragment);
}
replaceRepos(CONFIG.username ? readRepoCatalog() : demoRepos);

function updateMobileLayout() {
  state.mobile = mobileLayout.matches;
}

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  if (state.flight && (width !== state.width || height !== state.height)) cancelFlight();
  state.cx = width / 2;
  state.cy = height / 2;
  state.width = width;
  state.height = height;
  updateMobileLayout();
  const pixelBudget = 3_500_000;
  const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(pixelBudget / (width * height)));
  renderer.resize(width, height, density);
  if (panel.open) renderScene(performance.now(), reducedMotion.matches);
  else invalidateScene();
}
let resizeFrame = 0;
window.addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(resize);
});
resize();

function announce(key, ...args) {
  lastAnnouncement = [key, ...args];
  $('announcement').textContent = t(key, ...args);
}
function applyLanguage() {
  document.documentElement.lang = language;
  document.title = t('title');
  document.querySelector('meta[name="description"]').content = t('meta');
  translateElements(document);
  canvas.setAttribute('aria-label', t(state.revealed ? 'scene' : 'intro'));
  const toggle = $('language-toggle');
  toggle.textContent = t('languageNext');
  toggle.setAttribute('aria-label', t('languageLabel'));
  toggle.title = t('languageLabel');
  toggle.setAttribute('lang', language === 'ru' ? 'en' : 'ru');
  updateSoundButton();
  if (lastAnnouncement) $('announcement').textContent = t(...lastAnnouncement);
  if (panel.open) {
    if (panel.dataset.kind === 'about') openAbout(false);
    else if (panel.dataset.kind === 'catalog') openCatalog();
    else if (activeRepo) {
      const index = state.repos.findIndex(repo => repoKey(repo) === repoKey(activeRepo));
      openRepo(index, false, activeRepo);
    }
  }
  tooltipIndex = -1;
  invalidateScene();
}
$('language-toggle').addEventListener('click', () => {
  language = language === 'ru' ? 'en' : 'ru';
  numberFormat = new Intl.NumberFormat(locale());
  try { window.localStorage.setItem(LANGUAGE_KEY, language); } catch { /* Хранилище недоступно. */ }
  applyLanguage();
});
function updateSoundButton() {
  const button = $('sound');
  button.setAttribute('aria-pressed', String(sound.enabled));
  button.dataset.playing = String(sound.playing);
  button.title = t(sound.enabled && !sound.playing ? 'soundWaiting' : sound.enabled ? 'soundOn' : 'soundOff');
  $('sound-label').textContent = t(sound.enabled ? 'soundOn' : 'soundOff');
}

sound.onChange = updateSoundButton;

async function playSound(userGesture = false) {
  if (!sound.enabled) return;
  try {
    await sound.start(userGesture);
  } catch (error) {
    // Отказ политики autoplay не отключает звук; следующее действие пользователя повторит запуск.
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') announce('soundUnavailable');
  }
  updateSoundButton();
}

function unlockSound(event) {
  if (!event.isTrusted || !state.revealed || !sound.enabled || sound.playing) return;
  // Кнопка звука сама управляет запуском, чтобы жест не переключил его дважды.
  if (event.target instanceof Element && event.target.closest('#sound')) return;
  void playSound(true);
}
for (const event of ['touchend', 'pointerup', 'click', 'keydown']) {
  document.addEventListener(event, unlockSound, { capture: true, passive: true });
}

function reveal(restored = false) {
  if (state.revealed) return;
  rememberGalaxyEntry();
  state.revealed = true;
  state.openedAt = performance.now() - (restored ? 1600 : 0);
  state.progress = restored ? 1 : 0;
  $('hud').hidden = false;
  $('keyboard-repos').hidden = false;
  updateMobileLayout();
  canvas.classList.add('orbiting');
  invalidateScene();
  canvas.setAttribute('aria-label', t('scene'));
  announce('revealed');
  // Повторный вход также начинается с включённым звуком. Браузер может дождаться первого жеста.
  void playSound(!restored);
  startGithubSync();
}

$('sound').addEventListener('click', () => {
  if (sound.enabled && sound.playing) {
    sound.fade(false);
    updateSoundButton();
  } else {
    sound.enabled = true;
    updateSoundButton();
    void playSound(true);
  }
});

// iOS может прервать воспроизведение при блокировании экрана или смене приложения.
function resumeSoundOnReturn() {
  if (state.revealed && sound.enabled && !document.hidden && !sound.playing) void playSound(false);
}
document.addEventListener('visibilitychange', resumeSoundOnReturn);
window.addEventListener('pageshow', resumeSoundOnReturn);

function displayPanel(templateId, populate) {
  const content = $(templateId).content.cloneNode(true);
  translateElements(content);
  populate((id) => content.getElementById(id));
  state.hovered = -1;
  $('tooltip').hidden = true;
  state.vx = state.vy = 0;
  state.returning = false;
  state.zoomTarget = state.zoom;
  state.redraw = true;
  pauseScene();
  panel.dataset.kind = templateId === 'about-template' ? 'about' : templateId === 'catalog-template' ? 'catalog' : 'default';
  const container = $('panel-content');
  container.replaceChildren(content);
  container.scrollTop = 0;
  if (!panel.open) panel.showModal();
  else $('close').focus({preventScroll: true});
}
function createTags(element, tags) {
  element.replaceChildren(...tags.map((tag) => {
    const span = document.createElement('span');
    span.className = 'tag';
    span.textContent = tag;
    return span;
  }));
}

// Мобильный список позволяет открыть конкретный проект, даже если его звезда перекрыта другой.
function openCatalog() {
  if (!panel.open) cancelFlight();
  activeRepo = null;
  displayPanel('catalog-template', (field) => {
    const list = field('catalog-list');
    if (!state.repos.length) {
      const empty = document.createElement('p');
      empty.className = 'description';
      empty.textContent = t('noRepos');
      list.append(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const repo of state.repos) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'catalog-item';
      const dot = document.createElement('span');
      dot.className = `catalog-dot${isMindNotes(repo) ? ' mindnotes' : ''}`;
      dot.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.className = 'catalog-name';
      name.textContent = repo.name;
      const stars = document.createElement('span');
      stars.className = 'catalog-stars';
      stars.textContent = `★ ${formatNumber(repo.stars)}`;
      button.append(dot, name, stars);
      button.addEventListener('click', () => openRepo(state.repos.findIndex(item => repoKey(item) === repoKey(repo))));
      fragment.append(button);
    }
    list.append(fragment);
  });
}
$('catalog-toggle').addEventListener('click', openCatalog);

function openAbout(chime = true) {
  if (!panel.open) cancelFlight();
  activeRepo = null;
  if (chime) sound.chime();
  displayPanel('about-template', (field) => {
    field('panel-title').textContent = t('name');
    field('bio').replaceChildren(...t('bio').map((text) => {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      return paragraph;
    }));
    field('main-repo').textContent = CONFIG.mainRepo.name;
    field('main-link').href = CONFIG.mainRepo.url;
    field('telegram-link').href = CONFIG.telegramUrl;
    createTags(field('stack'), CONFIG.stack);
  });
}

function openRepo(index, chime = true, fallback = null) {
  const repo = state.repos[index] || fallback;
  if (!repo) return;
  if (chime && !panel.open) {
    if (state.flight) cancelFlight();
    else if (startFlight(repo, index)) {
      sound.chime(index + 1);
      return;
    }
  }
  activeRepo = repo;
  if (chime) sound.chime(index + 1);
  displayPanel('repo-template', (field) => {
    field('repo-system-label').textContent = t(repo.demo ? 'demoRepository' : 'repository');
    field('panel-title').textContent = repo.name;
    field('repo-language').textContent = repo.language || t('unknownLanguage');
    field('repo-description').textContent = getRepoDescription(repo, language) || t('noDescription');
    field('repo-stars').textContent = numberFormat.format(repo.stars);
    field('repo-forks').textContent = numberFormat.format(repo.forks);
    field('repo-date').textContent = new Date(repo.updated).toLocaleDateString(locale());
    const command = field('clone-command');
    const status = field('copy-status');
    command.textContent = `git clone ${repo.clone}`;
    field('repo-link').href = repo.url;
    createTags(field('repo-tags'), repo.topics);
    field('copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(command.textContent);
        status.textContent = t('copied');
      } catch {
        if (!command.isConnected) return;
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(command);
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = t('copyManual');
      }
    });
  });
}

// Обновление каталога GitHub: полная пагинация, атомарная замена и контроль лимитов API.
let syncRequest = null;
let syncTimer = null;
let nextSyncAt = 0;
let rateLimitUntil = 0;
let syncStarted = false;

function validGithubUsername(username) {
  return /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username);
}

function githubResponseError(response) {
  if (response.status === 404) return new LocalizedError('githubNotFound');
  if ([403, 429].includes(response.status)) {
    const retryAfter = Number(response.headers.get('retry-after'));
    const remaining = response.headers.get('x-ratelimit-remaining');
    const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
    const delay = retryAfter > 0 ? retryAfter * 1000 : 60_000;
    rateLimitUntil = Math.max(Date.now() + delay, remaining === '0' ? reset + 1000 : 0);
    return new LocalizedError('githubLimit', rateLimitUntil);
  }
  return new LocalizedError('githubError', response.status);
}

function normalizeGithubRepo(repo) {
  const url = `https://github.com/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}`;
  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name || `${repo.owner.login}/${repo.name}`,
    language: repo.language,
    description: repo.description,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    updated: repo.updated_at,
    topics: Array.isArray(repo.topics) ? repo.topics : [],
    url,
    clone: `${url}.git`,
  };
}

function updateGithubStatus(key, ...args) {
  if (state.revealed) announce(key, ...args);
}

function queueGithubSync(delay) {
  clearTimeout(syncTimer);
  syncTimer = null;
  nextSyncAt = Math.max(Date.now() + delay, rateLimitUntil);
  if (syncStarted && CONFIG.username && !document.hidden) {
    syncTimer = setTimeout(() => void refreshGithub(), Math.max(0, nextSyncAt - Date.now()));
  }
}

async function refreshGithub() {
  if (!syncStarted || !CONFIG.username || document.hidden || syncRequest) return;
  if (Date.now() < nextSyncAt) {
    queueGithubSync(nextSyncAt - Date.now());
    return;
  }
  try {
    await loadRepos();
  } catch (error) {
    // При временном сбое уже загруженные звёзды остаются доступными.
    if (!syncRequest) {
      updateGithubStatus(error.key || 'networkError', ...(error.args || []));
    }
  }
}

function startGithubSync() {
  if (syncStarted) return;
  syncStarted = true;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(syncTimer);
      syncTimer = null;
    } else {
      void refreshGithub();
    }
  });
  if (CONFIG.username) {
    queueGithubSync(0);
  }
}

async function loadRepos() {
  const username = CONFIG.username.trim();
  if (!validGithubUsername(username)) throw new LocalizedError('invalidLogin');
  if (Date.now() < rateLimitUntil) throw new LocalizedError('rateLimited');
  if (syncRequest) return state.repos.length;

  clearTimeout(syncTimer);
  const controller = new AbortController();
  syncRequest = controller;
  const reposById = new Map();
  let page = 1;
  let interval = 75_000;
  let timeout;
  try {
    while (true) {
      // Сортировка по созданию снижает риск смещения страниц при обновлении проектов.
      const query = new URLSearchParams({ type: 'owner', sort: 'created', direction: 'asc', per_page: '100', page: String(page) });
      timeout = setTimeout(() => controller.abort(), 20_000);
      const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?${query}`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: controller.signal,
      });
      if (!response.ok) throw githubResponseError(response);
      const data = await response.json();
      clearTimeout(timeout);
      if (!Array.isArray(data)) throw new LocalizedError('invalidCatalog');
      for (const repo of data) {
        const record = publicRepoRecord(repo);
        if (record) reposById.set(record.id, record);
      }

      const link = response.headers.get('link');
      const hasNext = link ? /;\s*rel="next"/.test(link) : data.length === 100;
      if (!hasNext) {
        // Адаптивное расписание оставляет запас общего часового лимита GitHub API.
        const remainingHeader = response.headers.get('x-ratelimit-remaining');
        const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
        interval = Math.max(75_000, page * 75_000);
        if (remainingHeader !== null && reset > Date.now()) {
          const remaining = Number(remainingHeader);
          const reserve = 5;
          interval = Math.max(interval, Math.ceil((reset - Date.now()) * page / Math.max(1, remaining - reserve)));
          if (remaining < page + reserve) interval = Math.max(interval, reset - Date.now() + 1000);
        }
        break;
      }
      page++;
    }

    if (controller.signal.aborted || syncRequest !== controller) throw new DOMException('Cancelled', 'AbortError');
    const records = [...reposById.values()];
    const repos = records.map(normalizeGithubRepo);
    const previous = new Set(state.repos.filter((repo) => !repo.demo).map((repo) => repo.id));
    const added = repos.filter((repo) => !previous.has(repo.id)).length;
    // Не перестраиваем интерфейс при получении неизменного списка данных.
    if (JSON.stringify(state.repos) !== JSON.stringify(repos)) replaceRepos(repos);
    rememberRepos(repos);
    saveRepoCatalog(records);
    if (!repos.length) updateGithubStatus('noRepos');
    else if (previous.size > 0 && added > 0) updateGithubStatus('newRepos', added, repos.length);
    else updateGithubStatus('loaded', repos.length);
    return repos.length;
  } catch (error) {
    interval = Math.max(interval, 90_000);
    if (error.name === 'AbortError') throw new LocalizedError('timeout');
    if (error instanceof TypeError) throw new LocalizedError('networkError');
    throw error;
  } finally {
    clearTimeout(timeout);
    if (syncRequest === controller) {
      syncRequest = null;
      queueGithubSync(interval);
    }
  }
}

let closeTimer = null;
function finishClose() {
  if (!panel.classList.contains('closing')) return;
  clearTimeout(closeTimer);
  closeTimer = null;
  panel.classList.remove('closing');
  if (panel.open) panel.close();
}
function closePanel() {
  if (!panel.open || panel.classList.contains('closing')) return;
  panel.classList.add('closing');
  if (reducedMotion.matches) {
    finishClose();
    return;
  }
  closeTimer = setTimeout(finishClose, 180);
}
$('close').addEventListener('click', closePanel);
panel.addEventListener('animationend', (event) => {
  if (event.animationName === 'panel-out') finishClose();
});
panel.addEventListener('cancel', (event) => {
  event.preventDefault();
  closePanel();
});
panel.addEventListener('close', () => {
  if (panel.open) return;
  clearTimeout(closeTimer);
  closeTimer = null;
  panel.classList.remove('closing');
  lastTime = performance.now();
  if (state.flight?.phase === 'arrived') {
    state.flight.phase = 'return';
    state.flight.startedAt = lastTime;
  }
  invalidateScene();
});
panel.addEventListener('click', (event) => {
  if (event.target === panel) closePanel();
});

/** Видимые диски имеют приоритет; для пальца дополнительно выбирается ближайшая открытая звезда. */
function targetAt(x, y, touch = false) {
  if (!state.revealed) {
    if (typeof renderer.entryHit === 'function') return renderer.entryHit(x, y, state.cx, state.cy) ? -2 : -1;
    return Math.hypot(x - state.cx, y - state.cy) <= (renderer.entryRadius || Math.min(state.width, state.height) * 0.33) ? -2 : -1;
  }
  const core = Math.hypot(x - state.cx, y - state.cy) <= renderer.sunRadius;
  let nearest = -1;
  let nearestDistance = Infinity;
  for (let i = state.hits.length - 1; i >= 0; i--) {
    const hit = state.hits[i];
    if (core && hit.z < 0) break;
    if (hit.z < 0 && Math.hypot(hit.x - state.cx, hit.y - state.cy) + hit.r <= renderer.sunRadius) continue;
    const dx = x - hit.x;
    const dy = y - hit.y;
    const distance = dx * dx + dy * dy;
    const exactRadius = touch ? hit.r : Math.max(hit.r, 7);
    if (distance <= exactRadius * exactRadius) return hit.index;
    if (touch && !core) {
      const radius = Math.max(22, hit.r + 4);
      if (distance <= radius * radius && distance < nearestDistance) {
        nearestDistance = distance;
        nearest = hit.index;
      }
    }
  }
  return core ? -2 : nearest;
}

const tooltip = $('tooltip');
let tooltipIndex = -1;
let tooltipWidth = 0;
let tooltipHeight = 0;
function setHover(target) {
  const hovered = state.revealed ? target : -1;
  if (state.hovered !== hovered) {
    state.hovered = hovered;
    invalidateScene();
  }
  canvas.classList.toggle('hot', target !== -1);
  if (hovered < 0) tooltip.hidden = true;
}

function updateTooltip() {
  const hit = state.hovered >= 0 ? state.hits.find((item) => item.index === state.hovered) : null;
  if (!hit || panel.open || state.pointer?.dragged || state.pinch) {
    tooltip.hidden = true;
    tooltipIndex = -1;
    return;
  }
  const repo = state.repos[hit.index];
  if (tooltipIndex !== hit.index || tooltip.hidden) {
    $('tooltip-name').textContent = repo.name;
    $('tooltip-stars').textContent = `★ ${numberFormat.format(repo.stars)}`;
    tooltip.hidden = false;
    tooltipWidth = tooltip.offsetWidth;
    tooltipHeight = tooltip.offsetHeight;
    tooltipIndex = hit.index;
  }
  const gap = hit.r + 13;
  const x = clamp(hit.x + gap, 10, state.width - tooltipWidth - 10);
  const y = clamp(hit.y - tooltipHeight - gap, 10, state.height - tooltipHeight - 10);
  tooltip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

// Камера вращается вокруг неподвижного ядра. Колесо и щипок меняют масштаб.
const activePointers = new Map();
const pitchLimit = Math.PI / 2 - 0.015;
const useTouchEvents = 'ontouchstart' in window || navigator.maxTouchPoints > 0 && typeof window.TouchEvent === 'function';
function changeZoom(value) {
  if (state.flight) cancelFlight();
  state.zoomTarget = clamp(value, 0.55, 3);
  state.returning = false;
  invalidateScene();
}
function resetCamera() {
  if (state.flight) cancelFlight();
  state.returning = true;
  state.yaw = Math.atan2(Math.sin(state.yaw), Math.cos(state.yaw));
  state.zoomTarget = 1;
  state.vx = state.vy = 0;
  invalidateScene();
}
function pinchDistance() {
  const [a, b] = activePointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function rebasePinch() {
  state.pointer = null;
  state.pinch = state.revealed ? { distance: Math.max(1, pinchDistance()), zoom: state.zoomTarget } : null;
  state.vx = state.vy = 0;
  setHover(-1);
}
function makePointer(id, x, y, touch, target, dragged = false) {
  return {
    id, x, y, touch, lastX: x, lastY: y,
    yaw: state.yaw, pitch: state.pitch, time: performance.now(), target,
    repo: target >= 0 ? repoKey(state.repos[target]) : null,
    dragged,
  };
}
function beginGesture(id, x, y, touch) {
  const interruptedFlight = Boolean(state.flight);
  if (interruptedFlight) cancelFlight();
  activePointers.set(id, { x, y, touch });
  state.returning = false;
  state.vx = state.vy = 0;
  if (touch) {
    state.mouse = null;
    setHover(-1);
  }
  if (activePointers.size > 1) {
    rebasePinch();
    return;
  }
  state.pointer = makePointer(id, x, y, touch, interruptedFlight ? -1 : targetAt(x, y, touch));
}
function moveGesture(id, x, y) {
  const point = activePointers.get(id);
  if (!point) return;
  point.x = x;
  point.y = y;
  if (state.pinch && activePointers.size >= 2) {
    changeZoom(state.pinch.zoom * pinchDistance() / state.pinch.distance);
    return;
  }
  const p = state.pointer;
  if (!p || p.id !== id) return;
  const dx = x - p.x;
  const dy = y - p.y;
  if (Math.hypot(dx, dy) > (p.touch ? 9 : 6)) p.dragged = true;
  if (!state.revealed || !p.dragged) return;
  canvas.classList.add('grabbing');
  setHover(-1);
  const now = performance.now();
  const dt = Math.max(8, now - p.time) / 1000;
  const sensitivity = p.touch ? 0.0037 : 0.005;
  // На телефоне камера сразу останавливается после отпускания пальца.
  state.vx = p.touch ? 0 : clamp((x - p.lastX) * sensitivity / dt, -3, 3);
  state.vy = p.touch ? 0 : clamp((y - p.lastY) * sensitivity / dt, -3, 3);
  state.yaw = p.yaw + dx * sensitivity;
  state.pitch = clamp(p.pitch + dy * sensitivity, -pitchLimit, pitchLimit);
  p.lastX = x;
  p.lastY = y;
  p.time = now;
  invalidateScene();
}
function cancelGestures() {
  activePointers.clear();
  state.pointer = state.pinch = null;
  state.mouse = null;
  state.vx = state.vy = 0;
  canvas.classList.remove('grabbing');
  setHover(-1);
}
function endGesture(id, cancelled = false) {
  if (!activePointers.has(id)) return;
  if (cancelled) {
    cancelGestures();
    return;
  }
  activePointers.delete(id);
  if (state.pinch) {
    if (activePointers.size >= 2) {
      rebasePinch();
      return;
    }
    state.pinch = null;
    if (activePointers.size === 1 && state.revealed) {
      const [remainingId, point] = activePointers.entries().next().value;
      // После щипка можно продолжить вращение одним пальцем без случайного открытия карточки.
      state.pointer = makePointer(remainingId, point.x, point.y, point.touch, -1, true);
    } else {
      state.pointer = null;
      canvas.classList.remove('grabbing');
    }
    return;
  }
  const p = state.pointer;
  if (!p || p.id !== id) return;
  state.pointer = null;
  canvas.classList.remove('grabbing');
  if (p.dragged) {
    if (p.touch || performance.now() - p.time > 100 || reducedMotion.matches) state.vx = state.vy = 0;
    return;
  }
  if (p.target === -2) {
    if (state.revealed) openAbout(); else reveal();
  } else if (state.revealed && p.target >= 0) {
    const index = state.repos.findIndex((repo) => repoKey(repo) === p.repo);
    if (index >= 0) openRepo(index);
  }
}

canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || event.pointerType === 'touch' && useTouchEvents) return;
  canvas.setPointerCapture(event.pointerId);
  beginGesture(event.pointerId, event.clientX, event.clientY, event.pointerType === 'touch');
});
canvas.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' && useTouchEvents) return;
  if (event.pointerType === 'mouse') {
    state.mouse = {x: event.clientX, y: event.clientY};
    if (!state.flight && !activePointers.has(event.pointerId)) setHover(targetAt(event.clientX, event.clientY));
  }
  moveGesture(event.pointerId, event.clientX, event.clientY);
});
canvas.addEventListener('pointerup', (event) => {
  if (event.pointerType === 'touch' && useTouchEvents) return;
  moveGesture(event.pointerId, event.clientX, event.clientY);
  endGesture(event.pointerId);
});
canvas.addEventListener('pointercancel', (event) => endGesture(event.pointerId, true));
canvas.addEventListener('lostpointercapture', (event) => endGesture(event.pointerId, true));

if (useTouchEvents) {
  // iOS/WebKit должен получить явную отмену нативного скролла в начале касания.
  const touchOptions = { passive: false };
  canvas.addEventListener('touchstart', (event) => {
    if (event.cancelable) event.preventDefault();
    for (const touch of Array.from(event.changedTouches)) beginGesture(`touch:${touch.identifier}`, touch.clientX, touch.clientY, true);
  }, touchOptions);
  canvas.addEventListener('touchmove', (event) => {
    if (event.cancelable) event.preventDefault();
    for (const touch of Array.from(event.changedTouches)) moveGesture(`touch:${touch.identifier}`, touch.clientX, touch.clientY);
  }, touchOptions);
  canvas.addEventListener('touchend', (event) => {
    if (event.cancelable) event.preventDefault();
    for (const touch of Array.from(event.changedTouches)) moveGesture(`touch:${touch.identifier}`, touch.clientX, touch.clientY);
    for (const touch of Array.from(event.changedTouches)) endGesture(`touch:${touch.identifier}`);
  }, touchOptions);
  canvas.addEventListener('touchcancel', (event) => {
    if (event.cancelable) event.preventDefault();
    cancelGestures();
  }, touchOptions);
}
window.addEventListener('blur', cancelGestures);

canvas.addEventListener('pointerleave', () => {
  state.mouse = null;
  setHover(-1);
});
canvas.addEventListener('wheel', (event) => {
  if (!state.revealed) return;
  event.preventDefault();
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? state.height : 1);
  changeZoom(state.zoomTarget * Math.exp(-clamp(delta, -500, 500) * 0.0015));
}, { passive: false });
canvas.addEventListener('dblclick', (event) => {
  if (state.revealed && targetAt(event.clientX, event.clientY) === -1) resetCamera();
});
canvas.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (state.revealed) openAbout(); else reveal();
    return;
  }
  if (!state.revealed) return;
  const turn = 0.12;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', 'Home'].includes(event.key)) {
    if (state.flight) cancelFlight();
    state.returning = false;
    state.vx = state.vy = 0;
  }
  switch (event.key) {
    case 'ArrowLeft': state.yaw -= turn; break;
    case 'ArrowRight': state.yaw += turn; break;
    case 'ArrowUp': state.pitch = clamp(state.pitch - turn, -pitchLimit, pitchLimit); break;
    case 'ArrowDown': state.pitch = clamp(state.pitch + turn, -pitchLimit, pitchLimit); break;
    case '+': case '=': changeZoom(state.zoomTarget * 1.15); break;
    case '-': changeZoom(state.zoomTarget / 1.15); break;
    case 'Home': resetCamera(); break;
    default: return;
  }
  event.preventDefault();
  invalidateScene();
});

let lastTime = performance.now();
function frame(now) {
  frameHandle = null;
  if (panel.open || document.hidden) return;
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const instant = reducedMotion.matches;
  const arrived = advanceFlight(now, instant);
  if (instant && state.stars.some((star) => star.birth != null)) {
    for (const star of state.stars) star.birth = null;
    state.redraw = true;
  }
  const scaleFactor = instant ? 1 : 1 - Math.exp(-dt * 13);
  const zoom = state.zoom + (state.zoomTarget - state.zoom) * scaleFactor;
  if (Math.abs(zoom - state.zoom) > 0.0001) state.redraw = true;
  state.zoom = Math.abs(state.zoomTarget - zoom) < 0.001 ? state.zoomTarget : zoom;
  if (state.revealed) {
    if (state.progress < 1) {
      const fraction = instant ? 1 : clamp((now - state.openedAt) / 1600, 0, 1);
      const progress = 1 - (1 - fraction) ** 3;
      if (progress !== state.progress) state.redraw = true;
      state.progress = progress;
    }
    if (!instant) {
      for (let index = 0; index < state.stars.length; index++) {
        const star = state.stars[index];
        if (star.birth === -1) star.birth = now / 1000;
        else if (star.birth != null && now / 1000 - star.birth >= 2.4) star.birth = null;
        if (state.flight) continue;
        const touching = state.pointer?.touch || state.pinch;
        const targetSpeed = touching || index === state.hovered || state.pointer?.target === index ? 0.015 : 1;
        star.speed += (targetSpeed - star.speed) * Math.min(1, dt * 10);
        star.angle = (star.angle + (state.mobile ? 0.033 : 0.075) / (1 + Math.sqrt(star.slot) * 0.18) * star.speed * dt) % (2 * Math.PI);
      }
    }
  }
  if (state.returning) {
    const factor = instant ? 1 : 1 - Math.exp(-dt * 7);
    state.yaw *= 1 - factor;
    state.pitch *= 1 - factor;
    state.vx = state.vy = 0;
    state.redraw = true;
    if (Math.hypot(state.yaw, state.pitch) < 0.002 && Math.abs(state.zoom - 1) < 0.002) {
      state.yaw = state.pitch = 0;
      state.returning = false;
    }
  } else if (!state.pointer && !state.pinch && !instant && Math.abs(state.vx) + Math.abs(state.vy) > 0.001) {
    state.yaw += state.vx * dt;
    state.pitch = clamp(state.pitch + state.vy * dt, -pitchLimit, pitchLimit);
    const friction = Math.exp(-dt * 7);
    state.vx *= friction;
    state.vy *= friction;
    state.redraw = true;
  }
  if (state.redraw || !instant) renderScene(now, instant);
  if (arrived) {
    const index = state.repos.findIndex(repo => repoKey(repo) === state.flight?.key);
    if (index >= 0) openRepo(index, false);
    else cancelFlight();
  }
  if (!instant || state.redraw) scheduleFrame();
}

function renderScene(now, instant) {
  state.redraw = false;
  const flight = state.flight;
  const progress = flight?.progress || 0;
  const magnification = 1 + ((flight?.magnification || 1) - 1) * progress;
  state.hits = renderer.draw({
    cx: state.cx + (flight?.dx || 0) * progress * magnification,
    cy: state.cy + (flight?.dy || 0) * progress * magnification,
    progress: state.progress, stars: state.stars,
    hovered: state.hovered, time: instant ? 0 : now / 1000,
    yaw: state.yaw, pitch: state.pitch, zoom: state.zoom * magnification, mobile: state.mobile,
  }) || [];
  if (state.mouse && !state.pointer && !state.pinch && !panel.open && !flight) setHover(targetAt(state.mouse.x, state.mouse.y));
  updateTooltip();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (!panel.open) cancelFlight();
    cancelGestures();
    pauseScene();
  } else {
    lastTime = performance.now();
    invalidateScene();
  }
});
reducedMotion.addEventListener('change', () => { invalidateScene(); });
mobileLayout.addEventListener('change', () => { updateMobileLayout(); invalidateScene(); });
const faq = $('faq');
const faqToggle = $('faq-toggle');
const faqContent = $('faq-content');

function toggleFaq(open) {
  if (open && state.flight && !panel.open) cancelFlight();
  faqToggle.setAttribute('aria-expanded', String(open));
  faq.classList.toggle('is-open', open);
  faqContent.inert = !open;
}

faqToggle.addEventListener('click', () => toggleFaq(faqToggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !panel.open && state.flight) cancelFlight();
  if (event.key === 'Escape' && !panel.open && faqToggle.getAttribute('aria-expanded') === 'true') {
    toggleFaq(false);
    faqToggle.focus({preventScroll: true});
  }
});
toggleFaq(false);

applyLanguage();
if (returningVisitor) reveal(true);
scheduleFrame();
