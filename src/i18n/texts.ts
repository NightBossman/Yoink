// Teksty interfejsu Yoinka i teksty, które pokazuje sam Firefox (manifest); żaden plik poza src/i18n/ ich nie zawiera (PL-01).
import { APP_NAME_FORMS } from './appName.ts'; // plik czyta też vite.config.ts, patrz WAR-060

/** Teksty dodatku według miejsca, w którym się pojawiają. */
export const TEXTS = {
  /** Opis dodatku w panelu dodatków Firefoksa, wpisywany do manifestu przy budowaniu. */
  addonDescription:
    'Zgarnia zaznaczony tekst z menu kontekstowego i odkłada wycinki w jednym magazynie, według stron i dni.',
  /** Opisy poleceń w menedżerze skrótów Firefoksa, wpisywane do `commands` manifestu przy budowaniu (RZ-07). */
  commands: {
    capture: 'Zgarnij zaznaczony tekst',
    _execute_action: `Otwórz okienko ${APP_NAME_FORMS.D}`,
  },
  /** Tytuł karty ustawień i jej nagłówek. */
  settingsTitle: 'Ustawienia',
} as const;
