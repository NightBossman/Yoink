// Serwer testowy obu poziomów testów w Firefoksie (TE-10): strony z tests/strony/ pod nazwami hostów z nazw folderów
// i zbudowane strony dodatku z dist/ pod 127.0.0.1. Port z YOINK_TEST_PORT, domyślnie 5174, nigdy 5173 ani 4173 (SR-07).
import { existsSync, readdirSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { build } from 'vite';

const ROOT = resolve(import.meta.dirname, '..', '..');
const PAGES_DIR = join(ROOT, 'tests', 'strony');
/** Zbudowany dodatek: ten sam katalog, który przechodzi web-ext lint i który drugi poziom instaluje w Firefoksie. */
export const DIST_DIR = join(ROOT, 'dist');
const OWNER_PORTS = [5173, 4173];

function portFromEnv(name: string, fallback: number): number {
  const port = Number(process.env[name]) || fallback;
  if (OWNER_PORTS.includes(port)) throw new Error(`Port ${String(port)} należy do właściciela (SR-07): ustaw ${name}.`);
  return port;
}

/** Port serwera testowego. */
export const TEST_PORT = portFromEnv('YOINK_TEST_PORT', 5174);
/** Port, na którym Firefox drugiego poziomu słucha poleceń WebDriver BiDi. */
export const BIDI_PORT = portFromEnv('YOINK_BIDI_PORT', 5175);

/** Hosty stron testowych: każdy folder w tests/strony/ to jedna strona, np. pl.wikipedia.test. */
export const TEST_HOSTS = readdirSync(PAGES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

/** Adres strony testowej pod jej hostem; Firefox kieruje te hosty na 127.0.0.1 (HOST_PREFS). */
export function testPageUrl(host: string, path = '/'): string {
  return `http://${host}:${String(TEST_PORT)}${path}`;
}

/** Korzeń stron dodatku w pierwszym poziomie, odpowiednik moz-extension://…/ z prawdziwego Firefoksa. */
export const ADDON_PAGES_URL = `http://127.0.0.1:${String(TEST_PORT)}/`;

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

function rootFor(hostHeader: string | undefined): string | undefined {
  const host = (hostHeader ?? '').replace(/:\d+$/, '');
  if (TEST_HOSTS.includes(host)) return join(PAGES_DIR, host);
  if (host === '127.0.0.1' || host === 'localhost') return DIST_DIR;
  return undefined;
}

async function respond(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const root = rootFor(request.headers.host);
  const path = decodeURIComponent(new URL(request.url ?? '/', 'http://serwer').pathname);
  const file = resolve(root ?? ROOT, `.${path.endsWith('/') ? `${path}index.html` : path}`);
  if (root === undefined || !file.startsWith(root + sep) || !(await stat(file).catch(() => null))?.isFile()) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Nie ma takiej strony testowej.');
    return;
  }
  const type = CONTENT_TYPES[extname(file)] ?? 'application/octet-stream';
  response.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }).end(await readFile(file));
}

/** Buduje dodatek do dist/ tak jak npm run build, wypisując tylko ostrzeżenia i błędy. */
export async function buildAddon(): Promise<void> {
  await build({ configFile: join(ROOT, 'vite.config.ts'), logLevel: 'warn' });
}

/** Uruchamia serwer testowy i zwraca funkcję, która go zamyka; bez zbudowanego dodatku przerywa. */
export async function startTestServer(): Promise<() => Promise<void>> {
  if (!existsSync(join(DIST_DIR, 'manifest.json'))) throw new Error('Brak zbudowanego dodatku w dist/.');
  const server = createServer((request, response) => {
    respond(request, response).catch((error: unknown) => {
      response.writeHead(500).end(String(error));
    });
  });
  await new Promise<void>((resolveListen, reject) => {
    server.once('error', (error: NodeJS.ErrnoException) => {
      const busy = `Port ${String(TEST_PORT)} jest zajęty: zamknij swój serwer albo ustaw YOINK_TEST_PORT (SR-07).`;
      reject(error.code === 'EADDRINUSE' ? new Error(busy) : error);
    });
    server.listen(TEST_PORT, '127.0.0.1', resolveListen);
  });
  return () =>
    new Promise((resolveClose) => {
      server.close(() => {
        resolveClose();
      });
      server.closeAllConnections();
    });
}
