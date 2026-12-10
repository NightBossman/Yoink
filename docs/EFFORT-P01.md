# Effort: pętla 1

**To nie jest instrukcja dla agentów. Kierownik i pomocnicy pomijają ten plik.** To ściągawka właściciela: jedna linia to jedna rozmowa, czyli jeden etap.

**Poziomy:** niski (`low`), średni (`medium`), wysoki (`high`), bardzo wysoki (`xhigh`), maksymalny (`max`), tak jak w ustawieniu effortu w Claude Code. W innych narzędziach wybierasz najbliższy odpowiednik poziomu rozumowania.

**Eskalacja:** jeśli etap nie domknie się na proponowanym effortcie (testy nie przechodzą, agent krąży w kółko), powtórz go o poziom wyżej albo mocniejszym modelem tej samej rodziny.

**Kryteria oceny:** nowość (nowy system czy rozszerzenie wzorca), sprzężenie z istniejącymi systemami, niejednoznaczność opisu, ryzyko (zapis wycinków, czas, cudze strony, podpis Mozilli), trudność debugowania (wydajność, dźwięk, zachowanie Firefoksa, którego dokumentacja nie opisuje).

**Rozkład:** maksymalny 3, bardzo wysoki 14, wysoki 31, średni 18, niski 1. Najwyżej stoją trzy etapy, w których spotyka się wszystko naraz: zapis z przełącznikiem (P01-K03-E04), import (P01-K06-E04) i skrypt podświetlania (P01-K07-E04).

## K01 · Fundament

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Repozytorium i higiena | średni | Kroki są wypisane po kolei, ale kolejność (`.gitattributes` przed pierwszym `git add`) i `gh` w piaskownicy potrafią zmylić, a błąd zostaje w historii na zawsze. | |
| E02 | Stos, narzędzie budowania i manifest | bardzo wysoki | Agent buduje na próbę dwa sposoby składania dodatku i wybiera jeden na cały projekt, a manifest ma kilka wartości, których nie da się później zmienić. | wysoki, jeśli wolisz krótszą rozmowę kosztem płytszego porównania obu narzędzi |
| E03 | Narzędzia jakości | wysoki | Dużo konfiguracji, która musi się zgrać (typy, Svelte, tokeny, wyjątki dla plików wzorcowych), ale bez projektowania od zera. | średni, bo ten sam zestaw narzędzi działa już w Twoich grach |
| E04 | Testy w Firefoksie | bardzo wysoki | Najtrudniejsza infrastruktura projektu: dodatek wczytany w prawdziwym Firefoksie, fałszywe adresy stron testowych i to samo w CI na Linuksie, a porażka tutaj blokuje każdy następny etap. | maksymalny, jeśli zależy Ci na trafieniu za pierwszym razem |
| E05 | Reguły projektowe w linterze | wysoki | Własne reguły ESLinta z fragmentami negatywnymi; łatwo o regułę, która wygląda na działającą, a niczego nie łapie (WAR-011). | średni |
| E06 | Bramka, hak i strażnik | bardzo wysoki | Strażnik w Ruście z kilkudziesięcioma kontrolami i hak, który ma działać na Windowsie i Linuksie; Rust wymaga więcej staranności niż TypeScript. | wysoki |
| E07 | Zamknięcie: CI, Pages i katalogi | wysoki | CI z testami w Firefoksie i strona na Pages z `updates.json`, którego format musi się zgadzać już teraz, bo zainstalowany później Yoink będzie go czytał. | średni, jeśli CI ruszyło już w E04 |

## K02 · Dane, czas i teksty

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Moduł czasu i granica dnia | wysoki | Zmiana czasu i przesunięta granica dnia to błędy, które wychodzą dwa razy w roku, a moduł czasu jest jedynym źródłem dat dla całego Yoinka. | |
| E02 | Teksty, liczby i odmiana | średni | Reguły i tabele są gotowe w ZASADY-POLONIZACJA; praca jest szczegółowa, ale bez nowych pomysłów. | |
| E03 | Warstwa danych i schemat bazy | bardzo wysoki | Fundament wszystkich danych: migracje od dowolnej wersji, otwarcie przy dwóch kartach i transakcje, w których nie wolno czekać; błąd tu to ryzyko utraty wycinków. | |
| E04 | Dziennik, podsumowania i generator danych | bardzo wysoki | Liczniki nigdy nie mogą rozjechać się z dziennikiem, przebudowa idzie w paczkach z wznowieniem, a generator musi dać 50 000 realistycznych wycinków. | wysoki |
| E05 | Ustawienia | średni | Znany wzorzec: jeden plik wartości domyślnych, migracje i powiadamianie o zmianie. | |
| E06 | Karta ustawień i wspólne komponenty | wysoki | Pierwszy prawdziwy interfejs w Matówce i komponenty, z których skorzysta cały Yoink, a do tego lista autorów i `licencje.txt` z jednego źródła. | |
| E07 | Zamknięcie: Dane, czas i teksty | średni | Wielkie Testy z gotowym scenariuszem i małe renderowanie grafik README. | |

## K03 · Zgarnianie

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Tło i menu kontekstowe | wysoki | Tło usypiane przez Firefoksa i moduł wiadomości, przez który od tej chwili rozmawiają wszystkie części dodatku. | bardzo wysoki, jeśli moduł wiadomości od razu ma objąć wszystkie części |
| E02 | Skrypt zgarnięcia i zamiana na Markdown | bardzo wysoki | Zamiana HTML na Markdown musi być wierna i jednocześnie bezpieczna, a zaznaczenie w Firefoksie ma przypadki, których nie ma gdzie indziej (wiele zakresów, pola tekstowe, ramki). | |
| E03 | Katalog i metadane | wysoki | Dużo przypadków brzegowych w adresach (widok czytania, domeny z polskimi literami, parametry śledzące, linki do fragmentów), ale każdy jest opisany. | |
| E04 | Zapis, przełącznik i skrót | maksymalny | Serce Yoinka: zapis atomowy, przełącznik z kluczem uciętym przez Firefoksa do 16 tysięcy znaków, wyścig przy otwieraniu menu i skrót, który musi liczyć klucz tak samo jak menu. | |
| E05 | Pasek po zgarnięciu | wysoki | Element na cudzych stronach, które potrafią go rozjechać, przechwycić mu klawisze albo zmienić krój pisma. | |
| E06 | Tryb awaryjny i strony szczególne | średni | Głównie ścieżki błędów i komunikaty według gotowej listy stron, na których Firefox nie pozwala wstrzyknąć skryptu. | wysoki, jeśli testy nie dosięgną przeglądarki PDF i trzeba będzie szukać obejścia |
| E07 | Okienko, wskaźnik i plakietka | wysoki | Pierwsze okienko, które oglądasz codziennie: wierność wzorcowi Matówki, liczniki z odmianą i stany wskaźnika. | |
| E08 | Worek | wysoki | Bezpieczne wyświetlanie treści, stronicowanie kursorem i pierwsza strona w budżecie przy 50 000 wycinków. | |
| E09 | Zamknięcie: Zgarnianie | wysoki | Wielkie Testy obejmują zapis, przełącznik i cudze strony, czyli same miejsca newralgiczne. | |

## K04 · Ścinanie I

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Ścinanie I | wysoki | Pierwszy pełny przekrój kosztów w prawdziwym oknie Firefoksa i spłata pozycji twardych; wydajność jest trudna do debugowania. | średni, jeśli w DLUG nie ma twardych pozycji |

## K05 · Magazyn

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Widok Strony | średni | Rozszerzenie wzorca z Worka o grupy, rodziny i sortowanie. | |
| E02 | Znaczniki nowości | średni | Mała funkcja na gotowych danych, ze stanem zapamiętanym dla każdej strony. | |
| E03 | Widok Dni | średni | Grupowanie po gotowym polu dnia i przeliczenie z K02, które już istnieje. | |
| E04 | Szczegóły wpisu | średni | Jeden widok z danymi, które już są, plus edycja notatki i flagi. | |
| E05 | Wyszukiwanie i filtry | bardzo wysoki | Indeks słów bez polskich znaków, sprawdzanie fraz na kandydatach i liczenie trafień z indeksu, wszystko w budżecie przy 50 000 wycinków. | wysoki |
| E06 | Usuwanie, klawiatura i stan widoku | wysoki | „Cofnij” musi przywrócić wycinek z tym samym identyfikatorem i wszystkimi polami, a obsługa klawiaturą obejmuje cały magazyn. | średni |
| E07 | Zamknięcie: Magazyn | średni | Wielkie Testy z gotowym scenariuszem na znanym już magazynie. | |

## K06 · Eksport i kopie

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Eksport TXT | wysoki | Format rozpisany znak po znaku i porównywany z plikiem wzorcowym bajt w bajt: indeksy górne, grafemy, zawijanie. | średni, bo plik wzorcowy od razu pokazuje, co jest źle |
| E02 | Eksport MD i JSON | średni | Ten sam moduł co w E01 i dwa formaty z własnymi plikami wzorcowymi. | |
| E03 | Kopie | wysoki | Integralność danych: koperta, suma kontrolna i stała kolejność pól. | średni |
| E04 | Import | maksymalny | Jedna atomowa transakcja, łączenie po identyfikatorach z wygraną późniejszej zmiany i kopie bezpieczeństwa przed „Zastąp”; błąd tutaj kasuje albo dubluje wycinki. | |
| E05 | Odporność importu | bardzo wysoki | Złe pliki, przerwanie w połowie i aktualizacja dodatku w trakcie nie mogą zostawić magazynu w połowie zmienionego. | wysoki |
| E06 | Automatyczne kopie i przypomnienie | wysoki | Budziki w usypianym tle, pobieranie bez okna zapisu i rotacja, która nie może usunąć niczego poza swoimi plikami. | |
| E07 | Zamknięcie: Eksport i kopie | wysoki | Wielkie Testy dotyczą bezpieczeństwa danych, więc nie warto ich robić po łebkach. | |

## K07 · Odmiany i podświetlanie

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Słownik odmian | bardzo wysoki | Kompilacja PoliMorfu do formatu wybranego pomiarem, w częściach, które przechodzą walidator Mozilli, i w sposób powtarzalny, bo Mozilla musi umieć zbudować ten sam wynik ze źródeł. | maksymalny, jeśli pomiar ma objąć więcej niż dwa kandydujące formaty |
| E02 | Rozwijanie form | bardzo wysoki | Worker z leniwie wczytywanym słownikiem, trzy tryby dopasowania i zgadywanie nieznanych słów przez analogię do końcówki. | |
| E03 | Wyszukiwanie z odmianami i przebudowa form | wysoki | Przebudowa w paczkach z wznowieniem powtarza wzorzec z K02, a normalizacja jest już gotowa. | bardzo wysoki |
| E04 | Skrypt podświetlania | maksymalny | Nowa technika na cudzych stronach, z niepewnym zachowaniem w świecie skryptu dodatku, polskimi granicami słów, mapą przesunięć i limitem 8 ms na porcję pracy. | |
| E05 | Dymek i ustawienia podświetlania | wysoki | Wykrywanie najechania bez elementów (pozycja kursora w tekście) i dymek w shadow DOM na cudzej stronie. | średni |
| E06 | Strony, które się zmieniają | bardzo wysoki | Czatboty i aplikacje jednostronicowe na żywo, w budżecie wydajności, z bezpiecznikiem; takie błędy trudno odtworzyć. | |
| E07 | Zamknięcie: Odmiany i podświetlanie | wysoki | Wielkie Testy na cudzych stronach i przy skali testowej. | |

## K08 · Ścinanie II

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Ścinanie II | wysoki | Przekrój po trzech kategoriach, które najbardziej obciążają przeglądanie i bazę. | bardzo wysoki, jeśli w DLUG są twarde pozycje z podświetlania |

## K09 · Ustawienia, dźwięk i diagnostyka

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Porządki I | średni | Lista z PO-02 i spłata długu technicznego; łączenie duplikatów w kodzie wymaga uwagi, ale nie nowych pomysłów. | |
| E02 | Presety charakteru | średni | Przełączanie ozdób zestawami z podglądem na żywo, na gotowych ustawieniach. | |
| E03 | Dźwięki | bardzo wysoki | Najpierw trzeba sprawdzić, czy Firefox w ogóle pozwala tłu grać przez Web Audio, a jeśli nie, uruchomić plan B, i wszystko ma brzmieć jak zatwierdzony wzorzec. | |
| E04 | Wierność dźwięków i pracownia | wysoki | Test, który renderuje dwanaście dźwięków bez głośników i porównuje je z wzorcem liczbami. | |
| E05 | Wskaźnik stanu | wysoki | Jeden moduł zbiera przyczyny ze wszystkich systemów i ustala, która jest najważniejsza. | |
| E06 | Diagnostyka i komplet ustawień | wysoki | Samosprawdzenie i przyciski naprawy, w tym prośba o przywrócenie dostępu do stron, która musi działać z karty, a nie z okienka. | średni |
| E07 | Zamknięcie: Ustawienia, dźwięk i diagnostyka | średni | Wierność dźwięków jest już sprawdzona w E04, zostają Wielkie Testy z gotowym scenariuszem. | |

## K10 · Statystyki i Co nowego

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Model statystyk, filtry i filtrowanie krzyżowe | bardzo wysoki | Fundament dziesięciu działów i nowy mechanizm, w którym kliknięcie w wykres ustawia filtr, a wszystko liczy się w budżecie przy skali testowej. | wysoki |
| E02 | Przebieg, Kalendarz i Zegar | wysoki | Wykresy rysowane od zera (kalendarz roku, tarcza 24-godzinna), które mają wyglądać jak Matówka. | średni |
| E03 | Serie, Kamienie milowe i Mapa źródeł | średni | Obliczenia na gotowym modelu z E01. | |
| E04 | Słówka i fragmenty, Języki, Rozmyślenia i Porównania | wysoki | Cztery działy w jednej rozmowie, w tym powracające słowa liczone z odmianami i porównania okresów. | średni |
| E05 | Co nowego | średni | Mały widok i treść pisana dla Ciebie na podstawie CHANGELOG. | |
| E06 | Materiał wejściowy do pętli 2 | niski | Zbieranie gotowego materiału z dokumentacji do jednej sekcji. | średni, jeśli w UWAGACH i w skrzynce zebrało się dużo do sklasyfikowania |
| E07 | Zamknięcie: Statystyki i Co nowego | wysoki | Pierwszy test kwot z całego zakresu 1.0.0, który dotyka wszystkiego naraz. | średni |

## K11 · Ścinanie końcowe

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Ścinanie końcowe | bardzo wysoki | Wszystkie twarde budżety muszą przejść przed wydaniem, a z pomiarem wydajności nie ma drogi na skróty. | wysoki, jeśli po K04 i K08 DLUG jest pusty |

## K12 · Oddanie i wydanie

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | Klucze i workflow wydania | wysoki | Workflow podpisu z archiwum źródeł, limitami czasu i ponowieniem, które nie wysyła tej samej wersji drugi raz, a klucze nie mogą nigdzie wyciec. | |
| E02 | Podpis próbny | wysoki | Pierwsze zgłoszenie do Mozilli i pierwsze niespodzianki, których lokalny walidator nie widzi. | bardzo wysoki, jeśli Mozilla zgłosi uwagi do źródeł |
| E03 | Podręcznik: generator i instrukcja | średni | Generator PDF przez Edge'a i instrukcja instalacji na zrzutach. | |
| E04 | Podręcznik: poradnik i dziennik | średni | Pisanie z gotowego materiału: KONCEPCJI, ustawień, SLOWNIKA i STOPERA. | |
| E05 | Wydanie 1.0.0 | wysoki | Numer 1.0.0 podpisuje się tylko raz, więc pomyłka w wydaniu jest nieodwracalna. | |
| E06 | Zamknięcie pętli 1 | wysoki | Aktualizacja do 1.0.0 sprawdzona na prawdziwym `updates.json` i raport zgodności z każdym warunkiem odbioru. | |

---

Razem: 67 rozmów.
