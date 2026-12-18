import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildEnglishAggregator } from './localize-aggregator.mjs';
const source = fileURLToPath(new URL('../site/', import.meta.url));
// Скрытые разделы можно собрать локально в отдельную папку для проверки.
const preview = process.argv.includes('--with-hidden-sections');
const destination = fileURLToPath(new URL(preview ? '../dist-preview/' : '../dist/', import.meta.url));
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
// В публичную сборку не попадают скрытые страницы и связанные с ними данные.
const hiddenPages = ['skills-agents.html', 'ai-aggregator.html', 'ai-aggregator-en.html'];
const sourceOnly = new Set([
  'websites.html', 'downloads/codex-skills.zip', 'downloads/claude-skills.zip',
  ...(!preview ? [...hiddenPages, 'downloads', 'skills-index.json', 'skills-search.js'] : [])
].map(path => source + path));
await cp(source, destination, {
  recursive: true,
  filter: path => !sourceOnly.has(path)
});
// Роботы превью не выполняют JS и не различают язык по query-параметру на GitHub Pages.
// Отдельный HTML даёт английское описание непосредственно в HTTP-ответе.
let russianHome = await readFile(`${destination}/index.html`, 'utf8');
if (!preview) {
  russianHome = russianHome
    .replace('class="navigation"', 'class="navigation navigation-compact"')
    .replace(/^ +<a class="nav-button"[^\n]*data-i18n="(?:skillsTitleLabel|aiAggregator)"[^\n]*<\/a>\n/gm, '');
  await writeFile(destination + 'index.html', russianHome);
  const sitemap = await readFile(destination + 'sitemap.xml', 'utf8');
  await writeFile(destination + 'sitemap.xml', hiddenPages.reduce(
    (xml, page) => xml.replaceAll(`<url><loc>https://slipcast-dev.github.io/${page}</loc></url>`, ''), sitemap));
}
const englishHome = russianHome
  .replace('<html lang="ru">', '<html lang="en">')
  .replaceAll('Программное обеспечение, ИИ Агенты, Скилы', 'Software, AI Agents, Skills')
  .replaceAll('Личный терминал — Slipcast-Dev', 'Personal Terminal — Slipcast-Dev')
  .replace('href="ai-aggregator.html" data-i18n="aiAggregator" hreflang="ru">AI-Агрегатор', 'href="ai-aggregator-en.html?lang=en" data-i18n="aiAggregator" hreflang="en">AI Aggregator')
  .replace('<title>Личный терминал</title>', '<title>Personal Terminal — Slipcast-Dev</title>')
  .replace('<link rel="canonical" href="https://slipcast-dev.github.io/">', '<link rel="canonical" href="https://slipcast-dev.github.io/index-en.html">')
  .replace('<meta property="og:url" content="https://slipcast-dev.github.io/">', '<meta property="og:url" content="https://slipcast-dev.github.io/index-en.html">')
  .replace('property="og:locale" content="ru_RU"', 'property="og:locale" content="en_US"')
  .replace('property="og:locale:alternate" content="en_US"', 'property="og:locale:alternate" content="ru_RU"');
await writeFile(`${destination}/index-en.html`, englishHome);
// Новый постоянный адрес RU имеет собственный og:url и не использует идентичность старого сайта.
const russianShareHome = russianHome
  .replace('<link rel="canonical" href="https://slipcast-dev.github.io/">', '<link rel="canonical" href="https://slipcast-dev.github.io/index-ru.html">')
  .replace('<meta property="og:url" content="https://slipcast-dev.github.io/">', '<meta property="og:url" content="https://slipcast-dev.github.io/index-ru.html">');
await writeFile(`${destination}/index-ru.html`, russianShareHome);
if (preview) {
  const russianAggregator = await readFile(destination + 'ai-aggregator.html', 'utf8');
  const englishAggregator = await buildEnglishAggregator(russianAggregator);
  await writeFile(destination + 'ai-aggregator-en.html', englishAggregator);
}
for (const entry of await readdir(destination, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
  const path = `${destination}/${entry.name}`;
  let html = await readFile(path, 'utf8');
  // Изменённый общий JS получает новый адрес, чтобы старый кеш не ломал новые страницы.
  for (const name of ['i18n.js', 'projects-api.js', ...(preview ? ['skills-search.js'] : [])]) {
    const version = createHash('sha256').update(await readFile(destination + name)).digest('hex').slice(0, 12);
    html = html.replaceAll(`src="${name}"`, `src="${name}?v=${version}"`);
  }
  if (entry.name === 'mindnotes.html') {
    const version = createHash('sha256').update(await readFile(destination + 'mindnotes-releases.js')).digest('hex').slice(0, 12);
    html = html.replace('./mindnotes-releases.js"', './mindnotes-releases.js?v=' + version + '"');
  }
  if (entry.name === 'skills-agents.html') {
    const indexHash = createHash('sha256').update(await readFile(destination + 'skills-index.json')).digest('hex').slice(0, 12);
    html = html.replace('data-index="skills-index.json"', `data-index="skills-index.json?v=${indexHash}"`);
  }
  // Разрешены только локальные JS-файлы и точные хеши встроенных сценариев этой сборки.
  const hashes = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
    .filter(match => match[1].trim())
    .map(match => `'sha256-${createHash('sha256').update(match[1]).digest('base64')}'`);
  const policy = ["default-src 'self'", `script-src 'self' ${hashes.join(' ')}`, "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:", (['projects.html', 'mindnotes.html'].includes(entry.name) ? "connect-src 'self' https://api.github.com" : "connect-src 'self'"), 'frame-src https://slipcast-dev.github.io',
    "object-src 'none'", "base-uri 'none'", "form-action 'none'"].join('; ');
  html = html.replace('<head>', `<head>\n  <meta http-equiv="Content-Security-Policy" content="${policy}">`);
  await writeFile(path, html);
}
await writeFile(`${destination}/.nojekyll`, '');
console.log(preview ? 'Local preview built in dist-preview/.' : 'Public site built in dist/.');
