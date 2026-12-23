// Поиск иконок только в публичных репозиториях владельца. Файлы проекта не исполняются.
import { readFile, writeFile, mkdir, rename, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const OWNER = 'Slipcast-dev';
const PAGE_ORIGIN = 'https://slipcast-dev.github.io';
const MANUAL_IDS = new Set([1428347734,1428396071,1435902203,1439219299,1451826712,1461694197,1479942732,1490513068,1508975382]);
const EXCLUDED = new Set(['slipcast-dev', 'slipcast-dev.github.io']);
const MAX_ICON_BYTES = 8 * 1024 * 1024;
const MAX_API_BYTES = 16 * 1024 * 1024;
const CONVERTER = fileURLToPath(new URL('./convert-project-icon.py', import.meta.url));

function publicRepo(repo) {
  return repo?.private === false && repo.visibility === 'public' &&
    repo.owner?.login?.toLowerCase() === OWNER.toLowerCase() &&
    Number.isSafeInteger(repo.id) && repo.id > 0 &&
    typeof repo.name === 'string' && /^[\w.-]+$/.test(repo.name) &&
    !['.', '..'].includes(repo.name) && !EXCLUDED.has(repo.name.toLowerCase());
}

// Получаем только ограниченный объём данных, даже если сервер не прислал Content-Length.
async function boundedBody(response, limit) {
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const declared = Number(response.headers.get('content-length'));
  if (declared > limit) {
    await response.body?.cancel();
    throw new Error('Превышен лимит размера ответа');
  }
  const chunks = [];
  let length = 0;
  const reader = response.body.getReader();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {
        await reader.cancel();
        throw new Error('Превышен лимит размера ответа');
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks);
}

async function api(fetchImpl, path) {
  const url = `https://api.github.com${path}`;
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const options = { headers, redirect: 'error', signal: AbortSignal.timeout(12_000) };
  let response = await fetchImpl(url, options);
  if (response.status === 404 && headers.Authorization) {
    await response.body?.cancel();
    response = await fetchImpl(url, { ...options, headers: { Accept: headers.Accept } });
  }
  return JSON.parse(await boundedBody(response, MAX_API_BYTES));
}

export function iconCandidates(tree) {
  return (Array.isArray(tree) ? tree : []).flatMap(entry => {
    if (entry.type !== 'blob' || !/^[a-f0-9]{40}$/i.test(entry.sha) ||
        !Number.isSafeInteger(entry.size) || entry.size <= 0 || entry.size > MAX_ICON_BYTES ||
        typeof entry.path !== 'string' || entry.path.length > 1024) return [];
    const path = entry.path.toLowerCase();
    if (!/\.(png|jpe?g|webp|ico|icns)$/.test(path) ||
        /(?:^|\/)(?:node_modules|vendor|tests?|fixtures?|screenshots?|examples?|\.git)(?:\/|$)/.test(path)) return [];
    const name = path.split('/').at(-1);
    let score = 0;
    if (path.includes('.appiconset/')) score = 100;
    else if (/^(?:app[-_]?icon|application[-_]?icon|app[-_]?logo)(?:[-_@.\d]|$)/.test(name)) score = 85;
    else if (/^(?:icon|logo|favicon)(?:[-_@.\d]|$)/.test(name)) score = 60;
    else if (/(?:^|[-_.])(?:appicon|logo)(?:[-_.]|$)/.test(name)) score = 45;
    if (!score) return [];
    const dimension = Number(name.match(/(?:^|\D)(192|256|512|1024|128|180)(?:\D|$)/)?.[1] || 0);
    if (dimension >= 192) score += 12;
    else if (dimension >= 128) score += 8;
    if (path.endsWith('.png')) score += 5;
    if (entry.size < 1024) score -= 20;
    return [{ ...entry, score }];
  }).sort((a, b) => b.score - a.score || a.path.localeCompare(b.path)).slice(0, 5);
}

async function rasterize(bytes, destination) {
  await mkdir(dirname(destination), { recursive: true });
  const temporary = `${destination}.tmp`;
  try {
    const result = spawnSync(process.env.PYTHON || 'python3', [CONVERTER, temporary], {
      input: bytes, timeout: 12_000, maxBuffer: 64 * 1024, env: { ...process.env, GITHUB_TOKEN: '' },
    });
    if (result.status !== 0) throw new Error('Формат иконки не поддерживается');
    await rename(temporary, destination);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function discover(repo, destination, fetchImpl) {
  const base = `/repos/${OWNER}/${encodeURIComponent(repo.name)}`;
  const meta = await api(fetchImpl, base);
  if (!publicRepo(meta) || meta.id !== repo.id || typeof meta.default_branch !== 'string' || !meta.default_branch) return false;
  // Скачиваем по SHA blob, а не по управляемому репозиторием URL/имени файла.
  const data = await api(fetchImpl, `${base}/git/trees/${encodeURIComponent(meta.default_branch)}?recursive=1`);
  for (const candidate of iconCandidates(data.tree)) {
    try {
      const blob = await api(fetchImpl, `${base}/git/blobs/${candidate.sha}`);
      if (blob.encoding !== 'base64' || typeof blob.content !== 'string' || blob.content.length > MAX_API_BYTES) continue;
      const bytes = Buffer.from(blob.content, 'base64');
      if (bytes.length !== candidate.size || bytes.length > MAX_ICON_BYTES) continue;
      await rasterize(bytes, destination);
      return true;
    } catch {
      // Сломанная или неподдерживаемая картинка не мешает попробовать следующую.
    }
  }
  return false;
}

async function restorePrevious(repo, previous, icon, destination, fetchImpl) {
  if (!publicRepo(previous) || previous.id !== repo.id || previous.name !== repo.name ||
      previous.icon !== icon || previous.icon_pushed_at !== repo.pushed_at) return false;
  try {
    const response = await fetchImpl(`${PAGE_ORIGIN}/${icon}`, { redirect: 'error', signal: AbortSignal.timeout(12_000) });
    await rasterize(await boundedBody(response, 512 * 1024), destination);
    return true;
  } catch {
    return false;
  }
}

export async function enrichProjectIcons(catalogPath, previousPath, fetchImpl = fetch) {
  const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
  let previous = [];
  if (previousPath) {
    try { previous = JSON.parse(await readFile(previousPath, 'utf8')).repos || []; } catch { /* Каталог может ещё отсутствовать. */ }
  }
  const old = new Map(Array.isArray(previous) ? previous.map(repo => [repo?.id, repo]) : []);
  const deadline = Date.now() + 100_000;
  for (const repo of catalog.repos) {
    if (!publicRepo(repo) || MANUAL_IDS.has(repo.id)) continue;
    delete repo.icon;
    delete repo.icon_pushed_at;
    delete repo.icon_version;
    if (Date.now() > deadline) continue;
    const icon = `assets/auto-icons/${repo.id}.png`;
    const destination = resolve(dirname(catalogPath), icon);
    try {
      const previousRepo = old.get(repo.id);
      const reused = await restorePrevious(repo, previousRepo, icon, destination, fetchImpl);
      if (reused || await discover(repo, destination, fetchImpl)) {
        repo.icon = icon;
        repo.icon_pushed_at = repo.pushed_at;
        repo.icon_version = reused && typeof previousRepo.icon_version === 'string' && /^[a-f0-9]{7,64}$/i.test(previousRepo.icon_version)
          ? previousRepo.icon_version
          : createHash('sha256').update(await readFile(destination)).digest('hex');
      }
    } catch {
      console.warn(`Не удалось получить иконку ${repo.name}; повтор при следующем обновлении.`);
    }
  }
  await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('Укажите JSON каталога');
  await enrichProjectIcons(process.argv[2], process.argv[3]);
}
