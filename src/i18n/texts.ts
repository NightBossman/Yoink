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
  /** Opisy problemów z bazą dla wskaźnika stanu i diagnostyki, bez treści wycinków (DN-12). */
  dataProblems: {
    diskFull: 'Zapis się nie udał, bo zabrakło miejsca na dysku. Nic nie zostało zapisane w połowie.',
    databaseUnavailable: 'Nie udało się otworzyć bazy wycinków.',
    databaseBlocked: `Aktualizacja bazy czeka, aż starsza karta ${APP_NAME_FORMS.D} ją zwolni. Odśwież pozostałe karty ${APP_NAME_FORMS.D}.`,
    databaseNewer: `Baza pochodzi z nowszej wersji ${APP_NAME_FORMS.D}. Odśwież tę kartę.`,
    migrationFailed: 'Aktualizacja bazy się nie udała. Baza została w poprzedniej wersji, ze wszystkimi wycinkami.',
    transactionInactive: `Wewnętrzny błąd ${APP_NAME_FORMS.D}: zapis do bazy zakończył się przed czasem.`,
    operationFailed: 'Operacja na bazie się nie udała i została cofnięta w całości.',
  },
} as const;
