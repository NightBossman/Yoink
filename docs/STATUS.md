# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.1.0 · **Wersja bazy:** brak (schemat powstaje w P01-K02-E03)
**Pętla:** P01 · **Kategoria:** P01-K01 Fundament
**Etap w toku:** brak
**Poprzedni commit:** `P01-K01-E04: Zapisano wynik etapu i dziennik kategorii`
**Aktualizacja:** 2026-12-10

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9; narzędzie budowania Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień i manifestem; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Narzędzia jakości (D-0038) przez ogranicznik: `typecheck`, `lint`, `lint:css`, `format`/`format:check`, `knip`, `test`/`test:related`.
Testy w Firefoksie na obu poziomach TE-10, każdy przebieg sam buduje dodatek:
- `test:pages` (D-0040): Playwright 1.65 z jego Firefoksem 159, strony z `dist/`, atrapa `browser.*`, axe-core, symetria `data-os` przy 100 i 125%;
- `test:firefox` (D-0039): Firefox Beta bez okna, dodatek z `dist/` przez WebDriver BiDi, stały UUID `moz-extension://`, stan tła i błędy dodatku;
- `shots`: zrzuty widoków z `tests/support/views.ts` w profilach TE-11, w trzech wersjach, do `.cache/zrzuty/`.
Strony testowe w `tests/strony/<host>/` (dziś `pl.wikipedia.test`, `en.wikipedia.test`); serwer testowy na 5174, BiDi na 5175.
Bramki `npm run check` jeszcze nie ma (E06), więc narzędzia uruchamiasz po kolei. Hak przepuszcza wszystko do E06, CI powstaje w E07.
Tło jest puste, karta ustawień ma sam nagłówek; `src/data/` i `src/content/` czekają z `.gitkeep`.

## Następny krok

`P01-K01-E05` Reguły projektowe w linterze: twarde reguły z AGENTS jako reguły ESLinta, każda z fragmentem negatywnym
w `tests/lint-fixtures/` i testem oczekującym błędu (TE-13). Reguły: TE-13, DN-10, DN-12, WD-05, WD-09, TE-06, PL-01. Haczyki: WAR-011.

## Ostatnio ukończone

- `P01-K01-E04` Testy w Firefoksie (2026-12-10): oba poziomy z testem dymnym; drugi przez własnego klienta BiDi, bez zależności.
- `P01-K01-E03` Narzędzia jakości (2026-12-10): sześć narzędzi, każde łapie błąd na zepsutym pliku; Stylelint 17 przez Node 24.14.
- `P01-K01-E02` Stos, narzędzie budowania i manifest (2026-12-10): Vite z `web-ext` po próbie z WXT, manifest, karta ustawień.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07).
- Ogranicznikowi podajesz polecenie jako osobne słowa (WAR-045); skrypt npm to jedno polecenie, bez łańcucha `&&` (WAR-051).
- Nowy punkt wejścia dodatku tylko w `ENTRIES` w `vite.config.ts` (WAR-047); nowy widok dodatku także w `tests/support/views.ts`.
- Narzędzie uruchamiane przez ogranicznik bez własnej wtyczki knipa trafia do `ignoreDependencies` (WAR-043).
- Testy logiki w `tests/` lustrzanie do `src/` (TE-01); testy Playwrighta to `*.spec.ts` w `tests/pages/`, drugi poziom w `tests/firefox/`.
- Import JSON w testach zawsze z `with { type: 'json' }` (WAR-052).
- Drugi poziom: karta dodatku i zakres chrome wymagają dostępu systemowego (WAR-048); `console.error` z tła widać na wyjściu (WAR-049).
- Po przebudzeniu tła czekasz na jego `load` (WAR-050). Otwarte: rzadkie zawieszenie startu (WAR-054), pismo 150% w zrzutach (WAR-053).
- `npm run firefox` trwa do zamknięcia i nie idzie przez ogranicznik; zamykasz go według WAR-040, razem z profilem w `%TEMP%`.
- Skrypty na strony (K03): osobne budowanie IIFE i jawny wynik dla `executeScript` (WAR-033, sprawdzone w próbie).
- CI jeszcze nie ma (workflow w E07): instaluje Firefoksa Playwrighta (`npx playwright install --with-deps firefox`)
  i Firefoksa dla drugiego poziomu (`FIREFOX_BIN`), a drugi poziom pierwszy raz idzie wtedy na Linuksie.
- Trzy umiarkowane alerty Dependabota (css-what 6.2, minimatch 10.2) siedzą w zależnościach `web-ext`, poza paczką dodatku:
  ocena w audycie przy zamknięciu kategorii (CI-11, E07).
- Przełączniki sekcji strony repo dochodzą do instrukcji dla właściciela przy 1.0.0 (D-0035, RP-08).
