# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.1.0 · **Wersja bazy:** brak (schemat powstaje w P01-K02-E03)
**Pętla:** P01 · **Kategoria:** P01-K01 Fundament
**Etap w toku:** brak
**Poprzedni commit:** `P01-K01-E03: Zapisano wynik etapu i dziennik kategorii`
**Aktualizacja:** 2026-12-10

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9; narzędzie budowania Vite z `web-ext` (D-0037).
`npm run build` składa `dist/` z tłem, kartą ustawień i manifestem; `npm run lint:addon`: zero błędów, dwa stałe ostrzeżenia (WAR-039).
Narzędzia jakości (D-0038), wszystkie przez ogranicznik: `typecheck` (svelte-check), `lint` (ESLint ze `strictTypeChecked`),
`lint:css` (Stylelint 17 z kontrolą tokenów), `format`/`format:check` (Oxfmt), `knip`, `test`/`test:related` (Vitest 5).
Każde przechodzi na czystym repo; bramki `npm run check` jeszcze nie ma (E06), więc na razie uruchamiasz je po kolei.
Vitest: strefa Europe/Warsaw, alias `@` do `src/`, procesy z `LIMIT_CORES`; jedyny test to regresja ogranicznika (WAR-045).
Tło jest puste, karta ustawień ma sam nagłówek; `src/data/` i `src/content/` czekają z `.gitkeep`.
Hak przed commitem przepuszcza wszystko, dopóki nie powstanie strażnik (E06). CI jeszcze nie ma (E07).

## Następny krok

`P01-K01-E04` Testy w Firefoksie: Playwright dla stron dodatku z atrapą `browser.*` i axe-core, `npm run shots`,
narzędzie dla dodatku wczytanego do Firefoksa (geckodriver albo WebDriver BiDi), strony testowe pod kilkoma hostami, test dymny.
Reguły: TE-10, TE-04, TE-05, TE-11, WG-15, WG-16, SR-07, SR-08, RZ-12. Haczyki: HAK-010, WAR-040, WAR-042 (otwarte).

## Ostatnio ukończone

- `P01-K01-E03` Narzędzia jakości (2026-12-10): sześć narzędzi, każde łapie błąd na zepsutym pliku; Stylelint 17 przez Node 24.14.
- `P01-K01-E02` Stos, narzędzie budowania i manifest (2026-12-10): Vite z `web-ext` po próbie z WXT, manifest, karta ustawień.
- `P01-K01-E01` Repozytorium i higiena (2026-12-10): repo, `.gitignore`, formularze, zabezpieczenia, zagajniki pomocników.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07).
- Ogranicznikowi podajesz polecenie jako osobne słowa, nigdy jako jeden napis w cudzysłowie (WAR-045).
- Nowy punkt wejścia dodatku tylko w `ENTRIES` w `vite.config.ts`: Vite i knip biorą go stamtąd (WAR-047).
- Narzędzie uruchamiane przez ogranicznik bez własnej wtyczki knipa trafia do `ignoreDependencies` (WAR-043).
- Testy w `tests/` lustrzanie do `src/` i `scripts/` (TE-01); `tsconfig.json` obejmuje `tests/` i `*.config.ts`.
- `npm run firefox` trwa do zamknięcia i nie idzie przez ogranicznik; zamykasz go według WAR-040, razem z profilem w `%TEMP%`.
- E04: stały identyfikator `moz-extension://` przez preferencję z JSON nie działa z `--pref` (WAR-042).
- Skrypty na strony (K03): osobne budowanie IIFE i jawny wynik dla `executeScript` (WAR-033, sprawdzone w próbie).
- CI jeszcze nie ma (workflow w E07), więc warunek „CI zielone” obowiązuje od E07.
- Trzy umiarkowane alerty Dependabota (css-what 6.2, minimatch 10.2) siedzą w zależnościach `web-ext`, poza paczką dodatku:
  ocena w audycie przy zamknięciu kategorii (CI-11, E07).
- Przełączniki sekcji strony repo dochodzą do instrukcji dla właściciela przy 1.0.0 (D-0035, RP-08).
