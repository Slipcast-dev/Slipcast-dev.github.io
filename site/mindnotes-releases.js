// Стабильные релизы приложений и плагинов выбираются независимо.
const base = 'https://github.com/Slipcast-dev/MindNotes/releases/download/';
const targets = {
  mac: { tag: /^v(\d+\.\d+\.\d+)$/, file: v => `MindNotes-${v}.dmg` },
  ipad: { tag: /^ipad-v(\d+\.\d+\.\d+)$/, file: v => `MindNotes-iPad-${v}.ipa` },
  iphone: { tag: /^iphone-v(\d+\.\d+\.\d+)$/, file: v => `MindNotes-iPhone-${v}.ipa` },
  webclipper: { tag: /^webclipper-v(\d+\.\d+\.\d+)$/, file: v => `MindNotes-Web-Clipper-${v}.dmg` },
  github: { tag: /^github-v(\d+\.\d+\.\d+)$/, file: v => `MindNotes-GitHub-${v}.dmg` },
  agents: { tag: /^agents-v(\d+\.\d+\.\d+)$/, file: v => `MindNotes-Agents-${v}.dmg` }
};

export function validDownload(device, release) {
  if (!Object.hasOwn(targets, device) || !release) return false;
  const target = targets[device];
  const match = target.tag.exec(release.tag);
  return Boolean(match && release.version === match[1]
    && release.url === base + release.tag + '/' + target.file(match[1]));
}

export function selectMindNotesReleases(releases) {
  const result = {};
  for (const release of releases) {
    if (release.draft !== false || release.prerelease !== false) continue;
    const published = Date.parse(release.published_at);
    if (!Number.isFinite(published)) continue;
    for (const [device, target] of Object.entries(targets)) {
      const match = target.tag.exec(release.tag_name);
      if (!match || published <= (result[device]?.published ?? -Infinity)) continue;
      const name = target.file(match[1]);
      const asset = release.assets?.find(item => item.name === name && item.state === 'uploaded');
      const candidate = { tag: release.tag_name, version: match[1], url: asset?.browser_download_url };
      if (validDownload(device, candidate)) result[device] = { ...candidate, published };
    }
  }
  return result;
}

export async function fetchMindNotesReleases({ token = '', fetchImpl = fetch } = {}) {
  const releases = [];
  for (let page = 1; page <= 10; page++) {
    const response = await fetchImpl(`https://api.github.com/repos/Slipcast-dev/MindNotes/releases?per_page=100&page=${page}`, {
      headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(10000),
      cache: 'no-store'
    });
    if (!response.ok) throw new Error(`MindNotes releases: HTTP ${response.status}`);
    const items = await response.json();
    if (!Array.isArray(items)) throw new Error('Invalid MindNotes release list');
    releases.push(...items);
    if (items.length < 100) return selectMindNotesReleases(releases);
  }
  throw new Error('MindNotes release pagination limit exceeded');
}
