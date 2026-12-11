# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.2.0 · **Wersja bazy:** 1 (`SCHEMA_VERSION`, P01-K02-E03) · **Wersja ustawień:** 1 (`SETTINGS_VERSION`, P01-K02-E05)
**Pętla:** P01 · **Kategoria:** P01-K03 Zgarnianie (K01 Fundament i K02 Dane, czas i teksty zamknięte)
**Etap w toku:** brak
**Poprzedni commit:** `P01-K02-E07: Zapisano wynik etapu, podsumowanie i zamknięcie kategorii`
**Aktualizacja:** 2026-12-11

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9, Rust dla strażnika; budowanie Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień, manifestem i `licencje.txt`; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Bramki: etapu `npm run check` (ok. 60–100 s, testy logiki zależne od zmian od `origin/main`) i kategorii `npm run check:category` (ok. 180 s);
stop na pierwszym błędzie, `-- --od <krok>`, logi w `.cache/bramka/` (D-0044). Hak: strażnik `--staged` i ESLint na indeksie.
CI (`ci.yml`, D-0045): jedno zadanie z bramką kategorii, Firefox Beta i Firefox Playwrighta w cache; sama dokumentacja: tylko strażnik.
Witryna na Pages (`site/`, kroje dodatku, pusty `updates.json`) wychodzi przez `pages.yml` po zielonym CI na main (D-0046, D-0062).
Testy w Firefoksie (TE-10): `test:pages` (Playwright, atrapa `browser.*`, axe-core, widoki z `tests/support/views.ts`) i `test:firefox` (BiDi, D-0039); `shots` do `.cache/zrzuty/`.
Wielkie Testy: `tests/scenariusze/` (K01: twarde reguły; K02: fakty i liczniki), a te z wczytanym dodatkiem w `tests/scenariusze/firefox/`.
Moduł czasu `src/time/` (D-0050), teksty `src/i18n/` (D-0051), dane `src/data/` z faktami, podsumowaniami i przebudową (D-0052, D-0053), generator `tests/support/generator/` (D-0054).
Ustawienia `src/data/settings/` (D-0055): 26 ustawień w `defaults.ts`, `liveSettings()` w tle i w każdej stronie dodatku; „Ogranicz ruch” (`reduceMotion`, D-0057).
Karta ustawień (D-0059): sekcja na ekran przez `ViewSwitcher` i `#`, „Wygląd i dźwięk” i „O dodatku”; jedna karta (D-0061), zamyka się po pierwszym odczycie (HAK-082).
Wspólne komponenty `src/components/`: `Button`, `Switch`, `Select`, `Slider`, `TextField`, `ViewSwitcher`; galeria w `tests/galeria/` (widok testów i zrzutów).
Każda strona dodatku startuje przez `src/pages/startPage.ts`: tokeny, `base.css` z krojami z paczki (D-0058), ruch `data-motion`, jedna karta.
Pomiary `npm run measure` (`tests/pomiary/`, tylko lokalnie, D-0062): liczniki przy skali testowej 9 ms z otwarciem bazy. Grafiki README: `npm run media`.

## Następny krok

`P01-K03-E01` Tło i menu kontekstowe: strona zdarzeń, jeden moduł wiadomości z `npm run check:events`, menu „Zgarnij”, sekcja „Zgarnianie”, wstrzymanie.

## Ostatnio ukończone

- `P01-K02-E07` Zamknięcie K02 (2026-12-11): Wielkie Testy, pomiar liczników, grafiki README, kroje witryny, wersja 0.2.0; podsumowanie w `docs/raporty/P01-K02-PODSUMOWANIE.md`.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07); wiersz E06 jest ucięty (WAR-069), poprawka w porządkach.
- `AGENTS.md` ma 13 300 B przy limicie 13 312 B (ST-25): każde dopisanie do AGENTS zatrzyma strażnik, chyba że coś z niego wyjdzie.
- Narzędzia tylko przez skrypty npm z argumentami po `--`, bez `&&` (WAR-045, WAR-051); wybór testów stron przez `--grep`, nie ścieżką (WAR-068).
- Write i Edit zamieniają sekwencje ucieczki Unicode na sam znak (WAR-059); tekst z „…” w PowerShellu tylko w apostrofach (WAR-069).
- Czas tylko z `@/time`: dzień zawsze przez `dayOf`, nigdy z milisekund (HAK-063); datę i godzinę dla człowieka formatuje `src/i18n/calendar.ts`.
- Liczba z rzeczownikiem tylko przez `formatCount` albo `countParts`; etykiety liczników („Dziś”, „W {miesiącu}”, „Od początku”) jeszcze nie w `TEXTS`.
- Miejsca modułów: D-0041 i D-0048, inne tylko nową decyzją; punkt wejścia tylko w `ENTRIES` (WAR-047), nowy widok też w `tests/support/views.ts`.
- Testy logiki w `tests/` lustrzanie do `src/` (TE-01), Playwright w `tests/pages/*.spec.ts`, drugi poziom w `tests/firefox/`; commit z polskimi znakami z pliku (`-F`).
- Baza: zapis tylko w `inTransaction`, bez czekania poza bazą (HAK-048); testy przez `useFreshIndexedDb()`; nowy schemat: krok w `MIGRATIONS` (TE-08).
- Dane testowe tylko z generatora (DN-12); zmianę `dayStartHour` tło zleca przez `changeDayStartHour` (P01-K05-E03).
- Nowe ustawienie: wpis w `SETTING_DEFINITIONS` ze źródłem w `defaults.test.ts` (KONCEPCJA albo DECYZJE), wiersz w swojej sekcji karty i teksty w `TEXTS.settings`.
- Styl: wartości tylko z tokenów (także `font-size` w `src/`), przejścia tylko `transform` i `opacity`, przy `data-motion="reduced"` przenikanie (D-0057).
- Parametry wywołań w szablonach Svelte z jawnym typem, bo ESLint nie zna właściwości komponentów (WAR-064); `id` elementów nie równe końcówce adresu (HAK-080).
- Drugi poziom: karta dodatku i chrome wymagają dostępu systemowego (WAR-048), rozmiar i zrzut stron dodatku przez chrome (WAR-063), pismo 150% przez `textZoom`.
- Polecenie BiDi trwa najwyżej 30 s, dłuższa praca w stronie idzie w tle z odpytywaniem (`tests/pomiary/`); `npm run firefox` zamykasz według WAR-040, otwarte WAR-054.
- K03-E01: tło otworzy bazę pierwszy raz w prawdziwym użyciu, więc test drugiego poziomu obejmuje otwarcie i zapis; jedna droga wiadomości to rewizja D-0061.
