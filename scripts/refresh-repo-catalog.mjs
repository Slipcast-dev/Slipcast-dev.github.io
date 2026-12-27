// Формирует резервный каталог из общедоступных репозиториев без приватных полей.
import { readFile, writeFile } from 'node:fs/promises';

const owner = 'Slipcast-dev';
const excluded = new Set(['slipcast-dev/slipcast-dev', 'slipcast-dev/slipcast-dev.github.io']);
const output = process.argv[2] || 'repo-catalog.js';
const sourceFile = process.argv[3];
const jsonOutput = output.endsWith('.js') ? `${output.slice(0, -3)}.json` : `${output}.json`;
const headers = { Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

function releaseRecord(release) {
  if (release === null || release === undefined) return release;
  if (typeof release.tag_name !== 'string' || !release.tag_name.trim() ||
      typeof release.published_at !== 'string' || !Number.isFinite(Date.parse(release.published_at)) ||
      release.draft === true || release.prerelease === true) throw new Error('Неверный ответ GitHub Releases API');
  const downloads = Array.isArray(release.assets) ? release.assets.reduce((s, a) => s + (Number(a.download_count) || 0), 0) : (Number(release.downloads) || 0);
  return { tag_name: release.tag_name, published_at: release.published_at, downloads };
}

function publicRecord(repo) {
  if (repo.private !== false || repo.visibility !== 'public' ||
      repo.owner?.login?.toLowerCase() !== owner.toLowerCase() ||
      excluded.has(`${repo.owner.login}/${repo.name}`.toLowerCase())) return null;
  return {
    id: repo.id, name: repo.name, owner: { login: repo.owner.login },
    private: false, visibility: 'public',
    language: repo.language, description: repo.description,
    stargazers_count: repo.stargazers_count, forks_count: repo.forks_count,
    updated_at: repo.updated_at, pushed_at: repo.pushed_at, topics: repo.topics || [],
    release: sourceFile ? releaseRecord(repo.release) : undefined,
  };
}

async function fetchRepos() {
  const repos = [];
  for (let page = 1; ; page++) {
    const query = new URLSearchParams({ type: 'owner', sort: 'created', direction: 'asc', per_page: '100', page: String(page) });
    const response = await fetch(`https://api.github.com/users/${owner}/repos?${query}`, {
      headers, signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`GitHub API: HTTP ${response.status}`);
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error('Неверный ответ GitHub API');
    repos.push(...batch);
    if (batch.length < 100) return repos;
  }
}

// Релизы запрашиваются только для уже отфильтрованных публичных репозиториев.
// Ошибка сети и лимит API не означают, что у проекта нет релизов.
async function fetchLatestRelease(repo) {
  const url = `https://api.github.com/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/releases/latest`;
  let response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
  // Токен Pages может быть ограничен текущим репозиторием. Проверяем 404
  // публичным запросом прежде, чем объявлять отсутствие релиза.
  if (response.status === 404 && headers.Authorization) {
    response = await fetch(url, { headers: { Accept: headers.Accept }, signal: AbortSignal.timeout(20_000) });
  }
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub Releases API: ${repo.name}, HTTP ${response.status}`);
  const release = releaseRecord(await response.json());
  if (!release) throw new Error(`Неверный релиз GitHub: ${repo.name}`);
  return release;
}

const repos = sourceFile ? JSON.parse(await readFile(sourceFile, 'utf8')) : await fetchRepos();
if (!Array.isArray(repos)) throw new Error('Неверный каталог');
const records = repos.map(publicRecord).filter(Boolean);
if (!sourceFile) {
  for (const repo of records) repo.release = await fetchLatestRelease(repo);
}
const catalog = { generatedAt: Date.now(), repos: records };
const json = JSON.stringify(catalog, null, 2);
await writeFile(output, `'use strict';\n// Автоматически сформированный публичный каталог GitHub.\nwindow.NEURAL_REPOSITORY_CATALOG = ${json};\n`, 'utf8');
await writeFile(jsonOutput, `${json}\n`, 'utf8');
console.log(`Публичных проектов: ${records.length}`);
