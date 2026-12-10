// Wspólna atrapa interfejsu browser.* dla stron dodatku otwieranych jak zwykłe strony (TE-04, TE-10).
// Udaje tylko to, czego dodatek naprawdę używa, i rośnie razem z nim. Funkcja trafia do strony jako tekst
// (Playwright addInitScript), więc nie sięga do niczego spoza swoich argumentów.

/** Stan, z którym startuje atrapa na stronie. */
export interface BrowserMockState {
  /** Identyfikator dodatku, ten sam co w manifeście. */
  id: string;
  /** Korzeń stron dodatku na serwerze testowym, odpowiednik moz-extension://…/. */
  baseUrl: string;
}

/** Wstawia atrapę jako globalne browser, zanim wykonają się skrypty strony. */
export function installBrowserMock(state: BrowserMockState): void {
  const browser = {
    runtime: {
      id: state.id,
      getURL: (path: string): string => new URL(path.replace(/^\//, ''), state.baseUrl).href,
    },
  };
  Object.defineProperty(globalThis, 'browser', { value: browser, configurable: true });
}
