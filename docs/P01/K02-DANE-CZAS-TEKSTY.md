# P01-K02 · Dane, czas i teksty

**Cel kategorii:** wszystko, od czego zależy poprawność Yoinka, istnieje i jest przetestowane, zanim cokolwiek zostanie zgarnięte: moduł czasu z granicą dnia, teksty z odmianą, baza z migracjami, dziennik z podsumowaniami, ustawienia i karta ustawień ze wspólnymi komponentami.
**Wejście:** K01 (stos, narzędzia, testy w Firefoksie).
**Zasady ponad obowiązkowe:** DANE, POLONIZACJA, WYGLAD.

Ta kategoria jest w większości infrastrukturalna, ale nie cała: kończy się kartą ustawień z sekcją „O dodatku”, którą właściciel może otworzyć z panelu dodatków.

---

### P01-K02-E01 · Moduł czasu i granica dnia

**Cel:** jedno źródło czasu, z którego każda część Yoinka bierze moment, dzień i strefę.
**Zakres:** moduł czasu w `src/` jako jedyne miejsce z `Date` (reguła z K01-E05): znacznik ISO 8601 z sekundami i przesunięciem strefy, nazwa strefy IANA (DN-11), wyliczanie dnia z czasu lokalnego i ustawienia „Dzień zaczyna się o…”, porównania „dziś”, „wczoraj”, „ten miesiąc”; podstawiany zegar w `tests/support/` (TE-05).
**Pułapki:** komputer właściciela ma czas polski, a CI zwykle UTC: strefa w testach ustawiona jawnie (TE-05). Noc zmiany na czas letni nie ma godziny 2:30, a noc zmiany na zimowy ma ją dwa razy; dzień liczony z czasu lokalnego zapisanego razem z przesunięciem przechodzi przez obie bez wyjątków w kodzie. Nie liczysz dni dzieleniem milisekund przez 86 400 000: doba przy zmianie czasu ma 23 albo 25 godzin.
**Gotowe, gdy:** testy z listy TE-05 przechodzą w strefie `Europe/Warsaw` i w UTC: obie noce zmiany czasu, zgarnięcie o 1:30 przy granicy 4:00 w poprzednim dniu, sylwester, 29 lutego, przełom miesiąca i moment zapisany w innej strefie niż bieżąca.

Wynik (2026-12-10): Moduł czasu w `src/time/` i zegar testów; 166 testów z listy TE-05 przechodzi przy strefie procesu Warszawy i UTC (D-0050).

---

### P01-K02-E02 · Teksty, liczby i odmiana

**Cel:** każdy tekst interfejsu ma swoje miejsce, a każda liczba z rzeczownikiem ma poprawną formę.
**Zakres:** struktura `src/i18n/` (PL-01): moduł tekstów, `APP_NAME` z jawnymi formami odmiany (PL-02), rzeczowniki i wyrażenia z przymiotnikami z PL-05 z wszystkimi formami zapisanymi jawnie, wybór formy przez `Intl.PluralRules('pl')` i przypadek (PL-04), `src/i18n/number-names.ts` z paczki (PL-03), tablice miejscownika miesięcy i dni tygodnia z przyimkiem (PL-06), formatowanie liczb i dat przez `Intl` (PL-07); teksty manifestu i opisy skrótów generowane z `src/i18n/` przy budowaniu (PL-01).
**Pułapki:** nastki (12–14) to `many`, mimo końcówki 2–4 (PL-04). Ułamki łączą się z dopełniaczem liczby pojedynczej (HAK-003). Separator tysięcy to spacja nierozdzielająca, a liczby czterocyfrowe nie mają go wcale (PL-07, HAK-002); w testach znak wpisany jawnie. „We wrześniu”, „we wtorek” (PL-06). Żadnej formy tworzonej regułą (PL-02); słownik PoliMorf nie dostarcza tekstów interfejsu.
**Gotowe, gdy:** testy sprawdzają formy dla 0, 1, 2, 5, 12, 22, 25, 112, 1,5 i 0,3 dla każdego rzeczownika z PL-05, „3 autorów”, „we wrześniu”, „1234” i „12 345” ze spacją nierozdzielającą, a manifest po budowaniu ma opis i opisy skrótów po polsku.

Wynik (2026-12-10): Moduł `src/i18n/` z formami, liczbami, rzędami wielkości i kalendarzem; 15 rzeczowników sprawdzonych przy 10 liczbach, opisy skrótów z `src/i18n/` w Firefoksie (D-0051).

---

### P01-K02-E03 · Warstwa danych i schemat bazy

**Cel:** baza Yoinka istnieje, otwiera się bezpiecznie i umie się aktualizować.
**Zakres:** `src/data/` z biblioteką `idb` jako jedyna droga do IndexedDB (DN-01): baza `yoink`, magazyny i indeksy z DN-02 (wraz z indeksem złożonym przełącznika i wielowartościowym na formy, choć formy pojawią się w K07), obsługa `versionchange` i `blocked`, mechanizm migracji krok po kroku od dowolnej wersji (DN-09), pomocnik transakcji, który nie pozwala czekać w transakcji na nic poza bazą (DN-07); IndexedDB w pamięci w testach (`fake-indexeddb`, TE-04); błędy bazy (brak miejsca, nieudane otwarcie) zamieniane na stany z opisem dla diagnostyki.
**Pułapki:** `await` czegokolwiek spoza bazy w środku transakcji kończy się błędem „transakcja nieaktywna” (DN-07). Migracja w transakcji zmiany wersji jest atomowa, ale tylko wtedy, gdy nie robi nic asynchronicznego poza bazą. Baza dostępna wyłącznie z kontekstów dodatku: w skrypcie na stronie `indexedDB` to baza strony (RZ-03). Mechanizm migracji sprawdzasz na sztucznej, testowej wersji schematu, która nie trafia do kodu produkcyjnego.
**Gotowe, gdy:** test otwiera bazę od zera, przechodzi testową migrację z poprzedniej wersji bez utraty rekordów, a druga otwarta „karta” nie blokuje migracji, tylko zamyka połączenie po `versionchange`.

Wynik (2026-12-10): Warstwa danych w `src/data/` z bazą `yoink` w wersji 1, migracjami krokami i pomocnikiem transakcji; 24 testy na `fake-indexeddb`, w tym sztuczna migracja, jej cofnięcie i druga karta (D-0052).

---

### P01-K02-E04 · Dziennik, podsumowania i generator danych

**Cel:** fakty zapisują się tak, że liczniki nigdy nie rozjadą się z historią, także przy skali testowej.
**Zakres:** dziennik tylko do dopisywania (DN-04) z wpisami `capture`, `delete` i `restore` z identyfikatorami UUID; podsumowania dzienne i suma „Od początku” aktualizowane w tej samej transakcji co wpis (DN-05); funkcja przebudowy podsumowań od zera z dziennika, w paczkach, z postępem i wznowieniem; przeliczenie dni po zmianie granicy dnia (DN-11); odczyt trzech liczników okienka z podsumowań; generator danych testowych z ziarnem (TE-06), dający skalę testową z KONCEPCJI (50 000 wycinków, 250 000 wpisów) razem z danymi skrajnymi z TE-14.
**Pułapki:** licznik liczy zgarnięcia, usunięcie nic z niego nie odejmuje (DN-05). Wpis dziennika nie ma treści, tytułu ani adresu podstrony (DN-04, AGENTS). Przebudowa jest odtwarzalna, więc może iść w paczkach; zapis faktu musi być atomowy, więc idzie w jednej transakcji (DN-07). Generator jest narzędziem testów i pomiarów: nie trafia do zbudowanego dodatku.
**Gotowe, gdy:** na danych z generatora przebudowa od zera daje podsumowania identyczne z przyrostowymi, po zmianie granicy dnia na 4:00 wpisy z 1:30 przechodzą do poprzedniego dnia, a odczyt trzech liczników nie dotyka dziennika (sprawdzone podglądem zapytań w teście).

Wynik (2026-12-10): Fakty, dziennik, podsumowania z grupami i przebudowa całymi dniami w `src/data/`, generator ze skalą testową i danymi skrajnymi; 34 nowe testy, w tym przebudowa równa zapisowi przyrostowemu i bazie zapisanej od początku z granicą 4:00 (D-0053, D-0054).

---

### P01-K02-E05 · Ustawienia

**Cel:** jeden magazyn ustawień, z którego każda część Yoinka czyta te same wartości.
**Zakres:** moduł ustawień na `browser.storage.local` (DN-10) z jednym plikiem wartości domyślnych, przepisanych z KONCEPCJI (sekcja „Założenia przyjęte domyślnie” i opisy funkcji), wersją schematu i migracjami; powiadamianie tła, stron dodatku i skryptów na stronach o zmianie (`storage.onChanged`); „Przywróć domyślne” dla jednej sekcji.
**Pułapki:** wartości domyślne istnieją w jednym pliku; komponent, który ma własną „wartość na wszelki wypadek”, to druga prawda (AGENTS, „Jedno źródło prawdy”). Ustawienie nieznane (np. z kopii z nowszej wersji) jest pomijane, a brakujące dostaje wartość domyślną (DN-10). Zapis przez `storage` jest asynchroniczny: interfejs pokazuje nową wartość od razu, ale nie zakłada, że zapis się udał, dopóki nie przyjdzie potwierdzenie.
**Gotowe, gdy:** zmiana ustawienia na jednej stronie dodatku dociera do drugiej i do tła bez odświeżania (test na poziomie dodatku wczytanego do Firefoksa), a test porównuje plik wartości domyślnych z listą wartości z KONCEPCJI.

Wynik (2026-12-11): Moduł `src/data/settings/` z 25 ustawieniami z KONCEPCJI, wersją, migracjami i żywą kopią w tle i w karcie ustawień; 45 testów logiki i 3 w Firefoksie, w tym zmiana z jednej karty do drugiej i do tła, także uśpionego (D-0055, D-0056).

---

### P01-K02-E06 · Karta ustawień i wspólne komponenty

**Cel:** karta ustawień, do której każda kolejna funkcja dopisze swoją sekcję, zbudowana z komponentów, z których skorzysta cały Yoink.
**Zakres:** strona ustawień w karcie, otwierana z panelu dodatków (`options_ui`), jedna na raz (RZ-09); sekcje nazwane, z opisem każdej opcji i „Przywróć domyślne” (KONCEPCJA, „Ustawienia”); sekcja „O dodatku” z wersją i autorami generowanymi z tego samego źródła co `AUTORZY.md`, a do tego plik `licencje.txt` w paczce dodatku z tekstami licencji wszystkiego, co w niej jest (WG-13); wspólne komponenty z WG-01 (przycisk, przełącznik, lista wyboru, suwak, pole tekstowe) na tokenach, kroje Manrope i Inter z pakietów Fontsource (WG-02), jasna Matówka z tokenów, bez trybu ciemnego (D-0003); pierwsze przejścia interfejsu razem z ich ustawieniem „Ogranicz ruch” w sekcji „Wygląd i dźwięk” (ozdoba z KONCEPCJI, WG-11) i z poszanowaniem systemowego ograniczenia ruchu (WG-05).
**Pułapki:** karta ustawień to ekran do czytania: pełne tło pod tekstem, bez szkła (WG-16). Fonty wyłącznie z paczki dodatku, nigdy z internetu (WG-02). Sekcja pojawia się razem z funkcją, którą ustawia: żadnych pustych sekcji „na później”. Polska typografia i `lang="pl"` (PL-09).
**Gotowe, gdy:** „Ustawienia” w panelu dodatków otwierają kartę, ponowne otwarcie przełącza na istniejącą, sekcja „O dodatku” pokazuje wersję z `package.json`, a zrzuty w profilach z TE-11 i przy piśmie 150% zostały obejrzane według WG-15.

Wynik (2026-12-11): Karta ustawień z sekcjami „Wygląd i dźwięk” („Ogranicz ruch”) i „O dodatku” (wersja, autorzy z `AUTORZY.md`, `licencje.txt`), jedna sekcja i jedna karta naraz, wspólne komponenty z galerią testów, kroje z paczki; 36 testów stron i 13 w Firefoksie, w tym pismo 150% (D-0057–D-0061).

---

### P01-K02-E07 · Zamknięcie: Dane, czas i teksty

**Rodzaj:** zamykający
**Cel:** drobne domknięcia, Wielkie Testy kategorii i jej zamknięcie.
**Zakres:** drobne domknięcia; `npm run media`: grafiki README (baner, emblemat, ikony sekcji, obraz podglądu) wyrenderowane z `.github/media/zrodla/` przeglądarką testową do PNG z fontami dodatku i włączone w README w miejscach oznaczonych komentarzami (WG-14, WAR-008); testy scenariuszowe: „fakty zgarnięć i usunięć zapisane przez warstwę danych w kilku dniach, łącznie z obiema nocami zmiany czasu, potem zmiana granicy dnia na 4:00: podsumowania przebudowane i równe liczonym od zera, trzy liczniki zgodne z dziennikiem, tekst liczników poprawnie odmieniony” oraz „zmiana ustawienia na karcie ustawień dociera do tła i przetrwa przeładowanie dodatku”.
**Pułapki:** procedura zamknięcia: PA-01, TE-09, CI-11, WD-09. Pierwszy pomiar odczytu liczników przy skali testowej trafia do podsumowania jako punkt odniesienia dla Ścinania I.
**Gotowe, gdy:** bramka kategorii zielona, podsumowanie i „Co nowego” napisane.

Wynik (2026-12-11): Dwa Wielkie Testy (fakty przez obie noce zmiany czasu i granicę 4:00 po odmienione liczniki; ustawienie po przeładowaniu dodatku), pomiar liczników przy skali testowej (mediana 9 ms z otwarciem bazy), grafiki README z `npm run media`, kroje witryny, wersja 0.2.0; bramka kategorii zielona (D-0062).
