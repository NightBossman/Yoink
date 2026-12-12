// Bramka jakości: uruchamia po kolei skrypty npm sprawdzające repo i staje na pierwszym, który zawiódł. Na ekran
// wypisuje wynik i końcówkę błędu, a pełne logi zapisuje w .cache/bramka/. Wznawia od podanego kroku (--od), a na
// końcu pokazuje czas pracy ze stopera. Bramka etapu testuje tylko zmiany od origin/main (D-0044). Zasady: TE-03, PA-09.
// Użycie: node scripts/check.mjs [--kategoria] [--od <krok>], przez npm run check albo npm run check:category
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createWriteStream, mkdirSync, readFileSync } from 'node:fs';
import { delimiter, resolve } from 'node:path';

const LOG_DIR = '.cache/bramka';
const TAIL_LINES = 30;
const BASE = 'origin/main';
const GUARD_INPUTS = ['tools/repo-guard/', 'docs/KONCEPCJA.md'];
const SCRIPTS = JSON.parse(readFileSync('package.json', 'utf8')).scripts;

/** Kroki od najtańszych; `stage` decyduje w bramce etapu, czy krok idzie i z jakimi dodatkowymi argumentami. */
const STEPS = [
  { name: 'guard', scripts: ['guard'] },
  { name: 'events', scripts: ['check:events'] },
  { name: 'format', scripts: ['format:check'] },
  { name: 'typecheck', scripts: ['typecheck'] },
  { name: 'lint', scripts: ['lint'] },
  { name: 'lint:css', scripts: ['lint:css'] },
  { name: 'knip', scripts: ['knip'] },
  {
    name: 'rust',
    scripts: ['guard:format', 'guard:lint', 'guard:test'],
    stage: (changes) => (changes && !changes.some((p) => GUARD_INPUTS.some((i) => p.startsWith(i))) ? null : []),
  },
  {
    name: 'test',
    scripts: ['test'],
    stage: (changes) => (changes ? ['--changed', BASE, '--passWithNoTests'] : []),
  },
  { name: 'build', scripts: ['build'] },
  { name: 'lint:addon', scripts: ['lint:addon'] },
  { name: 'test:pages', scripts: ['test:pages'], stage: () => null },
  { name: 'test:firefox', scripts: ['test:firefox'], stage: () => null },
];

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

/** Pliki zmienione od origin/main, łącznie z niezatwierdzonymi i nowymi; null, gdy nie ma z czym porównać. */
function changedFiles() {
  try {
    git(['rev-parse', '--verify', '--quiet', BASE]);
  } catch {
    return null;
  }
  const changed = git(['diff', '--name-only', BASE]) + git(['ls-files', '--others', '--exclude-standard']);
  return changed.split('\n').filter(Boolean);
}

const seconds = (ms) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;

/** Środowisko jak w npm run: narzędzia z node_modules/.bin na początku PATH, bez kolorów w logach. */
function scriptEnv() {
  const env = { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' };
  const key = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') ?? 'PATH';
  env[key] = [resolve('node_modules/.bin'), env[key]].join(delimiter);
  return env;
}

function runScript(name, extra, log) {
  const command = [SCRIPTS[name], ...extra].join(' ');
  log.write(`> ${name}: ${command}\n`);
  return new Promise((done) => {
    const child = spawn(command, { shell: true, env: scriptEnv(), stdio: ['ignore', 'pipe', 'pipe'] });
    child.stdout.on('data', (chunk) => log.write(chunk));
    child.stderr.on('data', (chunk) => log.write(chunk));
    child.on('error', (error) => {
      log.write(`${error.message}\n`);
      done(1);
    });
    child.on('close', (code) => {
      done(code ?? 1);
    });
  });
}

async function runStep(step, extra) {
  const file = `${LOG_DIR}/${step.name.replace(':', '-')}.log`;
  const log = createWriteStream(file);
  let code = 0;
  for (const name of step.scripts) {
    code = await runScript(name, name === step.scripts.at(-1) ? extra : [], log);
    if (code !== 0) break;
  }
  await new Promise((done) => log.end(done));
  return { code, file };
}

function tail(file) {
  const lines = readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '');
  return lines.slice(-TAIL_LINES).join('\n');
}

/** W GitHub Actions pełny log kroku idzie też na ekran, w zwijanej grupie, żeby był w logach przebiegu (CI-07). */
function actionsGroup(title, file) {
  if (process.env.GITHUB_ACTIONS !== 'true') return;
  console.log(`::group::${title}`);
  process.stdout.write(readFileSync(file, 'utf8'));
  console.log('::endgroup::');
}

function stopwatch() {
  const result = spawnSync(process.execPath, ['scripts/stoper.mjs', 'status'], { encoding: 'utf8' });
  if (result.status === 0) process.stdout.write(result.stdout);
}

const args = process.argv.slice(2);
const category = args.includes('--kategoria');
const fromIndex = args.indexOf('--od');
const from = fromIndex === -1 ? STEPS[0].name : args[fromIndex + 1];
const start = STEPS.findIndex((step) => step.name === from);
if (start === -1) {
  console.error(`Bramka: nieznany krok „${String(from)}”. Kroki: ${STEPS.map((s) => s.name).join(', ')}.`);
  process.exit(2);
}

mkdirSync(LOG_DIR, { recursive: true });
const changes = category ? null : changedFiles();
const gate = category ? 'check:category' : 'check';
const began = performance.now();
console.log(`Bramka ${category ? 'kategorii' : 'etapu'}: od kroku ${from}, logi w ${LOG_DIR}/`);
for (const step of STEPS.slice(start)) {
  const extra = category || !step.stage ? [] : step.stage(changes);
  if (extra === null) {
    console.log(`  --   ${step.name} (pominięty w bramce etapu)`);
    continue;
  }
  const stepBegan = performance.now();
  const { code, file } = await runStep(step, extra);
  const time = seconds(performance.now() - stepBegan);
  actionsGroup(`${step.name} (${time})`, file);
  if (code !== 0) {
    console.log(`  BŁĄD ${step.name} (${time}), pełny log: ${file}\n${tail(file)}`);
    console.log(`Bramka zatrzymana. Po poprawce: npm run ${gate} -- --od ${step.name}`);
    stopwatch();
    process.exit(1);
  }
  console.log(`  OK   ${step.name} (${time})`);
}
console.log(`Bramka przeszła (${seconds(performance.now() - began)}).`);
stopwatch();
