// Teksty interfejsu Yoinka i teksty, które pokazuje sam Firefox (manifest); żaden plik poza src/i18n/ ich nie zawiera (PL-01).
import { APP_NAME, APP_NAME_FORMS } from './appName.ts'; // plik czyta też vite.config.ts, patrz WAR-060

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
  /** Pozycje menu kontekstowego i menu ikony (RZ-04); „%s” zastępuje Firefox zaznaczonym tekstem. */
  menus: {
    capture: 'Zgarnij „%s”',
    captureWord: 'Zgarnij słówko',
    captureFragment: 'Zgarnij fragment',
    pause: `Wstrzymaj ${APP_NAME_FORMS.B}`,
    resume: `Wznów ${APP_NAME_FORMS.B}`,
  },
  /** Nazwy stanów dodatku (KONCEPCJA, „Wskaźnik stanu”); pozostałe dochodzą ze wskaźnikiem stanu. */
  status: {
    ok: 'Działa',
    paused: 'Wstrzymany',
  },
  /** Karta ustawień: nagłówek, sekcje z KONCEPCJI („Ustawienia”), opcje z opisem jednym zdaniem i stany zapisu (WG-16). */
  settings: {
    title: 'Ustawienia',
    restoreDefaults: 'Przywróć domyślne',
    readFailed: 'Nie udało się odczytać ustawień. Odśwież tę kartę.',
    on: 'Włączone',
    off: 'Wyłączone',
    saving: 'Zapisywanie…',
    saveFailed: 'Nie udało się zapisać zmiany. Spróbuj jeszcze raz.',
    sections: {
      capture: 'Zgarnianie',
      appearanceSound: 'Wygląd i dźwięk',
      about: 'O dodatku',
    },
    options: {
      paused: {
        label: 'Wstrzymanie',
        description: `Wstrzymany ${APP_NAME} nie pokazuje się w menu po zaznaczeniu tekstu. To samo zrobisz w menu pod prawym przyciskiem na jego ikonie.`,
      },
      menuItems: {
        label: 'Pozycje w menu',
        description: `Jedna pozycja sama rozpozna słówko i fragment. Dwie pozwalają wybrać od razu, a Firefox zbiera je w podmenu „${APP_NAME}”.`,
        single: 'Jedna pozycja',
        split: 'Dwie pozycje',
      },
      reduceMotion: {
        label: 'Ogranicz ruch',
        description: 'Przesunięcia i powiększenia zamieniają się w spokojne przenikanie, a nic nie znika skokowo.',
      },
    },
    systemReducedMotion: `System prosi o ograniczony ruch, więc ${APP_NAME} ogranicza go także przy wyłączonym przełączniku.`,
    about: {
      version: 'Wersja',
      credits: 'Autorzy zasobów z zewnątrz',
      licenses: 'Teksty licencji',
      license: 'Licencja',
      opensInNewTab: 'otwiera się w nowej karcie',
    },
  },
  /** Plik `licencje.txt` w paczce dodatku: nagłówek przed tekstami licencji (WG-13). */
  licensesFile: {
    title: `${APP_NAME}: noty o prawach autorskich i teksty licencji`,
    intro: `Paczka dodatku zawiera kod ${APP_NAME_FORMS.D} na licencji MIT i cudzą pracę wymienioną niżej. Licencje wymagają, żeby nota o prawach autorskich i pełny tekst licencji szły razem z każdą kopią.`,
  },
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
