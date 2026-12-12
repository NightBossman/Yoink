// Widoki dodatku i strona na Pages oraz profile ekranu, na których oglądają je testy stron i zrzuty (TE-11, WG-15).
// Nowy widok dopisujesz tutaj, a jego adres bierzesz z manifestu albo z konfiguracji budowania.
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import manifest from '@/manifest.json' with { type: 'json' };

/** Profil ekranu z TE-11: nazwa pliku zrzutu i obszar strony w pikselach CSS. */
export interface ScreenProfile {
  name: string;
  width: number;
  height: number;
}

/** Okienko spod ikony ma jeden rozmiar, a karty dodatku trzy szerokości okna. */
export const SCREEN_PROFILES = {
  popup: [{ name: 'okienko', width: 560, height: 420 }],
  card: [
    { name: 'karta-1080p', width: 1920, height: 950 },
    { name: 'karta-polowa', width: 950, height: 950 },
    { name: 'karta-720p', width: 1280, height: 600 },
  ],
} satisfies Record<string, ScreenProfile[]>;

/** Widok dodatku: nazwa w zrzutach, adres względem korzenia dodatku (albo pełny) i rodzaj profili. */
export interface AddonView {
  name: string;
  path: string;
  kind: keyof typeof SCREEN_PROFILES;
}

/** Folder, w którym przygotowanie przebiegu składa stronę Yoinka na Pages (scripts/site.mjs, RP-06). */
export const SITE_DIR = resolve(import.meta.dirname, '..', '..', '.cache', 'strona');

export const VIEWS: AddonView[] = [
  { name: 'ustawienia', path: manifest.options_ui.page, kind: 'card' },
  { name: 'ustawienia-wyglad-i-dzwiek', path: `${manifest.options_ui.page}#wyglad-i-dzwiek`, kind: 'card' },
  { name: 'ustawienia-o-dodatku', path: `${manifest.options_ui.page}#o-dodatku`, kind: 'card' },
  // Galeria komponentów z tests/galeria/, budowana poza paczką dodatku (testServer.ts).
  { name: 'komponenty', path: 'galeria/index.html', kind: 'card' },
  { name: 'strona-pages', path: pathToFileURL(join(SITE_DIR, 'index.html')).href, kind: 'card' },
];
