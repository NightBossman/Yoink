# P01-K02 · Dane, czas i teksty

**Zamknięta:** 2026-12-11 · **Etapy:** P01-K02-E01 … E07 · **Wersja:** 0.2.0

## Co powstało
- Jeden zegar Yoinka: dzień liczony z czasu lokalnego i granicy dnia, odporny na obie noce zmiany czasu, sylwestra, 29 lutego i wyjazdy w innych strefach.
- Teksty interfejsu w jednym miejscu, z odmianą zapisaną jawnie: „1 wycinek”, „22 wycinki”, „21 wycinków”, „we wrześniu”, duże liczby z nazwami rzędów; opisy skrótów w Firefoksie po polsku.
- Baza wycinków z migracjami krok po kroku, bezpiecznymi transakcjami i opisami problemów (brak miejsca, nieudane otwarcie) dla przyszłej diagnostyki.
- Dziennik faktów i podsumowania dzienne: liczniki „Dziś”, „W {miesiącu}” i „Od początku” czytane z podsumowań, a przebudowa od zera daje te same liczby, także po zmianie granicy dnia.
- Generator danych testowych z ziarnem, aż po skalę z KONCEPCJI (50 000 wycinków, 250 000 wpisów), z danymi skrajnymi.
- 26 ustawień z wartościami domyślnymi z KONCEPCJI; zmiana na jednej karcie dociera do tła i do innych kart bez odświeżania.
- Karta „Ustawienia” z „Ogranicz ruch” i „O dodatku” (wersja, autorzy, teksty licencji), wspólne komponenty, kroje Manrope i Inter w paczce, jedna karta naraz.
- README z banerem i ikonami sekcji, witryna z krojami dodatku i pierwszy pomiar liczników w Firefoksie Beta.

## Przebieg
- E01 Moduł czasu i granica dnia.
- E02 Teksty, liczby i odmiana.
- E03 Warstwa danych i schemat bazy.
- E04 Dziennik, podsumowania i generator danych.
- E05 Ustawienia.
- E06 Karta ustawień i wspólne komponenty.
- E07 Zamknięcie: Wielkie Testy, pomiar, grafiki, wersja 0.2.0.

Etapów dodatkowych nie było; między E01 a E02 jedna sprawa ze skrzynki (SKR-001, stopka README).

## Pliki i zmiany
- **Dodatek (`src/`):** `time/`, `i18n/` (kalendarz, rzeczowniki, liczby, teksty), `data/` (połączenie, migracje, schemat, transakcje, dziennik, podsumowania, przebudowa, wycinki, problemy, `settings/`), `components/` (sześć komponentów), `pages/` (karta ustawień, wspólny start, jedna karta), `animation/`, `catalog/charCount.ts`, `styles/fonts.css` i `base.css`.
- **Budowanie:** `tools/build/` (autorzy i `licencje.txt` z `AUTORZY.md` i pakietów).
- **Testy (`tests/`):** `time/`, `i18n/`, `data/`, `support/` (zegar, baza w pamięci, identyfikatory, generator), `galeria/`, `pages/`, `firefox/`, `scenariusze/` (fakty w kilku dniach, ustawienia po przeładowaniu), `pomiary/`.
- **Skrypty i repo:** `scripts/media.mjs`, kroje w `scripts/site.mjs`, poprawka stopera; 10 grafik w `.github/media/`; workflow `pages` z zależnościami dodatku.
- **Dokumentacja:** DECYZJE D-0050–D-0062, HACZYKI HAK-074–HAK-082, WARSZTAT WAR-058–WAR-069, SŁOWNIK (11 pojęć), ZDARZENIA.
- **Diff-stat** od `520bc6b` do `fe5f806`: 145 plików, 9665 linii dodanych, 188 usuniętych, w tym 81 linii lockfile'a.

## Testy i jakość
Testy logiki: 450 w 30 plikach, 42 s; strony dodatku, galeria i witryna: 37 testów, 44 s; dodatek w Firefoksie Beta 163: 14 testów w 4 plikach, 50 s; strażnik: 43 testy. Najwolniejsze: dwa przebiegi ESLinta w scenariuszu haka (12,7 s i 11,1 s), generator w pełnej skali (1,9 s), przebudowa z granicą 4:00 (1,2 s). Duplikaty: scenariusz faktów częściowo powtarza test przebudowy (baza równa zapisanej od początku z granicą 4:00), ale dokłada noce zmiany czasu, liczniki i ich tekst, więc zostaje. svelte-check, ESLint, Stylelint, knip, Oxfmt i strażnik bez uwag. Bramka kategorii 171,1 s (w K01 92,7 s; przyrost to testy stron i Firefoksa karty ustawień). CI: najdłuższy przebieg 2:27 (limit 8 minut), 24 minuty w grudniu, repo publiczne poza pulą (CI-12).

## Wydajność
Pierwszy pomiar odczytu trzech liczników, punkt odniesienia dla Ścinania I (D-0062): zbudowany dodatek w Firefoksie Beta 163, `--measure`, baza dodatku z 50 000 wycinków, 250 000 wpisów i 1096 podsumowaniami dni. Na otwartym połączeniu mediana 1 ms, 95. percentyl 2 ms, najgorszy 3 ms (dokładność zegara strony 1 ms); z otwarciem nowego połączenia, jak przy starcie okienka, mediana 9 ms, 95. percentyl 12 ms, najgorszy 63 ms (pierwsze otwarcie). Budżet „otwarcie okienka do pokazania liczników” to 150 ms. Przy okazji: przebudowa podsumowań w skali testowej 14,3 s, generowanie 5,3 s. Porównania z poprzednią kategorią brak, bo to pierwszy pomiar dodatku. Nowych pozycji w DLUG brak, bezpiecznik: zero pozycji twardych.

## Audyt
Zależności dodatku: brak alarmów. Narzędzia deweloperskie: osiem porad o średniej wadze, wszystkie w łańcuchu `web-ext` (css-what przez addons-linter, cheerio i css-select; minimatch przez multimatch); Dependabot ma trzy otwarte. `web-ext` 10.10 nie wychodzi poza zakres porady, więc poprawki u źródła dalej nie ma; ocena jak w K01: narzędzia czytają tylko pliki projektu. `npm outdated`: pomniejsze wersje `@lucide/svelte`, `@playwright/test`, `eslint`, `svelte-check`, `web-ext` i `@types/node`, bez związku z alarmami, zostają do następnego audytu; TypeScript 7.0.2 zastrzeżony dla właściciela i zablokowany przez typescript-eslint i svelte-check.

## Czas produkcji
Żaden etap nie przekroczył godziny ani dwukrotności mediany; najdłuższy był E06 (58 minut), który złożył kartę ustawień z sześcioma komponentami i protokołem jednej karty. Pełne statystyki dopisał stoper pod tabelą kategorii.

## Decyzje
- D-0050 · Moduł czasu: dzień z zapisanego czasu lokalnego i podstawiany zegar · granica dnia bez dzielenia milisekund.
- D-0051 · Teksty i odmiana w tablicach, wybór przez `Intl.PluralRules` · żadnej formy tworzonej regułą.
- D-0052 · Warstwa danych: migracje krokami, pomocnik transakcji, flaga jako 0/1 · baza przechodzi każdą wersję po kolei.
- D-0053 · Dziennik i podsumowania z grupami, przebudowa całymi dniami · liczniki nie rozjadą się z historią.
- D-0054 · Generator danych testowych z ziarnem · powtarzalne dane w każdej skali.
- D-0055 · Ustawienia z opisami i żywą kopią na kontekst · jedna prawda o wartościach domyślnych.
- D-0056 · Typy API dodatków z `@types/firefox-webext-browser` · `browser.*` sprawdzane przez TypeScript.
- D-0057 · „Ogranicz ruch” domyślnie wyłączone, ruch w atrybucie korzenia · przenikanie zamiast przesunięć.
- D-0058 · Kroje z Fontsource, ikony Lucide, skala pisma w tokenach · nic z internetu.
- D-0059 · Karta ustawień: sekcja na ekran, galeria komponentów w testach · bez przewijania przy 1080p.
- D-0060 · „O dodatku” i `licencje.txt` z jednego źródła przy budowaniu · autorzy nie rozjadą się z paczką.
- D-0061 · Jedna karta strony dodatku przez BroadcastChannel · bez uprawnienia `tabs`.
- D-0062 · Pomiary w Firefoksie przez paczkę pomiarową, grafiki README i kroje witryny · punkt odniesienia dla Ścinania I.

## Haczyki odkryte
- HAK-074 · forma rzeczownika idzie za liczbą po zaokrągleniu, nie przed nim.
- HAK-075 · indeks po fladze działa tylko dla 0/1, bo IndexedDB nie indeksuje wartości logicznych.
- HAK-076 · `idb` nie czeka na migrację; nieudana migracja musi przerwać transakcję zmiany wersji.
- HAK-077 · `getAll` z limitem 0 czyta cały magazyn.
- HAK-078 · paczka przebudowy nie może urwać dnia ani pominąć zapisów zrobionych w trakcie.
- HAK-079 · dwie świeże karty ustawień rozstrzyga ponowne ogłoszenie, nie samo porównanie identyfikatorów.
- HAK-080 · `id` elementu równy końcówce adresu po `#` przewija kartę.
- HAK-081 · pakiety Fontsource ciągną zestawy znaków, których Yoink nie potrzebuje.
- HAK-082 · karta strony dodatku zamknięta w trakcie wywołania API dodatku zostawia błąd w konsoli; druga karta czeka na pierwszy odczyt ustawień.
- WAR-058 do WAR-069 · Git Bash, narzędzia zapisu, Vite, npm, fake-indexeddb, BiDi, ESLint ze Svelte, Stylelint, Playwright i PowerShell (polskie cudzysłowy).

## Odstępstwa i dług
Brak.

## Kandydaci na czerwone szwy
- Problemy z bazą mają opisy, ale jeszcze nie mają stanu wskaźnika ani miejsca w diagnostyce (K09).
- Etykiety liczników „Dziś” i „Od początku” są w SŁOWNIKU, a w tekstach jeszcze ich nie ma; scenariusz składa je sam, okienko (P01-K03-E06) musi je wziąć z `src/i18n/`.
- Jedna karta ogłasza się kanałem stron, a wiadomości dodatku od P01-K03-E01 pójdą inną drogą (D-0061).
- Sekcja „Wygląd i dźwięk” ma na razie tylko „Ogranicz ruch”; dźwięki dojdą w K09.

## Materiał dla pętli 2
- Zegaru dodatku nie da się podstawić w drugim poziomie testów; teksty zależne od rodzaju (PL-08) nie mają jeszcze miejsca; nazwy elementów Firefoksa do sprawdzenia w polskim Firefoksie.
- Indeksy złożone magazynu (P01-K05) i przeliczenie dni niezlecone przez tło (samosprawdzenie, K09); podsumowanie bez godzin i długości dla K10.
- Przywrócona wartość domyślna zostaje zapisana (D-0055); paczka żywej kopii ma 8 KB przez teksty błędów.
- „O dodatku” wymienia PoliMorf przed jego dołączeniem (K07); przełącznik sekcji potrzebuje bocznej listy przy dziewięciu sekcjach; druga karta ustawień miga przed zamknięciem; licencje zasobów spoza npm dopisuje etap, który je dodaje.
- Pomiar: zegar strony dodatku ma dokładność 1 ms, a wypełnienie bazy skalą testową trwa około 2,5 minuty.
- Zdarzenia `databaseMigrated` i `summariesRebuilt` czekają na słuchaczy z P01-K03-E01, a `settingChanged` na menu, skrypt na stronie, dźwięk i plakietkę.

## Co nowego
W Yoinku jest już karta „Ustawienia”: otwierasz ją z panelu dodatków Firefoksa, a drugie otwarcie przełącza na tę samą kartę. W sekcji „Wygląd i dźwięk” przełącznik „Ogranicz ruch” zamienia przesunięcia i powiększenia w spokojne przenikanie, a „O dodatku” pokazuje wersję 0.2.0, autorów krojów i ikon oraz teksty licencji. Pod spodem Yoink ma już swój zegar, bazę i liczniki gotowe na pierwsze wycinki; samo zgarnianie przyjdzie w następnej kategorii. Strona projektu na GitHubie i witryna Yoinka dostały baner, ikony i kroje dodatku.

## Dla następnej kategorii
- P01-K03 otworzy bazę w tle pierwszy raz w prawdziwym użyciu: test drugiego poziomu powinien objąć otwarcie i zapis (miejsce cienkie z E03).
- `npm run measure` i `tests/pomiary/` czekają na pomiary zgarnięcia, okienka i Worka przy zamknięciu K03; okienko dostaje znaczniki `performance.mark`.
- Liczniki w okienku: `countParts` daje liczbę i rzeczownik w dwóch liniach, a etykiety „Dziś”, „W {miesiącu}” i „Od początku” trafiają do `src/i18n/`.
- Wersja po zamknięciu K03: 0.3.0 (D-0049); grafiki README po zmianie źródeł odświeża `npm run media`.
- Ślad na dysku: około 650 MB z 5 GB.
