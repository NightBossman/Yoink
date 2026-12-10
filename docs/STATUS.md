# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.1.0 · **Wersja bazy:** brak (schemat powstaje w P01-K02-E03)
**Pętla:** P01 · **Kategoria:** P01-K02 Dane, czas i teksty (K01 Fundament zamknięta)
**Etap w toku:** brak
**Poprzedni commit:** `P01-K01-E07: Zapisano wynik etapu, podsumowanie i zamknięcie kategorii`
**Aktualizacja:** 2026-12-10

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9, Rust dla strażnika; budowanie Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień i manifestem; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Bramki: etapu `npm run check` (ok. 75 s, testy logiki zależne od zmian od `origin/main`) i kategorii `npm run check:category` (ok. 93 s);
stop na pierwszym błędzie, `-- --od <krok>`, logi w `.cache/bramka/` (D-0044). Hak: strażnik `--staged` i ESLint na indeksie.
CI (`ci.yml`, D-0045): jedno zadanie z bramką kategorii, Firefox Beta i Firefox Playwrighta w cache; sama dokumentacja: tylko strażnik.
Witryna na Pages ze źródłem w `site/` i `updates.json` z pustą listą wersji; publikuje ją `pages.yml` po zielonym CI na main,
gdy zmieniło się jej źródło (D-0046). Wielkie Testy K01: `tests/scenariusze/hardRules.test.ts` (hak zatrzymuje 17 naruszeń).
Testy w Firefoksie (TE-10): `test:pages` (Playwright, atrapa `browser.*`, axe-core, widoki z `tests/support/views.ts`, także witryna)
i `test:firefox` (Firefox Beta bez okna przez WebDriver BiDi, D-0039); `shots` robi zrzuty do `.cache/zrzuty/`.
Tło jest puste, karta ustawień ma sam nagłówek; `src/data/` i `src/content/` czekają z `.gitkeep`. Miejsca modułów: D-0048.

## Następny krok

`P01-K02-E01` Moduł czasu i granica dnia: jedyne miejsce z `Date` w `src/time/`, znacznik ISO z przesunięciem, strefa IANA,
dzień z granicą „Dzień zaczyna się o…”, podstawiany zegar w `tests/support/`. Reguły: TE-05, DN-11, D-0041, D-0048.

## Ostatnio ukończone

- `P01-K01-E07` Zamknięcie: CI, Pages i katalogi (2026-12-10): CI zielone, witryna na Pages, scenariusze haka, kategoria zamknięta.
- `P01-K01-E06` Bramka, hak i strażnik (2026-12-10): strażnik w Ruście, hak z ESLintem na indeksie, bramki z wznawianiem.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07).
- `AGENTS.md` ma 13 300 B przy limicie 13 312 B (ST-25): każde dopisanie do AGENTS zatrzyma strażnik, chyba że coś z niego wyjdzie.
- Ogranicznikowi podajesz polecenie jako osobne słowa (WAR-045); skrypt npm to jedno polecenie, bez łańcucha `&&` (WAR-051).
- Moduły z wyjątkami od zakazów mają stałe miejsca (D-0041), pozostałe moduły D-0048; inne miejsce tylko nową decyzją.
- Nowy punkt wejścia dodatku tylko w `ENTRIES` w `vite.config.ts` (WAR-047); nowy widok dodatku także w `tests/support/views.ts`.
- Narzędzie uruchamiane przez ogranicznik bez własnej wtyczki knipa trafia do `ignoreDependencies` (WAR-043), polecenie systemu do `ignoreBinaries`.
- Testy logiki w `tests/` lustrzanie do `src/` (TE-01); testy Playwrighta to `*.spec.ts` w `tests/pages/`, drugi poziom w `tests/firefox/`.
- Import JSON w testach zawsze z `with { type: 'json' }` (WAR-052). Treść commita z polskimi znakami tylko z pliku (`git commit -F`).
- Drugi poziom: karta dodatku i zakres chrome wymagają dostępu systemowego (WAR-048); `console.error` z tła widać na wyjściu (WAR-049).
- Po przebudzeniu tła czekasz na jego `load` (WAR-050). Otwarte: rzadkie zawieszenie startu (WAR-054), pismo 150% w zrzutach (WAR-053).
- `npm run firefox` trwa do zamknięcia i nie idzie przez ogranicznik; zamykasz go według WAR-040, razem z profilem w `%TEMP%`.
- Skrypty na strony (K03): osobne budowanie IIFE i jawny wynik dla `executeScript` (WAR-033, sprawdzone w próbie).
- Test haka: treść naruszenia w istniejącym pliku, bo ESLint z typami nie sprawdza pliku spoza dysku (WAR-057).
- Wersja po zamknięciu K02 to 0.2.0 (D-0049); audyt K01: pięć porad w łańcuchu `web-ext`, bez poprawki u źródła, do ponownej oceny.
- CI pobiera repo bez tagów; ST-21 dla `updates.json` z wpisami (K12) będzie ich potrzebował (D-0045).
- Przełączniki sekcji strony repo dochodzą do instrukcji dla właściciela przy 1.0.0 (D-0035, RP-08).
