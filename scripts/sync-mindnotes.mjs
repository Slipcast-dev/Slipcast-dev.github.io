import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fetchMindNotesReleases } from '../site/mindnotes-releases.js';

// При недоступности GitHub сохраняем последний проверенный снимок из исходников.
try {
  const releases = await fetchMindNotesReleases({ token: process.env.GITHUB_TOKEN });
  await writeFile(resolve(process.argv[2] || 'dist', 'mindnotes-releases.json'), JSON.stringify(releases, null, 2) + '\n');
  console.log('Updated MindNotes releases:', Object.keys(releases).join(', '));
} catch (error) {
  console.warn('MindNotes release snapshot: ' + error.message);
}
