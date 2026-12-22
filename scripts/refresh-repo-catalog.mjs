// Формирует резервный каталог из общедоступных репозиториев без приватных полей.
import { readFile, writeFile } from 'node:fs/promises';

const owner = 'Slipcast-dev';
const excluded = new Set(['slipcast-dev/slipcast-dev', 'slipcast-dev/slipcast-dev.github.io']);
const output = process.argv[2] || 'repo-catalog.js';
const sourceFile = process.argv[3];

function publicRecord(repo) {
  if (repo.private !== false || repo.visibility !== 'public' ||
      repo.owner?.login?.toLowerCase() !== owner.toLowerCase() ||
      excluded.has(`${repo.owner.login}/${repo.name}`.toLowerCase())) return null;
  return {
    id: repo.id, name: repo.name, owner: { login: repo.owner.login },
    private: false, visibility: 'public',
    language: repo.language, description: repo.description,
    stargazers_count: repo.stargazers_count, forks_count: repo.forks_count,
    updated_at: repo.updated_at, topics: repo.topics || [],
  };
}

async function fetchRepos() {
  const repos = [];
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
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

const repos = sourceFile ? JSON.parse(await readFile(sourceFile, 'utf8')) : await fetchRepos();
if (!Array.isArray(repos)) throw new Error('Неверный каталог');
const records = repos.map(publicRecord).filter(Boolean);
const catalog = { generatedAt: Date.now(), repos: records };
await writeFile(output, `'use strict';\n// Автоматически сформированный публичный каталог GitHub.\nwindow.GALAXY_REPOSITORY_CATALOG = ${JSON.stringify(catalog, null, 2)};\n`, 'utf8');
console.log(`Публичных проектов: ${records.length}`);
