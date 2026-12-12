# STOPER

Czas produkcji: ile trwał każdy etap i każde inne zadanie, od pierwszej do ostatniej akcji agenta w ramach polecenia, które je rozpoczęło. Pytania właściciela po zakończeniu pracy i pauzy w punktach kontrolnych się nie liczą. Zasady: `ZASADY-PRACA.md`, PA-07.

Plik prowadzi wyłącznie skrypt `scripts/stoper.mjs`; ręcznie go nie edytujesz. Jeden etap albo zadanie to jeden wiersz, z tematem commita do identyfikacji. Po zamknięciu kategorii pod jej tabelą stoi podsumowanie: liczba etapów, średnia, mediana, najdłuższy i najkrótszy etap oraz etapy dłuższe niż dwukrotność mediany.

## P01-K01

| Data | Start | Koniec | Czas | Commit |
|---|---|---|---|---|
| 2026-12-10 | 04:22 | 04:30 | 0:08:35 | P01-K01-E01: Założono repozytorium z paczki startowej |
| 2026-12-10 | 04:37 | 05:02 | 0:25:19 | P01-K01-E02: Dodano stos Vite i web-ext z manifestem dodatku |
| 2026-12-10 | 05:12 | 05:38 | 0:26:09 | P01-K01-E03: Dodano narzędzia jakości: svelte-check, ESLint, Stylelint, Oxfmt, knip i Vitest |
| 2026-12-10 | 05:39 | 06:33 | 0:53:38 | P01-K01-E04: Dodano testy w Firefoksie na dwóch poziomach |
| 2026-12-10 | 06:34 | 06:58 | 0:23:53 | P01-K01-E05: Dodano reguły projektowe w ESLincie z fragmentami negatywnymi |
| 2026-12-10 | 07:00 | 07:36 | 0:36:04 | P01-K01-E06: Dodano strażnika repo w Ruście, bramki i hak przed commitem |
| 2026-12-10 | 10:15 | 10:50 | 0:34:26 | P01-K01-E07: Dodano CI, stronę na Pages i scenariusze twardych reguł |

**Podsumowanie:** etapy: 7 · średnia: 0:29:43 · mediana: 0:26:09 · najdłuższy: P01-K01-E04 (0:53:38) · najkrótszy: P01-K01-E01 (0:08:35) · całość z innymi zadaniami: 3:28:04 · ponad dwukrotność mediany: P01-K01-E04

## P01-K02

| Data | Start | Koniec | Czas | Commit |
|---|---|---|---|---|
| 2026-12-10 | 11:07 | 11:23 | 0:15:38 | P01-K02-E01: Dodano moduł czasu z granicą dnia i podstawiany zegar |
| 2026-12-10 | 11:23 | 11:24 | 0:01:45 | SKR-001: Zmieniono stopkę README |
| 2026-12-10 | 11:41 | 12:03 | 0:22:05 | P01-K02-E02: Dodano teksty, liczby i odmianę po polsku |
| 2026-12-10 | 22:16 | 22:53 | 0:37:24 | P01-K02-E03: Dodano warstwę danych ze schematem bazy i migracjami |
| 2026-12-10 | 22:55 | 23:28 | 0:33:32 | P01-K02-E04: Dodano dziennik faktów, podsumowania dzienne i przebudowę w paczkach |
| 2026-12-11 | 00:28 | 00:56 | 0:28:14 | P01-K02-E05: Dodano moduł ustawień z wartościami domyślnymi, migracjami i żywą kopią |
| 2026-12-11 | 06:04 | 07:03 | 0:58:25 | P01-K02-E06: Dodano kartę ustawień ze wspólnymi komponentami, |
| 2026-12-11 | 22:56 | 23:46 | 0:49:58 | P01-K02-E07: Dodano Wielkie Testy kategorii, pomiar liczników, grafiki README i kroje witryny |

**Podsumowanie:** etapy: 7 · średnia: 0:35:02 · mediana: 0:33:32 · najdłuższy: P01-K02-E06 (0:58:25) · najkrótszy: P01-K02-E01 (0:15:38) · całość z innymi zadaniami: 4:07:01

## P01-K03

| Data | Start | Koniec | Czas | Commit |
|---|---|---|---|---|
| 2026-12-11 | 23:59 | 03:25 | 1:19:53 (pauzy: 1) | P01-K03-E01: Dodano tło z menu kontekstowym, wstrzymaniem i jedną drogą zdarzeń |
| 2026-12-12 | 03:35 | 03:41 | 0:06:10 | U-001–U-005: Ustalono jeden push na koniec sesji i CI bez dokumentacji |
