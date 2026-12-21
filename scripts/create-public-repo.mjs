import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';

const owner = 'Slipcast-dev';
const dryRun = process.argv.includes('--dry-run');
const prompt = createInterface({ input: stdin, output: stdout });
const lines = prompt[Symbol.asyncIterator]();

async function question(message) {
  stdout.write(message);
  const answer = await lines.next();
  if (answer.done) throw new Error('Ввод прерван.');
  return answer.value;
}

try {
  const name = (await question('Repository name / Имя репозитория: ')).trim();
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(name) || /^\.{1,2}$/.test(name) || name.startsWith('-')) {
    throw new Error('Имя должно содержать 1–100 латинских букв, цифр, точек, дефисов или подчёркиваний.');
  }
  if (['slipcast-dev', 'slipcast-dev.github.io'].includes(name.toLowerCase())) {
    throw new Error('Это имя зарезервировано для профиля или сайта.');
  }
  const ru = (await question('Описание на русском: ')).trim();
  const en = (await question('English description: ')).trim();
  if (!ru || !en || /[|\r\n]/.test(ru) || /[|\r\n]/.test(en)) {
    throw new Error('Нужны оба описания в одну строку без символа |.');
  }
  const description = `RU: ${ru} | EN: ${en}`;
  if (description.length > 350) throw new Error('Общее описание должно содержать не более 350 символов.');
  const repository = `${owner}/${name}`;
  stdout.write(`\nПубличный репозиторий: ${repository}\n${description}\n`);
  if (!dryRun) {
    const confirmation = (await question('Создать публичный репозиторий? [y/N]: ')).trim().toLowerCase();
    if (confirmation !== 'y') {
      stdout.write('Создание отменено.\n');
    } else {
      const child = spawnSync('gh', ['repo', 'create', repository, '--public', '--description', description], { stdio: 'inherit' });
      if (child.error) throw child.error;
      if (child.status !== 0) process.exitCode = child.status ?? 1;
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  prompt.close();
}
