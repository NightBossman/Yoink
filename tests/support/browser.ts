// Atrapa browser.* w testach logiki (TE-04): ta sama co na stronach w Playwrighcie, świeża przed każdym testem,
// z pustym storage, oraz czekanie, aż zmiany storage dotrą do słuchaczy.
import { beforeEach } from 'vitest';
import { installBrowserMock } from './browserMock';
import { ADDON_ID } from './firefoxPrefs';

/** Przed każdym testem pliku wstawia świeżą atrapę browser.* z pustym storage. */
export function useBrowserMock(): void {
  beforeEach(() => {
    installBrowserMock({ id: ADDON_ID, baseUrl: 'moz-extension://test/' });
  });
}

/** Czeka, aż atrapa doręczy słuchaczom zmiany ze wszystkich zapisów zrobionych do tej chwili. */
export function storageChangesDelivered(): Promise<void> {
  return new Promise((done) => setTimeout(done));
}
