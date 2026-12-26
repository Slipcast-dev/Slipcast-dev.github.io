'use strict';

// Актуальные описания публичных проектов Slipcast-dev из README и переводов прежнего сайта.
const REPOSITORY_DESCRIPTIONS = Object.freeze({
  1428347734: {
    source: 'K530 Lighting — управление подсветкой Redragon K530 RGB на macOS (Intel и Apple Silicon): режим, яркость, скорость, цвет из строки меню',
    ru: 'K530 Lighting управляет подсветкой клавиатуры Redragon K530 RGB в macOS. Режим, яркость, скорость и цвет настраиваются из строки меню. Поддерживаются Intel и Apple Silicon.',
    en: 'K530 Lighting controls the Redragon K530 RGB keyboard on macOS. Adjust lighting mode, brightness, speed and color from the menu bar. Supports Intel and Apple Silicon.',
  },
  1428396071: {
    source: 'Koto · Slipcast-Dev — переводчик macOS / native macOS translator. Selection, OCR, Apple Translation & optional Qwen, Chrome & Safari. RU/EN docs. Apple Silicon alpha.',
    ru: 'Koto — нативный переводчик для macOS. Переводит выделенный текст и распознаёт текст на изображениях. Поддерживает Apple Translation, опциональный Qwen, Chrome и Safari.',
    en: 'Koto is a native macOS translator for selected text and text recognized in images. Supports Apple Translation, optional Qwen, Chrome and Safari.',
  },
  1435902203: {
    source: 'Fast, calm reader and editor for Markdown, text and source code — tags, wikilinks, full-text search, syntax highlighting; native macOS app, portable Windows & Linux builds',
    ru: 'Grizzly — быстрый просмотр и редактирование Markdown, текста и исходного кода с тегами, вики-ссылками, полнотекстовым поиском и подсветкой синтаксиса. Нативное приложение для macOS, портативные сборки для Windows и Linux.',
    en: 'Grizzly is a fast, calm reader and editor for Markdown, plain text and source code, with tags, wikilinks, full-text search and syntax highlighting. A native macOS app, with portable Windows and Linux builds.',
  },
  1439219299: {
    source: 'Native macOS hotkey utility: launch apps and open links with global keyboard shortcuts. Swift + AppKit, Russian and English UI.',
    ru: 'Dragon Macros — нативная утилита глобальных горячих клавиш для macOS. Запускает приложения и открывает ссылки. Интерфейс на русском и английском.',
    en: 'Dragon Macros is a native macOS utility for global hotkeys that launch apps and open links. Available in English and Russian.',
  },
  1451826712: {
    source: 'Ретро-аудиоплеер для macOS в стиле Windows 95: MP3, FLAC, Ogg Opus/Vorbis, AAC/M4A, WAV, AIFF · Retro Windows 95–style audio player for macOS. Apple Silicon + Intel, 10-band EQ, ReplayGain, gapless, RU/EN, auto-update.',
    ru: 'VibeWave — лёгкий локальный аудиоплеер для macOS в стиле Windows 95. Поддерживает MP3, FLAC, Ogg Opus/Vorbis, AAC/M4A, WAV и AIFF, десятиполосный эквалайзер, ReplayGain, воспроизведение без пауз и автообновление. Русский и английский интерфейс, Intel и Apple Silicon.',
    en: 'VibeWave is a lightweight local audio player for macOS with a Windows 95-style interface. Supports MP3, FLAC, Ogg Opus/Vorbis, AAC/M4A, WAV and AIFF, a 10-band equalizer, ReplayGain, gapless playback and automatic updates. Russian and English UI, Intel and Apple Silicon.',
  },
  1461694197: {
    source: 'MindNotes — personal local knowledge base for Mac, iPad and iPhone + plugins: MindNotes Web Clipper, MindNotes GitHub, MindNotes Agents. Downloads for Apple silicon macOS 15+, iPadOS 18+ and iOS 26+',
    ru: 'MindNotes — персональная локальная база знаний для Mac, iPad и iPhone: страницы, блочный редактор, поиск, ссылки и базы данных. Плагины MindNotes Web Clipper, MindNotes GitHub и MindNotes Agents.',
    en: 'MindNotes is a personal, local knowledge base for Mac, iPad and iPhone: pages, a block editor, search, links and databases. Includes MindNotes Web Clipper, MindNotes GitHub and MindNotes Agents plugins.',
  },
  1479942732: {
    source: 'Приложение для скачивания видео и аудио с YouTube, Instagram, TikTok, X, Threads и других платформ.',
    ru: 'HYDRA — настольное приложение и CLI/TUI для скачивания видео и аудио с YouTube, X, Instagram, Threads, TikTok и более 1800 сайтов. CLI/TUI доступен для macOS, Windows и Linux.',
    en: 'HYDRA is a desktop app and CLI/TUI for downloading video and audio from YouTube, X, Instagram, Threads, TikTok and over 1,800 sites. CLI/TUI is available for macOS, Windows and Linux.',
  },
  1490513068: {
    source: 'Digital Veterinary Pet Passport for iPhone 12+ (SwiftUI, offline-first, unsigned IPA for free sideloading) | Электронный ветпаспорт питомца',
    ru: 'VetPassport — электронный ветеринарный паспорт для iPhone 12+. Офлайн-приложение для владельцев собак и кошек: прививки, лекарства, обработки от паразитов, визиты к ветеринару, фотографии и напоминания.',
    en: 'VetPassport is a digital veterinary pet passport for iPhone 12+. An offline app for dog and cat owners to record vaccinations, medication, parasite treatments, vet visits, photos and reminders.',
  },
  1508975382: {
    source: 'Minimalist native BitTorrent client for iPadOS (SwiftUI + Rust librqbit)',
    ru: 'MyTorrent — минималистичный нативный BitTorrent-клиент для iPadOS на SwiftUI и Rust (librqbit).',
    en: 'MyTorrent is a minimalist native BitTorrent client for iPadOS, built with SwiftUI and Rust (librqbit).',
  },
});

/** Разбирает двуязычное поле About: RU: текст | EN: text. Поддерживает порядок EN/RU и метки в квадратных скобках. */
function parseRepositoryDescription(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) return {};
  const marker = /(?:^|[|;·\n]\s*|\s+(?=\[))(?:\[(ru|en|русский|english)\]\s*:?|\b(ru|en|english)\s*:|(?:русский)\s*:)\s*/giu;
  const matches = [...text.matchAll(marker)];
  if (!matches.length || matches[0].index !== 0) return {};
  const result = {};
  matches.forEach((match, index) => {
    const label = (match[1] || match[2] || 'ru').toLowerCase();
    const lang = label === 'ru' || label === 'русский' ? 'ru' : 'en';
    const end = matches[index + 1]?.index ?? text.length;
    const description = text.slice(match.index + match[0].length, end).trim();
    if (description) result[lang] = description;
  });
  return result;
}

/** Возвращает описание на языке интерфейса. Явные локализованные описания GitHub имеют приоритет. */
function getRepoDescription(repo, language) {
  const lang = String(language).toLowerCase().startsWith('ru') ? 'ru' : 'en';
  const raw = typeof repo?.description === 'string' ? repo.description.trim() : '';
  const localized = parseRepositoryDescription(raw);
  if (localized[lang]) return localized[lang];
  const known = REPOSITORY_DESCRIPTIONS[repo?.id];
  const normalize = (text) => text.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (known?.[lang] && normalize(raw) === normalize(known.source)) return known[lang];
  const translated=repo?.translations;
  if (translated?.[lang] && typeof translated.source==='string' && normalize(translated.source)===normalize(raw)) return translated[lang];
  const missing = lang === 'ru' ? 'Перевод готовится автоматически.' : 'Translation is being prepared automatically.';
  if (Object.keys(localized).length) return missing;
  if (!raw) return lang === 'ru' ? 'Описание отсутствует.' : 'No description available.';
  // Для одиночного текста показываем только вариант, язык которого можно определить.
  if (/\p{Script=Cyrillic}/u.test(raw)) return lang === 'ru' ? raw : missing;
  if (/\p{Script=Latin}/u.test(raw)) return lang === 'en' ? raw : missing;
  return raw;
}
