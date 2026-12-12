// Atrapa browser.* w testach logiki (TE-04): ta sama co na stronach w Playwrighcie, świeża przed każdym testem,
// z pustym storage i bez kopii modułów trzymanych na kontekst (ustawienia, droga zdarzeń), oraz czekanie, aż zmiany
// storage dotrą do słuchaczy.
import { afterEach, beforeEach } from 'vitest';
import type { LiveSettings } from '@/data/settings/live';
import { installBrowserMock } from './browserMock';
import { ADDON_ID } from './firefoxPrefs';

/** Klucze, pod którymi moduły trzymają jedną kopię na kontekst JavaScriptu. */
const LIVE_SETTINGS = Symbol.for('yoink.liveSettings');
const EVENT_BUS = Symbol.for('yoink.eventBus');

/** Zamyka i zapomina kopie modułów z kontekstu, żeby następny test zaczynał bez słuchaczy i kanałów poprzedniego. */
function forgetRealmModules(): void {
  const realm = globalThis as typeof globalThis & Record<symbol, unknown>;
  (realm[LIVE_SETTINGS] as LiveSettings | undefined)?.close();
  (realm[EVENT_BUS] as { channel: BroadcastChannel | null } | undefined)?.channel?.close();
  Reflect.deleteProperty(realm, LIVE_SETTINGS);
  Reflect.deleteProperty(realm, EVENT_BUS);
}

/** Przed każdym testem pliku wstawia świeżą atrapę browser.* z pustym storage, bez kopii modułów z poprzedniego. */
export function useBrowserMock(): void {
  beforeEach(() => {
    installBrowserMock({ id: ADDON_ID, baseUrl: 'moz-extension://test/' });
  });
  afterEach(forgetRealmModules);
}

/** Czeka, aż atrapa doręczy słuchaczom zmiany ze wszystkich zapisów zrobionych do tej chwili. */
export function storageChangesDelivered(): Promise<void> {
  return new Promise((done) => setTimeout(done));
}
