// Drugi poziom testów (TE-10, D-0039): prawdziwy Firefox bez okna z dodatkiem z dist/ wczytanym tymczasowo,
// sterowany protokołem WebDriver BiDi przez wbudowany w Node WebSocket, bez sterownika i bez zależności.
// Każde uruchomienie dostaje świeży profil w .cache/firefox-testy/, usuwany przy zamknięciu (SR-08, SR-09).
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ADDON_ID, ADDON_UUID, FIREFOX_PREFS } from './firefoxPrefs';
import { BIDI_PORT, DIST_DIR } from './testServer';

/** Folder tymczasowych profili; czyści go przygotowanie przebiegu (firefoxSetup.ts). */
export const PROFILES_DIR = resolve(import.meta.dirname, '..', '..', '.cache', 'firefox-testy');
const STARTUP_LIMIT_MS = 60_000;
const SHUTDOWN_LIMIT_MS = 30_000;
const COMMAND_LIMIT_MS = 30_000;

type Prefs = Record<string, string | number | boolean>;
type BidiMessage = {
  id?: number;
  type: 'success' | 'error' | 'event';
  result?: unknown;
  error?: string;
  message?: string;
};
type EvaluateResult = {
  type: 'success' | 'exception';
  result?: { type: string; value?: unknown };
  exceptionDetails?: { text: string };
};
type Tree = { contexts: { context: string; url: string }[] };

/** Karta najwyższego poziomu: identyfikator do `open` i `page` oraz adres strony. */
export interface Tab {
  context: string;
  url: string;
}
type SessionParts = { child: ChildProcess; bidi: Bidi; profile: string; output: string[]; tab: string; chrome: string };

/** Firefox Beta właściciela na Windowsie, w CI ten z PATH; FIREFOX_BIN wskazuje inny (SR-08). */
function firefoxBinary(): string {
  if (process.env.FIREFOX_BIN) return process.env.FIREFOX_BIN;
  return process.platform === 'win32' ? 'C:\\Program Files\\Mozilla Firefox\\firefox.exe' : 'firefox';
}

/** Zapisuje user.js; JSON.stringify daje cudzysłowom w wartościach znak ucieczki, czego brakuje w web-ext (WAR-042). */
function writeUserJs(profile: string, prefs: Prefs): void {
  const lines = Object.entries(prefs).map(
    ([name, value]) => `user_pref(${JSON.stringify(name)}, ${JSON.stringify(value)});`,
  );
  writeFileSync(join(profile, 'user.js'), `${lines.join('\n')}\n`);
}

function killTree(child: ChildProcess): void {
  if (child.exitCode !== null || child.pid === undefined) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/T', '/F', '/PID', String(child.pid)], { stdio: 'ignore' });
  else child.kill('SIGKILL');
}

function waitForExit(child: ChildProcess, limitMs: number): Promise<boolean> {
  if (child.exitCode !== null) return Promise.resolve(true);
  return new Promise((done) => {
    const timer = setTimeout(() => {
      done(false);
    }, limitMs);
    child.once('exit', () => {
      clearTimeout(timer);
      done(true);
    });
  });
}

/** Zbiera wyjście Firefoksa: adres WebDriver BiDi przy starcie, potem wypisane console.error (WAR-049). */
function collectOutput(child: ChildProcess): string[] {
  const output: string[] = [];
  const onData = (chunk: Buffer): void => {
    output.push(chunk.toString());
  };
  child.stdout?.on('data', onData);
  child.stderr?.on('data', onData);
  return output;
}

/** Czeka, aż Firefox wypisze adres WebDriver BiDi; limit jest siatką bezpieczeństwa, a nie stałym czekaniem (TE-05). */
function waitForBidiUrl(child: ChildProcess, output: string[]): Promise<string> {
  return new Promise((done, fail) => {
    const timer = setTimeout(() => {
      fail(new Error(`Firefox nie wystartował w ${String(STARTUP_LIMIT_MS / 1000)} s:\n${output.join('')}`));
    }, STARTUP_LIMIT_MS);
    const check = (): void => {
      const match = /WebDriver BiDi listening on (ws:\/\/\S+)/.exec(output.join(''));
      if (match?.[1] === undefined) return;
      clearTimeout(timer);
      child.stdout?.off('data', check);
      child.stderr?.off('data', check);
      done(match[1]);
    };
    child.stdout?.on('data', check);
    child.stderr?.on('data', check);
    child.once('exit', (code) => {
      clearTimeout(timer);
      fail(new Error(`Firefox zakończył się kodem ${String(code)} przed startem:\n${output.join('')}`));
    });
  });
}

class Bidi {
  readonly #socket: WebSocket;
  readonly #pending = new Map<number, (message: BidiMessage) => void>();
  #nextId = 0;

  private constructor(socket: WebSocket) {
    this.#socket = socket;
    socket.addEventListener('message', (event: MessageEvent<string>) => {
      const message = JSON.parse(event.data) as BidiMessage;
      if (message.id === undefined) return;
      this.#pending.get(message.id)?.(message);
      this.#pending.delete(message.id);
    });
  }

  static async connect(url: string): Promise<Bidi> {
    const socket = new WebSocket(`${url}/session`);
    await new Promise((done, fail) => {
      const timer = setTimeout(() => {
        fail(new Error(`Połączenie WebDriver BiDi: brak odpowiedzi w ${String(COMMAND_LIMIT_MS / 1000)} s.`));
      }, COMMAND_LIMIT_MS);
      socket.addEventListener('open', () => {
        clearTimeout(timer);
        done(undefined);
      });
      socket.addEventListener('error', () => {
        clearTimeout(timer);
        fail(new Error(`Połączenie WebDriver BiDi z ${url} nie powiodło się.`));
      });
    });
    return new Bidi(socket);
  }

  send<T>(method: string, params: object = {}): Promise<T> {
    const id = ++this.#nextId;
    return new Promise((done, fail) => {
      const timer = setTimeout(() => {
        this.#pending.delete(id);
        fail(new Error(`${method}: brak odpowiedzi Firefoksa w ${String(COMMAND_LIMIT_MS / 1000)} s.`));
      }, COMMAND_LIMIT_MS);
      this.#pending.set(id, (message) => {
        clearTimeout(timer);
        if (message.type === 'success') done(message.result as T);
        else fail(new Error(`${method}: ${message.error ?? ''} ${message.message ?? ''}`));
      });
      this.#socket.send(JSON.stringify({ id, method, params }));
    });
  }

  close(): void {
    this.#socket.close();
  }
}

/** Firefox z wczytanym dodatkiem: karta treści do otwierania stron i zakres chrome do zaglądania w stan dodatku. */
export class FirefoxSession {
  readonly #child: ChildProcess;
  readonly #bidi: Bidi;
  readonly #profile: string;
  readonly #output: string[];
  readonly #tab: string;
  readonly #chrome: string;

  private constructor(parts: SessionParts) {
    this.#child = parts.child;
    this.#bidi = parts.bidi;
    this.#profile = parts.profile;
    this.#output = parts.output;
    this.#tab = parts.tab;
    this.#chrome = parts.chrome;
  }

  /** Uruchamia Firefoksa ze świeżym profilem, instaluje dodatek tymczasowo i sprawdza jego stały identyfikator. */
  static async launch(extraPrefs: Prefs = {}): Promise<FirefoxSession> {
    mkdirSync(PROFILES_DIR, { recursive: true });
    const profile = mkdtempSync(join(PROFILES_DIR, 'profil-'));
    writeUserJs(profile, { ...FIREFOX_PREFS, ...extraPrefs });
    const args = ['-no-remote', '-wait-for-browser', '-profile', profile, '--remote-debugging-port', String(BIDI_PORT)];
    if (process.env.YOINK_HEADED !== '1') args.unshift('-headless');
    const child = spawn(firefoxBinary(), [...args, 'about:blank'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      // Zakres chrome i karty moz-extension:// wymagają dostępu systemowego, patrz WAR-048.
      env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1', MOZ_CRASHREPORTER_DISABLE: '1' },
    });
    const output = collectOutput(child);
    try {
      const bidi = await Bidi.connect(await waitForBidiUrl(child, output));
      await bidi.send('session.new', { capabilities: {} });
      const installed = await bidi.send<{ extension: string }>('webExtension.install', {
        extensionData: { type: 'path', path: DIST_DIR },
      });
      if (installed.extension !== ADDON_ID) throw new Error(`Wczytano obcy dodatek: ${installed.extension}`);
      const tab = (await bidi.send<Tree>('browsingContext.getTree', {})).contexts[0]?.context ?? '';
      const chrome =
        (await bidi.send<Tree>('browsingContext.getTree', { 'moz:scope': 'chrome' })).contexts[0]?.context ?? '';
      const session = new FirefoxSession({ child, bidi, profile, output, tab, chrome });
      const uuid = await session.chrome<string | null>(
        `return WebExtensionPolicy.getByID(${JSON.stringify(ADDON_ID)})?.mozExtensionHostname ?? null;`,
      );
      if (uuid !== ADDON_UUID) throw new Error(`Dodatek ma identyfikator ${String(uuid)} zamiast stałego (WAR-042).`);
      return session;
    } catch (error) {
      killTree(child);
      await waitForExit(child, SHUTDOWN_LIMIT_MS);
      rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`${reason}\nKońcówka wyjścia Firefoksa:\n${output.join('').slice(-2000)}`, { cause: error });
    }
  }

  /** Pierwsza karta treści, ta, w której `open` i `page` działają domyślnie. */
  get tab(): string {
    return this.#tab;
  }

  /** Adres pliku dodatku, np. addonUrl('pages/settings/index.html'). */
  addonUrl(path: string): string {
    return `moz-extension://${ADDON_UUID}/${path}`;
  }

  /** Otwiera adres w karcie (domyślnie pierwszej) i czeka na pełne wczytanie strony. */
  async open(url: string, tab = this.#tab): Promise<void> {
    await this.#bidi.send('browsingContext.navigate', { context: tab, url, wait: 'complete' });
  }

  /** Otwiera adres w nowej karcie i zwraca jej identyfikator; `wait: 'none'` nie czeka na wczytanie strony. */
  async openTab(url: string, wait: 'complete' | 'none' = 'complete'): Promise<string> {
    const { context } = await this.#bidi.send<{ context: string }>('browsingContext.create', { type: 'tab' });
    await this.#bidi.send('browsingContext.navigate', { context, url, wait });
    return context;
  }

  /** Prawe kliknięcie w punkcie strony wybranej karty (piksele CSS od lewego górnego rogu), jak myszą właściciela. */
  async rightClick(x: number, y: number, tab = this.#tab): Promise<void> {
    const pointer = [
      { type: 'pointerMove', x: Math.round(x), y: Math.round(y), origin: 'viewport' },
      { type: 'pointerDown', button: 2 },
      { type: 'pointerUp', button: 2 },
    ];
    const actions = [{ type: 'pointer', id: 'mysz', parameters: { pointerType: 'mouse' }, actions: pointer }];
    await this.#bidi.send('input.performActions', { context: tab, actions });
    await this.#bidi.send('input.releaseActions', { context: tab });
  }

  /** Instaluje tymczasowo dodatek z folderu, np. nowszą wersję w miejsce wczytanej, jak aktualizacja (RZ-11). */
  async installAddon(path: string): Promise<void> {
    const installed = await this.#bidi.send<{ extension: string }>('webExtension.install', {
      extensionData: { type: 'path', path },
    });
    if (installed.extension !== ADDON_ID) throw new Error(`Wczytano obcy dodatek: ${installed.extension}`);
  }

  /** Zamyka kartę, np. stronę dodatku, której test już nie potrzebuje. */
  async closeTab(tab: string): Promise<void> {
    await this.#bidi.send('browsingContext.close', { context: tab });
  }

  /** Karty najwyższego poziomu we wszystkich oknach, z adresami. */
  async tabs(): Promise<Tab[]> {
    const tree = await this.#bidi.send<Tree>('browsingContext.getTree', { maxDepth: 0 });
    return tree.contexts.map(({ context, url }) => ({ context, url }));
  }

  /** Ustawia obszar strony wybranej karty w pikselach CSS, jak profile ekranu z TE-11, zmieniając rozmiar okna. */
  async resizeContent(width: number, height: number): Promise<void> {
    // BiDi nie zmienia obszaru stron dodatku (`setViewport`: „privileged scope”), więc okno dostaje zapas na pasek.
    await this.chrome(`
      const content = gBrowser.selectedBrowser;
      window.resizeTo(${String(width)} + window.outerWidth - content.clientWidth, ${String(height)} + window.outerHeight - content.clientHeight);
      while (content.clientWidth !== ${String(width)} || content.clientHeight !== ${String(height)})
        await new Promise((done) => setTimeout(done, 50));
    `);
  }

  /** Zrzut widocznej części strony w wybranej karcie jako PNG, rysowany przez Firefoksa w zakresie chrome. */
  async screenshot(): Promise<Buffer> {
    const url = await this.chrome<string>(`
      const bitmap = await gBrowser.selectedBrowser.browsingContext.currentWindowGlobal.drawSnapshot(null, 1, 'white');
      const canvas = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      canvas.getContext('2d').drawImage(bitmap, 0, 0);
      return canvas.toDataURL('image/png');
    `);
    return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  }

  /** Wykonuje ciało funkcji asynchronicznej na stronie w karcie (domyślnie pierwszej); wynik wraca przez JSON. */
  page<T>(body: string, tab = this.#tab): Promise<T> {
    return this.#evaluate(tab, body);
  }

  /** Wykonuje ciało funkcji asynchronicznej w oknie przeglądarki, z uprawnieniami systemowymi. */
  chrome<T>(body: string): Promise<T> {
    return this.#evaluate(this.#chrome, body);
  }

  /** Błędy z przebiegu: nieobsłużone wyjątki z kontekstów dodatku i każde wypisane console.error (WAR-049). */
  async addonErrors(): Promise<string[]> {
    const exceptions = await this.chrome<string[]>(`
      const errorFlags = Ci.nsIScriptError.warningFlag | Ci.nsIScriptError.infoFlag;
      return Services.console.getMessageArray()
        .filter((m) => m instanceof Ci.nsIScriptError && !(m.flags & errorFlags))
        .filter((m) => m.sourceName.startsWith(${JSON.stringify(this.addonUrl(''))}))
        .map((m) => m.sourceName + ':' + m.lineNumber + ' ' + m.errorMessage);
    `);
    const logged = this.#output
      .join('')
      .split(/\r?\n/)
      .filter((line) => line.startsWith('console.error: '));
    return [...exceptions, ...logged];
  }

  /** Stan tła dodatku według Firefoksa, np. „running” albo „stopped”. */
  backgroundState(): Promise<string> {
    return this.chrome(`
      const { ExtensionParent } = ChromeUtils.importESModule('resource://gre/modules/ExtensionParent.sys.mjs');
      return String(ExtensionParent.GlobalManager.getExtension(${JSON.stringify(ADDON_ID)})?.backgroundState);
    `);
  }

  /** Zamyka Firefoksa i usuwa jego profil; gdy nie zamknie się sam, zamyka całe drzewo procesów (WAR-040). */
  async close(): Promise<void> {
    await this.#bidi.send('browser.close').catch(() => undefined);
    this.#bidi.close();
    if (!(await waitForExit(this.#child, SHUTDOWN_LIMIT_MS))) killTree(this.#child);
    await waitForExit(this.#child, SHUTDOWN_LIMIT_MS);
    rmSync(this.#profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }

  async #evaluate<T>(context: string, body: string): Promise<T> {
    const expression = `(async () => { ${body} })().then((value) => JSON.stringify(value))`;
    const outcome = await this.#bidi.send<EvaluateResult>('script.evaluate', {
      expression,
      target: { context },
      awaitPromise: true,
    });
    if (outcome.type === 'exception') throw new Error(`Błąd w Firefoksie: ${outcome.exceptionDetails?.text ?? ''}`);
    const value = outcome.result?.value;
    return (typeof value === 'string' ? JSON.parse(value) : undefined) as T;
  }
}

/** Żywa kopia ustawień strony pod stałym kluczem kontekstu JavaScriptu (src/data/settings/live.ts), do `page`. */
export const PAGE_LIVE_SETTINGS = `globalThis[Symbol.for('yoink.liveSettings')]`;

/** Ciało `page`, po którym `live` to gotowa żywa kopia ustawień tła; budzone tło najpierw czeka na „load” (WAR-050). */
export const BACKGROUND_LIVE_SETTINGS = `
  const background = await browser.runtime.getBackgroundPage();
  if (background.document.readyState !== 'complete')
    await new Promise((loaded) => background.addEventListener('load', loaded, { once: true }));
  const live = background[Symbol.for('yoink.liveSettings')];
  await live.ready;
`;

/** Czeka, aż warunek się spełni, sprawdzając go co 100 ms; limit to siatka bezpieczeństwa (TE-05, HAK-010). */
export async function waitUntil(check: () => Promise<boolean>, what: string, limitMs = 30_000): Promise<void> {
  for (let waited = 0; !(await check()); waited += 100) {
    if (waited >= limitMs) throw new Error(`Nie doczekano się: ${what}.`);
    await new Promise((done) => setTimeout(done, 100));
  }
}
