// Liczy minuty CI zużyte w bieżącym miesiącu tak jak GitHub: każde zadanie osobno, zaokrąglone w górę do pełnej minuty.
// Podaje też prognozę na cały miesiąc i przebiegi dłuższe niż 8 minut. Zasady: CI-02, CI-12.
// Użycie: node scripts/ci-minutes.mjs (w katalogu repo, z działającym gh)
import { execFileSync } from 'node:child_process';

const POOL_MINUTES = 2000;
const PROJECT_BUDGET_MINUTES = 1000;
const RUN_LIMIT_MINUTES = 8;
const MIN_DAYS_FOR_FORECAST = 3;
// Przeliczniki puli według cennika GitHuba; przy zmianie runnera sprawdź aktualne (CI-12).
const MULTIPLIERS = [
  ['windows', 2],
  ['macos', 10],
];

function gh(endpoint, jq) {
  const out = execFileSync('gh', ['api', '--paginate', endpoint, '--jq', jq], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024,
  });
  return out
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => line.split('\t'));
}

function multiplier(labels) {
  const text = labels.toLowerCase();
  for (const [name, value] of MULTIPLIERS) if (text.includes(name)) return value;
  return 1;
}

function formatDuration(ms) {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, '0')} s`;
}

const now = new Date();
const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
const daysInMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
const daysElapsed = (now.getTime() - monthStart.getTime()) / 86_400_000;
const since = monthStart.toISOString().slice(0, 10);

let visibility = 'nieznana';
try {
  visibility = execFileSync('gh', ['repo', 'view', '--json', 'visibility', '--jq', '.visibility'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
    .trim()
    .toLowerCase();
} catch {
  // Widoczność jest tylko informacją dodatkową; bez niej liczenie działa dalej.
}
const isPublic = visibility === 'public';

let billed = 0;
let counted = 0;
const slow = [];
try {
  const runs = gh(
    `repos/{owner}/{repo}/actions/runs?per_page=100&created=${encodeURIComponent(`>=${since}`)}`,
    '.workflow_runs[] | [.id, .status] | @tsv',
  );
  for (const [id, status] of runs) {
    if (status !== 'completed') continue;
    // filter=all: ponowione podejścia też zużyły minuty.
    const jobs = gh(
      `repos/{owner}/{repo}/actions/runs/${id}/jobs?per_page=100&filter=all`,
      '.jobs[] | [.conclusion // "", .started_at // "", .completed_at // "", (.labels | join(","))] | @tsv',
    );
    let first = Infinity;
    let last = -Infinity;
    for (const [conclusion, startedAt, completedAt, labels = ''] of jobs) {
      if (conclusion === 'skipped' || !startedAt || !completedAt) continue;
      const start = Date.parse(startedAt);
      const end = Date.parse(completedAt);
      if (!(end > start)) continue;
      billed += Math.ceil((end - start) / 60_000) * multiplier(labels);
      first = Math.min(first, start);
      last = Math.max(last, end);
    }
    if (last <= first) continue;
    counted += 1;
    if (last - first > RUN_LIMIT_MINUTES * 60_000) slow.push([id, last - first]);
  }
} catch (error) {
  const details = String(error.stderr ?? error.message)
    .trim()
    .split('\n')[0];
  console.error(`Nie udało się pobrać danych z GitHuba przez gh: ${details}`);
  console.error('Zanim uznasz, że to token: WAR-016 w docs/WARSZTAT.md.');
  process.exit(1);
}

console.log(`Minuty CI od ${since}: ${billed} (budżet projektu: ${PROJECT_BUDGET_MINUTES} miesięcznie, CI-12).`);
if (isPublic) console.log('Repo publiczne: zwykłe runnery nie zużywają puli, więc minuty są tylko informacją.');
console.log(`Przebiegi policzone: ${counted}.`);
if (daysElapsed < MIN_DAYS_FOR_FORECAST) {
  console.log(`Prognoza: za mało danych przed ${MIN_DAYS_FOR_FORECAST}. dniem miesiąca.`);
} else if (!isPublic) {
  const forecast = Math.round((billed / daysElapsed) * daysInMonth);
  console.log(`Prognoza na cały miesiąc: ${forecast}.`);
  if (forecast > POOL_MINUTES) {
    console.log(`UWAGA: prognoza ponad całą pulę konta (${POOL_MINUTES}): naprawa w bieżącym etapie (CI-12).`);
  } else if (forecast > PROJECT_BUDGET_MINUTES) {
    console.log('Prognoza ponad budżet: pozycja twarda w docs/DLUG.md (CI-12).');
  }
}
if (slow.length > 0) {
  console.log(`Przebiegi dłuższe niż ${RUN_LIMIT_MINUTES} minut (CI-02):`);
  for (const [id, ms] of slow) console.log(`- ${id}: ${formatDuration(ms)}`);
}
