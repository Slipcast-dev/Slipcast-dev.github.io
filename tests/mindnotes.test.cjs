const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('MindNotes: выбираются отдельные стабильные сборки приложений и плагинов', async () => {
  const { selectMindNotesReleases, validDownload } = await import('../site/mindnotes-releases.js');
  const make = (tag, file, day, extra = {}) => ({
    tag_name: tag, draft: false, prerelease: false, published_at: `2026-12-${day}T12:00:00Z`,
    assets: [{ name: file, state: 'uploaded', browser_download_url: `https://github.com/Slipcast-dev/MindNotes/releases/download/${tag}/${file}` }],
    ...extra
  });
  const result = selectMindNotesReleases([
    make('v4.2.0', 'MindNotes-4.2.0.dmg', '10'),
    make('ipad-v4.2.1', 'MindNotes-iPad-4.2.1.ipa', '12'),
    make('v4.2.1', 'MindNotes-4.2.1.dmg', '11'),
    make('iphone-v4.2.2', 'MindNotes-iPhone-4.2.2.ipa', '14'),
    make('v4.2.3', 'MindNotes-4.2.3.dmg', '15', { prerelease: true }),
    make('agents-v4.2.4', 'MindNotes-Agents-4.2.4.dmg', '16'),
    make('agents-v4.3.0', 'MindNotes-Agents-4.3.0.dmg', '17', { prerelease: true }),
    make('webclipper-v4.2.0', 'MindNotes-Web-Clipper-4.2.0.dmg', '13'),
    make('webclipper-v4.2.1', 'MindNotes-Web-Clipper-4.2.1.dmg', '17'),
    make('github-v4.2.0', 'MindNotes-GitHub-4.2.0.dmg', '13'),
    make('github-v4.2.1', 'MindNotes-GitHub-4.2.1.dmg', '18', { assets: [] }),
    make('v4.2.5', 'MindNotes-4.2.5.dmg', '17', { draft: true }),
    make('ipad-v4.3.0', 'MindNotes-iPad-4.3.0.ipa', '18', { assets: [] })
  ]);
  assert.deepEqual(Object.fromEntries(Object.entries(result).map(([key, value]) => [key, value.version])), {
    mac: '4.2.1', ipad: '4.2.1', iphone: '4.2.2', agents: '4.2.4', webclipper: '4.2.1', github: '4.2.0'
  });
  assert.equal(validDownload('mac', { ...result.mac, url: 'https://example.org/file.dmg' }), false);
  assert.equal(validDownload('iphone', result.mac), false);
});
test('MindNotes: в публичной сборке есть отдельная витрина и кнопка в меню', () => {
  const dist = path.join(__dirname, '../dist');
  const page = fs.readFileSync(path.join(dist, 'mindnotes.html'), 'utf8');
  assert.doesNotMatch(page, /Все возможности и плагины|All features and plugins/);
  assert.match(page, /connect-src 'self' https:\/\/api.github.com/);
  assert.match(page, /data-demo="notes"/);
  assert.match(page, /data-demo="board"/);
  assert.match(page, /data-demo="ai"/);
  assert.match(fs.readFileSync(path.join(dist, 'index.html'), 'utf8'), /href="mindnotes\.html"[^>]*>MindNotes<\/a>\s*<a[^>]*href="developer\.html"/);
  const snapshot = JSON.parse(fs.readFileSync(path.join(dist, 'mindnotes-releases.json'), 'utf8'));
  for (const plugin of ['webclipper', 'github', 'agents']) {
    assert.match(page, new RegExp('data-plugin="' + plugin + '"'));
    assert.match(snapshot[plugin].url, /\.dmg$/);
  }
  assert.match(page, /mindnotes-releases\.js\?v=[0-9a-f]{12}/);
});
