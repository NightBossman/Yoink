// Ustawienia Firefoksa do testów, w jednym miejscu (P01-K01-E04, RZ-12): trafiają do user.js świeżego profilu
// drugiego poziomu, a ustawienia hostów także do Firefoksa Playwrighta. Resztę ustawień automatyzacji Firefox
// nadaje sam, gdy słucha poleceń WebDriver BiDi (remote.prefs.recommended).
import manifest from '@/manifest.json' with { type: 'json' };
import { TEST_HOSTS } from './testServer';

type Prefs = Record<string, string | number | boolean>;

/** Identyfikator dodatku z manifestu, jedynego miejsca, gdzie jest zapisany. */
export const ADDON_ID = manifest.browser_specific_settings.gecko.id;

/** Stały identyfikator moz-extension:// dodatku w testach, żeby adresy jego stron były znane z góry (WAR-042). */
export const ADDON_UUID = '6b0f7a1e-0000-4000-8000-00000000e004';

/** Hosty stron testowych kierowane na komputer lokalny, po http bez prób przejścia na https. */
export const HOST_PREFS: Prefs = {
  'network.dns.localDomains': TEST_HOSTS.join(','),
  'dom.security.https_first': false,
};

/** Komplet ustawień profilu drugiego poziomu; console.error z procesu dodatków trafia na wyjście Firefoksa (WAR-049). */
export const FIREFOX_PREFS: Prefs = {
  ...HOST_PREFS,
  'extensions.webextensions.uuids': JSON.stringify({ [ADDON_ID]: ADDON_UUID }),
  'devtools.console.stdout.content': true,
};

/** Dokładka dla testów uśpienia tła: Firefox usypia je po sekundzie bezczynności zamiast po 30 s (RZ-12). */
export const BACKGROUND_IDLE_PREFS: Prefs = {
  'extensions.background.idle.timeout': 1000,
};
