# P01-K05 · Magazyn

**Cel kategorii:** magazyn z trzema widokami, w którym właściciel naprawdę pracuje na kolekcji: Strony z rodzinami i znacznikami nowości, Dni z „Dziś” i „Wczoraj”, szczegóły wpisu z notatką i flagą, wyszukiwanie z filtrami oraz usuwanie z „Cofnij”.
**Wejście:** K02 (dziennik, ustawienia, czas, teksty), K03 (Worek, katalog, przełącznik, bezpieczne wyświetlanie).
**Zasady ponad obowiązkowe:** WYGLAD, POLONIZACJA, DANE.

---

### P01-K05-E01 · Widok Strony

**Cel:** wycinki pogrupowane według strony, z wersjami językowymi jednej witryny stojącymi obok siebie.
**Zakres:** widok Strony według KONCEPCJI: grupy według strony, siostrzane subdomeny pod wspólnym podpisem rodziny, grupa „Pliki na dysku”; wejście w stronę pokazuje jej wycinki z podziałem na dni; sortowanie według ostatniej aktywności (domyślnie), alfabetycznie albo według liczby wycinków, jako ustawienie w nowej sekcji „Magazyn”; przełącznik widoków „Worek, Strony, Dni” (stałe etykiety), z zapamiętaniem ostatniego widoku w stanie widoków (DN-02).
**Pułapki:** sortowanie alfabetyczne przez `Intl.Collator('pl')` i po nazwie wyświetlanej, a nie po zakodowanej postaci `xn--…` (PL-10). Liczby wycinków przy stronach z licznika indeksu `site`, nie z wczytanej listy (WD-08). Lista stron stronicowana jak Worek, z liczbą pozycji liczoną z dostępnej wysokości, bo wiersze mają stałą wysokość (WG-16).
**Gotowe, gdy:** dane z generatora z `pl.wikipedia.test`, `en.wikipedia.test`, dwoma subdomenami `github.io` i plikiem lokalnym dają w widoku Strony jedną rodzinę Wikipedii z dwiema stronami, dwie osobne rodziny dla `github.io` i grupę „Pliki na dysku”.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K05-E02 · Znaczniki nowości

**Cel:** właściciel widzi, gdzie przybyło coś od jego ostatniej wizyty, jak nowy wpis w bestiariuszu gry.
**Zakres:** przy nagłówku strony liczba wycinków przybyłych od ostatniego wejścia w tę stronę („+3”), przy podpisie rodziny suma (KONCEPCJA, „Magazyn”); znacznik gaśnie dopiero po wejściu w stronę; opcja „Przeglądanie Worka oznacza jako widziane” (domyślnie wyłączona) w sekcji „Magazyn”; moment ostatniego wejścia w każdą stronę w stanie widoków, jako tablica rekordów (FM-06).
**Pułapki:** znacznik ma inny kształt niż wskaźnik stanu (KONCEPCJA), żeby kropka nowości nie wyglądała jak ostrzeżenie. Liczba nowych to zapytanie po indeksie `site` i momencie zapisu, nie przegląd wszystkich wycinków strony. Zgarnięcie w innej karcie zmienia znacznik od razu, przez tę samą drogę powiadomień co Worek (RZ-09).
**Gotowe, gdy:** test pokazuje „+3” po trzech zgarnięciach, sumę przy rodzinie, brak zmiany po przejrzeniu Worka przy domyślnym ustawieniu i zero po wejściu w stronę, a stan przetrwa zamknięcie i ponowne otwarcie magazynu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K05-E03 · Widok Dni

**Cel:** wycinki pogrupowane według dnia, z granicą dnia z ustawień.
**Zakres:** widok Dni z nagłówkami „Dziś”, „Wczoraj”, a dalej pełne daty z dniem tygodnia, rok tylko inny niż bieżący (PL-06); grupy według pola `day`, czyli z uwzględnieniem ustawienia „Dzień zaczyna się o…” w sekcji „Magazyn” (domyślnie o północy); zmiana granicy uruchamia przeliczenie z K02 z widocznym postępem i informacją, że liczniki pokazują stan sprzed zmiany do jego końca (DN-11); liczniki „Dziś” i „W {miesiącu}” w okienku otwierają teraz widok Dni na dzisiejszym dniu i na bieżącym miesiącu (WG-06).
**Pułapki:** nagłówek „Dziś” po północy przy granicy 4:00 nadal oznacza poprzedni dzień kalendarzowy; test z podstawianym zegarem (TE-05). Wycinek zgarnięty na wyjeździe w innej strefie zostaje w dniu, w którym był zgarnięty, liczonym z zapisanego przesunięcia (DN-11). Daty składane wyłącznie z `Intl` i tablic z `src/i18n/`, nigdy ręcznie (PL-06). Przeliczenie zleca tło przez `changeDayStartHour(db, stara, nowa)` po zmianie ustawienia, prowadzi je `continueRebuild`, a przy każdym starcie tła `continueRebuild` dokańcza przebudowę przerwaną zamknięciem przeglądarki (D-0053).
**Gotowe, gdy:** zgarnięcie o 1:30 przy granicy 4:00 jest w widoku Dni pod „Wczoraj” (z perspektywy kalendarza), a w szczegółach ma prawdziwą godzinę; kliknięcie „Dziś” w okienku otwiera widok Dni na dzisiejszym dniu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K05-E04 · Szczegóły wpisu

**Cel:** wszystko, co Yoink wie o wycinku, w jednym miejscu, z notatką i flagą do edycji.
**Zakres:** szczegóły według KONCEPCJI: pełny adres podstrony, tytuł, godzina z dniem, kontekst słówka („W kontekście:”), notatka z edycją, flaga „Do zgłębienia”, link do fragmentu i znacznik trybu awaryjnego, jeśli dotyczy; zmiana notatki albo flagi zapisuje `updatedAt` (DN-03); godzina po północy przy przesuniętej granicy dnia w postaci „01:30, w nocy z 6 na 7 grudnia” (PL-06); notatka dodana na pasku po zgarnięciu widoczna tutaj.
**Pułapki:** szczegóły to ekran do czytania: pełne tło, kolumna tekstu, bez szkła pod treścią (WG-16). Jeśli otwierają się jako okno nad listą, to w natywnym `<dialog>` z obsługą fokusu i Esc (WG-05). Link do fragmentu otwiera się w nowej karcie, a nie zastępuje magazynu. Pole notatki zapisuje się bez przycisku „Zapisz”, ale nigdy w połowie wpisywanego słowa: zapis po przerwie w pisaniu i przy zamknięciu szczegółów.
**Gotowe, gdy:** każde pole ze szczegółów ma test z danymi wzorcowymi (FM-02), zmiana notatki zmienia `updatedAt`, a zrzuty szczegółów słówka, fragmentu i wycinka z trybu awaryjnego zostały obejrzane według WG-15.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K05-E05 · Wyszukiwanie i filtry

**Cel:** właściciel znajduje wycinek po słowie, także bez polskich znaków, i zawęża wyniki filtrami.
**Zakres:** pole wyszukiwania w magazynie, działające w każdym widoku; wielkość liter bez znaczenia; opcja „Szukaj bez polskich znaków” (domyślnie włączona) w sekcji „Magazyn”; filtry: strona, rodzaj, język, flaga „Do zgłębienia”, zakres dat, łączone ze sobą i z wyszukiwaniem; wyniki stronicowane; formy słów (`wordForms`) w trybie dokładnym, czyli same słowa wycinka po normalizacji, zapisywane przy zgarnięciu i przebudowywane dla istniejących wycinków w paczkach (DN-05). Tryby ze słownikiem dołączy K07 do tego samego pola.
**Pułapki:** IndexedDB nie umie szukać fragmentu tekstu wewnątrz pola, więc przeglądanie treści 50 000 wycinków przy każdym wyszukiwaniu jest zakazane (WD-08). Wyszukiwanie idzie po indeksie wielowartościowym na formach (zapytanie o zakres kluczy daje też wyszukiwanie po początku słowa), a dla frazy z kilku słów: przecięcie wyników dla słów, potem sprawdzenie frazy w czystym tekście tylko u kandydatów. Formy w indeksie są bez polskich znaków; gdy opcja jest wyłączona, kandydaci są sprawdzani na tekście z polskimi znakami. Zamiana „ł” na „l” zapisana jawnie, bo rozkład Unicode jej nie robi (PL-10).
**Gotowe, gdy:** „zrodlo” znajduje „źródło”, „lodz” znajduje „Łódź”, po wyłączeniu opcji „kat” nie znajduje „kąt”, a pierwsze wyniki przy skali testowej przychodzą w budżecie z WD-03 (pomiar w raporcie etapu).

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K05-E06 · Usuwanie, klawiatura i stan widoku

**Cel:** praca w magazynie jest szybka, odwracalna i nie gubi miejsca, w którym właściciel był.
**Zakres:** usuwanie z wpisu i ze szczegółów bez pytania „Czy na pewno?”, z paskiem „Usunięto · Cofnij” w magazynie; „Cofnij” przywraca wycinek w całości, z wpisem `restore` (DN-06); przejścia stronicowania strzałkami i obsługa klawiaturą wszystkich elementów magazynu (KONCEPCJA, „Ekrany i sterowanie”); zapamiętanie widoku, strony i filtrów przy zamknięciu karty; zmiany z innych kart (zgarnięcie, usunięcie z menu) widoczne od razu we wszystkich widokach.
**Pułapki:** pełne pola wycinka do przywrócenia trzymane do końca odliczania paska (DN-06), a nie odtwarzane z dziennika, który treści nie ma. Strzałki stronicowania nie mogą przejmować strzałek w polu wyszukiwania ani w polu notatki. Usunięcie ostatniego wpisu na stronie wyników przenosi na poprzednią stronę zamiast pokazywać pustą.
**Gotowe, gdy:** test usuwa i przywraca wycinek w każdym z trzech widoków, liczniki w okienku się nie zmieniają, a cały magazyn da się obsłużyć bez myszy (test przechodzi klawiaturą przez widoki, stronicowanie, szczegóły i usuwanie).

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K05-E07 · Zamknięcie: Magazyn

**Rodzaj:** zamykający
**Cel:** drobne domknięcia, Wielkie Testy kategorii i jej zamknięcie.
**Zakres:** tylko drobne domknięcia; testy scenariuszowe:
- „zgarnięcia z dwóch wersji Wikipedii i dwóch stron `github.io`: widok Strony ma właściwe rodziny i znaczniki, przejrzenie Worka ich nie gasi, wejście w stronę gasi”,
- „zgarnięcie o 1:30 przy granicy 4:00: widok Dni, licznik »Dziś« i szczegóły mówią to samo”,
- „wyszukiwanie z filtrem strony i flagi, usunięcie znalezionego wycinka, »Cofnij«: wycinek wraca do wyników”.
**Pułapki:** procedura zamknięcia: PA-01, TE-09, CI-11, WD-09. Przegląd spójności obejmuje wszystkie trzy widoki naraz: ten sam wpis wygląda tak samo w Worku, na stronie i w dniu.
**Gotowe, gdy:** bramka kategorii zielona, podsumowanie i „Co nowego” napisane.

<!-- Wynik (RRRR-MM-DD): … -->
