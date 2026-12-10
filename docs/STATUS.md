# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.1.0 · **Wersja bazy:** 1 (`SCHEMA_VERSION`, P01-K02-E03)
**Pętla:** P01 · **Kategoria:** P01-K02 Dane, czas i teksty (K01 Fundament zamknięta)
**Etap w toku:** brak
**Poprzedni commit:** `P01-K02-E04: Zapisano wynik etapu i dziennik kategorii`
**Aktualizacja:** 2026-12-10

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9, Rust dla strażnika; budowanie Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień i manifestem; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Bramki: etapu `npm run check` (ok. 30–75 s, testy logiki zależne od zmian od `origin/main`) i kategorii `npm run check:category` (ok. 93 s);
stop na pierwszym błędzie, `-- --od <krok>`, logi w `.cache/bramka/` (D-0044). Hak: strażnik `--staged` i ESLint na indeksie.
CI (`ci.yml`, D-0045): jedno zadanie z bramką kategorii, Firefox Beta i Firefox Playwrighta w cache; sama dokumentacja: tylko strażnik.
Witryna na Pages ze źródłem w `site/` i `updates.json` z pustą listą wersji; publikuje ją `pages.yml` po zielonym CI na main,
gdy zmieniło się jej źródło (D-0046). Wielkie Testy K01: `tests/scenariusze/hardRules.test.ts` (hak zatrzymuje 17 naruszeń).
Testy w Firefoksie (TE-10): `test:pages` (Playwright, atrapa `browser.*`, axe-core, widoki z `tests/support/views.ts`) i `test:firefox` (BiDi, D-0039); `shots` do `.cache/zrzuty/`.
Moduł czasu `src/time/` (D-0050): `now()`, `epochMs`, `dayOf`, `addDays`, `monthOf`, `calendarNow`, `wallClockMs`; zegar testów w `tests/support/clock.ts`.
Teksty `src/i18n/` (D-0051): `TEXTS`, `APP_NAME_FORMS`, `NOUNS`, liczby w `numbers.ts`, kalendarz w `calendar.ts`;
manifest ma polecenia `capture` i `_execute_action` bez klawiszy, a ich opisy wpisuje build z `TEXTS.commands`.
Dane `src/data/` (D-0052): baza `yoink` w wersji 1, `createConnection` z migracjami, `inTransaction`, `DataError`; `idb` tylko w `src/data/`.
Fakty (D-0053): `capture`, `deleteSnippet`, `restoreSnippet` z wpisem, podsumowaniem dnia i `allTime` w jednej transakcji; `readCounters` bez dziennika;
przebudowa całymi dniami ze wznowieniem: `changeDayStartHour`, `requestSummariesRebuild`, `continueRebuild`. Generator danych: `tests/support/generator/` (D-0054).
Tło puste, karta ustawień z samym nagłówkiem; moduły: D-0048 (`charCount` już w `src/catalog/`).

## Następny krok

`P01-K02-E05` Ustawienia: moduł na `browser.storage.local` z jednym plikiem wartości domyślnych z KONCEPCJI, wersją, migracjami, `storage.onChanged` i „Przywróć domyślne” sekcji (DN-10).

## Ostatnio ukończone

- `P01-K02-E04` Dziennik, podsumowania i generator danych (2026-12-10): przebudowa równa zapisowi przyrostowemu, 34 nowe testy (D-0053, D-0054).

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
- Drugi poziom: karta dodatku i chrome wymagają dostępu systemowego (WAR-048), błędy tła są na wyjściu (WAR-049), po przebudzeniu tła czekasz na `load` (WAR-050).
- `npm run firefox` bez ogranicznika trwa do zamknięcia; zamykasz go według WAR-040 z profilem w `%TEMP%`. Otwarte: WAR-054 (zawieszenie startu), WAR-053 (pismo 150%).
- Skrypty na strony (K03): osobne budowanie IIFE i jawny wynik dla `executeScript` (WAR-033, sprawdzone w próbie).
- Wersja po zamknięciu K02 to 0.2.0 (D-0049); audyt K01: pięć porad w łańcuchu `web-ext`, bez poprawki u źródła, do ponownej oceny.
