// Serwer testowy obu poziomów testów w Firefoksie (TE-10): strony z tests/strony/ pod nazwami hostów z nazw folderów,
// zbudowane strony dodatku z dist/ pod 127.0.0.1 i galeria komponentów pod 127.0.0.1/galeria/. Port z YOINK_TEST_PORT,
// domyślnie 5174, nigdy 5173 ani 4173 (SR-07).
import { existsSync, readdirSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';

const ROOT = resolve(import.meta.dirname, '..', '..');
const PAGES_DIR = join(ROOT, 'tests', 'strony');
/** Zbudowany dodatek: ten sam katalog, który przechodzi web-ext lint i który drugi poziom instaluje w Firefoksie. */
export const DIST_DIR = join(ROOT, 'dist');
/** Zbudowana galeria komponentów (tests/galeria/), poza paczką dodatku. */
const GALLERY_DIR = join(ROOT, '.cache', 'galeria');
const GALLERY_PATH = '/galeria/';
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
  '.txt': 'text/plain; charset=utf-8',
};

/** Folder, z którego serwer podaje plik, i ścieżka pliku w nim; galeria ma własny przedrostek ścieżki. */
function locate(hostHeader: string | undefined, path: string): { root: string | undefined; path: string } {
  const host = (hostHeader ?? '').replace(/:\d+$/, '');
  if (TEST_HOSTS.includes(host)) return { root: join(PAGES_DIR, host), path };
  if (host !== '127.0.0.1' && host !== 'localhost') return { root: undefined, path };
  if (path.startsWith(GALLERY_PATH)) return { root: GALLERY_DIR, path: path.slice(GALLERY_PATH.length - 1) };
  return { root: DIST_DIR, path };
}

async function respond(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const requested = decodeURIComponent(new URL(request.url ?? '/', 'http://serwer').pathname);
  const { root, path } = locate(request.headers.host, requested);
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

/** Buduje galerię komponentów do .cache/galeria/ tym samym Svelte i aliasem `@` co dodatek, ale poza dist/. */
export async function buildGallery(): Promise<void> {
  await build({
    configFile: false,
    root: join(ROOT, 'tests', 'galeria'),
    base: './',
    logLevel: 'warn',
    plugins: [svelte()],
    resolve: { alias: { '@': join(ROOT, 'src') } },
    build: { outDir: GALLERY_DIR, emptyOutDir: true, target: 'firefox140', modulePreload: { polyfill: false } },
  });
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
