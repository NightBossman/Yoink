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

/** Wstawia atrapę jako globalne browser, zanim wykonają się skrypty strony; każde wywołanie daje pusty storage. */
export function installBrowserMock(state: BrowserMockState): void {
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
      return Promise.resolve(Object.fromEntries(found) as Record<string, unknown>);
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
  const browser = {
    runtime: {
      id: state.id,
      getURL: (path: string): string => new URL(path.replace(/^\//, ''), state.baseUrl).href,
    },
    storage: { local },
  };
  Object.defineProperty(globalThis, 'browser', { value: browser, configurable: true });
}
