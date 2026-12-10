# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.1.0 · **Wersja bazy:** brak (schemat powstaje w P01-K02-E03)
**Pętla:** P01 · **Kategoria:** P01-K01 Fundament
**Etap w toku:** brak
**Poprzedni commit:** `P01-K01-E05: Zapisano wynik etapu i dziennik kategorii`
**Aktualizacja:** 2026-12-10

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9; narzędzie budowania Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień i manifestem; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Narzędzia jakości (D-0038) przez ogranicznik: `typecheck`, `lint`, `lint:css`, `format`/`format:check`, `knip`, `test`/`test:related`.
Reguły projektowe w ESLincie (D-0041): zakazy z tabeli `BANS` w `eslint.config.js`, `yoink/comment-limits` (D-0042) i `yoink/no-hardcoded-text`;
każda ma fragment w `tests/lint-fixtures/` pod udawaną ścieżką, a oczekiwane błędy są w `tests/eslint.config.test.ts` (TE-13).
Testy w Firefoksie na obu poziomach TE-10, każdy przebieg sam buduje dodatek:
- `test:pages` (D-0040): Playwright 1.65 z jego Firefoksem 159, strony z `dist/`, atrapa `browser.*`, axe-core, symetria `data-os` przy 100 i 125%;
- `test:firefox` (D-0039): Firefox Beta bez okna, dodatek z `dist/` przez WebDriver BiDi, stały UUID `moz-extension://`, stan tła i błędy dodatku;
- `shots`: zrzuty widoków z `tests/support/views.ts` w profilach TE-11, w trzech wersjach, do `.cache/zrzuty/`.
Strony testowe w `tests/strony/<host>/` (dziś `pl.wikipedia.test`, `en.wikipedia.test`); serwer testowy na 5174, BiDi na 5175.
Bramki `npm run check` jeszcze nie ma (E06), więc narzędzia uruchamiasz po kolei. Hak przepuszcza wszystko do E06, CI powstaje w E07.
Tło jest puste, karta ustawień ma sam nagłówek; `src/data/` i `src/content/` czekają z `.gitkeep`.

## Następny krok

`P01-K01-E06` Bramka, hak i strażnik: `check` i `check:category` z `--od`, strażnik w Ruście, hak `sh` przez `scripts/repo-guard.mjs --staged`.
Reguły: ZASADY-STRAZNIK, TE-03, PA-09, SR-05, SR-13, CI-12; WAR-013. D-0042: hak lintuje pliki w indeksie, ST-10 strażnika tylko `.css`, style, `.rs`.

## Ostatnio ukończone

- `P01-K01-E05` Reguły projektowe w linterze (2026-12-10): szesnaście fragmentów negatywnych, zakazy z tabeli i dwie reguły własne.
- `P01-K01-E04` Testy w Firefoksie (2026-12-10): oba poziomy z testem dymnym; drugi przez własnego klienta BiDi, bez zależności.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07).
- Ogranicznikowi podajesz polecenie jako osobne słowa (WAR-045); skrypt npm to jedno polecenie, bez łańcucha `&&` (WAR-051).
- Moduły z wyjątkami od zakazów mają stałe miejsca (D-0041): czas `src/time/`, animacje `src/animation/`, ustawienia `src/data/settings/`,
  eksport `src/export/`, kopie `src/backup/`, Markdown `src/markdown/`, identyfikatory `src/data/ids.ts`, generator `tests/support/generator/`.
- Nowy punkt wejścia dodatku tylko w `ENTRIES` w `vite.config.ts` (WAR-047); nowy widok dodatku także w `tests/support/views.ts`.
- Narzędzie uruchamiane przez ogranicznik bez własnej wtyczki knipa trafia do `ignoreDependencies` (WAR-043).
- Testy logiki w `tests/` lustrzanie do `src/` (TE-01); testy Playwrighta to `*.spec.ts` w `tests/pages/`, drugi poziom w `tests/firefox/`.
- Import JSON w testach zawsze z `with { type: 'json' }` (WAR-052). Treść commita z polskimi znakami tylko z pliku (`git commit -F`).
- Drugi poziom: karta dodatku i zakres chrome wymagają dostępu systemowego (WAR-048); `console.error` z tła widać na wyjściu (WAR-049).
- Po przebudzeniu tła czekasz na jego `load` (WAR-050). Otwarte: rzadkie zawieszenie startu (WAR-054), pismo 150% w zrzutach (WAR-053).
- `npm run firefox` trwa do zamknięcia i nie idzie przez ogranicznik; zamykasz go według WAR-040, razem z profilem w `%TEMP%`.
- Skrypty na strony (K03): osobne budowanie IIFE i jawny wynik dla `executeScript` (WAR-033, sprawdzone w próbie).
- CI jeszcze nie ma (workflow w E07): instaluje Firefoksa Playwrighta (`npx playwright install --with-deps firefox`)
  i Firefoksa dla drugiego poziomu (`FIREFOX_BIN`), a drugi poziom pierwszy raz idzie wtedy na Linuksie.
- Trzy umiarkowane alerty Dependabota (css-what 6.2, minimatch 10.2) w zależnościach `web-ext`: ocena w audycie w E07 (CI-11).
- Przełączniki sekcji strony repo dochodzą do instrukcji dla właściciela przy 1.0.0 (D-0035, RP-08).
