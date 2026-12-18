/* Общий словарь интерфейса. Данные репозиториев сохраняются в оригинале GitHub. */
(() => {
  'use strict';
  const strings = {
    ru: {
      mindnotes: 'MindNotes', mindnotesTitle: 'MindNotes — Slipcast-Dev', mindnotesDescription: 'Личная база знаний для Mac, iPad и iPhone.',
      skillsTitleLabel: 'Скиллы', telegramChannel: 'Telegram-канал', aiAggregator: 'AI-Агрегатор',
      skillsTitle: 'Скиллы — Slipcast-Dev',
      skillsDescription: 'Архивы скиллов по категориям для Codex и Claude Code.',
      skillCollections: 'Коллекции скиллов', skillCategoryColumn: 'Набор скиллов', skillEngineColumn: 'Среда',
      skillCompatibility: 'Фильтр совместимости', allCollections: 'Все',
      noCompatibleSkills: 'Для выбранной среды пока нет скиллов.',
      skillDownload: 'Скачать ZIP',
      skillSearchLabel: 'Поиск по скиллам', skillSearchPlaceholder: 'Например, офлайн-синхронизация или тестирование API',
      skillSearchResults: 'Результаты поиска', skillSearchLoading: 'Загрузка каталога…', skillSearchError: 'Поиск временно недоступен. Повторите запрос или выберите набор ниже.',
      skillSearchEmpty: 'Скиллы не найдены. Попробуйте другой запрос или смените фильтр.',
      skillSearchFound: 'Найдено: {count}', skillSearchLimited: 'Найдено: {count}. Показано: {limit}.', skillDownloadBundle: 'Скачать набор ZIP',
      skillInstallTitle: "Установка и обновление",
      skillInstallUnpack: "Скачайте ZIP для своей платформы и распакуйте его. Из папки skills/ копируйте нужные папки целиком, вместе с SKILL.md и остальными файлами.",
      skillInstallProject: "Для этого проекта",
      skillInstallPersonal: "Для всех проектов",
      skillInstallInvoke: "Вызов в сессии",
      skillInstallDocsCodex: "Документация Codex",
      skillInstallDocsClaude: "Документация Claude Code",
      skillInstallUpdate: "Для обновления скачайте свежий ZIP и замените папки обновляемых скиллов. Если ваш скилл изменён вручную, сначала сохраните эти правки. Если скилл не появился, откройте новую сессию в нужном проекте.",
      skillInstallModels: "В MODEL_GUIDE.md внутри каждого ZIP указаны модели для обычных и сложных задач. Выбор модели выполняется в вашей сессии.",
      skillCount_one: 'скилл', skillCount_few: 'скилла', skillCount_many: 'скиллов', skillCount_other: 'скиллов',

      developmentLog: 'Журнал разработок',
      searchProjects: 'Поиск проектов', searchProjectsPlaceholder: 'Найти проект…',
      searchProjectsLabel: 'Поиск по названию, описанию или версии', noMatchingProjects: 'Проекты не найдены. Попробуйте другой запрос.',
      developerTitle: 'Разработчик — Slipcast-Dev', developerMetaDescription: 'Страница разработчика Slipcast-Dev.',
      bioIntro: 'Мои проекты обычно начинаются с фразы «опять это вручную». Из таких задач вырастают приложения, инструменты для разработки и автоматизация. Особенно люблю момент, когда длинная цепочка действий превращается в одну команду.',
      bioAgents: 'ИИ-агентов я собираю как небольшую команду. У каждого своя работа: найти источники, проверить выводы, подготовить результат. Доступы, правила передачи задач и момент, когда нужно позвать человека, закладываю сразу.',
      bioApproach: 'Для меня хорошая программа выдерживает передачу из рук в руки: другой человек может её запустить, понять результат и разобраться, если что-то пойдёт не по плану. Поэтому я вкладываюсь в ясный интерфейс, читаемый код и понятные способы исправить сбой.',
      telegramContact: 'Написать в Telegram ↗',
      websitesTitle: 'Вэб-сайты — Slipcast-Dev', websitesMetaDescription: 'Сайты Grizzly, Koto и VibeWave от Slipcast-Dev с живыми превью.',
      websiteList: 'Сайты Slipcast-Dev', visitWebsite: 'Открыть сайт ↗',
      grizzlyWebsiteDescription: 'Сайт Grizzly — приложения для чтения и редактирования Markdown, текста и кода на macOS и Windows.',
      kotoWebsiteDescription: 'Сайт Koto — нативного переводчика для Mac: перевод текста, выделения и области экрана.',
      vibewaveWebsiteDescription: 'Сайт VibeWave — локального аудиоплеера для macOS в стиле Windows 95: эквалайзер, умные плейлисты и редактор тегов.',
      homeTitle: 'Личный терминал — Slipcast-Dev', projectsTitle: 'Проекты — Slipcast-Dev',
      homeDescription: 'Программное обеспечение, ИИ Агенты, Скилы',
      projectsDescription: 'Публичные проекты Slipcast-dev: версии, названия и описания из GitHub.',
      heading: 'Личный сайт — разработчик, приложения, скиллы и агенты', developer: 'Разработчик', projects: 'Приложения', websites: 'Вэб-сайты',
      terminalSummary: 'Декоративная анимация команд macOS, Linux и GitHub CLI.',
      sections: 'Разделы сайта', navigation: 'Навигация сайта', back: '← Назад в терминал', backToTop: '↑ В начало', terminal: '← Терминал',
      websitesDescription: 'Раздел для портфолио веб-сайтов: дизайн, разработка и ссылки на опубликованные работы.',
      // ID репозитория сохраняется при переименовании приложения.
      projectDescriptions: {
        1439219299: "Утилита глобальных горячих клавиш для macOS. Запускает приложения и открывает ссылки. Интерфейс на русском и английском.",
        1428347734: "K530 Lighting управляет подсветкой клавиатуры Redragon K530 RGB в macOS. Режим, яркость, скорость и цвет настраиваются из строки меню.",
        1451826712: "Ретро-аудиоплеер для macOS в стиле Windows 95. Поддерживает MP3, FLAC, Ogg Opus/Vorbis, AAC/M4A, WAV и AIFF. Есть десятиполосный эквалайзер, ReplayGain, воспроизведение без пауз и автообновление.",
        1428396071: "Koto — переводчик для macOS. Переводит выделенный текст и распознаёт текст на изображениях. Поддерживает Apple Translation, Qwen по выбору, Chrome и Safari.",
        1435902203: "Просмотр и редактирование Markdown, текста и исходного кода. Есть теги, проверка орфографии на русском и английском, подсветка синтаксиса и встроенные обновления. Доступны приложение для macOS и портативная сборка для Windows.",
      },
      projectList: 'Публичные проекты Slipcast-dev', loadingProjects: 'Загрузка публичных проектов…', projectsVisibilityUnavailable: 'Не удалось проверить публичные проекты на GitHub. Сайт повторит попытку автоматически.', loadingVersion: 'Загрузка версии…',
      downloadmac: 'Скачать для macOS', downloadmacArm: 'Скачать для Mac с Apple Silicon',
      downloadmacIntel: 'Скачать для Mac с Intel', downloadwindows: 'Скачать для Windows',
      downloadwindowsArm: 'Скачать для Windows ARM64', downloadwindowsIntel: 'Скачать для Windows x64',
      downloadlinux: 'Скачать для Linux', downloadlinuxArm: 'Скачать для Linux ARM64',
      downloadlinuxIntel: 'Скачать для Linux x64',
      downloadios: 'Скачать для iOS (IPA)', downloadiosPhone: 'Скачать для iPhone (IPA)',
      downloadiosPad: 'Скачать для iPad (IPA)', unsignedIpa: 'Без подписи',
      noDescription: 'Описание пока не добавлено.', noRelease: 'Без релиза', versionUnavailable: 'Версия недоступна',
      emptyProjects: 'Публичных проектов пока нет.', partialVersions: 'Проекты загружены. Часть версий временно недоступна — обновление повторится автоматически.',
      apiLimit: 'GitHub временно ограничил запросы. Обновление повторится позже.', apiUnavailable: 'GitHub временно недоступен. Обновление повторится автоматически.',
      invalidProjects: 'GitHub вернул некорректный список проектов.', tooManyProjects: 'Не удалось загрузить список проектов полностью.', invalidReleases: 'Некорректный список релизов.',
      timeout: 'GitHub не ответил вовремя. Обновление повторится автоматически.', offline: 'Не удалось связаться с GitHub. Проверьте интернет. Обновление повторится автоматически.'
    },
    en: {
      mindnotes: 'MindNotes', mindnotesTitle: 'MindNotes — Slipcast-Dev', mindnotesDescription: 'Personal knowledge base for Mac, iPad and iPhone.',
      skillsTitleLabel: 'Skills', telegramChannel: 'Telegram Channel', aiAggregator: 'AI Aggregator',
      skillsTitle: 'Skills — Slipcast-Dev',
      skillsDescription: 'Download skill archives by category for Codex and Claude Code.',
      skillCollections: 'Skill collections', skillCategoryColumn: 'Skill collection', skillEngineColumn: 'Environment',
      skillCompatibility: 'Compatibility filter', allCollections: 'All',
      noCompatibleSkills: 'No skills are available for this environment yet.',
      skillDownload: 'Download ZIP',
      skillSearchLabel: 'Search skills', skillSearchPlaceholder: 'For example, offline sync or API testing',
      skillSearchResults: 'Search results', skillSearchLoading: 'Loading skill catalog…', skillSearchError: 'Search is temporarily unavailable. Retry the query or choose a collection below.',
      skillSearchEmpty: 'No matching skills. Try another query or change the filter.',
      skillSearchFound: 'Found: {count}', skillSearchLimited: 'Found: {count}. Showing: {limit}.', skillDownloadBundle: 'Download collection ZIP',
      skillInstallTitle: "Install and update",
      skillInstallUnpack: "Download the ZIP for your platform and unpack it. Copy each skill folder you need from skills/ in full, including SKILL.md and any supporting files.",
      skillInstallProject: "For this project",
      skillInstallPersonal: "For all projects",
      skillInstallInvoke: "Invoke in a session",
      skillInstallDocsCodex: "Codex documentation",
      skillInstallDocsClaude: "Claude Code documentation",
      skillInstallUpdate: "To update, download the current ZIP and replace the folders for the skills you want to update. Save any local edits first. If a skill is missing, start a new session in the intended project.",
      skillInstallModels: "MODEL_GUIDE.md in each ZIP lists models for routine and more demanding tasks. Select the model in your own session.",
      skillCount_one: 'skill', skillCount_other: 'skills',

      developmentLog: 'Development Log',
      searchProjects: 'Project search', searchProjectsPlaceholder: 'Find a project…',
      searchProjectsLabel: 'Search by name, description or version', noMatchingProjects: 'No matching projects. Try another search.',
      developerTitle: 'Developer — Slipcast-Dev', developerMetaDescription: 'About the developer behind Slipcast-Dev.',
      bioIntro: 'Most of my projects start with the same thought: here I go doing this by hand again. That is where my apps, developer tools, and automations come from. My favorite moment is when a long chain of steps becomes one command.',
      bioAgents: 'I build AI agents as a small team. Each has a job: find sources, check a conclusion, or prepare the result. I define permissions, handoffs, and when to bring in a person up front.',
      bioApproach: 'Good software holds up when it changes hands. Someone else can run it, understand the result, and work out what happened if things go wrong. That is why I care about clear interfaces, readable code, and predictable recovery.',
      telegramContact: 'Message me on Telegram ↗',
      websitesTitle: 'Websites — Slipcast-Dev', websitesMetaDescription: 'Grizzly, Koto and VibeWave websites by Slipcast-Dev, with live previews.',
      websiteList: 'Slipcast-Dev websites', visitWebsite: 'Visit website ↗',
      grizzlyWebsiteDescription: 'The Grizzly website: a Markdown, text and source code reader and editor for macOS and Windows.',
      kotoWebsiteDescription: 'The Koto website: a native Mac translator for text, selections and screen regions.',
      vibewaveWebsiteDescription: 'The VibeWave website: a local macOS audio player with a Windows 95 look, equalizer, smart playlists and tag editing.',
      homeTitle: 'Personal Terminal — Slipcast-Dev', projectsTitle: 'Projects — Slipcast-Dev',
      homeDescription: 'Software, AI Agents, Skills',
      projectsDescription: 'Public Slipcast-dev projects: releases, names and descriptions from GitHub.',
      heading: 'Personal website — developer, applications, skills and agents', developer: 'Developer', projects: 'Applications', websites: 'Websites',
      terminalSummary: 'Decorative macOS, Linux and GitHub CLI command animation.',
      sections: 'Website sections', navigation: 'Website navigation', back: '← Back to terminal', backToTop: '↑ Back to top', terminal: '← Terminal',
      websitesDescription: 'A website portfolio section for design, development and links to published work.',
      // ID репозитория сохраняется при переименовании приложения.
      projectDescriptions: {
        1439219299: "A native macOS utility for global hotkeys that launch apps and open links. Available in English and Russian.",
        1428347734: "K530 Lighting controls the Redragon K530 RGB keyboard on macOS. Adjust lighting mode, brightness, speed and color from the menu bar.",
        1451826712: "A Windows 95–style audio player for macOS. Supports MP3, FLAC, Ogg Opus/Vorbis, AAC/M4A, WAV and AIFF, with a 10-band equalizer, ReplayGain, gapless playback and updates.",
        1428396071: "Koto is a macOS translator for text selections and text recognized in images. Supports Apple Translation, optional Qwen, Chrome and Safari.",
        1435902203: "Read and edit Markdown, text and source code with tags, English and Russian spell checking, syntax highlighting and in-app updates. Available as a native macOS app and a portable Windows build.",
      },
      projectList: 'Public Slipcast-dev projects', loadingProjects: 'Loading public projects…', projectsVisibilityUnavailable: 'Could not verify public projects on GitHub. The site will retry automatically.', loadingVersion: 'Loading version…',
      downloadmac: 'Download for macOS', downloadmacArm: 'Download for Apple Silicon Macs',
      downloadmacIntel: 'Download for Intel Macs', downloadwindows: 'Download for Windows',
      downloadwindowsArm: 'Download for Windows ARM64', downloadwindowsIntel: 'Download for Windows x64',
      downloadlinux: 'Download for Linux', downloadlinuxArm: 'Download for Linux ARM64',
      downloadlinuxIntel: 'Download for Linux x64',
      downloadios: 'Download for iOS (IPA)', downloadiosPhone: 'Download for iPhone (IPA)',
      downloadiosPad: 'Download for iPad (IPA)', unsignedIpa: 'Unsigned',
      noDescription: 'No description provided yet.', noRelease: 'No release', versionUnavailable: 'Version unavailable',
      emptyProjects: 'No public projects yet.', partialVersions: 'Projects loaded. Some versions are temporarily unavailable and will update automatically.',
      apiLimit: 'GitHub has temporarily limited requests. Updates will resume later.', apiUnavailable: 'GitHub is temporarily unavailable. Updates will retry automatically.',
      invalidProjects: 'GitHub returned an invalid project list.', tooManyProjects: 'The complete project list could not be loaded.', invalidReleases: 'Invalid release list.',
      timeout: 'GitHub did not respond in time. Updates will retry automatically.', offline: 'Could not connect to GitHub. Check your connection. Updates will retry automatically.'
    }
  };
  const valid = value => value === 'ru' || value === 'en';
  const query = new URL(location.href).searchParams.get('lang');
  let saved;
  try { saved = localStorage.getItem('slipcast-language'); } catch { /* Локальное хранилище может быть запрещено. */ }
  // Браузер предоставляет языковые предпочтения пользователя, а не прямой доступ к настройкам ОС.
  const preferred = (navigator.languages?.length ? navigator.languages : [navigator.language || 'en'])
    .map(value => value.toLowerCase().split('-')[0]).find(valid) || 'en';
  const englishPage = new URL(location.href).pathname.endsWith('/index-en.html');
  let language = valid(query) ? query : englishPage ? 'en' : valid(saved) ? saved : preferred;
  document.documentElement.lang = language;
  const t = key => strings[language][key] || strings.en[key] || key;
  function message(node, key) {
    if (key) node.dataset.i18n = key;
    else delete node.dataset.i18n;
    node.textContent = key ? t(key) : '';
  }
  function apply() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
    document.querySelectorAll('[data-i18n-label]').forEach(node => { node.setAttribute('aria-label', t(node.dataset.i18nLabel)); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(node => { node.setAttribute('placeholder', t(node.dataset.i18nPlaceholder)); });
    document.querySelectorAll('[data-i18n-content]').forEach(node => { node.content = t(node.dataset.i18nContent); });
    const page = document.body.dataset.page;
    document.title = t(page === 'mindnotes' ? 'mindnotesTitle' : page === 'skills-agents' ? 'skillsTitle' : page === 'developer' ? 'developerTitle' : page === 'websites' ? 'websitesTitle' : page === 'projects' ? 'projectsTitle' : 'homeTitle');
    document.querySelector('meta[name="description"]').content = t(page === 'mindnotes' ? 'mindnotesDescription' : page === 'skills-agents' ? 'skillsDescription' : page === 'developer' ? 'developerMetaDescription' : page === 'websites' ? 'websitesMetaDescription' : page === 'projects' ? 'projectsDescription' : 'homeDescription');
    document.querySelectorAll('[data-language]').forEach(button => {
      const active = button.dataset.language === language;
      button.setAttribute('aria-pressed', String(active));
    });
    // Параметр сохраняет язык между локальными файлами даже при изоляции хранилищ браузером.
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (!/^(index|index-ru|index-en|projects|websites|developer|mindnotes|skills-agents|ai-aggregator(?:-en)?)\.html(?:[?#]|$)/.test(href)) return;
      const url = new URL(href, location.href);
      if (location.protocol !== 'file:' && /\/index(?:-ru|-en)?\.html$/.test(url.pathname)) {
        url.pathname = url.pathname.replace(/index(?:-ru|-en)?\.html$/, language === 'en' ? 'index-en.html' : 'index-ru.html');
      }
      if (/\/ai-aggregator(?:-en)?\.html$/.test(url.pathname)) {
        url.pathname = url.pathname.replace(/ai-aggregator(?:-en)?\.html$/, language === 'en' ? 'ai-aggregator-en.html' : 'ai-aggregator.html');
        link.setAttribute('hreflang', language);
      }
      url.searchParams.set('lang', language);
      link.setAttribute('href', url.pathname.split('/').pop() + url.search + url.hash);
    });
  }
  function setLanguage(next) {
    if (!valid(next) || next === language) return;
    language = next;
    try { localStorage.setItem('slipcast-language', next); } catch { /* Ссылки с lang работают и без хранилища. */ }
    // Обновляем текущий URL без перезагрузки; file:// может запрещать History API.
    try {
      const url = new URL(location.href);
      if (location.protocol !== 'file:' && document.body.dataset.page === 'home') {
        url.pathname = url.pathname.replace(/(?:index(?:-ru|-en)?\.html)?$/, next === 'en' ? 'index-en.html' : 'index-ru.html');
      }
      url.searchParams.set('lang', next);
      history.replaceState(null, '', url.href);
    } catch { /* Текущая страница остаётся работоспособной без History API. */ }
    apply();
    document.dispatchEvent(new Event('languagechange'));
  }
  const projectDescription = id => strings[language].projectDescriptions[id];
  window.siteI18n = { t, message, projectDescription, get language() { return language; }, setLanguage };
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelectorAll('[data-language]').forEach(button => {
      button.addEventListener('click', () => setLanguage(button.dataset.language));
    });
  });
})();
