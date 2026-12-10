# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.1.0 · **Wersja bazy:** 1 (`SCHEMA_VERSION`, P01-K02-E03) · **Wersja ustawień:** 1 (`SETTINGS_VERSION`, P01-K02-E05)
**Pętla:** P01 · **Kategoria:** P01-K02 Dane, czas i teksty (K01 Fundament zamknięta)
**Etap w toku:** brak
**Poprzedni commit:** `P01-K02-E05: Zapisano wynik etapu i dziennik kategorii`
**Aktualizacja:** 2026-12-11

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9, Rust dla strażnika; budowanie Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień i manifestem; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Bramki: etapu `npm run check` (ok. 30–75 s, testy logiki zależne od zmian od `origin/main`) i kategorii `npm run check:category` (ok. 93 s);
stop na pierwszym błędzie, `-- --od <krok>`, logi w `.cache/bramka/` (D-0044). Hak: strażnik `--staged` i ESLint na indeksie.
CI (`ci.yml`, D-0045): jedno zadanie z bramką kategorii, Firefox Beta i Firefox Playwrighta w cache; sama dokumentacja: tylko strażnik.
Witryna na Pages (`site/`, pusty `updates.json`) wychodzi przez `pages.yml` po zielonym CI na main (D-0046). Wielkie Testy K01: `tests/scenariusze/hardRules.test.ts`.
Testy w Firefoksie (TE-10): `test:pages` (Playwright, atrapa `browser.*`, axe-core, widoki z `tests/support/views.ts`) i `test:firefox` (BiDi, D-0039); `shots` do `.cache/zrzuty/`.
Moduł czasu `src/time/` (D-0050): `now()`, `epochMs`, `dayOf`, `addDays`, `monthOf`, `calendarNow`, `wallClockMs`; zegar testów w `tests/support/clock.ts`.
Teksty `src/i18n/` (D-0051): `TEXTS`, `APP_NAME_FORMS`, `NOUNS`, `numbers.ts`, `calendar.ts`; polecenia manifestu bez klawiszy, opisy z `TEXTS.commands`.
Dane `src/data/` (D-0052): baza `yoink` w wersji 1, `createConnection` z migracjami, `inTransaction`, `DataError`; `idb` tylko w `src/data/`.
Fakty (D-0053): `capture`, `deleteSnippet`, `restoreSnippet` z wpisem, podsumowaniem dnia i `allTime` w jednej transakcji; `readCounters` bez dziennika;
przebudowa całymi dniami ze wznowieniem: `changeDayStartHour`, `requestSummariesRebuild`, `continueRebuild`. Generator danych: `tests/support/generator/` (D-0054).
Ustawienia `src/data/settings/` (D-0055): 25 ustawień w `defaults.ts`, w `storage.local` pod swoimi nazwami z `settingsVersion`, migracje w pamięci;
`liveSettings()` (`values`, `confirmed`, `set`, `resetSection`) w tle i w karcie, która ma poza tym sam nagłówek. Typy `browser.*`: D-0056.

## Następny krok

`P01-K02-E06` Karta ustawień i wspólne komponenty: jedna karta (RZ-09), sekcje z „Przywróć domyślne”, „O dodatku”, `licencje.txt`, WG-01, fonty, „Ogranicz ruch”.

## Ostatnio ukończone

- `P01-K02-E05` Ustawienia (2026-12-11): moduł z wartościami z KONCEPCJI, migracjami i żywą kopią; zmiana dociera między kartami i do tła (D-0055).
## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07).
- `AGENTS.md` ma 13 300 B przy limicie 13 312 B (ST-25): każde dopisanie do AGENTS zatrzyma strażnik, chyba że coś z niego wyjdzie.
- Narzędzia tylko przez skrypty npm z argumentami po `--`, bez `&&` (WAR-045, WAR-051); końce linii sprawdza `git ls-files --eol` (WAR-058).
- Write i Edit zamieniają sekwencje ucieczki Unicode na sam znak (WAR-059): znaki niewidoczne przez `String.fromCodePoint` albo `\u{…}`.
- Czas tylko z `@/time`: dzień zawsze przez `dayOf`, nigdy z milisekund (HAK-063); datę i godzinę dla człowieka formatuje `src/i18n/calendar.ts`.
- Liczba z rzeczownikiem tylko przez `formatCount` albo `countParts`; nowy rzeczownik to wpis w `NOUNS` i wiersz w `tests/i18n/numbers.test.ts`.
- Miejsca modułów: D-0041 i D-0048, inne tylko nową decyzją; punkt wejścia tylko w `ENTRIES` (WAR-047), nowy widok też w `tests/support/views.ts`.
- Narzędzie uruchamiane przez ogranicznik bez własnej wtyczki knipa trafia do `ignoreDependencies` (WAR-043), polecenie systemu do `ignoreBinaries`.
- Testy logiki w `tests/` lustrzanie do `src/` (TE-01), Playwright w `tests/pages/*.spec.ts`, drugi poziom w `tests/firefox/`; commit z polskimi znakami z pliku (`-F`).
- Baza: zapis tylko w `inTransaction`, bez czekania poza bazą (HAK-048); `toExplore` w bazie jako 1/0 (HAK-075); testy przez `useFreshIndexedDb()`; nowy schemat: krok w `MIGRATIONS` (TE-08).
- Dane testowe tylko z generatora (DN-12), identyfikatory przez `tests/support/ids.ts`; zmianę `dayStartHour` tło zleca przez `changeDayStartHour` (P01-K05-E03).
- Ustawienia przez `liveSettings()`: `confirmed` po `await ready`, w interfejsie `values` i `isPending`; nowe to wpis w `SETTING_DEFINITIONS` i źródło w `defaults.test.ts`.
- E06: jedna karta ustawień na raz rozbije `tests/firefox/settings.test.ts`, który otwiera dwie; druga strona testu musi przejść gdzie indziej (D-0055).
- Drugi poziom: karta dodatku i chrome wymagają dostępu systemowego (WAR-048), błędy tła są na wyjściu (WAR-049), po przebudzeniu tła czekasz na `load` (WAR-050).
- `npm run firefox` bez ogranicznika trwa do zamknięcia; zamykasz go według WAR-040 z profilem w `%TEMP%`. Otwarte: WAR-054 (zawieszenie startu), WAR-053 (pismo 150%).
- Wersja po zamknięciu K02 to 0.2.0 (D-0049); audyt K01: pięć porad w łańcuchu `web-ext`, bez poprawki u źródła, do ponownej oceny.
