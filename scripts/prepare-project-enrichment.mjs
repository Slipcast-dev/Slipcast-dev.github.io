// Формирует единую публичную пару JSON/JS после обогащения каталога.
import { readFile, writeFile, stat } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { dirname, resolve } from 'node:path';

const [mode, jsonPath] = process.argv.slice(2);
if (!['seed','finalize'].includes(mode) || !jsonPath) throw new Error('Укажите seed|finalize и путь к JSON-каталогу');
const catalog = JSON.parse(await readFile(jsonPath, 'utf8'));
if (!Array.isArray(catalog.repos)) throw new Error('Некорректный каталог');
const normalize = text => text.normalize('NFC').replace(/\s+/g,' ').trim();
if (mode === 'seed') {
  const { known, parse } = runInNewContext(await readFile(new URL('../repo-descriptions.js',import.meta.url),'utf8')+
    '\n({known:REPOSITORY_DESCRIPTIONS,parse:parseRepositoryDescription})');
  for (const repo of catalog.repos) {
    if (repo.private !== false || repo.visibility !== 'public' || repo.owner?.login?.toLowerCase() !== 'slipcast-dev') continue;
    const source = typeof repo.description === 'string' ? repo.description : '';
    const explicit = parse(source), original = known[repo.id];
    const pair = explicit.ru && explicit.en ? explicit : original && normalize(original.source) === normalize(source) ? original : null;
    if (pair) repo.translations = { source, ru:pair.ru, en:pair.en };
  }
} else {
  for (const repo of catalog.repos) {
    if (!repo.icon) continue;
    // В каталог попадает только реально созданный локальный PNG соответствующего ID.
    const expected = `assets/auto-icons/${repo.id}.png`;
    if (repo.icon !== expected || !/^[a-f0-9]{7,64}$/i.test(repo.icon_version || '') ||
        !(await stat(resolve(dirname(jsonPath),expected)).catch(()=>null))?.isFile()) {
      delete repo.icon;delete repo.icon_version;delete repo.icon_pushed_at;
    }
  }
}
const json=JSON.stringify(catalog,null,2);
await writeFile(jsonPath,json+'\n','utf8');
if(mode==='finalize')await writeFile(jsonPath.replace(/\.json$/,'.js'),`'use strict';\n// Автоматически сформированный публичный каталог GitHub.\nwindow.NEURAL_REPOSITORY_CATALOG = ${json};\n`,'utf8');
