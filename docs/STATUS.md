# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** 0.1.0 · **Wersja bazy:** brak (schemat powstaje w P01-K02-E03)
**Pętla:** P01 · **Kategoria:** P01-K01 Fundament
**Etap w toku:** brak
**Poprzedni commit:** `P01-K01-E02: Zapisano wynik etapu i dziennik kategorii`
**Aktualizacja:** 2026-12-10

## Stan bieżący

Stos: Node 24 LTS (D-0036), Svelte 5.60, TypeScript 6.0, Vite 8.4, `web-ext` 10.9; narzędzie budowania Vite z `web-ext` (D-0037).
`npm run build` składa `dist/`: tło jako moduł strony zdarzeń, kartę ustawień i manifest z `src/manifest.json`,
wersji z `package.json` i tekstów z `src/i18n/`. Build przerywa się, gdy źródło ma wersję albo teksty lub wskazuje brakujący plik.
`npm run lint:addon`: zero błędów i dwa stałe ostrzeżenia (WAR-039). `npm run firefox` wczytuje dodatek do Firefoksa Beta 163.
Tło jest puste, karta ustawień ma sam nagłówek; `src/data/` i `src/content/` czekają z `.gitkeep`.
Hak przed commitem przepuszcza wszystko, dopóki nie powstanie strażnik (E06). CI jeszcze nie ma (E07).

## Następny krok

`P01-K01-E03` Narzędzia jakości: svelte-check, ESLint z typami i wtyczką Svelte, Stylelint z tokenami, Oxfmt, knip, Vitest.
Reguły: WG-01, FM-07, TE-13, SR-13. Haczyki: WAR-012 (`tsc` nie widzi `.svelte`), WAR-015 (tryby obserwacji).
Knip: punkty wejścia z `ENTRIES` w `vite.config.ts` i z `src/manifest.json`, nie z drugiej listy.

## Ostatnio ukończone

- `P01-K01-E02` Stos, narzędzie budowania i manifest (2026-12-10): Vite z `web-ext` po próbie z WXT, manifest, karta ustawień.
- `P01-K01-E01` Repozytorium i higiena (2026-12-10): repo, `.gitignore`, formularze, zabezpieczenia, zagajniki pomocników.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07).
- `tsc --noEmit` przechodzi z `types: ["vite/client"]`; typy `browser.*` instaluje etap, który pierwszy ich użyje (decyzja w DECYZJACH).
- `npm run firefox` trwa do zamknięcia i nie idzie przez ogranicznik; zamykasz go według WAR-040, razem z profilem w `%TEMP%`.
- E04: stały identyfikator `moz-extension://` przez preferencję z JSON nie działa z `--pref` (WAR-042).
- Skrypty na strony (K03): osobne budowanie IIFE i jawny wynik dla `executeScript` (WAR-033, sprawdzone w próbie).
- CI jeszcze nie ma (workflow w E07), więc warunek „CI zielone” obowiązuje od E07.
- Przełączniki sekcji strony repo dochodzą do instrukcji dla właściciela przy 1.0.0 (D-0035, RP-08).
