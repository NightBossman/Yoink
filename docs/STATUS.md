# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.1.0 · **Wersja bazy:** brak (schemat powstaje w P01-K02-E03)
**Pętla:** P01 · **Kategoria:** P01-K01 Fundament
**Etap w toku:** brak
**Poprzedni commit:** `P01-K01-E06: Zapisano wynik etapu i dziennik kategorii`
**Aktualizacja:** 2026-12-10

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9, Rust 1.98 dla strażnika; budowanie Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień i manifestem; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Bramka etapu `npm run check` i kategorii `npm run check:category` (D-0044): kroki po kolei, stop na pierwszym błędzie, `-- --od <krok>`,
logi w `.cache/bramka/`, stoper na końcu. Etap: testy logiki zależne od zmian od `origin/main`, bez Firefoksa; kategoria: wszystko (ok. 66 s).
Strażnik `tools/repo-guard/` (D-0043): ST-10 do ST-28, wyjątki w `config.json`; hak: strażnik `--staged` i ESLint na indeksie (ok. 6 s).
Reguły projektowe w ESLincie (D-0041): tabela `BANS`, `yoink/comment-limits`, `yoink/no-hardcoded-text`, fragmenty w `tests/lint-fixtures/`.
Testy w Firefoksie (TE-10), każdy przebieg sam buduje dodatek: `test:pages` (Playwright 1.65 z Firefoksem 159, atrapa `browser.*`, axe-core),
`test:firefox` (Firefox Beta bez okna przez WebDriver BiDi, D-0039) i `shots` (zrzuty widoków w profilach TE-11 do `.cache/zrzuty/`).
Strony testowe w `tests/strony/<host>/` (dziś `pl.wikipedia.test`, `en.wikipedia.test`); serwer testowy na 5174, BiDi na 5175.
Tło jest puste, karta ustawień ma sam nagłówek; `src/data/` i `src/content/` czekają z `.gitkeep`. CI powstaje w E07.

## Następny krok

`P01-K01-E07` Zamknięcie: CI, Pages i katalogi: workflow `ci` (strażnik pierwszy), `updates.json` na Pages, Wielkie Testy, zamknięcie kategorii.
Reguły: PA-01, TE-09, CI-02, CI-11, CI-12, WD-09, WD-11, RP-06, RZ-11; procedura zamknięcia i `stoper.mjs stop … --zamyka`.

## Ostatnio ukończone

- `P01-K01-E06` Bramka, hak i strażnik (2026-12-10): strażnik w Ruście, hak z ESLintem na indeksie, bramki z wznawianiem.
- `P01-K01-E05` Reguły projektowe w linterze (2026-12-10): szesnaście fragmentów negatywnych, zakazy z tabeli i dwie reguły własne.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07).
- `AGENTS.md` ma 13 300 B przy limicie 13 312 B (ST-25): każde dopisanie do AGENTS zatrzyma strażnik, chyba że coś z niego wyjdzie.
- Ogranicznikowi podajesz polecenie jako osobne słowa (WAR-045); skrypt npm to jedno polecenie, bez łańcucha `&&` (WAR-051).
- Wyjątek strażnika: przedrostek ścieżki przy `ST-NN` w `config.json` (zasób z projektu: ST-23); testy strażnika składają przykłady w locie.
- Moduły z wyjątkami od zakazów mają stałe miejsca (D-0041): czas `src/time/`, animacje `src/animation/`, ustawienia `src/data/settings/`,
  eksport `src/export/`, kopie `src/backup/`, Markdown `src/markdown/`, identyfikatory `src/data/ids.ts`, generator `tests/support/generator/`.
- Nowy punkt wejścia dodatku tylko w `ENTRIES` w `vite.config.ts` (WAR-047); nowy widok dodatku także w `tests/support/views.ts`.
- Narzędzie uruchamiane przez ogranicznik bez własnej wtyczki knipa trafia do `ignoreDependencies` (WAR-043), polecenie systemu do `ignoreBinaries`.
- Testy logiki w `tests/` lustrzanie do `src/` (TE-01); testy Playwrighta to `*.spec.ts` w `tests/pages/`, drugi poziom w `tests/firefox/`.
- Import JSON w testach zawsze z `with { type: 'json' }` (WAR-052). Treść commita z polskimi znakami tylko z pliku (`git commit -F`).
- Drugi poziom: karta dodatku i zakres chrome wymagają dostępu systemowego (WAR-048); `console.error` z tła widać na wyjściu (WAR-049).
- Po przebudzeniu tła czekasz na jego `load` (WAR-050). Otwarte: rzadkie zawieszenie startu (WAR-054), pismo 150% w zrzutach (WAR-053).
- `npm run firefox` trwa do zamknięcia i nie idzie przez ogranicznik; zamykasz go według WAR-040, razem z profilem w `%TEMP%`.
- Skrypty na strony (K03): osobne budowanie IIFE i jawny wynik dla `executeScript` (WAR-033, sprawdzone w próbie).
- CI (E07): Firefox Playwrighta (`npx playwright install --with-deps firefox`), Firefox dla drugiego poziomu (`FIREFOX_BIN`) i Rust
  dla strażnika (`cargo build --release`, cache `tools/repo-guard/target`); drugi poziom i hak pierwszy raz na Linuksie.
- Trzy umiarkowane alerty Dependabota (css-what 6.2, minimatch 10.2) w zależnościach `web-ext`: ocena w audycie w E07 (CI-11).
- Przełączniki sekcji strony repo dochodzą do instrukcji dla właściciela przy 1.0.0 (D-0035, RP-08).
