'use strict';

import fs from 'node:fs';

const [indexPath, catalogPath, sitemapPath] = process.argv.slice(2);
if (!indexPath || !catalogPath || !sitemapPath) {
  console.error('Usage: node scripts/generate-seo.mjs <index.html> <repo-catalog.json> <sitemap.xml>');
  process.exit(1);
}

const SITE_URL = 'https://slipcast-dev.github.io/';
const PROFILE_URL = 'https://github.com/Slipcast-dev';
const TELEGRAM_URL = 'https://t.me/slipcast666';
const LITERATURE_URL = 'https://drive.google.com/drive/folders/1azdCqcm2XKQES92GidY0wUcgxyknrIlZ';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

const rawCatalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const catalogList = Array.isArray(rawCatalog) ? rawCatalog : (Array.isArray(rawCatalog?.repos) ? rawCatalog.repos : []);
const repos = catalogList.filter(r => r && typeof r.name === 'string' && r.private !== true);

const today = new Date().toISOString().slice(0, 10);
const latestPush = repos
  .map(r => r.pushed_at || r.updated_at || '')
  .filter(d => /^\d{4}-\d{2}-\d{2}/.test(d))
  .sort()
  .pop();
const lastmod = latestPush ? latestPush.slice(0, 10) : today;

// 1. Generate sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
fs.writeFileSync(sitemapPath, sitemapXml, 'utf8');

// 2. Build JSON-LD (@graph: Person + WebSite + ItemList of SoftwareSourceCode)
const itemListElements = repos.map((repo, idx) => {
  const repoUrl = `https://github.com/Slipcast-dev/${encodeURIComponent(repo.name)}`;
  const desc = repo.translations?.ru || repo.description || repo.translations?.en || '';
  const item = {
    '@type': 'SoftwareSourceCode',
    name: repo.name,
    url: repoUrl,
    codeRepository: repoUrl,
    author: { '@id': `${SITE_URL}#person` },
  };
  if (desc) item.description = desc;
  if (repo.language) item.programmingLanguage = repo.language;
  if (repo.updated_at) item.dateModified = repo.updated_at;
  return {
    '@type': 'ListItem',
    position: idx + 1,
    item,
  };
});

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}#person`,
      name: 'Александр (Slipcast-dev)',
      alternateName: 'Slipcast-dev',
      url: SITE_URL,
      image: `${SITE_URL}assets/neural-social.png`,
      jobTitle: 'Разработчик · Open-source & AI Automation Engineer',
      description: 'Разработчик приложений для macOS и iOS, AI-агентов, инструментов автоматизации и open-source проектов на JavaScript, Python, Swift и C++.',
      knowsAbout: ['JavaScript', 'Python', 'Swift', 'SwiftUI', 'C++', 'HTML5 Canvas', 'AI Agents', 'MCP', 'macOS Automation', 'Git'],
      sameAs: [PROFILE_URL, TELEGRAM_URL],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}#website`,
      url: SITE_URL,
      name: 'Slipcast-dev — Портфолио разработчика',
      alternateName: 'Нейронная сеть разработчика · Slipcast-dev',
      description: 'Интерактивное 3D-портфолио разработчика Slipcast-dev: open-source приложения для macOS и iOS, AI-агенты, утилиты и автоматизация.',
      inLanguage: ['ru-RU', 'en-US'],
      author: { '@id': `${SITE_URL}#person` },
    },
    {
      '@type': 'ItemList',
      '@id': `${SITE_URL}#projects`,
      name: 'Open-source проекты Slipcast-dev',
      numberOfItems: itemListElements.length,
      itemListElement: itemListElements,
    },
  ],
};

const jsonLdBlock = `<!-- SEO-JSONLD-START -->\n<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>\n<!-- SEO-JSONLD-END -->`;

// 3. Build semantic .sr-only HTML block for crawlers & screen readers
const repoItemsHtml = repos.map(repo => {
  const repoUrl = `https://github.com/Slipcast-dev/${encodeURIComponent(repo.name)}`;
  const desc = repo.translations?.ru || repo.description || '';
  const lang = repo.language ? ` (${escapeHtml(repo.language)})` : '';
  return `      <li><a href="${repoUrl}">${escapeHtml(repo.name)}</a>${lang}${desc ? ' — ' + escapeHtml(desc) : ''}</li>`;
}).join('\n');

const seoHtmlBlock = `<!-- SEO-CONTENT-START -->
<section class="sr-only" aria-label="Портфолио разработчика Slipcast-dev">
  <h1>Slipcast-dev — портфолио разработчика: AI-агенты, автоматизация и open-source приложения</h1>
  <p>Александр (Slipcast-dev) — разработчик приложений для macOS и iOS, AI-агентов, инструментов автоматизации и open-source проектов. Стек: JavaScript, Python, Swift, C++, HTML5 Canvas, Git.</p>
  <h2>Публичные проекты</h2>
  <ul>
${repoItemsHtml}
  </ul>
  <nav aria-label="Ссылки разработчика">
    <a href="${PROFILE_URL}">GitHub Slipcast-dev</a>
    <a href="${TELEGRAM_URL}">Telegram @slipcast666</a>
    <a href="${LITERATURE_URL}">Хранилище — Литература на Google Диске</a>
  </nav>
</section>
<!-- SEO-CONTENT-END -->`;

let html = fs.readFileSync(indexPath, 'utf8');
const jsonLdRe = /<!-- SEO-JSONLD-START -->[\s\S]*?<!-- SEO-JSONLD-END -->/;
const contentRe = /<!-- SEO-CONTENT-START -->[\s\S]*?<!-- SEO-CONTENT-END -->/;

if (!jsonLdRe.test(html) || !contentRe.test(html)) {
  throw new Error('Missing SEO markers in index.html');
}

html = html.replace(jsonLdRe, jsonLdBlock).replace(contentRe, seoHtmlBlock);
fs.writeFileSync(indexPath, html, 'utf8');
