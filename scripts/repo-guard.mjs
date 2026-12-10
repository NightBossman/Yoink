// Uruchamia strażnika repo z tools/repo-guard/target/release, a gdy pliku brakuje albo źródła są nowsze, najpierw
// buduje go przez ogranicznik obciążenia. Z --staged sprawdza też ESLintem pliki przygotowane do commita, w ich
// treści z indeksu, bo komentarze i teksty w skryptach pilnuje ESLint (D-0042). Zasady: ST-01, ST-02, GT-08, SR-13.
// Użycie: node scripts/repo-guard.mjs [--staged]
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';

const GUARD_DIR = 'tools/repo-guard';
const BINARY = join(GUARD_DIR, 'target', 'release', process.platform === 'win32' ? 'repo-guard.exe' : 'repo-guard');
const SOURCES = ['Cargo.toml', 'Cargo.lock', 'src'];
const PRIVATE_CACHE = '.cache/repo-guard-private.json';
const PRIVATE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const LINTED = /\.(ts|js|mjs|cjs|svelte)$/;

function newestMtime(path) {
  if (!existsSync(path)) return 0;
  const stat = statSync(path);
  if (!stat.isDirectory()) return stat.mtimeMs;
  return Math.max(0, ...readdirSync(path).map((name) => newestMtime(join(path, name))));
}

function buildIfStale() {
  const newest = Math.max(...SOURCES.map((name) => newestMtime(join(GUARD_DIR, name))));
  if (existsSync(BINARY) && statSync(BINARY).mtimeMs >= newest) return;
  console.log('repo-guard: buduję strażnika, bo pliku brakuje albo źródła są nowsze.');
  const manifest = `${GUARD_DIR}/Cargo.toml`;
  const build = ['scripts/load-limiter.mjs', 'cargo', 'build', '--release', '--quiet', '--manifest-path', manifest];
  const result = spawnSync(process.execPath, build, { stdio: 'inherit' });
  if (result.status !== 0) {
    console.error('repo-guard: budowanie strażnika się nie udało (cargo build).');
    process.exit(2);
  }
  // Cargo nie przebudowuje, gdy treść się nie zmieniła (np. po git checkout), więc czas pliku poprawiamy sami.
  const now = new Date();
  if (statSync(BINARY).mtimeMs < newest) utimesSync(BINARY, now, now);
}

/** Nazwa o kształcie identyfikatora (`DESKTOP-AB12`, `TP-Link_5G`); zwykłe słowo, np. „Komputer”, niczego nie zdradza. */
const identifying = (word) => /[\d_-]|.\p{Lu}/u.test(word);

/** Nazwa komputera i nazwy sieci Wi-Fi z tego komputera, zapamiętane na dobę w .cache/ (ST-22). */
function privateWords() {
  if (process.env.CI) return [];
  try {
    const cached = JSON.parse(readFileSync(PRIVATE_CACHE, 'utf8'));
    if (Date.now() - cached.at < PRIVATE_MAX_AGE_MS) return cached.words.filter(identifying);
  } catch {
    // Brak albo uszkodzenie pamięci podręcznej: słowa zbiera się od nowa.
  }
  const words = [os.hostname()];
  if (process.platform === 'win32') {
    try {
      const options = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 };
      const output = execFileSync('netsh', ['wlan', 'show', 'interfaces'], options);
      for (const match of output.matchAll(/^\s*SSID\s*:\s*(.+)$/gm)) words.push(match[1].trim());
    } catch {
      // Komputer bez Wi-Fi albo bez usługi WLAN: zostaje sama nazwa komputera.
    }
  }
  mkdirSync('.cache', { recursive: true });
  writeFileSync(PRIVATE_CACHE, JSON.stringify({ at: Date.now(), words }));
  return words.filter(identifying);
}

function runGuard(args) {
  const env = { ...process.env, REPO_GUARD_PRIVATE: privateWords().join('\n') };
  return spawnSync(BINARY, args, { stdio: 'inherit', env }).status ?? 2;
}

/** ESLint na plikach z indeksu, w ich treści z indeksu, a nie z dysku. */
async function lintStaged() {
  const listed = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'], {
    encoding: 'utf8',
  });
  const files = listed.split('\0').filter((file) => LINTED.test(file));
  if (files.length === 0) return true;
  try {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  } catch {
    // Bez obniżonego priorytetu ESLint i tak zajmuje jeden rdzeń.
  }
  const { ESLint } = await import('eslint');
  const eslint = new ESLint();
  const results = [];
  for (const file of files) {
    if (await eslint.isPathIgnored(file)) continue;
    const text = execFileSync('git', ['show', `:${file}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    results.push(...(await eslint.lintText(text, { filePath: file })));
  }
  const problems = results.reduce((sum, result) => sum + result.errorCount + result.warningCount, 0);
  if (problems > 0) {
    const formatter = await eslint.loadFormatter('stylish');
    process.stdout.write(await formatter.format(results));
    console.log('ESLint: pliki z indeksu mają błędy. Popraw je i dodaj ponownie (git add).');
    return false;
  }
  console.log(`ESLint OK (pliki z indeksu: ${String(results.length)})`);
  return true;
}

const args = process.argv.slice(2);
const staged = args.includes('--staged');
buildIfStale();
const guardStatus = runGuard(staged ? ['--staged'] : []);
if (guardStatus === 2) process.exit(2);
const lintOk = staged ? await lintStaged() : true;
process.exit(guardStatus === 0 && lintOk ? 0 : 1);
