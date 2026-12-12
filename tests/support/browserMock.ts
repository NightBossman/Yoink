// Wspólna atrapa interfejsu browser.* dla stron dodatku w Playwrighcie i dla testów logiki w Node (TE-04, TE-10).
// Udaje tylko to, czego dodatek naprawdę używa, i rośnie razem z nim. Funkcja trafia do strony jako tekst
// (Playwright addInitScript), więc nie sięga do niczego spoza swoich argumentów.

/** Stan, z którym startuje atrapa na stronie. */
export interface BrowserMockState {
  /** Identyfikator dodatku, ten sam co w manifeście. */
  id: string;
  /** Korzeń stron dodatku na serwerze testowym, odpowiednik moz-extension://…/. */
  baseUrl: string;
}

type StorageChanges = Record<string, { oldValue?: unknown; newValue?: unknown }>;
type ChangeListener = (changes: StorageChanges) => void;
type MessageListener = (message: unknown) => unknown;
type MenuClickListener = (info: { menuItemId: string | number }) => void;

/** Pozycja menu w atrapie: właściwości z `menus.create` po zmianach z `menus.update`. */
export type BrowserMockMenuItem = Record<string, unknown> & { id: string };

/** Sterowanie atrapą z testu: wiadomość z innej części dodatku, pozycje menu i kliknięcie pozycji. */
export interface BrowserMockControls {
  browserMockReceive: (message: unknown) => void;
  browserMockMenus: () => BrowserMockMenuItem[];
  browserMockClickMenu: (menuItemId: string) => void;
}

/** Wywołanie API dodatku zapisane przez atrapę: nazwa metody i argumenty. */
export type BrowserMockCall = [method: string, ...args: unknown[]];

/** Sterowanie odczytami storage z testu: przy `browserMockHoldReads` czekają na `browserMockReleaseReads()`. */
export interface BrowserMockReads {
  browserMockHoldReads?: boolean;
  browserMockReleaseReads?: () => void;
}

/**
 * Wstawia atrapę jako globalne browser, zanim wykonają się skrypty strony; każde wywołanie daje pusty storage.
 * Karta strony ma losowy identyfikator, a wywołania kart, okien, menu i wiadomości trafiają do `globalThis.browserMockCalls`.
 */
export function installBrowserMock(state: BrowserMockState): void {
  const calls: BrowserMockCall[] = [];
  const heldReads: (() => void)[] = [];
  const reads = globalThis as typeof globalThis & BrowserMockReads;
  const tabId = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
  const record = <Result>(call: BrowserMockCall, result: Result): Promise<Result> => {
    calls.push(call);
    return Promise.resolve(result);
  };
  const items = new Map<string, unknown>();
  const listeners = new Set<ChangeListener>();
  // Jak w Firefoksie: wartości są kopiowane, a słuchacze dostają zmiany już po spełnieniu obietnicy zapisu.
  const notify = (changes: StorageChanges): void => {
    if (Object.keys(changes).length === 0) return;
    setTimeout(() => {
      for (const listener of [...listeners]) listener(structuredClone(changes));
    });
  };
  const change = (key: string, newValue: unknown, changes: StorageChanges): void => {
    const entry: { oldValue?: unknown; newValue?: unknown } = {};
    if (items.has(key)) entry.oldValue = structuredClone(items.get(key));
    if (newValue === undefined) {
      items.delete(key);
    } else {
      items.set(key, structuredClone(newValue));
      entry.newValue = structuredClone(newValue);
    }
    changes[key] = entry;
  };
  const local = {
    get: (keys?: null | string | string[]): Promise<Record<string, unknown>> => {
      const wanted = keys === null || keys === undefined ? [...items.keys()] : typeof keys === 'string' ? [keys] : keys;
      const found = wanted.filter((key) => items.has(key)).map((key) => [key, structuredClone(items.get(key))]);
      const result = Object.fromEntries(found) as Record<string, unknown>;
      if (reads.browserMockHoldReads !== true) return Promise.resolve(result);
      return new Promise((resolve) => {
        heldReads.push(() => {
          resolve(result);
        });
      });
    },
    set: (values: Record<string, unknown>): Promise<void> => {
      const changes: StorageChanges = {};
      for (const [key, value] of Object.entries(values)) change(key, value, changes);
      notify(changes);
      return Promise.resolve();
    },
    remove: (keys: string | string[]): Promise<void> => {
      const changes: StorageChanges = {};
      for (const key of typeof keys === 'string' ? [keys] : keys) if (items.has(key)) change(key, undefined, changes);
      notify(changes);
      return Promise.resolve();
    },
    onChanged: {
      addListener: (listener: ChangeListener): void => void listeners.add(listener),
      removeListener: (listener: ChangeListener): void => void listeners.delete(listener),
      hasListener: (listener: ChangeListener): boolean => listeners.has(listener),
    },
  };
  const messageListeners = new Set<MessageListener>();
  const menuItems = new Map<string, BrowserMockMenuItem>();
  const menuClickListeners = new Set<MenuClickListener>();
  const runtime = {
    id: state.id,
    lastError: undefined as { message: string } | undefined,
    getURL: (path: string): string => new URL(path.replace(/^\//, ''), state.baseUrl).href,
    getManifest: (): { version: string } => ({ version: '0.0.0' }),
    // Wiadomość idzie do innych części dodatku, których atrapa nie ma, więc zostaje tylko zapisana.
    sendMessage: (message: unknown): Promise<undefined> =>
      record(['runtime.sendMessage', structuredClone(message)], undefined),
    onMessage: {
      addListener: (listener: MessageListener): void => void messageListeners.add(listener),
      removeListener: (listener: MessageListener): void => void messageListeners.delete(listener),
      hasListener: (listener: MessageListener): boolean => messageListeners.has(listener),
    },
  };
  // Jak w Firefoksie: identyfikator już obecny jest błędem w runtime.lastError, a nie wyjątkiem.
  const menus = {
    create: (properties: BrowserMockMenuItem, callback?: () => void): string => {
      calls.push(['menus.create', structuredClone(properties)]);
      const duplicate = menuItems.has(properties.id);
      if (!duplicate) menuItems.set(properties.id, structuredClone(properties));
      setTimeout(() => {
        runtime.lastError = duplicate ? { message: `ID already exists: ${properties.id}` } : undefined;
        callback?.();
        runtime.lastError = undefined;
      });
      return properties.id;
    },
    update: (id: string, properties: object): Promise<void> => {
      calls.push(['menus.update', id, structuredClone(properties)]);
      const item = menuItems.get(id);
      if (item === undefined) return Promise.reject(new Error(`Could not find any MenuItem with id: ${id}`));
      Object.assign(item, structuredClone(properties));
      return Promise.resolve();
    },
    refresh: (): Promise<undefined> => record(['menus.refresh'], undefined),
    remove: (id: string): Promise<void> => {
      calls.push(['menus.remove', id]);
      if (!menuItems.delete(id)) return Promise.reject(new Error(`Could not find any MenuItem with id: ${id}`));
      return Promise.resolve();
    },
    onClicked: {
      addListener: (listener: MenuClickListener): void => void menuClickListeners.add(listener),
      removeListener: (listener: MenuClickListener): void => void menuClickListeners.delete(listener),
      hasListener: (listener: MenuClickListener): boolean => menuClickListeners.has(listener),
    },
  };
  const controls: BrowserMockControls = {
    browserMockReceive: (message) => {
      for (const listener of [...messageListeners]) listener(structuredClone(message));
    },
    browserMockMenus: () => [...menuItems.values()].map((item) => structuredClone(item)),
    browserMockClickMenu: (menuItemId) => {
      for (const listener of [...menuClickListeners]) listener({ menuItemId });
    },
  };
  const browser = {
    runtime,
    menus,
    storage: { local },
    tabs: {
      getCurrent: (): Promise<{ id: number; windowId: number }> => Promise.resolve({ id: tabId, windowId: 1 }),
      update: (id: number, properties: object): Promise<{ id: number }> =>
        record(['tabs.update', id, properties], { id }),
      remove: (id: number): Promise<undefined> => record(['tabs.remove', id], undefined),
    },
    windows: {
      update: (id: number, info: object): Promise<{ id: number }> => record(['windows.update', id, info], { id }),
    },
  };
  Object.defineProperty(globalThis, 'browser', { value: browser, configurable: true });
  Object.defineProperty(globalThis, 'browserMockCalls', { value: calls, configurable: true });
  for (const [name, value] of Object.entries(controls))
    Object.defineProperty(globalThis, name, { value, configurable: true });
  reads.browserMockReleaseReads = () => {
    reads.browserMockHoldReads = false;
    for (const release of heldReads.splice(0)) release();
  };
}
