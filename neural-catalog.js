'use strict';

// Публичный каталог обновляется атомарно, а при недоступности GitHub сохраняет
// последний подтверждённый список. Запросы без авторизации не требуют токена.
(() => {
  const OWNER = 'Slipcast-dev';
  const STORAGE_KEY = 'neural.catalog.v3';
  const excluded = new Set(['slipcast-dev/slipcast-dev', 'slipcast-dev/slipcast-dev.github.io']);
  const INTERVAL = 75_000;
  const API_INTERVAL = 120_000;
  const RELEASE_INTERVAL = 120_000;
  const CACHE_INTERVAL = 300_000;
  let syncStarted = false;
  let syncTimer = null;
  let nextApiAt = 0;
  let metadataAt = 0;
  let snapshotAt = 0;
  let rows = [];
  let watchedId = null;
  const releaseRequests = new Set();
  const releaseAttempts = new Map();
  let rateLimitUntil = 0;
  let request = null;
  let notify = null;
  let cacheDirty = false;
  let cachePending = false;
  let lastCacheWrite = 0;

  function validDate(value) {
    return typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : null;
  }

  function releaseRecord(value) {
    if (value === null) return null;
    if (typeof value?.tag_name !== 'string' || !value.tag_name || !validDate(value.published_at)) return undefined;
    return typeof value.downloads === 'number' ? { tag_name: value.tag_name, published_at: value.published_at, downloads: value.downloads } : { tag_name: value.tag_name, published_at: value.published_at };
  }

  function translationsRecord(value, source) {
    if (!value || typeof value.source !== 'string' || value.source !== (source || '') ||
        typeof value.ru !== 'string' || typeof value.en !== 'string' ||
        !value.ru.trim() || !value.en.trim() || value.ru.length > 1500 || value.en.length > 1500) return undefined;
    return { source: value.source, ru: value.ru, en: value.en };
  }

  function publicRecord(repo) {
    if (!repo || repo.private !== false || repo.visibility !== 'public' ||
        typeof repo.owner?.login !== 'string' || repo.owner.login.toLowerCase() !== OWNER.toLowerCase() ||
        !Number.isSafeInteger(repo.id) || repo.id <= 0 ||
        typeof repo.name !== 'string' || !/^[\w.-]+$/.test(repo.name) ||
        repo.name === '.' || repo.name === '..' ||
        excluded.has(`${repo.owner.login}/${repo.name}`.toLowerCase())) return null;
    return {
      id: repo.id,
      name: repo.name,
      owner: { login: repo.owner.login },
      private: false,
      visibility: 'public',
      language: typeof repo.language === 'string' ? repo.language : null,
      description: typeof repo.description === 'string' ? repo.description : null,
      translations: translationsRecord(repo.translations,repo.description),
      icon: repo.icon === `assets/auto-icons/${repo.id}.png` ? repo.icon : undefined,
      icon_version: repo.icon === `assets/auto-icons/${repo.id}.png` && typeof repo.icon_version==='string' && /^[a-f0-9]{7,64}$/i.test(repo.icon_version) ? repo.icon_version : undefined,
      stargazers_count: Number.isSafeInteger(repo.stargazers_count) ? Math.max(0, repo.stargazers_count) : 0,
      forks_count: Number.isSafeInteger(repo.forks_count) ? Math.max(0, repo.forks_count) : 0,
      updated_at: validDate(repo.updated_at),
      pushed_at: validDate(repo.pushed_at),
      release: releaseRecord(repo.release),
      release_checked_at: Number.isFinite(repo.release_checked_at) ? repo.release_checked_at : 0,
      topics: Array.isArray(repo.topics) ? repo.topics.filter(topic => typeof topic === 'string') : [],
    };
  }

  function ignoredRecord(repo) {
    return repo && (repo.private === true || repo.visibility === 'private' ||
      repo.visibility === 'internal' || (typeof repo.owner?.login === 'string' &&
      typeof repo.name === 'string' && excluded.has(`${repo.owner.login}/${repo.name}`.toLowerCase())));
  }

  function validatePage(repos) {
    if (!Array.isArray(repos)) throw new Error('invalid catalog');
    const records = [];
    for (const repo of repos) {
      if (ignoredRecord(repo)) continue;
      const record = publicRecord(repo);
      // Не заменяем целый каталог частичным ответом или неожиданными данными.
      if (!record) throw new Error('invalid repository');
      records.push(record);
    }
    return records;
  }

  function normalize(repo) {
    const fullName = `${repo.owner.login}/${repo.name}`;
    const url = `https://github.com/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}`;
    const { release_checked_at, ...data } = repo;
    const dates = [repo.updated_at, repo.pushed_at, repo.release?.published_at].filter(Boolean);
    const updated = dates.length ? new Date(Math.max(...dates.map(Date.parse))).toISOString() : null;
    return {
      ...data,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updated,
      fullName,
      url,
      clone: `${url}.git`,
    };
  }

  function validatedCatalog(catalog) {
    if (!catalog || !Number.isFinite(catalog.generatedAt) || !Array.isArray(catalog.repos)) throw new Error('invalid catalog');
    const records = validatePage(catalog.repos);
    for (const repo of records) if (repo.release !== undefined && !repo.release_checked_at) repo.release_checked_at = catalog.generatedAt;
    return [...new Map(records.map(repo => [repo.id, repo])).values()];
  }

  function initial() {
    let cached = null;
    try { cached = JSON.parse(window.localStorage.getItem(STORAGE_KEY)); } catch { /* Хранилище может быть запрещено. */ }
    const catalogs = [window.NEURAL_REPOSITORY_CATALOG, cached]
      .filter(catalog => catalog && Number.isFinite(catalog.generatedAt) && Array.isArray(catalog.repos))
      .sort((a, b) => b.generatedAt - a.generatedAt);
    for (const catalog of catalogs) {
      try {
        rows = validatedCatalog(catalog);
        metadataAt = catalog.generatedAt;
        snapshotAt = Number.isFinite(catalog.snapshotAt) ? catalog.snapshotAt : catalog.generatedAt;
        if (catalog === cached) lastCacheWrite = Date.now();
        return rows.map(normalize);
      } catch { /* Используем следующий исправный каталог. */ }
    }
    return [];
  }

  // Сравниваем публичные данные, исключая техническое время проверки релиза.
  function sameRows(previous, next) {
    return previous.length === next.length && previous.every((repo, index) => {
      const candidate = next[index];
      return repo.id === candidate.id && repo.name === candidate.name &&
        repo.owner.login === candidate.owner.login && repo.language === candidate.language &&
        repo.description === candidate.description && repo.icon === candidate.icon && repo.icon_version === candidate.icon_version &&
        (repo.translations === candidate.translations || (repo.translations && candidate.translations &&
          repo.translations.source === candidate.translations.source && repo.translations.ru === candidate.translations.ru && repo.translations.en === candidate.translations.en)) && repo.stargazers_count === candidate.stargazers_count &&
        repo.forks_count === candidate.forks_count && repo.updated_at === candidate.updated_at &&
        repo.pushed_at === candidate.pushed_at &&
        (repo.release === candidate.release ||
          (repo.release && candidate.release && repo.release.tag_name === candidate.release.tag_name &&
            repo.release.published_at === candidate.release.published_at)) &&
        repo.topics.length === candidate.topics.length &&
        repo.topics.every((topic, i) => topic === candidate.topics[i]);
    });
  }

  function flushCache() {
    if (!cacheDirty) return;
    cacheDirty = false;
    lastCacheWrite = Date.now();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ generatedAt: metadataAt, snapshotAt, repos: rows }));
    } catch { /* Следующий запрос работает даже без локального хранилища. */ }
  }

  function scheduleCache() {
    if (document.hidden) {
      flushCache();
      return;
    }
    if (cachePending) return;
    cachePending = true;
    const write = () => {
      cachePending = false;
      flushCache();
    };
    // Сериализация и синхронная запись выполняются в свободное время.
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(write, { timeout: 2_000 });
    else setTimeout(write, 100);
  }

  function publish(records) {
    const changed = !sameRows(rows, records);
    rows = records;
    cacheDirty = true;
    // Свежие метки проверок сохраняем периодически и при выходе со страницы.
    if (changed || Date.now() - lastCacheWrite >= CACHE_INTERVAL) scheduleCache();
    if (changed && notify) notify(records.map(normalize));
  }

  function mergeRelease(record, candidate) {
    if (!candidate || candidate.release === undefined || candidate.release_checked_at <= record.release_checked_at) return record;
    return { ...record, release: candidate.release, release_checked_at: candidate.release_checked_at };
  }

  // Прямой ответ GitHub не содержит результатов сборки. Сохраняем их,
  // пока исходный текст не изменился; новый снимок Pages имеет приоритет.
  function mergeProject(record, candidate, preferCandidate = false) {
    const merged = mergeRelease(record, candidate);
    if (!candidate) return merged;
    const translated = translationsRecord(candidate.translations, record.description);
    const iconRecord = preferCandidate ? (candidate.icon ? candidate : record) : (record.icon ? record : candidate);
    const translations = preferCandidate ? translated ?? record.translations : record.translations ?? translated;
    return { ...merged, icon:iconRecord.icon, icon_version:iconRecord.icon_version, translations };
  }

  // Каталог Pages обновляется независимо от лимита прямых запросов GitHub.
  async function refreshSnapshot() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch('./repo-catalog.json', { cache: 'no-store', signal: controller.signal });
      if (!response.ok) return;
      const catalog = await response.json();
      if (catalog.generatedAt <= snapshotAt) return;
      const records = validatedCatalog(catalog);
      snapshotAt = catalog.generatedAt;
      const old = new Map(rows.map(repo => [repo.id, repo]));
      if (catalog.generatedAt > metadataAt) {
        metadataAt = catalog.generatedAt;
        publish(records.map(repo => mergeProject(repo, old.get(repo.id))));
      } else {
        const newer = new Map(records.map(repo => [repo.id, repo]));
        publish(rows.map(repo => mergeProject(repo, newer.get(repo.id), true)));
      }
    } catch { /* Сетевой сбой не заменяет последний подтверждённый каталог. */ }
    finally { clearTimeout(timeout); }
  }

  function schedule() {
    clearTimeout(syncTimer);
    syncTimer = null;
    if (syncStarted && !document.hidden) syncTimer = setTimeout(refresh, INTERVAL);
  }

  function handleError(response) {
    if ([403, 429].includes(response.status)) {
      const rawRetry = response.headers.get('retry-after');
      const retrySeconds = Number(rawRetry);
      const retryDate = Date.parse(rawRetry);
      const now = Date.now();
      const remaining = response.headers.get('x-ratelimit-remaining');
      const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
      const retryAt = retrySeconds > 0 ? now + retrySeconds * 1000 :
        Number.isFinite(retryDate) && retryDate > now ? retryDate : now + 60_000;
      rateLimitUntil = Math.max(rateLimitUntil, retryAt, remaining === '0' ? reset + 1000 : 0);
    }
    throw new Error(`GitHub HTTP ${response.status}`);
  }

  function nextInterval(response, pages) {
    let interval = Math.max(API_INTERVAL, pages * API_INTERVAL);
    const header = response.headers.get('x-ratelimit-remaining');
    const remaining = Number(header);
    const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
    if (header !== null && Number.isFinite(remaining) && reset > Date.now()) {
      const reserve = 5;
      interval = Math.max(interval, Math.ceil((reset - Date.now()) * pages / Math.max(1, remaining - reserve)));
      if (remaining < pages + reserve) interval = Math.max(interval, reset - Date.now() + 1000);
    }
    return interval;
  }

  async function refresh() {
    if (!syncStarted || document.hidden || request) return;
    const controller = new AbortController();
    request = controller;
    let timeout;
    let page = 1;
    let interval = API_INTERVAL;
    let apiAttempted = false;
    const records = new Map();
    try {
      // Pages и API не блокируют друг друга из-за исчерпанного лимита GitHub.
      await refreshSnapshot();
      if (Date.now() < Math.max(nextApiAt, rateLimitUntil)) return;
      apiAttempted = true;
      while (true) {
        const query = new URLSearchParams({ type: 'owner', sort: 'created', direction: 'asc', per_page: '100', page: String(page) });
        timeout = setTimeout(() => controller.abort(), 20_000);
        const response = await fetch(`https://api.github.com/users/${encodeURIComponent(OWNER)}/repos?${query}`, {
          headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', signal: controller.signal,
        });
        if (!response.ok) handleError(response);
        const data = await response.json();
        clearTimeout(timeout);
        for (const record of validatePage(data)) records.set(record.id, record);
        const link = response.headers.get('link');
        const hasNext = link !== null ? /;\s*rel="next"/.test(link) : data.length === 100;
        if (!hasNext) {
          interval = nextInterval(response, page);
          break;
        }
        page += 1;
      }
      if (controller.signal.aborted || request !== controller) return;
      const old = new Map(rows.map(repo => [repo.id, repo]));
      metadataAt = Date.now();
      publish([...records.values()].map(repo => mergeProject(repo, old.get(repo.id))));
    } catch {
      // Не публикуем частичный ответ или ошибку сети.
      interval = Math.max(interval, 90_000);
    } finally {
      clearTimeout(timeout);
      if (request === controller) {
        if (apiAttempted) nextApiAt = Date.now() + interval;
        request = null;
        schedule();
        void refreshRelease(watchedId);
      }
    }
  }

  // Отдельный запрос только для открытой карточки; все остальные версии приходят из Pages.
  async function refreshRelease(id) {
    if (id == null || document.hidden || Date.now() < rateLimitUntil || releaseRequests.has(id)) return;
    const repo = rows.find(row => row.id === id);
    if (!repo || Date.now() - Math.max(repo.release_checked_at, releaseAttempts.get(id) || 0) < RELEASE_INTERVAL) return;
    const started = Date.now();
    releaseRequests.add(id);
    releaseAttempts.set(id, started);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', signal: controller.signal,
      });
      let release = null;
      if (response.status !== 404) {
        if (!response.ok) handleError(response);
        release = releaseRecord(await response.json());
        if (!release) throw new Error('invalid release');
      }
      const current = rows.find(row => row.id === id && row.name === repo.name);
      if (!current || current.release_checked_at > started) return;
      publish(rows.map(row => row === current ? { ...row, release, release_checked_at: Date.now() } : row));
    } catch { /* На ошибке оставляем подтверждённую ранее версию. */ }
    finally { clearTimeout(timeout); releaseRequests.delete(id); }
  }

  function watchRelease(id) {
    watchedId = id;
    void refreshRelease(id);
  }

  function start(onUpdate) {
    if (syncStarted || typeof onUpdate !== 'function') return;
    notify = onUpdate;
    syncStarted = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(syncTimer);
        syncTimer = null;
        flushCache();
      } else {
        void refresh();
      }
    });
    if (typeof window.addEventListener === 'function') window.addEventListener('pagehide', flushCache);
    void refresh();
  }

  window.NeuralCatalog = Object.freeze({ initial, start, watchRelease });
})();
