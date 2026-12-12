# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.2.0 · **Wersja bazy:** 1 (`SCHEMA_VERSION`, P01-K02-E03) · **Wersja ustawień:** 1 (`SETTINGS_VERSION`, P01-K02-E05)
**Pętla:** P01 · **Kategoria:** P01-K03 Zgarnianie (K01 Fundament i K02 Dane, czas i teksty zamknięte)
**Etap w toku:** brak
**Poprzedni commit:** `U-001–U-005: Ustalono jeden push na koniec sesji i CI bez dokumentacji`
**Aktualizacja:** 2026-12-12

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9, Rust dla strażnika; budowanie Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień, manifestem i `licencje.txt`; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Bramki: etapu `npm run check` (ok. 60–80 s, testy logiki zależne od zmian od `origin/main`) i kategorii `npm run check:category` (ok. 180 s);
krok `events` (`check:events`) zaraz po strażniku; stop na pierwszym błędzie, `-- --od <krok>`, logi w `.cache/bramka/` (D-0044).
CI (`ci.yml`, D-0045): bramka kategorii; push samej dokumentacji bez CI (filtr `paths`, poza KONCEPCJĄ, ZDARZENIAMI, CHANGELOG, D-0065); witryna `site/` po zielonym CI.
Testy w Firefoksie (TE-10): `test:pages` (Playwright, atrapa `browser.*`, axe-core, widoki z `tests/support/views.ts`) i `test:firefox` (BiDi, D-0039); `shots` do `.cache/zrzuty/`.
Wielkie Testy: `tests/scenariusze/` (K01: twarde reguły; K02: fakty i liczniki), a te z wczytanym dodatkiem w `tests/scenariusze/firefox/`.
Moduł czasu `src/time/` (D-0050), teksty `src/i18n/` (D-0051), dane `src/data/` z faktami, podsumowaniami i przebudową (D-0052, D-0053), generator `tests/support/generator/` (D-0054).
Ustawienia `src/data/settings/` (D-0055): 26 ustawień w `defaults.ts`, `liveSettings()` w tle i w każdej stronie dodatku; „Ogranicz ruch” (`reduceMotion`, D-0057).
Droga zdarzeń `src/messages/` (D-0063): typy i zasięgi (`local`, `pages`, `addon`) w `events.ts`, `publish`/`subscribe` w `bus.ts`; warstwa danych publikuje sama.
Tło (D-0064): menu przy zaznaczeniu (jedna albo dwie pozycje), „Wstrzymaj/Wznów Yoinka” w menu ikony, `onShown` poprawia menu niezgodne z `paused`, baza w `onInstalled`.
Karta ustawień (D-0059): sekcje „Zgarnianie”, „Wygląd i dźwięk”, „O dodatku” przez `ViewSwitcher` i `#`; jedna karta (D-0061 z D-0063), zamyka się po pierwszym odczycie (HAK-082).
Wspólne komponenty `src/components/`: `Button`, `Switch`, `Select`, `Slider`, `TextField`, `ViewSwitcher`; galeria w `tests/galeria/` (widok testów i zrzutów).
Każda strona dodatku startuje przez `src/pages/startPage.ts`: tokeny, `base.css` z krojami z paczki (D-0058), zdarzenia z innych części, ruch `data-motion`, jedna karta.
Pomiary `npm run measure` (`tests/pomiary/`, tylko lokalnie, D-0062): liczniki przy skali testowej 9 ms z otwarciem bazy. Grafiki README: `npm run media`.

## Następny krok

`P01-K03-E02` Skrypt zgarnięcia i zamiana na Markdown: skrypt wstrzykiwany do ramki, odczyt zaznaczenia ze strukturą, Markdown, przypisy, rodzaj, kontekst, bezpieczne wyświetlanie.

## Ostatnio ukończone

- `P01-K03-E01` Tło i menu kontekstowe (2026-12-12): menu, wstrzymanie, sekcja „Zgarnianie”, droga zdarzeń z `check:events`; wpis w `docs/raporty/P01-K03.md`.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Koniec sesji (D-0065): stoper stop, skrzynka bez pytania i bez pushu, `Stoper: identyfikatory`, jeden push, CI. `AGENTS.md`: 13 307 z 13 312 B (ST-25).
- Narzędzia tylko przez skrypty npm z argumentami po `--`, bez `&&` (WAR-045, WAR-051); wybór testów stron przez `--grep`, nie ścieżką (WAR-068).
- Write i Edit zamieniają sekwencje ucieczki Unicode na sam znak (WAR-059); w skryptach Node podmiana przez `replace(a, () => b)`, bo `$'` w tekście to wzorzec.
- Czas tylko z `@/time`, dzień przez `dayOf` (HAK-063); liczba z rzeczownikiem przez `formatCount` albo `countParts`; etykiety liczników jeszcze nie w `TEXTS`.
- Miejsca modułów: D-0041 i D-0048, inne tylko nową decyzją; punkt wejścia tylko w `ENTRIES` (WAR-047), nowy widok też w `tests/support/views.ts`.
- Testy logiki w `tests/` lustrzanie do `src/` (TE-01), Playwright w `tests/pages/*.spec.ts`, drugi poziom w `tests/firefox/`; commit z polskimi znakami z pliku (`-F`).
- Baza: zapis tylko w `inTransaction`, bez czekania poza bazą (HAK-048); testy przez `useFreshIndexedDb()` i `useBrowserMock()`, bo warstwa danych publikuje zdarzenia.
- Nowe zdarzenie: typ i zasięg w `src/messages/events.ts` i wiersz w tabeli ZDARZEŃ w tym samym commicie; słuchacz odpowiadający tym samym rodzajem pomija własne (HAK-085).
- Zmiana ustawienia w chwili usypiania tła potrafi nie obudzić tła (HAK-086): praca tła wywoływana ustawieniem potrzebuje sprawdzenia przy najbliższym przebudzeniu.
- E04: przełącznik Zgarnij/Usuń dokłada się do `onMenuShown` i kolejki w `src/background/menus.ts`; rejestracja zmienia pozycje na miejscu, nie przez `removeAll` (HAK-028).
- Test menu: `pageMenu` i `actionMenu` w `tests/firefox/menus.test.ts` otwierają prawdziwe menu; przed przeładowaniem lub wyłączeniem `settle` (klasa HAK-082).
- Nowe ustawienie: wpis w `SETTING_DEFINITIONS` ze źródłem w `defaults.test.ts`, wiersz w sekcji karty i teksty w `TEXTS.settings`; lista wyboru bez `value` w `SettingRow`.
- Styl: wartości tylko z tokenów (także `font-size` w `src/`), przejścia tylko `transform` i `opacity`, przy `data-motion="reduced"` przenikanie (D-0057).
- Parametry wywołań w szablonach Svelte z jawnym typem (WAR-064); `id` elementów nie równe końcówce adresu (HAK-080); komunikaty błędów dla programisty bez polskich znaków.
- Drugi poziom: chrome wymaga dostępu systemowego (WAR-048), zrzut stron dodatku przez chrome (WAR-063), pismo 150% przez `textZoom`; BiDi najwyżej 30 s na polecenie.
