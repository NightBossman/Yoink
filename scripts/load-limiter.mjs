// Uruchamia ciężkie polecenie z obniżonym priorytetem i na części rdzeni, żeby właściciel mógł pracować obok. Zasady: SR-13.
// Oba ustawienia nadaje sobie przed startem polecenia, więc dziedziczą je wszystkie procesy potomne.
// Ciężkie polecenia idą po kolei: kolejne czeka, aż poprzednie się skończy. Polecenie zagnieżdżone nie czeka na swojego rodzica.
// Użycie: node scripts/load-limiter.mjs [--measure] <polecenie> albo --mode auto|gentle
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';

const MODE_FILE = '.cache/load-mode';
const OWNER_IDLE_SECONDS = 600;
const LOCK_FILE = '.cache/load-limiter.lock';
const LOCK_STALE_MS = 3 * 60 * 60 * 1000;
const WAIT_LIMIT_MS = 30 * 60 * 1000;
const POLL_MS = 2000;
const USAGE = 'Użycie: node scripts/load-limiter.mjs [--measure] <polecenie> albo --mode auto|gentle';

const IDLE_TYPE =
  "Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; " +
  'public static class OwnerIdle { [StructLayout(LayoutKind.Sequential)] struct Info { public uint Size; public uint Time; } ' +
  '[DllImport("user32.dll")] static extern bool GetLastInputInfo(ref Info info); ' +
  'public static uint Seconds() { var i = new Info(); i.Size = (uint)Marshal.SizeOf(typeof(Info)); ' +
  "GetLastInputInfo(ref i); return ((uint)Environment.TickCount - i.Time) / 1000; } }'";

function powershell(script) {
  const encoded = Buffer.from(script, 'utf16le').toString('base64');
  return execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: 20_000,
  }).trim();
}

function readMode() {
  try {
    return readFileSync(MODE_FILE, 'utf8').trim() === 'gentle' ? 'gentle' : 'auto';
  } catch {
    return 'auto';
  }
}

// Bez pewnej odpowiedzi zakładamy, że właściciel jest przy komputerze: to bezpieczniejszy błąd.
function ownerActive() {
  if (process.platform !== 'win32') return true;
  try {
    const seconds = Number(powershell(`${IDLE_TYPE}; [OwnerIdle]::Seconds()`));
    return !(seconds >= OWNER_IDLE_SECONDS);
  } catch {
    return true;
  }
}

function limitSelf(cores, total) {
  try {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  } catch {
    console.warn('Ogranicznik: nie udało się obniżyć priorytetu.');
  }
  if (process.platform !== 'win32' || cores >= total) return;
  try {
    powershell(`(Get-Process -Id ${process.pid}).ProcessorAffinity = [IntPtr]${2 ** cores - 1}`);
  } catch {
    console.warn('Ogranicznik: nie udało się ograniczyć rdzeni; zostaje niższy priorytet i limit wątków.');
  }
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
}

function readLock() {
  try {
    return JSON.parse(readFileSync(LOCK_FILE, 'utf8'));
  } catch {
    return null;
  }
}

// Blokada martwa: proces nie żyje, blokada jest bardzo stara albo uszkodzona od kilku sekund.
function lockIsStale(holder) {
  if (!holder) {
    try {
      return Date.now() - statSync(LOCK_FILE).mtimeMs > 5000;
    } catch {
      return true;
    }
  }
  return !alive(holder.pid) || Date.now() - Date.parse(holder.since) > LOCK_STALE_MS;
}

async function acquireLock(label) {
  mkdirSync('.cache', { recursive: true });
  const waitingSince = Date.now();
  let announced = false;
  for (;;) {
    try {
      writeFileSync(LOCK_FILE, JSON.stringify({ pid: process.pid, since: new Date().toISOString(), command: label }), {
        flag: 'wx',
      });
      return;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
    const holder = readLock();
    if (lockIsStale(holder)) {
      if (JSON.stringify(readLock()) === JSON.stringify(holder)) rmSync(LOCK_FILE, { force: true });
      continue;
    }
    if (!announced) {
      console.log(
        `Ogranicznik: czekam, aż skończy się poprzednie ciężkie polecenie (${holder?.command ?? 'nieznane'}).`,
      );
      announced = true;
    }
    if (Date.now() - waitingSince > WAIT_LIMIT_MS) {
      console.error(
        'Ogranicznik: poprzednie ciężkie polecenie trwa ponad 30 minut. Sprawdź, czy to nie zapomniany proces (WAR-020).',
      );
      process.exit(1);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
}

function releaseLock() {
  if (readLock()?.pid === process.pid) rmSync(LOCK_FILE, { force: true });
}

const args = process.argv.slice(2);

if (args[0] === '--mode') {
  const mode = args[1] === 'gentle' ? 'gentle' : 'auto';
  mkdirSync('.cache', { recursive: true });
  writeFileSync(MODE_FILE, mode);
  console.log(`Ogranicznik: tryb ${mode}.`);
  process.exit(0);
}

const measure = args[0] === '--measure';
const command = measure ? args.slice(1) : args;
if (command.length === 0) {
  console.error(USAGE);
  process.exit(2);
}

// Polecenie uruchomione wewnątrz innego ograniczonego polecenia dziedziczy jego limity i nie czeka w kolejce.
const nested = Boolean(process.env.LOAD_LIMITER_PID);
const total = os.availableParallelism();
let cores = Number(process.env.LIMIT_CORES) || total;
if (!nested && !process.env.CI) {
  await acquireLock(command.join(' '));
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      releaseLock();
      process.exit(1);
    });
  }
  cores = total;
  if (!measure) {
    const gentle = readMode() === 'gentle' || ownerActive();
    cores = Math.max(1, gentle ? Math.floor(total / 2) : total - 1);
    limitSelf(cores, total);
  }
}

// Argument ze spacją albo wzorcem plików trafia do polecenia w całości, a nie rozbity czy rozwinięty przez powłokę.
function quote(arg) {
  if (/^[\w@%+=:,./\\-]+$/.test(arg)) return arg;
  return process.platform === 'win32' ? `"${arg.replaceAll('"', '\\"')}"` : `'${arg.replaceAll("'", "'\\''")}'`;
}

const env = { ...process.env, LIMIT_CORES: String(cores), CARGO_BUILD_JOBS: String(cores) };
if (!nested) env.LOAD_LIMITER_PID = String(process.pid);
const child = spawn(command.map(quote).join(' '), { stdio: 'inherit', env, shell: true });
child.on('error', (error) => {
  console.error(`Ogranicznik: nie udało się uruchomić polecenia: ${error.message}`);
  releaseLock();
  process.exitCode = 1;
});
child.on('exit', (code, signal) => {
  releaseLock();
  process.exitCode = code ?? (signal ? 1 : 0);
});
