// Mierzy czas pracy agenta nad etapem albo zadaniem, bez pauz w punktach kontrolnych, i dopisuje go jako wiersz do pliku STOPER.md. Zasady: PA-07, PA-09.
// Użycie: node scripts/stoper.mjs start | status | pauza PXX-KYY-EZZ | wznow | stop "temat commita" [--zamyka] | podsumuj PXX-KYY
// Plik STOPER.md prowadzi wyłącznie ten skrypt; zmienna STOPER_NOW (czas ISO) służy tylko testom.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const LOG_FILE = 'docs/STOPER.md';
const STATE_FILE = '.cache/stoper.json';
const USAGE =
  'Użycie: node scripts/stoper.mjs start | status | pauza PXX-KYY-EZZ | wznow | stop "temat commita" [--zamyka] | podsumuj PXX-KYY';
const STAGE_ID = /^(P\d{2}-K\d{2})-E\d{2}[a-z]?/;
const SECTION = /^## (\S+)/;
const ROW = /^\| \d{4}-\d{2}-\d{2} \|/;
const SUMMARY_PREFIX = '**Podsumowanie:**';
const TABLE_HEAD = ['| Data | Start | Koniec | Czas | Commit |', '|---|---|---|---|---|'];
const NO_CATEGORY = 'Poza kategorią';
const INTERRUPTED = 'przerwana sesja: stoper nie został zatrzymany';
const PAUSED_AND_LEFT = 'przerwano w punkcie kontrolnym, ciąg dalszy w kolejnej sesji';
const CHECKPOINT_AFTER_MS = 60 * 60 * 1000;

const now = () => new Date(process.env.STOPER_NOW ?? Date.now());
const pad = (n) => String(n).padStart(2, '0');
const day = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const clock = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function formatDuration(ms) {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

function parseDuration(text) {
  const m = /^(\d+):(\d{2}):(\d{2})/.exec(text.trim());
  return m ? (Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])) * 1000 : null;
}

// Czas pracy netto: od startu do podanej chwili, bez zakończonych pauz i bez trwającej.
function workedMs(state, until) {
  const paused = state.pauses.reduce((sum, p) => sum + (Date.parse(p.to) - Date.parse(p.from)), 0);
  const current = state.pausedAt ? until.getTime() - Date.parse(state.pausedAt) : 0;
  return until.getTime() - Date.parse(state.start) - paused - current;
}

function readLog() {
  const lines = existsSync(LOG_FILE) ? readFileSync(LOG_FILE, 'utf8').split('\n') : ['# STOPER', ''];
  const intro = [];
  const sections = [];
  for (const line of lines) {
    const header = SECTION.exec(line);
    if (header) sections.push({ id: header[1], rows: [], summary: null });
    else if (sections.length === 0) intro.push(line);
    else if (ROW.test(line)) sections.at(-1).rows.push(line);
    else if (line.startsWith(SUMMARY_PREFIX)) sections.at(-1).summary = line;
  }
  while (intro.length > 0 && intro.at(-1).trim() === '') intro.pop();
  return { intro, sections };
}

function writeLog({ intro, sections }) {
  const out = [...intro];
  for (const s of sections) {
    out.push('', `## ${s.id}`, '', ...TABLE_HEAD, ...s.rows);
    if (s.summary) out.push('', s.summary);
  }
  writeFileSync(LOG_FILE, `${out.join('\n')}\n`);
}

function sectionFor(log, subject) {
  const stage = STAGE_ID.exec(subject);
  const id = stage ? stage[1] : (log.sections.at(-1)?.id ?? NO_CATEGORY);
  let section = log.sections.find((s) => s.id === id);
  if (!section) {
    section = { id, rows: [], summary: null };
    log.sections.push(section);
  }
  return section;
}

// end === null oznacza wiersz bez czasu (sesja przerwana bez zatrzymania stopera).
function addRow(log, state, end, subject) {
  const section = sectionFor(log, subject);
  const start = new Date(state.start);
  const safe = subject.replaceAll('|', '/').trim();
  let took = '?';
  if (end) {
    took = formatDuration(workedMs(state, end));
    if (state.pauses.length > 0) took += ` (pauzy: ${state.pauses.length})`;
  }
  section.rows.push(`| ${day(start)} | ${clock(start)} | ${end ? clock(end) : '?'} | ${took} | ${safe} |`);
  if (section.summary) section.summary = summarize(section);
  return section.rows.at(-1);
}

function summarize(section) {
  const perStage = new Map();
  let total = 0;
  let interrupted = 0;
  for (const row of section.rows) {
    const [, , , , took, subject] = row.split('|').map((c) => c.trim());
    const ms = parseDuration(took);
    if (ms === null) {
      interrupted += 1;
      continue;
    }
    total += ms;
    const stage = STAGE_ID.exec(subject);
    if (stage) perStage.set(stage[0], (perStage.get(stage[0]) ?? 0) + ms);
  }
  const stages = [...perStage.entries()].sort((a, b) => a[1] - b[1]);
  if (stages.length === 0) return `${SUMMARY_PREFIX} etapy: 0 · całość: ${formatDuration(total)}`;
  const times = stages.map(([, ms]) => ms);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  const mid = Math.floor(times.length / 2);
  const median = times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
  const [shortId, shortMs] = stages[0];
  const [longId, longMs] = stages.at(-1);
  const parts = [
    `etapy: ${stages.length}`,
    `średnia: ${formatDuration(mean)}`,
    `mediana: ${formatDuration(median)}`,
    `najdłuższy: ${longId} (${formatDuration(longMs)})`,
    `najkrótszy: ${shortId} (${formatDuration(shortMs)})`,
    `całość z innymi zadaniami: ${formatDuration(total)}`,
  ];
  const outliers = stages.filter(([, ms]) => ms > 2 * median).map(([id]) => id);
  if (outliers.length > 0) parts.push(`ponad dwukrotność mediany: ${outliers.join(', ')}`);
  if (interrupted > 0) parts.push(`wiersze bez czasu: ${interrupted}`);
  return `${SUMMARY_PREFIX} ${parts.join(' · ')}`;
}

function readState() {
  try {
    const state = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
    return { pauses: [], ...state };
  } catch {
    return null;
  }
}

function saveState(state) {
  mkdirSync('.cache', { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(state));
}

function requireState() {
  const state = readState();
  if (!state) {
    console.error('Stoper nie był uruchomiony: brak pomiaru (PA-07).');
    process.exit(1);
  }
  return state;
}

// PowerShell traktuje „ i ” jak cudzysłowy i dzieli temat na części, więc temat to wszystkie argumenty poza flagą (WAR-069).
const [command, ...rest] = process.argv.slice(2);
const flag = rest.find((part) => part === '--zamyka');
const argument = rest.filter((part) => part !== flag).join(' ') || undefined;
const log = readLog();

if (command === 'start') {
  const open = readState();
  if (open) {
    const row =
      open.pausedAt && open.stage
        ? addRow(log, open, new Date(open.pausedAt), `${open.stage}: ${PAUSED_AND_LEFT}`)
        : addRow(log, open, null, INTERRUPTED);
    writeLog(log);
    console.log(`Stoper: poprzedni pomiar nie został zatrzymany: ${row}`);
  }
  const start = now();
  saveState({ start: start.toISOString(), pauses: [] });
  console.log(`Stoper: start ${clock(start)}.`);
} else if (command === 'status') {
  const state = requireState();
  const at = now();
  const worked = workedMs(state, at);
  const lastResume = state.pauses.length > 0 ? Date.parse(state.pauses.at(-1).to) : Date.parse(state.start);
  const pauses = state.pauses.length > 0 ? `, pauzy: ${state.pauses.length}` : '';
  console.log(`Stoper: ${formatDuration(worked)} pracy od startu${pauses}${state.pausedAt ? ', teraz pauza' : ''}.`);
  if (!state.pausedAt && worked >= CHECKPOINT_AFTER_MS && at.getTime() - lastResume >= CHECKPOINT_AFTER_MS) {
    console.log(
      'Stoper: ponad godzina pracy bez punktu kontrolnego. Jeśli zostało ponad kwadrans pracy, zrób punkt kontrolny (PA-09).',
    );
  }
} else if (command === 'pauza' && argument) {
  const state = requireState();
  if (!state.pausedAt) {
    state.pausedAt = now().toISOString();
    state.stage = argument;
    saveState(state);
  }
  console.log(`Stoper: pauza po ${formatDuration(workedMs(state, new Date(state.pausedAt)))} pracy.`);
} else if (command === 'wznow') {
  const state = requireState();
  if (!state.pausedAt) {
    console.error('Stoper nie jest wstrzymany.');
    process.exit(1);
  }
  state.pauses.push({ from: state.pausedAt, to: now().toISOString() });
  delete state.pausedAt;
  saveState(state);
  console.log(`Stoper: wznowiony po ${formatDuration(workedMs(state, now()))} pracy.`);
} else if (command === 'stop' && argument) {
  const state = requireState();
  if (state.pausedAt) {
    state.pauses.push({ from: state.pausedAt, to: now().toISOString() });
    delete state.pausedAt;
  }
  const row = addRow(log, state, now(), argument);
  const section = sectionFor(log, argument);
  if (flag === '--zamyka') section.summary = summarize(section);
  writeLog(log);
  rmSync(STATE_FILE);
  console.log(`Stoper: ${row}`);
  if (flag === '--zamyka') console.log(section.summary);
} else if (command === 'podsumuj' && argument) {
  const section = log.sections.find((s) => s.id === argument);
  if (!section) {
    console.error(`Stoper: w ${LOG_FILE} nie ma kategorii ${argument}.`);
    process.exit(1);
  }
  section.summary = summarize(section);
  writeLog(log);
  console.log(section.summary);
} else {
  console.error(USAGE);
  process.exit(2);
}
