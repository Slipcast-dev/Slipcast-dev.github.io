'use strict';

// Публичный каталог обновляется атомарно, а при недоступности GitHub сохраняет
// последний подтверждённый список. Запросы без авторизации не требуют токена.
(() => {
  const OWNER = 'Slipcast-dev';
  const STORAGE_KEY = 'neural.catalog.v1';
  const excluded = new Set(['slipcast-dev/slipcast-dev', 'slipcast-dev/slipcast-dev.github.io']);
  const INTERVAL = 75_000;
  let syncStarted = false;
  let syncTimer = null;
  let nextSyncAt = 0;
  let rateLimitUntil = 0;
  let request = null;
  let notify = null;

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
      stargazers_count: Number.isSafeInteger(repo.stargazers_count) ? Math.max(0, repo.stargazers_count) : 0,
      forks_count: Number.isSafeInteger(repo.forks_count) ? Math.max(0, repo.forks_count) : 0,
      updated_at: typeof repo.updated_at === 'string' && Number.isFinite(Date.parse(repo.updated_at)) ? repo.updated_at : null,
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
    return {
      ...repo,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updated: repo.updated_at,
      fullName,
      url,
      clone: `${url}.git`,
    };
  }

  function initial() {
    let cached = null;
    try { cached = JSON.parse(window.localStorage.getItem(STORAGE_KEY)); } catch { /* Хранилище может быть запрещено. */ }
    const catalogs = [window.NEURAL_REPOSITORY_CATALOG, cached]
      .filter(catalog => catalog && Number.isFinite(catalog.generatedAt) && Array.isArray(catalog.repos))
      .sort((a, b) => b.generatedAt - a.generatedAt);
    for (const catalog of catalogs) {
      try {
        const unique = new Map(validatePage(catalog.repos).map(repo => [repo.id, repo]));
        return [...unique.values()].map(normalize);
      } catch { /* Используем следующий исправный каталог. */ }
    }
    return [];
  }

  function save(records) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ generatedAt: Date.now(), repos: records }));
    } catch { /* Следующий запрос работает даже без локального хранилища. */ }
  }

  function schedule(delay) {
    clearTimeout(syncTimer);
    syncTimer = null;
    nextSyncAt = Math.max(Date.now() + delay, rateLimitUntil);
    if (syncStarted && !document.hidden) {
      syncTimer = setTimeout(refresh, Math.max(0, nextSyncAt - Date.now()));
    }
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
    let interval = Math.max(INTERVAL, pages * INTERVAL);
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
    if (Date.now() < nextSyncAt) {
      schedule(nextSyncAt - Date.now());
      return;
    }

    const controller = new AbortController();
    request = controller;
    let timeout;
    let page = 1;
    let interval = INTERVAL;
    const records = new Map();
    try {
      while (true) {
        const query = new URLSearchParams({ type: 'owner', sort: 'created', direction: 'asc', per_page: '100', page: String(page) });
        timeout = setTimeout(() => controller.abort(), 20_000);
        const response = await fetch(`https://api.github.com/users/${encodeURIComponent(OWNER)}/repos?${query}`, {
          headers: { Accept: 'application/vnd.github+json' },
          signal: controller.signal,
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
      const rows = [...records.values()];
      save(rows);
      notify(rows.map(normalize));
    } catch {
      // Никакого уведомления о частичном результате или ошибке сети.
      interval = Math.max(interval, 90_000);
    } finally {
      clearTimeout(timeout);
      if (request === controller) {
        request = null;
        schedule(interval);
      }
    }
  }

  function start(onUpdate) {
    if (syncStarted || typeof onUpdate !== 'function') return;
    notify = onUpdate;
    syncStarted = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(syncTimer);
        syncTimer = null;
      } else {
        void refresh();
      }
    });
    schedule(0);
  }

  window.NeuralCatalog = Object.freeze({ initial, start });
})();
