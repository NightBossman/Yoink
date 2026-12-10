# Zasady: wydajność

Identyfikatory `WD-NN` pozwalają opisom etapów wskazywać konkretne punkty.

Yoink jest w przeglądarce właściciela gościem: działa obok każdej karty, którą ten otworzy, a na stronach źródłowych dosłownie wewnątrz cudzej strony. Dodatek, który spowalnia przeglądanie, jest nieudany (KONCEPCJA, „Granice”), nawet jeśli wszystko w nim działa.

## WD-01 Rytm ścinania

Zasada właściciela: **najpierw zrobić, potem ścinać, ale w stałym rytmie.** W zwykłym etapie nie krążysz w kółko wokół wydajności. Piszesz najprostsze poprawne rozwiązanie, zgodne z dobrymi nawykami z WD-04 (to sposób pisania, a nie optymalizacja, więc nic nie kosztuje), i idziesz dalej. Jednocześnie żadne przekroczenie nie czeka nie wiadomo ile: każde ma z góry określony termin spłaty.

### Klasy przekroczeń

| Klasa | Co to jest | Termin naprawy |
|---|---|---|
| **Krytyczne** | Dodatek przestaje nadawać się do używania: wyraźnie spowalnia strony (zamrożenia dłuższe niż sekunda, szarpane przewijanie strony źródłowej), gubi zgarnięcia albo okienko czy magazyn otwiera się dłużej niż kilka sekund | Natychmiast, w bieżącym etapie. Z dodatkiem, który przeszkadza w przeglądaniu, nie da się sensownie budować dalej. |
| **Twarde** | Przekroczenie twardego budżetu z WD-03 albo z KONCEPCJI („Budżety dodatku”) | Najbliższy przystanek wydajności. Żadna pozycja twarda nie przeżywa przystanku. |
| **Aspiracyjne** | Przekroczenie aspiracji z WD-03 (np. zgarnięcie wolniejsze niż 100 ms) | Na przystankach, gdy nie ma już pozycji twardych. Nie blokują niczego. |

Przekroczenia wykrywasz przy pomiarze w etapie zamykającym kategorię (WD-09). Każde trafia do `docs/DLUG.md` z klasą, pomiarem, miejscem, kategorią, w której się pojawiło, i terminem.

### Przystanki wydajności

- **Co trzy kategorie** plan pętli zawiera małą kategorię „Ścinanie” z jednym etapem: po trzech kategoriach, potem po kolejnych trzech i tak dalej. Kategorie „Ścinanie” nie wliczają się do tej trójki, porządki tak.
- **Przebieg przystanku:** świeży pomiar dodatku i przekrój kosztów projektu (WD-11, w tym CI przez `npm run ci:minutes`), potem wszystkie pozycje twarde, także te z obszaru CI, a jeśli czas pozwala, oszczędności z przekroju i pozycje aspiracyjne. Jeśli lista jest pusta, przystanek kończy się pomiarem potwierdzającym i jest krótkim etapem. To w porządku: krótki etap kosztuje mniej niż niewykryty problem.
- **Jeśli jeden etap nie wystarczy**, dodajesz w tej kategorii etapy dodatkowe według zwykłych zasad. Przystanek kończy się dopiero wtedy, gdy nie ma pozycji twardych.
- **Bezpiecznik.** Jeśli przy zamknięciu dowolnej kategorii w `docs/DLUG.md` są co najmniej trzy pozycje twarde, nie czekasz na zaplanowany przystanek: następną kategorią staje się nieplanowane „Ścinanie” (kolejny wolny numer, kolejność wykonania zapisana w pliku pętli). Rytm co trzy kategorie chroni przed długim czekaniem, a bezpiecznik przed nagromadzeniem w krótkim czasie.
- **Przystanek końcowy.** Ostatnią kategorią przed oddaniem i zamknięciem pętli jest zawsze „Ścinanie”; po nim przychodzi już tylko „Oddanie” (OD-01), które dodatku nie zmienia. Pętla nie dostaje wersji głównej, a w P1 podpisanego pliku 1.0.0, dopóki twarde budżety nie są spełnione. Poluzowanie twardego budżetu to sprawa zastrzeżona dla właściciela (AGENTS).
- **Gdy przystanek i porządki wypadają obok siebie**, najpierw ścinanie, potem porządki. Ścinanie bywa refaktorem, a porządki sprzątają to, co po nim zostało.
- **Pomocnicy**, których rolą są optymalizacje, mogą brać pozycje z `docs/DLUG.md` w dowolnym momencie, przez pull request.

Gwarancja tego rytmu: pozycja twarda żyje najdłużej do następnego przystanku, czyli przez najwyżej trzy kategorie.

## WD-02 Gość na cudzej stronie

Budżety to sufit, a nie cel. Koszt dodatku dokłada się do kosztu każdej strony, a właściciel ma otwartych wiele kart naraz, więc każda milisekunda poniżej budżetu jest coś warta. Trzy zasady gościa:

- **Na stronach, które nie są źródłami, Yoink nie istnieje.** Stały skrypt na stronie nie jest tam wstrzykiwany wcale (KONCEPCJA, „Budżety dodatku”). Przełącznik Zgarnij/Usuń i tak działa, bo zaznaczony tekst dostaje tło dodatku w chwili otwarcia menu, bez żadnego kodu na stronie. Samo zgarnięcie potrzebuje kodu na stronie tylko na moment kliknięcia: jednorazowy, mały skrypt odczytuje zaznaczenie i dane strony, oddaje je i znika.
- **Na stronach źródłowych płaci się tylko za to, co widać.** Podświetlenia liczone kawałkami w wolnych chwilach przeglądarki (WD-05), najpierw w widocznej części strony, z pauzą w kartach w tle (WD-07).
- **Mierzysz czas pracy, a nie wrażenie.** Na szybkim komputerze 30 ms pracy skryptu jest niewidoczne, ale ten sam skrypt na stronie, która sama ledwo mieści się w klatce, robi z przewijania pokaz slajdów. Dlatego budżety dotyczą czasu pracy w percentylu, a nie tego, czy „chodzi płynnie”.

## WD-03 Budżety

**Budżety funkcji ustala KONCEPCJA** (sekcja „Budżety dodatku”: zgarnięcie, okienko, pierwsza strona magazynu, podświetlanie, eksport, koszt na stronach, które nie są źródłami). Wszystkie są twarde, a KONCEPCJA jest dla nich jedynym źródłem prawdy: liczb nie przepisujesz tutaj ani do kodu jako drugiej kopii. Poniżej są budżety wspólne dla każdej części dodatku i aspiracje.

Na komputerze właściciela, na zbudowanym dodatku, w Firefoksie Beta:

| Miara | Budżet |
|---|---|
| Długie zadania na głównym wątku stron dodatku i skryptu na stronie | **twardo**: żadnych powyżej 50 ms |
| Reakcja na interakcję w okienku, magazynie i ustawieniach | **twardo** ≤ 200 ms |
| Czas klatki w trakcie animacji i przewijania stron dodatku, 95. percentyl | **twardo** ≤ 16,7 ms |
| Pamięć karty magazynu w półgodzinnym przebiegu (przewijanie, wyszukiwanie, zmiana widoków) | **twardo**: stabilna, bez stałego przyrostu |
| Pamięć strony źródłowej po godzinie z podświetleniami, na stronie dopisującej treść | **twardo**: bez przyrostu z winy dodatku |
| Od kliknięcia „Zgarnij” do pokazania paska | aspiracja ≤ 100 ms (twardo: KONCEPCJA) |
| Od kliknięcia ikony do pokazania liczników w okienku | aspiracja ≤ 100 ms (twardo: KONCEPCJA) |

Percentyl, a nie średnia, bo średnia ukrywa szarpnięcia. Próg 50 ms dla długich zadań to definicja z interfejsu Long Tasks przeglądarek: od tej granicy człowiek zaczyna odczuwać opóźnienie reakcji. Próg 200 ms to granica oceny „dobrze” we wskaźniku responsywności INP.

Aspiracja 100 ms ma długą historię. W 1968 roku psycholog Robert Miller opisał trzy progi czasu odpowiedzi maszyny: do około 0,1 sekundy reakcja wydaje się natychmiastowa, do około sekundy nie przerywa toku myśli, a po około 10 sekundach uwaga ucieka do czegoś innego. Jakob Nielsen spopularyzował te progi w latach 90. i od tamtej pory są punktem odniesienia dla interfejsów. Zgarnięcie poniżej 100 ms to zgarnięcie, które człowiek odbiera jako „od razu”, a nie jako „po chwili”.

### Budżety danych

Punkty wyjścia przy skali testowej z KONCEPCJI (50 000 wycinków, 250 000 wpisów dziennika), na danych z generatora (TE-06), mediana z kilku przebiegów:

| Miara | Punkt wyjścia |
|---|---|
| Zapis jednego wycinka w bazie (bez rozwijania odmian), 95. percentyl | ≤ 50 ms |
| Rozwinięcie odmian jednego wycinka | po pokazaniu paska, w workerze; nie opóźnia zgarnięcia |
| Wyszukiwanie w magazynie, pierwsze wyniki | ≤ 300 ms |
| Zakładka Statystyki, pierwsze liczby | ≤ 500 ms, reszta dochodzi bez blokowania |
| Import kopii 50 000 wycinków | bez zamrożenia, z widocznym postępem |
| Pierwsze podświetlenia w widocznej części strony źródłowej z 1000 wycinkami z tej strony | ≤ 500 ms od gotowości strony |

Punkty wyjścia są twarde od początku. Jeśli pomiar w pierwszym etapie, który dotyka danej miary, pokaże, że wartość jest nierealna albo za luźna, doprecyzowujesz ją z pomiarem i wpisem w DECYZJACH, nigdy po cichu. Rozluźnienie budżetu z KONCEPCJI to sprawa zastrzeżona dla właściciela.

## WD-04 Dobre nawyki

Procesor komputera właściciela (i5-4670, 4 wątki) jest słabszym ogniwem, a karta graficzna mocnym (`docs/ZASADY-SRODOWISKO.md`). Dlatego:

- **Animujesz wyłącznie `transform` i `opacity`.** Te właściwości przeglądarka animuje na karcie graficznej, bez przeliczania układu strony. Animowanie szerokości, wysokości czy pozycji obciąża procesor w każdej klatce.
- **Rozmycie ma stałą siłę, a animujesz jego przezroczystość.** Matówka żyje z rozmycia (`--glass-blur` w tokenach), a animowanie jego promienia zmusza przeglądarkę do przeliczania go w każdej klatce. Ograniczasz liczbę jednocześnie rozmytych warstw, a ustawienie „Rozmycie szkła i kolorowe plamy tła” (pełne / uproszczone) jest ozdobą z KONCEPCJI.
- **Ciężkie obliczenia w Web Workerze:** rozwijanie odmian, budowa automatu dopasowań, eksport, import, przeliczanie statystyk, generowanie danych testowych. Nie zmniejsza to całkowitego zużycia procesora, ale odciąża wątek odpowiedzialny za płynność. Czy skrypt na stronie może użyć workera, sprawdzasz w praktyce, bo zasady bezpieczeństwa niektórych stron to blokują; jeśli nie może, pracuje kawałkami (WD-05).
- **Gorące pętle nie tworzą obiektów:** przejście po węzłach tekstu strony, dopasowanie automatem, budowa wierszy listy. Nowe obiekty w każdym kroku prędzej czy później uruchomią odśmiecacz pamięci, który zatrzyma pracę w najgorszym momencie. Obiekty używasz ponownie.
- **W DOM nigdy nie ma tysięcy wierszy.** Magazyn stronicuje („21–40 z 734”), a widok, który przewija się bez stron, rysuje tylko widoczną część z małym zapasem.

## WD-05 Harmonogram animacji i praca kawałkami

- **Każda strona dodatku ma jedną pętlę animacji** opartą na `requestAnimationFrame`: harmonogram animacji. Komponenty rejestrują się w nim, zamiast uruchamiać własne pętle. Surowe `requestAnimationFrame` poza harmonogramem jest zakazane (twarda reguła w AGENTS). Gdy nic się nie animuje, pętla stoi: okienko otwarte i nieruszane nie robi nic.
- **Każdy ruch zależy od upływu czasu, a nie od liczby klatek.** Animacja zapisana jako „przesuń o 2 piksele na klatkę” na monitorze 144 Hz porusza się 2,4 raza szybciej niż na 60 Hz. Ten błąd jest starszy niż przeglądarki: komputery PC z lat 80. i 90. miały przycisk „Turbo”, który w praktyce spowalniał komputer, bo część starych programów odmierzała czas szybkością procesora.
- **Liczniki przechodzą do nowej wartości płynnie**, przez harmonogram, z cyframi o stałej szerokości (PL-07). Animacja przyrostu jest ozdobą z przełącznikiem (KONCEPCJA), a „Ogranicz ruch” i systemowe ustawienie ograniczonego ruchu wyłączają ją razem z innymi przejściami.
- **Praca kawałkami w wolnych chwilach.** Podświetlanie i każda dłuższa praca na stronie źródłowej idzie przez `requestIdleCallback`: kawałek kończy się, zanim minie 8 ms albo czas, który przeglądarka podała jako wolny (co krótsze), i oddaje głos stronie. Kolejny kawałek czeka na następną wolną chwilę. Strona gospodarza zawsze ma pierwszeństwo przed Yoinkiem.
- **Ozdoby nie pracują w tle.** Jeśli jakakolwiek ozdoba porusza się stale, ma ograniczenie do 30 klatek na sekundę i pauzuje, gdy okno albo element nie są widoczne.

## WD-06 Tło dodatku i czas

- **Tło dodatku to strona zdarzeń** (w manifeście MV3 Firefoksa: event page). Firefox usypia ją po chwili bezczynności i budzi przy zdarzeniu: otwarciu menu, skrócie, wiadomości ze strony dodatku, budziku. Wszystko, co trzymała w zmiennych, znika. Dlatego stan, który ma przetrwać, żyje w bazie albo w magazynie ustawień, a słuchacze zdarzeń rejestrujesz synchronicznie, na najwyższym poziomie skryptu tła: słuchacz dopisany później, po jakimś `await`, po przebudzeniu nie złapie zdarzenia, które tło obudziło.
- **Przebudzenie ma budżet.** Zgarnięcie po uśpieniu tła też mieści się w budżecie z KONCEPCJI, więc przebudzenie nie wczytuje słownika odmian ani całego magazynu. Przełącznikowi wystarcza jedno zapytanie do indeksu (tekst i podstrona), zgarnięciu zapis jednego rekordu; rozwinięcie odmian przychodzi potem (WD-10).
- **Czas zawsze z modułu czasu**, liczony ze znaczników, a nie z tyknięć. `setInterval` w tle nie przeżywa uśpienia. Zadania okresowe, czyli automatyczne kopie, idą przez budzik przeglądarki (`browser.alarms`), a po przebudzeniu kopia sprawdza po znaczniku ostatniej kopii, czy nowa rzeczywiście się należy, bo komputer mógł przespać termin.
- **Karty w tle niczego nie liczą.** Przeglądarki dławią timery w kartach w tle, a `requestAnimationFrame` w ukrytej karcie staje całkowicie. Magazyn otwarty w karcie w tle nie odświeża się w kółko: odświeża się po powrocie do niego.

## WD-07 Skrypt na stronie

Stały skrypt na stronie źródłowej (podświetlenia i dymek) to jedyny kod Yoinka, który działa w cudzym domu. Dlatego:

- **Wstrzykiwany tylko na strony źródłowe**, zgodnie z zasięgiem podświetlania z ustawień, i tylko gdy podświetlanie jest włączone, a Yoink nie jest wstrzymany. Sposób (rejestracja skryptów z listą stron albo wstrzykiwanie po wczytaniu karty) wybierasz pomiarem przy realnej liczbie stron źródłowych i zapisujesz w DECYZJACH.
- **Mały i bez zależności.** Skrypt na stronie nie importuje bibliotek interfejsu ani słownika odmian. Dostaje gotowe formy do znalezienia, a jego rozmiar jest osobną pozycją w przekroju (WD-11), bo wczytuje się na każdej stronie źródłowej.
- **Podświetla bez dotykania cudzego DOM.** CSS Custom Highlight API (Firefox 140+) zaznacza zakresy tekstu bez wstawiania własnych elementów, więc nie psuje skryptów strony, nie przesuwa układu i jest tani. Dymek i pasek po zgarnięciu to jedyne elementy Yoinka na stronie, odizolowane od stylów gospodarza.
- **Strony, które się zmieniają** (treść dopisywana przy przewijaniu, aplikacje jednostronicowe): obserwator zmian z grupowaniem, przeliczanie tylko dopisanych fragmentów, nigdy całej strony od nowa przy każdej zmianie.
- **Pauza w karcie w tle.** Gdy karta jest ukryta (`document.visibilityState`), praca stoi i wraca po pokazaniu karty.
- **Bezpiecznik.** Górny limit liczby podświetleń na jednej stronie, zapisany w DECYZJACH razem z pomiarem, który go uzasadnia. Po przekroczeniu Yoink podświetla najważniejsze trafienia według reguły z DECYZJI i mówi o tym w dymku, zamiast dusić stronę.
- **Sprzątanie.** Po wyłączeniu podświetlania albo wstrzymaniu Yoinka skrypt usuwa swoje podświetlenia, obserwatory i słuchacze. Nic po nim nie zostaje.

## WD-08 Magazyn w dużej skali

- **Indeks pod każde zapytanie widoków:** strona, rodzina, dzień, moment zapisu, dokładny tekst razem z podstroną (przełącznik). Zapytanie bez indeksu przy 50 000 wycinków to przejście po wszystkich.
- **Nigdy cały magazyn w pamięci.** Kursory i stronicowanie, a liczby w rodzaju „z 734” z licznika indeksu (`count`), a nie z długości wczytanej tablicy.
- **Wyszukiwanie po formach** przez indeks wielowartościowy (`multiEntry`) na formach słów zapisanych z wycinkiem. Przeglądanie treści wszystkich wycinków przy każdym wyszukiwaniu jest zakazane.
- **Liczniki z sum, a nie z przeliczania dziennika.** Okienko nie przelicza 250 000 wpisów przy każdym otwarciu. Sumy dla „dzisiaj”, „w miesiącu” i „od początku” są aktualizowane w tej samej transakcji co wpis dziennika, a dziennik zostaje źródłem, z którego sumy da się w każdej chwili odtworzyć i porównać (test w TE-02).
- **Import atomowo, przebudowy w paczkach.** Import kopii to jedna transakcja z postępem liczonym z kolejnych zapisów, bo tylko tak przerwanie nie zostawi magazynu w połowie zmienionego (DN-08); 50 000 osobnych transakcji byłoby przy tym bardzo wolne. Przebudowy pochodnych (formy, podsumowania, przeliczenie dni) idą w paczkach po kilkaset rekordów, z postępem i możliwością wznowienia, bo ich wynik da się zawsze policzyć od nowa.
- **Rozmiar bazy** przy skali testowej (bajty na wycinek, razem z rozwiniętymi formami) to pozycja przekroju (WD-11).

## WD-09 Pomiar

- **Tylko na zbudowanym dodatku**, wczytanym tymczasowo w Firefoksie Beta, w tymczasowym profilu. Tryb deweloperski Svelte robi dodatkowe sprawdzenia i podaje niespakowane moduły, więc pomiar na nim nie mówi nic o rzeczywistej szybkości.
- **Tylko lokalnie.** Nigdy w CI (CI-09).
- **Tylko na nieobciążonym komputerze.** Pomiar zrobiony, gdy właściciel gra albo ogląda, jest bezwartościowy. Odkładasz go albo wyraźnie oznaczasz w raporcie jako do powtórzenia (SR-03).
- **Przez ogranicznik z flagą `--measure`** (SR-13): wszystkie rdzenie i zwykły priorytet, bo w trybie oszczędnym przeglądarka testowa dostałaby połowę procesora i wyniki byłyby zaniżone.
- **W zwykłym profilu testowym**, bo Firefox ze wzmocnioną ochroną przed fingerprintingiem celowo zgrubnie zaokrągla pomiary czasu.
- **Znaczniki w kodzie.** Miejsca z budżetami (kliknięcie „Zgarnij” → pasek, kliknięcie ikony → liczniki, wejście do magazynu → pierwsza strona, gotowość strony → pierwsze podświetlenia) mają znaczniki `performance.mark` i `performance.measure`, z których skrypt pomiarowy odczytuje czasy. Do szukania przyczyn służy Profiler Firefoksa, który obejmuje także kod dodatków.
- **Panel pomiarów** z czasami, percentylami i pamięcią istnieje tylko w trybie deweloperskim i nie trafia do zbudowanego dodatku. Diagnostyka dla właściciela pokazuje stan dodatku, a nie milisekundy.
- **Scenariusz obciążeniowy:** baza wypełniona generatorem (TE-06) w skali testowej i strony testowe z `tests/strony/`: długa strona z fragmentem na 50 000 znaków, strona z tysiącem wycinków do podświetlenia, strona, która dopisuje treść bez końca. Skrypt przechodzi przez miejsca z budżetami, powtarza przebieg kilka razy i liczy percentyle oraz medianę przebiegów.
- **Wynik** każdego pomiaru przy zamknięciu kategorii trafia do podsumowania, z porównaniem do poprzedniej kategorii, a każde przekroczenie do `docs/DLUG.md` z klasą i terminem (WD-01). Regresja zanotowana od razu jest łatwa do namierzenia na przystanku, bo wiadomo, w której kategorii się pojawiła.
- **Zmiana wyniku bez zmiany kodu to sprawa przeglądarki, nie długu.** Firefox Beta aktualizuje się często i bywa źródłem przejściowych regresji. Jeśli wynik nagle się pogorszył, a kod w mierzonym obszarze się nie zmienił, mierzysz ponownie dodatek z poprzedniego zamknięcia kategorii. Ten sam spadek na starym buildzie oznacza przeglądarkę: notujesz to w raporcie, a nie w długu.

## WD-10 Słownik odmian i ciężkie obliczenia

Słownik PoliMorf to zdecydowanie największy i najcięższy składnik Yoinka. Zasady:

- **Kompilowany przy budowaniu, nie w przeglądarce.** Skrypt w Node zamienia źródło PoliMorf (pobierane do `.cache/`, nigdy do repo) w zwarty format do wyszukiwania. Do paczki dodatku trafia tylko wynik.
- **Wynik w formacie binarnym, podzielony na części.** Walidator Mozilli, który sprawdza dodatek przy podpisie, ma limity rozmiaru pojedynczych plików. Nie są oficjalnie spisane w całości, ale na forum Mozilli pada 4 MB dla plików, które walidator analizuje, a duże pliki JavaScript i WebAssembly bywają odrzucane. Dlatego słownik nie jest plikiem JavaScriptu ani jednym wielkim plikiem, tylko danymi binarnymi w częściach po kilka megabajtów, a `web-ext lint` sprawdza paczkę z pełnym słownikiem już w etapie, który słownik buduje, a nie dopiero przy wydaniu.
- **Wczytywany leniwie, w workerze, tylko gdy potrzebny:** zapis wycinka w trybie słownikowym i przebudowa form po zmianie trybu dopasowania. Nigdy przy budzeniu tła dla przełącznika ani w skrypcie na stronie.
- **Formy rozwijane przy zapisie** i zapisywane razem z wycinkiem (KONCEPCJA, „Odmiany”), więc podświetlanie i wyszukiwanie nie dotykają słownika wcale. Zmiana trybu dopasowania przebudowuje formy całego magazynu w tle, w paczkach (WD-08), z postępem i z możliwością wznowienia po przerwie.
- **Struktura dopasowań** powstaje raz na stronę źródłową, z form wycinków w zasięgu tej strony, i jest używana ponownie przy zmianach strony: na przykład mapa form słów, w której każde słowo strony sprawdza się jednym odczytem, albo automat Aho-Corasick, który szuka tysięcy wzorców w tekście w jednym przejściu. Wybór pomiarem w K07, zapis w DECYZJACH.
- **WebAssembly tylko z pomiarem.** Gdy pomiar pokaże, że JavaScript nie mieści się w budżecie (np. budowa automatu dla tysięcy wycinków), gorący fragment może przejść do WebAssembly, choćby z Rusta, który i tak jest w projekcie (strażnik repo). Warunki: duże porcje pracy, bo każde przejście między JavaScriptem a WebAssembly kosztuje kopiowanie danych; jedna implementacja, a nie dwie wersje tej samej logiki; decyzja w DECYZJACH z pomiarem przed i po; źródła i instrukcja budowania dołączone do zgłoszenia przy podpisie, bo Mozilla wymaga ich dla kodu wygenerowanego maszynowo.

Przy okazji: Firefox ma do WebAssembly szczególne prawo. Jego poprzednik, asm.js, powstał w Mozilli w 2013 roku, a WebAssembly wyrósł z niego dwa lata później jako wspólny projekt twórców wszystkich głównych przeglądarek.

## WD-11 Przekrój kosztów na przystanku

Optymalizacja nie kończy się na szybkości dodatku. Każda zbędna sekunda i każdy zbędny megabajt kosztuje: czas właściciela, jego procesor, dysk albo minuty CI. Dlatego przystanek wydajności przegląda projekt **w całym przekroju**:

| Oś | Co mierzysz | Granica |
|---|---|---|
| Dodatek | budżety z WD-03 i z KONCEPCJI | twarde i aspiracyjne |
| Paczka | rozmiar pliku `.xpi`, osobno: słownik odmian, skrypt na stronie, strony dodatku, fonty | trend; części słownika poniżej limitu z WD-10 |
| Baza | rozmiar magazynu w skali testowej, bajty na wycinek | trend |
| Pętla pracy | czas `npm run check`, samych testów, buildu, kompilacji słownika i startu `web-ext run` | trend |
| CI | najdłuższy przebieg, minuty z prognozą, cache, artefakty | CI-02, CI-12 |
| Dysk | ślad projektu poza kodem: zależności, cache, źródło i wynik słownika, buildy, kompilacja Rusta, Firefox testowy, tymczasowe profile | 5 GB (SR-09) |
| Zależności | liczba zależności produkcyjnych i deweloperskich, czas instalacji | trend |

- **Tabela przekroju** trafia do dziennika przystanku: wartość teraz, na poprzednim przystanku i zmiana. Bez porównania trend jest niewidoczny, bo każdy etap dokłada tylko trochę.
- **Trend:** wzrost o ponad 25% od poprzedniego przystanku, którego nie tłumaczą nowe funkcje (nowy widok, nowy format, większy słownik), wyjaśniasz albo naprawiasz na tym przystanku.
- **Przystanek oszczędza także bez przekroczeń.** Po pozycjach twardych robisz od jednej do trzech oszczędności z dowolnej osi, wybranych według stosunku zysku do wysiłku: zbędna zależność, krok CI powtarzany bez potrzeby, test czekający sekundę zamiast na zdarzenie, nieskompresowany zasób, wolny skrypt kontrolny.
- **Granice oszczędzania:** nie kosztem dodatku, pokrycia testami ani czytelności kodu. Usunięcie albo osłabienie testu, żeby szybciej przechodził, jest zakazane jak zawsze. Oszczędność, która utrudnia zrozumienie kodu, kosztuje więcej, niż daje.
