# P01-K10 · Statystyki i Co nowego

**Cel kategorii:** dziesięć działów statystyk z filtrami i filtrowaniem krzyżowym, otwierających się od razu także po latach używania; widok „Co nowego” po aktualizacji z niebieskim stanem wskaźnika; zebrany materiał wejściowy do pętli 2.
**Wejście:** K02 (dziennik i podsumowania dzienne), K06 (przybliżone statystyki po imporcie), K07 (formy do powracających słów), K09 (wskaźnik stanu, karta ustawień).
**Zasady ponad obowiązkowe:** DANE, WYGLAD, POLONIZACJA.

Statystyki to ekran do czytania (WG-16): pełne tło, skale jednego koloru w różnych natężeniach zamiast tęczy, długie listy stronicowane zakresem, każda liczba czytelna także bez wykresu (tekst i opis dla czytników ekranu). Eksportu statystyk nie ma (KONCEPCJA, „Granice”).

---

### P01-K10-E01 · Model statystyk, filtry i filtrowanie krzyżowe

**Cel:** wspólny fundament wszystkich działów: dane, filtry i mechanizm, w którym kliknięcie w wykres ustawia filtr.
**Zakres:** zakładka „Statystyki” w ustawieniach z sekcją ustawień „Statystyki”; obliczenia na podsumowaniach dziennych, a tam, gdzie potrzeba szczegółu (rekordy długości, szybkie poprawki), na dzienniku przez indeksy i w workerze (WD-04, WD-08); pasek filtrów (okres, strona albo rodzina, rodzaj, język) działający na wszystkie działy; filtrowanie krzyżowe: kliknięcie elementu dowolnego wykresu ustawia filtr, a aktywne filtry widać jako etykiety z przyciskiem usunięcia; oznaczenie „przybliżone” dla danych odtworzonych po imporcie samego magazynu (DN-08); licznik „Od początku” w okienku otwiera teraz zakładkę Statystyki (WG-06).
**Pułapki:** zakładka nigdy nie przelicza 250 000 wpisów dziennika przy otwarciu: pierwsze liczby w budżecie z WD-03, reszta dochodzi bez blokowania. Granica dnia i strefa jak w licznikach okienka (DN-11): liczba „dziś” w statystykach i w okienku to zawsze ta sama liczba. Porównanie z okresem, w którym było zero, nie daje „+∞%”, tylko słowne „nowe w tym okresie”. Każdy element wykresu, który ustawia filtr, jest osiągalny klawiaturą (WG-06, WG-07).
**Gotowe, gdy:** na danych z generatora pierwsze liczby przychodzą w budżecie (pomiar w raporcie), filtr ustawiony kliknięciem w jednym dziale zmienia wszystkie, a liczba „dziś” zgadza się z okienkiem przy granicy dnia 4:00.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K10-E02 · Przebieg, Kalendarz i Zegar

**Cel:** pierwsze trzy działy: ile, kiedy w roku i o której porze.
**Zakres:** **Przebieg:** wszystkie zgarnięcia, usunięcia, stan magazynu, liczba stron i dni z aktywnością, łączna liczba znaków przeliczona na strony znormalizowane (1800 znaków) i arkusze wydawnicze (40 000 znaków); **Kalendarz:** cały rok w kratkach, natężenie według liczby zgarnięć; **Zegar:** tarcza 24-godzinna i siatka dzień tygodnia × godzina z jednym zdaniem podsumowania (KONCEPCJA, „Statystyki”). Każdy element wpięty w filtrowanie krzyżowe z E01.
**Pułapki:** wyrażenia z przymiotnikiem w całości: „2 strony znormalizowane”, „0,3 arkusza wydawniczego” (PL-05). Tydzień w kalendarzu zaczyna się w poniedziałek, jak w Polsce i w normie ISO 8601, a nie w niedzielę, jak w wielu amerykańskich wykresach aktywności. Zegar liczy godziny lokalne: w noc zmiany na czas letni godziny 2:00 nie ma, a w noc zmiany na zimowy jest dwa razy, i żadna z tych nocy nie psuje wykresu (TE-05). Zdanie podsumowania („Najczęściej zgarniasz we wtorki wieczorem”) z form z `src/i18n/` (PL-06).
**Gotowe, gdy:** testy liczą działy na danych skrajnych z generatora, łącznie z obiema nocami zmiany czasu, a zrzuty trzech działów przy 720p i przy piśmie 150% zostały obejrzane według WG-15.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K10-E03 · Serie, Kamienie milowe i Mapa źródeł

**Cel:** działy, które opowiadają historię kolekcji: rekordy, okrągłe liczby i ulubione źródła.
**Zakres:** **Serie i rekordy:** obecna i najdłuższa seria dni, najbardziej pracowity dzień, tydzień i miesiąc, najdłuższy i najkrótszy wycinek, maraton (najwięcej z jednej strony jednego dnia); **Kamienie milowe:** pierwsze, 10., 100. i 1000. zgarnięcie z datami, a usunięty wycinek zostaje jako fakt bez treści; **Mapa źródeł:** najczęstsze strony i rodziny, odkrycia, zapomniane źródła, wierne źródło. Definicje, których KONCEPCJA nie precyzuje, zapisujesz w DECYZJACH; punkt wyjścia: odkrycie to strona z pierwszym zgarnięciem w wybranym okresie, zapomniane źródło to strona z co najmniej kilkoma wycinkami i bez zgarnięcia od 90 dni, wierne źródło to strona z największą liczbą różnych tygodni z co najmniej jednym zgarnięciem. Zgarnięcie, które osiąga kamień milowy, emituje zdarzenie `milestoneReached`, w pętli 1 celowo bez słuchacza (ZDARZENIA).
**Pułapki:** obecna seria nie przerywa się o północy dnia, w którym jeszcze nic nie zgarnięto: przerywa się dopiero, gdy cały dzień minie bez zgarnięcia, według granicy dnia (DN-11). Kamienie milowe liczą zgarnięcia z dziennika, także usunięte, bo fakt zgarnięcia się dokonał (DN-05). Długość wycinka to liczba grafemów (FM-01).
**Gotowe, gdy:** testy z podstawianym zegarem sprawdzają serię przed i po północy przy granicy 4:00, kamienie milowe po usunięciu wycinka i każdą definicję z Mapy źródeł na danych z generatora.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K10-E04 · Słówka i fragmenty, Języki, Rozmyślenia i Porównania

**Cel:** pozostałe cztery działy, z powracającymi słowami liczonymi z odmianami.
**Zakres:** **Słówka i fragmenty:** proporcje, rozkład długości, trend oraz powracające słowa (to samo słówko z co najmniej dwóch różnych stron, z uwzględnieniem odmian, przez formy z K07); **Języki:** udział i trend; **Rozmyślenia:** usunięcia, odsetek zgarnięć, które przetrwały, szybkie poprawki (usunięcie w ciągu minuty od zgarnięcia); **Porównania:** wybrany okres wobec poprzedniego, w procentach. Każdy element wpięty w filtrowanie krzyżowe.
**Pułapki:** przywrócenie przez „Cofnij” (wpis `restore`) znosi usunięcie: cofnięte usunięcie nie jest ani usunięciem, ani szybką poprawką (DN-06). Powracające słowo to jedno hasło niezależnie od formy: „palimpsest” z jednej strony i „palimpsestu” z drugiej to jedno słowo z dwóch stron. Procenty przy małych liczbach (z 1 na 3) mówią też, z jakich liczb wynikają.
**Gotowe, gdy:** testy pokrywają szybką poprawkę z cofnięciem i bez, powracające słowo w dwóch formach z dwóch stron i porównanie z pustym okresem, a zrzuty czterech działów zostały obejrzane według WG-15.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K10-E05 · Co nowego

**Cel:** po aktualizacji właściciel dowiaduje się, co się zmieniło, z jego perspektywy, a nie z perspektywy kodu.
**Zakres:** po `runtime.onInstalled` z powodem `update` stan informacji (niebieski romb) we wskaźniku, a kliknięcie otwiera widok „Co nowego” w karcie (KONCEPCJA); treść widoku dla każdej wersji w `src/i18n/`, pisana dla właściciela na podstawie `CHANGELOG.md`, bez technikaliów; widok dostępny też z sekcji „O dodatku”; stan informacji gaśnie po otwarciu widoku; menu rejestruje się od nowa po aktualizacji (RZ-11).
**Pułapki:** to nie jest drugi changelog: tylko to, co zmienia sposób używania Yoinka, pogrupowane według tego, czego właściciel doświadczy (PL-13). Pierwsza instalacja nie pokazuje „Co nowego”, bo nowe jest wszystko. Aktualizację sprawdzasz, wczytując w jednorazowym profilu najpierw starszy, a potem nowszy build: Firefox traktuje to jako aktualizację i zgłasza powód `update`.
**Gotowe, gdy:** test z wczytanym dodatkiem przechodzi od starszego buildu do nowszego, widzi niebieski romb, otwiera z niego „Co nowego” z treścią nowej wersji i sprawdza, że romb zgasł.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K10-E06 · Materiał wejściowy do pętli 2

**Cel:** pętla 2 dostaje gotowy materiał, zanim właściciel przyjdzie z notatkami.
**Zakres:** w `docs/PETLA-2.md`, w sekcji „Materiał wejściowy”, zebrane z całej pętli 1: zdarzenia bez słuchaczy z `docs/ZDARZENIA.md`, miejsca cienkie i kandydaci na czerwone szwy z podsumowań kategorii, etapy infrastrukturalne, które nic nie dały właścicielowi, uwagi sklasyfikowane jako materiał na pętlę 2, pozycje „na później” ze skrzynki, dług z terminem „pętla 2” oraz rodzaje etapów, które w `docs/STOPER.md` regularnie przekraczały plan (ZASADY-NOTATKI, krok 1).
**Pułapki:** to zebranie, a nie plan: nic nie jest jeszcze kategorią ani etapem, a pełny plan powstanie z notatek właściciela (ZASADY-NOTATKI). Prywatne materiały ze skrzynki i rozmów nie trafiają do publicznego pliku (SK-06, SK-09).
**Gotowe, gdy:** każda pozycja materiału ma źródło (identyfikator etapu, uwagi albo zdarzenia), a sekcja mieści się w budżecie lektury pliku pętli (ST-25).
**Rodzaj:** infrastrukturalny.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K10-E07 · Zamknięcie: Statystyki i Co nowego

**Rodzaj:** zamykający
**Cel:** drobne domknięcia, Wielkie Testy kategorii i jej zamknięcie.
**Zakres:** tylko drobne domknięcia; test kwot z tabeli „Zakres wersji 1.0.0” (TE-14), bo od tej kategorii istnieje wszystko, co ma policzyć; testy scenariuszowe:
- „zgarnięcia przez kilka tygodni podstawionego czasu z usunięciem, cofnięciem i szybką poprawką: Przebieg, Serie, Kamienie milowe i Rozmyślenia mówią to samo co dziennik”,
- „import samego magazynu do czystego profilu: statystyki odtworzone i oznaczone jako przybliżone”,
- „aktualizacja: niebieski romb, »Co nowego«, romb gaśnie”.
**Pułapki:** procedura zamknięcia: PA-01, TE-09, CI-11, WD-09. Pomiar zakładki Statystyki przy skali testowej idzie do podsumowania, a przekroczenia do DLUG na Ścinanie końcowe.
**Gotowe, gdy:** bramka kategorii zielona, test kwot przechodzi, podsumowanie i „Co nowego” napisane.

<!-- Wynik (RRRR-MM-DD): … -->
