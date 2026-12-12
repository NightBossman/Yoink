# HACZYKI

Pułapki kodu dodatku, które już kogoś ugryzły albo czekają na pierwszego, kto się nie rozejrzy, opisane od strony objawu: widzisz coś dziwnego, szukasz tutaj przyczyny. Szczegółowe zasady są w plikach ZASADY, a tutaj jest odsyłacz. Pułapki procesu produkcji (narzędzia, środowisko, piaskownica agenta, git, GitHub, CI, podpis Mozilli) są w `WARSZTAT.md`.

**Jak czytać:** na początku etapu wyszukaj wpisy z obszarem, którego dotyczy etap (np. `[menu]`, `[podświetlanie]`); spis obszarów jest niżej. Nie czytasz całego pliku.

**Jak dopisywać:** nowy wpis dostaje kolejny numer `HAK-NNN`, obszar w nawiasach i pola: objaw, przyczyna, rozwiązanie, a dla pułapek odkrytych w trakcie budowy także czwarte, „Odkryto”, z identyfikatorem etapu i miejscem w kodzie. W kodzie, przy miejscu, którego dotyczy, zostawiasz jednolinijkowy komentarz z numerem (np. „Kolejność celowa, patrz HAK-009”). Numery nigdy się nie zmieniają. Zdublowany wpis zamienia się w odsyłacz do drugiego, a nie znika.

**Wpisy „do sprawdzenia”.** Firefox zmienia się szybciej niż jego dokumentacja, więc część wpisów mówi, co sprawdzić i w którym etapie. Etap, który to sprawdzi, dopisuje do wpisu pole „Sprawdzono” z identyfikatorem etapu, wersją Firefoksa i wynikiem, a jeśli wynik zmienia rozwiązanie, poprawia też jego treść.

Wpisy HAK-001 do HAK-072 są znane z góry: z poprzednich projektów właściciela, z planowania i z dokumentacji oraz zgłoszeń błędów Firefoksa. Kolejne dopisujesz Ty.

## Obszary

| Obszar | Wpisy |
|---|---|
| `[tło]` | HAK-006, HAK-025, HAK-026, HAK-027, HAK-083, HAK-086 |
| `[menu]` | HAK-028, HAK-029, HAK-030, HAK-031, HAK-032, HAK-084 |
| `[zaznaczenie]` | HAK-039, HAK-040, HAK-041 |
| `[strony szczególne]` | HAK-042 |
| `[adresy]` | HAK-043, HAK-044, HAK-045 |
| `[link do fragmentu]` | HAK-046 |
| `[cudze strony]` | HAK-005, HAK-008, HAK-013 |
| `[podświetlanie]` | HAK-033, HAK-034, HAK-036, HAK-037, HAK-038 |
| `[prywatność]` | HAK-035 |
| `[dane]` | HAK-009, HAK-047, HAK-048, HAK-049, HAK-050, HAK-075, HAK-076, HAK-077, HAK-078 |
| `[kopie]` | HAK-052 |
| `[eksport]` | HAK-053, HAK-054 |
| `[formaty]` | HAK-055, HAK-056 |
| `[Markdown]` | HAK-057, HAK-058 |
| `[bezpieczeństwo]` | HAK-059 |
| `[polonizacja]` | HAK-003, HAK-004, HAK-060, HAK-061 |
| `[liczby]` | HAK-001, HAK-002, HAK-065, HAK-074 |
| `[czas]` | HAK-062, HAK-063, HAK-064 |
| `[dźwięk]` | HAK-011, HAK-012, HAK-071 |
| `[okienko]` | HAK-014, HAK-067 |
| `[strony dodatku]` | HAK-070, HAK-079, HAK-080, HAK-082, HAK-085 |
| `[wygląd]` | HAK-069 |
| `[ikony]` | HAK-024, HAK-068, HAK-072 |
| `[czcionki]` | HAK-023, HAK-066, HAK-081 |
| `[Svelte]` | HAK-017, HAK-018, HAK-051 |
| `[CSS]` | HAK-019, HAK-020, HAK-021 |
| `[przejścia]` | HAK-015, HAK-016 |
| `[ruch]` | HAK-007 |
| `[ekran]` | HAK-022 |
| `[testy]` | HAK-010 |
| `[budowanie]` | HAK-073 |

---

## HAK-001 [liczby] Nazwa liczby o rząd wielkości zła
- **Objaw:** statystyka pisze „1,2 biliona znaków” tam, gdzie powinno być „1,2 miliarda”, albo skraca liczbę do „1.2M”.
- **Przyczyna:** polska nazwa wyprowadzona z angielskiej; polszczyzna stosuje długą skalę (angielski „billion” to miliard), a skróty „k” i „M” są angielskie.
- **Rozwiązanie:** nazwy wyłącznie z `src/i18n/number-names.ts`, skróty „tys.”, „mln”, „mld”. Zasada: PL-03.


## HAK-002 [liczby] Licznik nagle zyskuje spację przy 10 000
- **Objaw:** 9999 wyświetla się bez spacji, a 10 000 ze spacją; test porównujący wynik z napisem „12 345” pada, choć na ekranie oba wyglądają tak samo.
- **Przyczyna:** polska lokalizacja nie grupuje cyfr w liczbach czterocyfrowych (reguła CLDR, zgodna z polską normą), a separatorem jest spacja nierozdzielająca (U+00A0), nie zwykła.
- **Rozwiązanie:** brak spacji w 9999 to poprawne zachowanie, nie błąd. W testach separator wpisany jawnie (`\u00A0`) albo porównanie z wynikiem `Intl`. Zasada: PL-07.


## HAK-003 [polonizacja] Zła forma przy ułamkach i ludziach
- **Objaw:** „1,5 miliony znaków”, „2,5 wycinki”.
- **Przyczyna:** ułamek łączy się zawsze z dopełniaczem liczby pojedynczej („1,5 miliona”, „2,5 wycinka”); rzeczowniki męskoosobowe przy liczbach od 2 mają osobne formy (w Yoinku rzadkie, ale zasada obowiązuje).
- **Rozwiązanie:** tabela wyboru form i formy bezosobowe. Zasady: PL-04, PL-05.


## HAK-004 [polonizacja] Polskie litery na końcu listy alfabetycznej
- **Objaw:** w sortowaniu stron alfabetycznie „łódź.pl” stoi za „zielone.pl”.
- **Przyczyna:** zwykłe sortowanie porównuje kody znaków, a litery z ogonkami mają kody większe niż wszystkie litery bez nich.
- **Rozwiązanie:** `Intl.Collator('pl')`, sortowanie po nazwie wyświetlanej (HAK-044). Zasada: PL-10.


## HAK-005 [cudze strony] Pasek po zgarnięciu rozjechany mimo shadow DOM
- **Objaw:** na jednej konkretnej stronie pasek jest przesunięty, niewidoczny albo ma obcy krój i odstępy, choć jego style żyją w shadow DOM.
- **Przyczyna:** element-gospodarz paska stoi w zwykłym drzewie strony, więc trafiają w niego jej reguły (`*`, `div`, `body > *`, czasem z `!important`), a właściwości dziedziczone (kolor, krój, wysokość linii, odstępy liter, kierunek pisma) przechodzą przez granicę shadow DOM.
- **Rozwiązanie:** gospodarz jako własny element o nazwie, której strona nie zna (np. `<yoink-bar>`), z najważniejszymi stylami w atrybucie `style` z `!important` (styl z atrybutu z `!important` wygrywa z regułą strony z `!important`); wewnątrz reset `all: initial` na korzeniu paska i jawne wartości wszystkiego, co dziedziczone. Strona testowa z agresywnymi regułami (TE-10). Zasada: WG-08.


## HAK-006 [tło] Zaplanowana praca w tle się nie wykonała
- **Objaw:** automatyczna kopia nie powstała w terminie; `setInterval` w tle wywołał się kilka razy i ucichł.
- **Przyczyna:** tło to strona zdarzeń, którą Firefox usypia po około 30 sekundach bezczynności; timery giną razem z nią. Komputer mógł też spać w chwili terminu.
- **Rozwiązanie:** zadania okresowe przez `browser.alarms`, a po przebudzeniu sprawdzenie po znaczniku ostatniej kopii, czy nowa się należy. Zasady: WD-06, DN-08.


## HAK-007 [ruch] Animacje szybsze na monitorze 144 Hz
- **Objaw:** przyrost liczników w okienku albo wysuwanie paska trwa krócej na szybszym ekranie.
- **Przyczyna:** ruch liczony w klatkach, a nie w upływie czasu.
- **Rozwiązanie:** każdy ruch zależy od czasu, który upłynął (harmonogram klatek). Zasada: WD-05.


## HAK-008 [cudze strony] Notatka wpisana na pasku przepadła
- **Objaw:** właściciel pisze notatkę na pasku po zgarnięciu, przechodzi dalej (link, zmiana widoku w stronie-aplikacji, zamknięcie karty) i notatki nie ma.
- **Przyczyna:** zapis dopiero przy zatwierdzeniu albo utracie fokusu; strona-aplikacja potrafi wymienić swoją treść razem z gospodarzem paska, a zamknięcie karty nie czeka na skrypt.
- **Rozwiązanie:** notatka zapisywana przez tło po każdej zmianie, z krótkim opóźnieniem zbierającym serię naciśnięć (kilkaset milisekund); gdy strona usunie gospodarza, ostatnia wersja jest już zapisana. Pasek nie znika, dopóki ma fokus (WG-08).


## HAK-009 [dane] Baza wycinków zniknęła
- **Objaw:** magazyn jest pusty, liczniki zaczynają od zera.
- **Przyczyna**, od najczęstszej: dodatek został odinstalowany (Firefox usuwa wtedy jego bazę i ustawienia); „Odśwież Firefoksa” usuwa dodatki razem z danymi; zmienił się identyfikator dodatku, więc dla Firefoksa to nowy dodatek; to świeży profil testowy, pusty z założenia. Bez `unlimitedStorage` doszłoby jeszcze usuwanie przy braku miejsca na dysku.
- **Rozwiązanie:** stały identyfikator (D-0012), `unlimitedStorage` (D-0020), kopie od pierwszej wersji i przypomnienie o kopii (DN-08). Podręcznik mówi, że przed odinstalowaniem i przed „Odśwież Firefoksa” robi się kopię.


## HAK-010 [testy] Test przechodzi osobno, a pada w pełnym przebiegu
- **Objaw:** testy czasowe padają przy obciążonym komputerze albo w pełnej bramce kategorii.
- **Przyczyna:** test czeka stały czas, a komputer właściciela bywa zajęty.
- **Rozwiązanie:** test czeka na zdarzenie, a nie na zegar: fonty przez `FontFace.load`, zniknięcie paska przez `MutationObserver`, koniec ruchu przez `finished` animacji, gotowość podświetleń przez zdarzenie dodatku. Zasada: TE-05.


## HAK-011 [dźwięk] Dźwięk działa w testach, a u właściciela milczy
- **Objaw:** testy zgłaszają odtworzenie, a w Firefoksie właściciela zgarnięcie jest ciche; albo kontekst dźwięku istnieje, a jego `currentTime` stoi w miejscu.
- **Przyczyna:** Firefox blokuje dźwięk, który nie wynika z gestu na stronie, a narzędzia testowe zwykle tę blokadę wyłączają. Tło dodatku ma od Firefoksa 63 wyjątek dla elementów audio; czy obejmuje też Web Audio, nie jest pewne. Zablokowany `AudioContext` ma stan `suspended`, a dźwięk zaplanowany na `currentTime + 0.03` nigdy nie nadchodzi.
- **Rozwiązanie:** test z domyślnymi ustawieniami autoodtwarzania (DZ-10); moduł sprawdza `state` kontekstu i przy `suspended` przechodzi na plan B (DZ-06). Pomocniczo w profilu testowym: `media.autoplay.default` i `media.autoplay.allow-extension-background-pages` (sprawdź, czy istnieją w bieżącej wersji). Do sprawdzenia w P01-K09.


## HAK-012 [dźwięk] Kliknięcie na początku albo końcu dźwięku
- **Objaw:** cichy trzask przy starcie albo końcu dźwięku, słyszalny zwłaszcza w słuchawkach.
- **Przyczyna:** fala ucięta poza przejściem przez zero. Rampa wykładnicza do zera (`exponentialRampToValueAtTime(0, …)`) rzuca błąd, więc kusi „naprawa” skokiem.
- **Rozwiązanie:** rampy wzorca bez skracania: start i koniec na 0,0001, oscylator zatrzymany 30 ms po wygaszeniu. Zasady: DZ-03, DZ-08.


## HAK-013 [cudze strony] Strona reaguje na pisanie w pasku albo przestaje reagować na swoje klawisze
- **Objaw:** pisanie notatki na pasku pauzuje film na YouTubie („k”) albo przenosi do wyszukiwarki na GitHubie („/”); w drugą stronę: przy widocznym pasku Esc nie zamyka okienka strony.
- **Przyczyna:** zdarzenia klawiatury przechodzą przez granicę shadow DOM, a strona widzi jako ich cel gospodarza paska, nie pole tekstowe, więc uznaje, że nikt nie pisze. W drugą stronę: słuchacz Yoinka na `document` z `stopPropagation` albo `preventDefault` zjada klawisze strony.
- **Rozwiązanie:** zdarzenia klawiatury z pól paska zatrzymywane na korzeniu shadow DOM, zanim dojdą do słuchaczy strony; klawisze spoza paska nigdy nie są zatrzymywane ani blokowane. Słuchacze strony w fazie przechwytywania i tak je zobaczą; z tym się nie walczy. Esc zamyka pasek, gdy fokus jest na nim (WG-08). Strona testowa z własnymi skrótami jednoliterowymi.


## HAK-014 [okienko] Okienko znika przy oknie wyboru pliku albo pytaniu o uprawnienie
- **Objaw:** przycisk w okienku otwiera wybór pliku albo prośbę o uprawnienie, okienko się zamyka, a obietnica nigdy się nie spełnia.
- **Przyczyna:** okienko spod ikony zamyka się, gdy traci fokus, a okno systemowe albo pytanie Firefoksa ten fokus zabiera; razem z okienkiem znika jego skrypt.
- **Rozwiązanie:** wszystko, co otwiera okno systemowe albo pytanie (import, „Przywróć dostęp”), żyje w karcie ustawień albo magazynu, a okienko tylko ją otwiera (RZ-02, RZ-08).


## HAK-015 [przejścia] Pomiar elementu daje złe wymiary albo pozycję
- **Objaw:** element mierzony przy montowaniu ma przesunięte albo przeskalowane pudełko.
- **Przyczyna:** pomiar trafia w animację wejścia, a `getBoundingClientRect()` uwzględnia przekształcenie.
- **Rozwiązanie:** mierzysz po zakończeniu ruchu albo wymiar układu bez przekształceń.


## HAK-016 [przejścia] Pierwsza animacja w świeżym okienku stoi w miejscu
- **Objaw:** przyrost liczników albo wejście elementu w nowo otwartym okienku czy karcie przez 100–150 ms stoi, a potem przeskakuje.
- **Przyczyna:** animacja startuje, zanim przeglądarka wyrenderowała pierwsze klatki; okienku spod ikony Firefox dodatkowo ustala rozmiar po wczytaniu treści (HAK-067).
- **Rozwiązanie:** start animacji po dwóch klatkach `requestAnimationFrame` (przez harmonogram klatek), miejsce na liczby zarezerwowane od pierwszej klatki (WG-05).


## HAK-017 [Svelte] Lista nie gra wejścia razem z rodzicem
- **Objaw:** wpisy magazynu pojawiają się skokowo, gdy montuje się cały widok.
- **Przyczyna:** przejścia w Svelte są domyślnie lokalne: nie grają, gdy tworzony jest blok nadrzędny.
- **Rozwiązanie:** modyfikator `|global` tam, gdzie wejście ma zagrać razem z rodzicem.


## HAK-018 [Svelte] Animacja listy skaluje tekst albo nie działa
- **Objaw:** tekst rozciąga się w trakcie przestawiania wpisów albo animacja nie rusza.
- **Przyczyna:** `flip` animuje także skalę; `animate:` działa tylko na jedynym dziecku bloku `{#each}`.
- **Rozwiązanie:** przesunięcie bez skalowania, `animate:` na jedynym dziecku bloku.


## HAK-019 [CSS] Zamknięty dymek albo okienko nagle widoczne
- **Objaw:** element, który powinien być ukryty, pojawia się po zmianie stylów rodzica.
- **Przyczyna:** reguła rodzica ustawiająca `display` dzieciom nadpisała ukrycie elementu.
- **Rozwiązanie:** ukrywanie przez atrybut `hidden` albo mechanizm popover, a nie przez `display` podatne na reguły rodzica.


## HAK-020 [CSS] Linia przez całą wysokość przewijanego panelu ucina się
- **Objaw:** pionowa linia kończy się na wysokości widocznej części, a reszta przewija się bez niej.
- **Przyczyna:** linia jest rysowana w pojemniku, który się przewija.
- **Rozwiązanie:** rysujesz ją na rodzicu, który się nie przewija.


## HAK-021 [CSS] Wiersz tabeli w siatce traci kolumny
- **Objaw:** wiersz ustawiony absolutnie (np. na czas animacji) rozjeżdża się względem kolumn.
- **Przyczyna:** element z `subgrid` ustawiony absolutnie wypada z siatki rodzica.
- **Rozwiązanie:** animacja wierszy bez wyjmowania ich z siatki.


## HAK-022 [ekran] Cienkie linie rozmyte albo niesymetryczne
- **Objaw:** przy skalowaniu Windows 125–200% linie włosowe, obrysy szklanych paneli i kropka wskaźnika nad „i” wyglądają nierówno albo poza środkiem.
- **Przyczyna:** grubość w pikselach CSS nie trafia w piksele urządzenia.
- **Rozwiązanie:** rysunek wymagający ostrości liczony w pikselach urządzenia, grubości zaokrąglane do nich. Sprawdzenie w profilach skalowania z TE-11.


## HAK-023 [czcionki] Pojedyncze litery w innym kroju
- **Objaw:** „ł”, „ą” albo „ś” wyglądają inaczej niż reszta tytułu.
- **Przyczyna:** plik fontu bez polskich znaków (np. podzbiór samego „latin”); przeglądarka podstawia brakujące litery z kroju systemowego.
- **Rozwiązanie:** Manrope i Inter z zestawem latin-ext, sprawdzone na tekście ze wszystkimi dziewięcioma polskimi literami w obu wielkościach. Zasady: WG-02, PL-11.


## HAK-024 [ikony] Flagi i symbole wyglądają różnie albo jak litery
- **Objaw:** emoji flagi przy języku wycinka wyświetla się jako dwie litery, symbole wyglądają inaczej na każdym systemie.
- **Przyczyna:** emoji to znaki fontu systemowego; Windows nie wyświetla emoji flag i pokazuje zamiast nich litery kodu kraju. Polska flaga wygląda tam więc jak napis „PL”, tylko brzydszy.
- **Rozwiązanie:** plakietka języka to tekst („PL”, „EN”) w stylu z tokenów, ikony z Lucide, nigdy emoji. Zasada: WG-09.


## HAK-025 [tło] Pierwsze kliknięcie po przerwie nic nie robi, drugie działa
- **Objaw:** po kilku minutach bezczynności pierwsze „Zgarnij” albo skrót nie robi nic, a kolejne działają.
- **Przyczyna:** słuchacz zdarzenia zarejestrowany po `await` (np. po odczycie ustawień) albo w funkcji wywołanej asynchronicznie. Zdarzenie, które obudziło uśpione tło, przychodzi, zanim słuchacz istnieje.
- **Rozwiązanie:** wszystkie słuchacze synchronicznie, na najwyższym poziomie skryptu tła; ustawienia odczytywane wewnątrz obsługi zdarzenia. Test po wymuszonym uśpieniu tła (RZ-12). Zasady: RZ-03, WD-06.


## HAK-026 [tło] Stan znika po pół minuty
- **Objaw:** coś, co tło „pamiętało” (dane ostatniego zgarnięcia, wynik sprawdzenia z otwarcia menu), działa od razu, a po chwili już nie.
- **Przyczyna:** stan trzymany w zmiennej tła ginie przy jego uśpieniu.
- **Rozwiązanie:** stan ulotny w `storage.session`, trwały w bazie albo w ustawieniach. Zasada: RZ-03.


## HAK-027 [tło] Długa praca w tle urywa się w połowie
- **Objaw:** import, przebudowa albo rozwinięcie form w workerze kończy się w połowie, bez błędu; części wycinków brakuje form.
- **Przyczyna:** Firefox usypia tło, gdy przez około 30 sekund nie dzieje się w nim nic, co resetuje licznik bezczynności (zdarzenia i wywołania API dodatku). Praca w workerze albo w samym JavaScripcie tego licznika nie resetuje, a worker ginie razem z tłem.
- **Rozwiązanie:** długie operacje w otwartej karcie dodatku (RZ-03); rozwinięcie form po zgarnięciu krótkie, a niedokończone oznaczone w `meta` do ponowienia (DN-06). Sztucznego podtrzymywania tła (budziki co kilka sekund, puste zapisy) nie stosujesz: to obejście, które marnuje zasoby i przestaje działać po pierwszej zmianie w Firefoksie.


## HAK-028 [menu] Zdublowane pozycje albo błąd „ID already exists”
- **Objaw:** po aktualizacji albo restarcie Firefoksa w menu są dwie pozycje Yoinka, albo w konsoli tła błąd w rodzaju `ID already exists: …`.
- **Przyczyna:** Firefox pamięta pozycje menu utworzone przez stronę zdarzeń między jej uśpieniami (w nowszych wersjach także między uruchomieniami), więc ponowne `menus.create` z tym samym identyfikatorem trafia na istniejącą pozycję.
- **Rozwiązanie:** rejestracja idempotentna: najpierw usunięcie własnych pozycji, potem tworzenie, w `onInstalled` i `onStartup` (RZ-04). Zachowanie bieżącej wersji sprawdzasz w P01-K03.
- **Sprawdzono:** P01-K03-E01, Firefox 163 Beta. Pozycje strony zdarzeń Firefox zapisuje na dysku profilu (`ExtensionMenus.sys.mjs`, magazyn `menus`) razem z numerem wersji dodatku i odtwarza je przy każdym starcie dodatku, także po wyłączeniu i włączeniu, gdy żadne z tych zdarzeń nie przychodzi; po aktualizacji, czyli przy innej wersji, odrzuca je, więc wtedy pozycje tworzy dopiero `onInstalled`. Usunięcie wszystkiego i tworzenie od nowa zostawia chwilę bez pozycji: dodatek wyłączony w tej chwili zapisuje puste menu i po włączeniu nic go nie odtwarza (test łapał to raz na kilka przebiegów). Dlatego `registerMenus` w `src/background/menus.ts` zmienia potrzebne pozycje na miejscu albo je tworzy, usuwa tylko zbędne i idzie w kolejce; test z wczytanym dodatkiem sprawdza dokładnie jedną pozycję po przeładowaniu, wyłączeniu i włączeniu oraz aktualizacji. Prawdziwego restartu przeglądarki z dodatkiem tymczasowym nie da się sprawdzić (WAR-029).


## HAK-029 [menu] Etykieta „Usuń” pojawia się w następnym menu, a nie w tym
- **Objaw:** menu otwiera się z „Zgarnij”, a „Usuń” widać dopiero przy kolejnym otwarciu; czasem odwrotnie, ze starą etykietą z poprzedniego zaznaczenia.
- **Przyczyna:** `menus.onShown` pyta bazę asynchronicznie, a `menus.refresh()` wywołane po zamknięciu menu albo po otwarciu następnego odświeża nie to menu.
- **Rozwiązanie:** wzorzec z przykładu w dokumentacji MDN: numer otwarcia menu zapamiętany w `onShown`, sprawdzany przed `menus.update` i `menus.refresh`, unieważniany w `menus.onHidden`. Zapytanie do indeksu tak szybkie, żeby zdążyć, zanim oko zauważy (RZ-04, WD-06); `onClicked` liczy stan od nowa, gdy go brak.


## HAK-030 [menu] Przełącznik nigdy nie pokazuje „Usuń”
- **Objaw:** tekst na pewno jest w magazynie, a menu uparcie mówi „Zgarnij”; samo zgarnianie działa normalnie.
- **Przyczyna:** `menus.onShown` podaje zaznaczony tekst i adres strony tylko dodatkowi z dostępem do tej strony. Gdy właściciel cofnął dostęp w panelu dodatków, tych pól nie ma, a kod porównuje pustkę.
- **Rozwiązanie:** brak tekstu w `onShown` to stan, a nie „niezgarnięte”: wskaźnik ostrzega o cofniętym dostępie, a Diagnostyka ma „Przywróć dostęp” (RZ-02). Test z odebranym uprawnieniem.


## HAK-031 [menu] Przełącznik myli długie fragmenty, a skrót daje inny klucz niż menu
- **Objaw:** dwa różne długie fragmenty z tej samej podstrony przełącznik uznaje za jeden; fragment zgarnięty skrótem menu widzi jako niezgarnięty.
- **Przyczyna:** Firefox ucina zaznaczony tekst podawany dodatkom w danych menu do pierwszych 16 384 jednostek kodowych (od Firefoksa 56, w dokumentacji tego nie ma; zgłoszenie 1879712 w Bugzilli). Klucz przełącznika z menu jest więc ucięty, a klucz liczony w skrypcie z pełnego zaznaczenia nie.
- **Rozwiązanie:** klucz z obu dróg liczony jedną funkcją, w tej samej kolejności co w danych menu: najpierw ucięcie (`slice(0, 16384)`, czyli w jednostkach kodowych UTF-16, nie w znakach), potem obcięcie brzegów (DN-03). Test na stronie z fragmentem dłuższym niż 16 384 znaki i z dwoma długimi fragmentami o wspólnym początku. Długość ucięcia sprawdzasz w P01-K03; jeśli Mozilla ją zmieni albo zniesie, zmiana idzie przez migrację kluczy.


## HAK-032 [menu] Znak „&” znika z etykiety albo podkreśla literę
- **Objaw:** nazwa wstawiona do pozycji menu przez kod traci „&” albo ma podkreśloną literę po nim.
- **Przyczyna:** Firefox traktuje „&” w tytule pozycji menu jako znacznik klawisza dostępu, a „&&” wyświetla jako jeden „&”.
- **Rozwiązanie:** każdy tekst wstawiany do tytułu przez kod ma „&” podwojone. Tekst, który Firefox sam wstawia w miejsce `%s`, według jego własnych testów pokazuje „&” dosłownie; sprawdzasz to na zaznaczeniu „Tom & Jerry” w P01-K03. Zasada: PL-09.
- **Sprawdzono:** P01-K03-E01, Firefox 163 Beta. Firefox najpierw zdejmuje znaczniki „&” z tytułu z kodu, a dopiero potem wstawia zaznaczenie w miejsce `%s`, więc zaznaczenie „Tom & Jerry” daje w menu „Zgarnij „Tom & Jerry””. Tytuły z `src/i18n/` przechodzą przez `menuTitle` (`src/background/menus.ts`), który podwaja „&”; test z wczytanym dodatkiem czyta etykietę z otwartego menu.


## HAK-033 [podświetlanie] Podświetleń nie ma, choć kod przechodzi bez błędów
- **Objaw:** skrypt na stronie tworzy zakresy i rejestruje podświetlenie, w konsoli nie ma błędu, a na stronie nic nie świeci; albo świeci na stronie testowej uruchomionej inaczej, a na cudzej stronie nie.
- **Przyczyna (do sprawdzenia):** skrypt dodatku żyje w osobnym świecie (Xray, RZ-05), a obiekty `Highlight` i rejestr `CSS.highlights` widziane z tego świata mogą nie być tymi, które rysuje strona. Druga możliwość: reguła `::highlight(…)` nie trafiła do dokumentu (np. do shadow DOM paska zamiast przez `scripting.insertCSS`) albo nazwa w regule różni się od nazwy w rejestrze.
- **Rozwiązanie:** w P01-K07 sprawdzasz na stronie testowej, która droga działa, w tej kolejności: wprost ze skryptu dodatku; przez obiekty strony (`window.wrappedJSObject`, `cloneInto`, `exportFunction`); przez mały skrypt w świecie strony (`scripting.executeScript` z `world: "MAIN"`, sprawdź w MDN, od której wersji Firefoksa). Wybór zapisujesz w DECYZJACH. Ostatnia droga oznacza, że kod działa obok skryptów strony, więc nie ufa niczemu, co od niej dostaje.


## HAK-034 [podświetlanie] Dymek nie reaguje na najechanie na podświetlenie
- **Objaw:** najechanie na zakreślony tekst nie pokazuje dymka „Zgarnięte {data} · Otwórz w magazynie”.
- **Przyczyna:** podświetlenie z CSS Custom Highlight API nie jest elementem, więc nie ma zdarzeń myszy ani `:hover`.
- **Rozwiązanie:** jeden pasywny słuchacz ruchu kursora na dokumencie, dławiony do rytmu klatek, punkt pod kursorem z `document.caretPositionFromPoint()` i sprawdzenie, czy leży w którymś zakresie; przy wielu podświetleniach wyszukiwanie po posortowanych zakresach, a nie po wszystkich. Sprawdź, czy Firefox ma już `CSS.highlights.highlightsFromPoint()`, które robi to samo taniej. Zasada: WD-07.


## HAK-035 [prywatność] Strona może odczytać, co Yoink na niej podświetla
- **Objaw:** brak; to cecha techniki, nie błąd. Skrypt strony może przejrzeć rejestr `CSS.highlights`, odczytać zakresy i dowiedzieć się, które fragmenty tej strony właściciel zgarnął, a przy okazji, że ma Yoinka.
- **Przyczyna:** rejestr podświetleń należy do dokumentu, nie do dodatku. Elementy `<mark>` każdego innego zakreślacza byłyby widoczne tak samo.
- **Rozwiązanie:** do rejestru trafiają wyłącznie zakresy, bez identyfikatorów wycinków, dat i notatek w nazwach czy atrybutach. Domyślny zasięg (wycinki z tej samej strony, KONCEPCJA) sprawia, że strona widzi tylko własne fragmenty; przy „Podświetlaj wycinki ze wszystkich źródeł” widzi też, które jej słowa pasują do wycinków z innych stron. Zmiana tego zachowania to sprawa właściciela (AGENTS).


## HAK-036 [podświetlanie] Słowo widać na stronie, a nie jest podświetlone
- **Objaw:** wycinek „źródło” jest w magazynie, słowo stoi na stronie, a nie świeci, choć inne słowa świecą.
- **Przyczyna:** tekst strony wygląda tak samo, ale jest zapisany inaczej: „ź” jako litera z doklejonym znakiem łączącym (postać NFD, częsta w tekście z PDF i z komputerów Apple), miękki łącznik (U+00AD) albo spacja zerowej szerokości (U+200B) w środku słowa, spacja nierozdzielająca zamiast zwykłej.
- **Rozwiązanie:** tekst strony przed dopasowaniem sprowadzany do postaci NFC, bez znaków niewidocznych i z ujednoliconymi spacjami, razem z mapą przesunięć z powrotem na oryginalne pozycje, bo zakres musi wskazywać prawdziwe znaki strony. Formy wycinków przy zapisie też w NFC. Strona testowa z każdym z tych przypadków (TE-14).


## HAK-037 [podświetlanie] `\b` nie zna polskich liter
- **Objaw:** „kot” świeci w środku słowa „kotłownia”; „źródło” na początku zdania nie świeci wcale.
- **Przyczyna:** `\b` w wyrażeniach regularnych JavaScriptu zna tylko litery ASCII, także z flagą `u`, więc „ł” czy „ź” jest dla niego znakiem spoza słowa: między „t” a „ł” widzi granicę słowa.
- **Rozwiązanie:** granice słów z `Intl.Segmenter('pl', { granularity: 'word' })` albo z wyrażeń z flagą `u` i klasami Unicode (`(?<![\p{L}\p{N}])` i `(?![\p{L}\p{N}])`). Ta sama definicja słowa przy zapisie form, w wyszukiwaniu i w podświetlaniu. Zasada: PL-10.


## HAK-038 [podświetlanie] Zakreślacz bez zaokrągleń, znika po zmianie strony, nie działa w polach
- **Objaw:** zaokrąglenia, odstęp i obrys zakreślacza są ignorowane; podświetlenie znika, gdy strona przebudowała fragment; tekst w polu formularza nigdy nie świeci.
- **Przyczyna:** `::highlight()` przyjmuje tylko kilka właściwości (kolor, tło, dekoracje i cień tekstu); zakres wskazuje konkretne węzły tekstu i zwija się, gdy strona je wymieni; zawartość `<input>` i `<textarea>` jest poza zasięgiem zakresów.
- **Rozwiązanie:** wygląd tylko z dozwolonych właściwości (proste krawędzie są zgodne z KONCEPCJĄ); po zmianach strony przeliczenie dopisanych fragmentów przez obserwator (WD-07); pola formularzy pominięte świadomie.


## HAK-039 [zaznaczenie] Słowo zaznaczone podwójnym kliknięciem ma spację na końcu
- **Objaw:** podwójne kliknięcie zaznacza „palimpsest ” ze spacją, a wycinek albo klucz przełącznika ją zawiera.
- **Przyczyna:** Firefox na Windowsie przy podwójnym kliknięciu zaznacza słowo razem ze spacją za nim (ustawienie `layout.word_select.eat_space_to_next_word`, na Windowsie domyślnie włączone, na Linuksie wyłączone).
- **Rozwiązanie:** obcinanie brzegów przy zapisie i przy porównaniu (KONCEPCJA, DN-03). Test ustawia to ustawienie jawnie, bo w CI na Linuksie przypadek z Windowsa sam się nie pojawi.


## HAK-040 [zaznaczenie] Skrót nie widzi zaznaczenia w polu tekstowym
- **Objaw:** tekst zaznaczony w `<textarea>` albo `<input>` zgarnia się z menu, a skrót mówi, że nic nie jest zaznaczone.
- **Przyczyna:** w Firefoksie `window.getSelection()` nie obejmuje zaznaczenia wewnątrz pól formularzy; menu bierze je z pola osobno.
- **Rozwiązanie:** skrypt zgarnięcia sprawdza `document.activeElement` i dla pól tekstowych bierze `value.slice(selectionStart, selectionEnd)`; formatowania tam nie ma, więc wycinek jest czystym tekstem. Strona testowa z polami.


## HAK-041 [zaznaczenie] Zaznaczenie z Ctrl zgarnia tylko kawałek
- **Objaw:** kilka komórek tabeli albo kilka miejsc zaznaczonych z Ctrl daje wycinek z samym pierwszym kawałkiem.
- **Przyczyna:** Firefox, jako jedyna popularna przeglądarka, obsługuje zaznaczenie złożone z wielu zakresów (`rangeCount > 1`), a kod czyta tylko `getRangeAt(0)`.
- **Rozwiązanie:** odczyt struktury ze wszystkich zakresów po kolei; tekst do klucza przełącznika z `selection.toString()`, tą samą drogą co dane menu (DN-03). Jak łączyć kawałki w Markdownie (akapity, wiersze tabeli), rozstrzyga kierownik i zapisuje w DECYZJACH. Strona testowa z tabelą.


## HAK-042 [strony szczególne] Na niektórych stronach zgarnięcie traci formatowanie
- **Objaw:** na addons.mozilla.org, w wbudowanej przeglądarce PDF, na stronach `about:` i w `view-source:` wycinek zapisuje się jako czysty tekst, a wskaźnik ostrzega; w konsoli tła błąd wstrzyknięcia w rodzaju `Missing host permission for the tab`.
- **Przyczyna:** Firefox nie pozwala dodatkom wstrzykiwać skryptów na swoje strony wewnętrzne, do przeglądarki PDF i na listę chronionych domen Mozilli (ustawienie `extensions.webextensions.restrictedDomains`), nawet z dostępem do wszystkich stron.
- **Rozwiązanie:** tryb awaryjny z tekstem z menu, komunikatem i żółtym wskaźnikiem, nigdy po cichu (RZ-05, KONCEPCJA). Tekst z PDF ma zwykle twarde łamania wierszy i wyrazy przeniesione z dywizem: Yoink ich nie poprawia, bo wycinek zostaje taki, jaki był (PL-12).


## HAK-043 [adresy] Wycinek z widoku czytania trafia do grupy „about”
- **Objaw:** wycinki zgarnięte w widoku czytania Firefoksa mają jako stronę „about” albo pusty host.
- **Przyczyna:** adres karty w widoku czytania to `about:reader?url=…`, a prawdziwy adres jest zakodowany w parametrze.
- **Rozwiązanie:** rozpoznanie `about:reader` i odczyt adresu z parametru `url` przed wyliczeniem strony i rodziny (KONCEPCJA, „Strony szczególne”). Widok czytania to strona `about:`, więc zgarnięcie idzie w trybie awaryjnym (HAK-042), ale strona i link wskazują oryginał.


## HAK-044 [adresy] Strona wyświetla się jako `xn--…`
- **Objaw:** wycinki ze strony z polskimi literami w domenie stoją pod nazwą zaczynającą się od `xn--`.
- **Przyczyna:** interfejs `URL` zwraca domeny międzynarodowe w zapisie ASCII (Punycode).
- **Rozwiązanie:** klucz strony i rodziny w zapisie ASCII, tak jak z `URL`, a nazwa wyświetlana zdekodowana biblioteką do Punycode (nowa zależność: wpis w DECYZJACH). Domenę mieszającą alfabety, np. litery łacińskie z cyrylicą, zostawiasz w postaci `xn--`, bo to typowy sposób podrabiania adresów i Firefox postępuje tak samo. Sortowanie po nazwie wyświetlanej (HAK-004).


## HAK-045 [adresy] Ten sam artykuł jako dwie podstrony
- **Objaw:** przełącznik nie rozpoznaje tekstu zgarniętego wczoraj z tego samego artykułu; w szczegółach wpisów dwa różne adresy.
- **Przyczyna:** adres różnił się kotwicą (`#sekcja` albo `#:~:text=…` z linku Yoinka) albo parametrami śledzącymi (`utm_…`, `fbclid`, `gclid`).
- **Rozwiązanie:** adres podstrony bez kotwicy i bez parametrów z listy trzymanej w jednym miejscu (KONCEPCJA, P01-K03). Końcowy ukośnik i pozostałe parametry zostają, bo mogą wskazywać inną treść. Nowy parametr śledzący to dopisek do listy, a nie zmiana logiki.


## HAK-046 [link do fragmentu] Link z Yoinka otwiera stronę, ale nie przewija do wycinka
- **Objaw:** podstrona się otwiera, a fragment nie jest ani zaznaczony, ani przewinięty.
- **Przyczyna:** w adresie nie zakodowano `-`, `,` albo `&`, które w składni fragmentu tekstu mają znaczenie; fragment obejmujący kilka akapitów, komórek czy punktów listy zapisano jako jeden tekst, a dopasowanie pojedynczego tekstu nie przechodzi przez granice bloków; strona dorysowuje treść po wczytaniu, gdy Firefox już szukał; tekst strony się zmienił.
- **Rozwiązanie:** kodowanie według RZ-06; postać `start,koniec` dla każdego fragmentu obejmującego więcej niż jeden blok, a nie tylko dla długich; przedrostek i przyrostek dla powtórzeń. Test na lokalnej stronie testowej (TE-10). Strona dorysowywana i strona zmieniona to ograniczenie fragmentów tekstu, nie błąd Yoinka: link i tak otwiera właściwą podstronę.


## HAK-047 [dane] Skrypt na stronie widzi pustą bazę
- **Objaw:** skrypt na stronie otwiera IndexedDB o nazwie `yoink` i nie widzi wycinków albo tworzy nową, pustą bazę.
- **Przyczyna:** IndexedDB otwarte w skrypcie na stronie należy do tej strony, a nie do dodatku.
- **Rozwiązanie:** bazę otwierają wyłącznie tło i strony dodatku, przez `src/data/` (DN-01), a skrypt na stronie prosi tło wiadomością. Baza z danymi właściciela założona przez pomyłkę w domu cudzej strony to błąd prywatności, a nie tylko błąd działania, więc linter zakazuje `indexedDB` poza `src/data/`.


## HAK-048 [dane] „Transakcja nieaktywna” przy zapisie
- **Objaw:** zapis kończy się błędem `TransactionInactiveError` z komunikatem w rodzaju `A request was placed against a transaction which is currently not active, or which is finished`, albo `InvalidStateError`, gdy transakcja zdążyła się już zatwierdzić (`objectStore` na zakończonej transakcji).
- **Przyczyna:** w środku transakcji było czekanie na coś spoza bazy (`fetch`, `crypto.subtle.digest`, wiadomość z tła, worker, `setTimeout`); transakcja zamyka się sama, gdy w danym kroku pętli zdarzeń nie ma na nią oczekujących żądań.
- **Rozwiązanie:** najpierw wszystko policzone (suma kontrolna, formy, identyfikatory), potem transakcja z samymi zapisami (DN-07). Pomocnik `inTransaction` w `src/data/transaction.ts` rozpoznaje transakcję zatwierdzoną w trakcie pracy i zgłasza problem `transactionInactive` zamiast sukcesu, ale zapisów sprzed czekania już nie cofnie, więc test każdej funkcji zapisu jest jedyną ochroną (D-0052).


## HAK-049 [dane] Zapis „udany”, a wycinka nie ma
- **Objaw:** pasek „Zgarnięto” i dźwięk, a po odświeżeniu wycinka brak; czasem w konsoli nieobsłużony błąd.
- **Przyczyna:** kod czekał na pojedyncze `put`, a nie na koniec transakcji, która mogła się potem przerwać (brak miejsca przy zatwierdzaniu, błąd innego żądania w tej samej transakcji).
- **Rozwiązanie:** sukces ogłaszany dopiero po `await tx.done` biblioteki `idb`, a pasek i dźwięk po nim (DZ-01, DN-06). Linting z informacją o typach wyłapuje niedoczekane obietnice (D-0001).


## HAK-050 [dane] Po aktualizacji magazyn wisi na wczytywaniu
- **Objaw:** po aktualizacji Yoinka karta magazynu albo ustawień nie wczytuje danych, bez błędu.
- **Przyczyna:** gdzieś zostało otwarte połączenie ze starą wersją bazy (np. karta, której Firefox nie przeładował, albo połączenie z testu), a migracja czeka (`blocked`), dopóki ono się nie zamknie.
- **Rozwiązanie:** każde połączenie obsługuje `versionchange` i się zamyka, a otwierający obsługuje `blocked` komunikatem, zamiast wisieć (DN-01). Test z dwiema kartami (TE-08).


## HAK-051 [Svelte] `DataCloneError` przy zapisie albo wysyłaniu wiadomości
- **Objaw:** zapis do bazy, `browser.storage.local.set` albo `runtime.sendMessage` z obiektem ze stanu komponentu kończy się błędem `DataCloneError` (w Firefoksie np. `Proxy object could not be cloned`).
- **Przyczyna:** `$state` w Svelte 5 opakowuje obiekty w pośrednika (Proxy), a IndexedDB, `storage` i wiadomości w Firefoksie kopiują dane algorytmem, który pośredników nie przyjmuje.
- **Rozwiązanie:** `$state.snapshot(obiekt)` przed przekazaniem dalej; warstwa danych przyjmuje zwykłe obiekty, a nie stan komponentów (DN-01).


## HAK-052 [kopie] Kolejność pól w JSON inna niż zapisana
- **Objaw:** obiekt z kluczami w rodzaju `"2026"` albo `"12"` wychodzi w pliku w innej kolejności, niż był budowany, i plik nie zgadza się z wzorcem.
- **Przyczyna:** JavaScript ustawia klucze wyglądające jak liczby całkowite przed wszystkimi innymi, rosnąco, niezależnie od kolejności dodania.
- **Rozwiązanie:** dane, których klucze są danymi (lata, dni, identyfikatory), zapisuje się jako tablice, nigdy jako obiekt z takimi kluczami (FM-06).


## HAK-053 [eksport] Pobieranie pliku pada albo plik jest pusty
- **Objaw:** eksport albo kopia kończy się błędem pobierania, czasem tylko przy dużych plikach.
- **Przyczyna:** adres `blob:` zwolniony (`URL.revokeObjectURL`) zaraz po wywołaniu `downloads.download`, zanim Firefox skończył czytać; albo adres utworzony w tle, które w międzyczasie zasnęło, albo w karcie, którą zamknięto.
- **Rozwiązanie:** adres zwalniany dopiero po `downloads.onChanged` ze stanem `complete` albo `interrupted`. Eksport i ręczne kopie budowane i pobierane z karty dodatku, która żyje do końca pobierania; w tle tylko krótka automatyczna kopia, z adresem zwalnianym tak samo.


## HAK-054 [eksport] Automatyczna kopia pyta, gdzie zapisać, albo jej nazwa jest odrzucona
- **Objaw:** przy automatycznej kopii wyskakuje okno zapisu; pobranie kończy się błędem o niedozwolonych znakach w nazwie; rotacja nie usuwa starych plików.
- **Przyczyna:** `downloads.download` bez `saveAs: false` idzie za ustawieniem Firefoksa, które każe pytać o miejsce zapisu; nazwa zawiera dwukropek albo inny znak zakazany w Windowsie; rotacja usuwa po identyfikatorach pobrań, a właściciel wyczyścił historię pobierania.
- **Rozwiązanie:** `saveAs: false` przy kopiach automatycznych, a ręczne idą za ustawieniem Firefoksa; nazwy z FM-01, bez dwukropków; plik, którego Firefox już nie zna, rotacja pomija bez błędu (DN-08).


## HAK-055 [formaty] Cyfry przypisów ¹²³ wyglądają inaczej niż ⁴⁵⁶ albo wychodzą dziwne znaki
- **Objaw:** w TXT przypisy 1–3 mają inny krój albo wielkość niż 4–9; zamiast „²” pojawia się obcy znak.
- **Przyczyna:** ¹, ² i ³ leżą w bloku Latin-1 (U+00B9, U+00B2, U+00B3), a pozostałe cyfry w bloku indeksów górnych (U+2070, U+2074–U+2079). Kod liczący znak jako „U+2070 + cyfra” trafia dla 1–3 w miejsca puste albo zajęte przez co innego (U+2071 to litera „ⁱ”). Fonty bywają też niepełne w drugim bloku.
- **Rozwiązanie:** cyfry wyłącznie z tablicy (FM-03); test z przypisami od 1 do 12.


## HAK-056 [formaty] Linia przed `---` zrobiła się nagłówkiem
- **Objaw:** w eksporcie MD ostatni wiersz wycinka przed separatorem wyświetla się jako duży nagłówek.
- **Przyczyna:** w Markdownie wiersz tekstu, pod którym stoi `---`, jest nagłówkiem drugiego poziomu (zapis z podkreśleniem, tak zwany setext).
- **Rozwiązanie:** pusta linia przed `---` zawsze (FM-04); pilnuje tego wzorzec `eksport.md`.


## HAK-057 [Markdown] Rok na początku akapitu stał się listą
- **Objaw:** akapit zaczynający się od „1984. Rok…” pokazuje się jako lista numerowana od 1984; gwiazdki z tekstu robią kursywę, a „#” na początku wiersza nagłówek.
- **Przyczyna:** zamiana HTML na Markdown nie zabezpieczyła znaków, które w Markdownie coś znaczą.
- **Rozwiązanie:** konwerter, który je zabezpiecza (`1984\.`, `\*`), i strona testowa z tekstem pełnym znaków specjalnych Markdowna (P01-K03).


## HAK-058 [Markdown] Z wycinka zniknęło `[0]` albo „[sic]”
- **Objaw:** po zapisie z wycinka zniknęło `tablica[0]` z przykładu kodu albo „[sic]” z cytatu.
- **Przyczyna:** odnośniki przypisów wycinane wyrażeniem regularnym na tekście, a nie po strukturze.
- **Rozwiązanie:** odnośniki rozpoznawane w HTML: na Wikipedii to `<sup class="reference">` z linkiem do przypisu, ogólniej indeks górny zawierający sam link do kotwicy na tej stronie, z treścią w nawiasach kwadratowych. Tekst w `<code>` i `<pre>` nigdy nie jest ruszany. Test na obu przypadkach.


## HAK-059 [bezpieczeństwo] Link w wycinku uruchamia skrypt
- **Objaw:** kliknięcie linku w wycinku w magazynie wykonuje kod albo otwiera coś innego, niż pokazuje.
- **Przyczyna:** renderer Markdowna przepuścił adres `javascript:` albo `data:` albo surowy HTML z wycinka.
- **Rozwiązanie:** wyświetlanie wyłącznie przez bezpieczny renderer (AGENTS, KONCEPCJA „Magazyn”): linki tylko `http`, `https` i `mailto`, surowy HTML wyłączony, wynik dodatkowo oczyszczony. Test z wycinkiem pełnym złośliwych linków. Polityka bezpieczeństwa treści stron dodatku to druga linia obrony, nie pierwsza.


## HAK-060 [polonizacja] „lodz” nie znajduje „Łódź”
- **Objaw:** wyszukiwanie bez polskich znaków znajduje „źródło” po wpisaniu „zrodlo”, ale „Łódź” po wpisaniu „lodz” już nie.
- **Przyczyna:** popularne usuwanie ogonków przez rozkład do postaci NFD i wyrzucenie znaków łączących nie rusza „ł”, bo w Unicode to osobna litera, a nie „l” z doklejoną kreską.
- **Rozwiązanie:** jawna mapa „ł” → „l” i „Ł” → „L” dopisana do zwijania; test „lodz” → „Łódź”. Zasada: PL-10.


## HAK-061 [polonizacja] „W wrześniu”, „w wtorek”
- **Objaw:** licznik w okienku pisze „W wrześniu”, statystyka „najwięcej w wtorek”.
- **Przyczyna:** przyimek doklejony regułą; `Intl` nie podaje miejscownika miesięcy ani form z przyimkiem.
- **Rozwiązanie:** jawne tablice z PL-06: „we wrześniu”, „we wtorek”.


## HAK-062 [czas] Data z godziną wygląda inaczej w Node i w Firefoksie
- **Objaw:** test formatowania daty przechodzi w Vitest, a w Firefoksie pada albo odwrotnie: raz „9 grudnia 2026 14:30”, raz „9 grudnia 2026 o 14:30”, raz z przecinkiem.
- **Przyczyna:** Node i Firefox mają własne kopie biblioteki ICU z różnymi wersjami bazy CLDR, a sposób łączenia daty z godziną zmieniał się między wersjami bazy.
- **Rozwiązanie:** datę i godzinę formatuje `Intl` osobno, a łączy je kod (FM-01); testy porównują części z `formatToParts`, a nie całe napisy zależne od wersji bazy.


## HAK-063 [czas] Dzień zmiany czasu ma 23 albo 25 godzin
- **Objaw:** wycinek z nocy zmiany czasu ląduje w złym dniu albo „dziś” zaczyna się o 23:00 albo o 1:00.
- **Przyczyna:** dzień liczony przez dodawanie 24 godzin w milisekundach; w Polsce w ostatnią niedzielę marca doba ma 23 godziny, a w ostatnią niedzielę października 25.
- **Rozwiązanie:** dzień z lokalnego czasu zgarnięcia i granicy dnia (DN-11), nigdy z arytmetyki na milisekundach; testy z TE-05 obejmują obie noce zmiany czasu, także przy przesuniętej granicy dnia.


## HAK-064 [czas] Godziny wycinków w strefie UTC
- **Objaw:** nowe wycinki pokazują godziny przesunięte o godzinę albo dwie i strefę UTC, choć komputer jest w Polsce.
- **Przyczyna:** w Firefoksie włączono ochronę przed rozpoznawaniem przeglądarki (`privacy.resistFingerprinting`), która celowo podaje strefę UTC przynajmniej części kontekstów.
- **Rozwiązanie:** Yoink zapisuje to, co podaje przeglądarka. Moment zgarnięcia jest zapisany poprawnie, tylko w innej strefie; błędny może być dzień przy zgarnięciach koło północy. Gdy właściciel zgłosi przesunięte godziny, najpierw sprawdzasz to ustawienie. Testy z TE-05 mają przypadek strefy UTC.


## HAK-065 [liczby] Liczba znaków większa, niż widać
- **Objaw:** wycinek z jednym emoji „👍🏽” ma według statystyk 4 znaki, a „ą” w postaci NFD 2.
- **Przyczyna:** `string.length` liczy jednostki kodowe UTF-16, a nie znaki widziane przez człowieka.
- **Rozwiązanie:** `charCount` z `Intl.Segmenter` z podziałem na grafemy (FM-01); długość podkreślenia nagłówków w TXT tak samo (FM-03).


## HAK-066 [czcionki] Pasek na stronie ma systemowy krój albo strona zmieniła swój
- **Objaw:** pasek po zgarnięciu pokazuje się krojem systemowym zamiast Manrope i Intera; albo po zgarnięciu na stronie, która też używa Intera, jej tekst nagle wygląda inaczej.
- **Przyczyna:** deklaracje `@font-face` wewnątrz shadow DOM przeglądarki traktują niejednolicie; strona może ograniczać wczytywanie fontów swoją polityką bezpieczeństwa treści; deklaracja wstrzyknięta do dokumentu pod popularną nazwą rodziny (np. `Inter`) podmienia font samej strony.
- **Rozwiązanie:** do sprawdzenia w P01-K03 (WG-08). Jeśli deklaracje muszą trafić do dokumentu, idą przez `scripting.insertCSS` pod nazwami rodzin, których żadna strona nie użyje (np. `Yoink Inter`), z plikami wymienionymi w `web_accessible_resources` (RZ-01); zapasem jest krój systemowy z tokenów. Adres pliku fontu wstawiony na stronę ujawnia wewnętrzny adres dodatku (`moz-extension://…`), który Firefox losuje dla każdej instalacji i który może posłużyć do rozpoznania przeglądarki; to jeden z powodów, dla których lista udostępnionych plików ma być najkrótsza.


## HAK-067 [okienko] Okienko mruga albo zmienia rozmiar przy otwarciu
- **Objaw:** okienko spod ikony otwiera się małe i rośnie albo przeskakuje, gdy dochodzą liczby.
- **Przyczyna:** Firefox ustala rozmiar okienka z treści po jej wczytaniu, więc treść rosnąca po wczytaniu danych zmienia rozmiar na oczach.
- **Rozwiązanie:** wymiary 560×420 ustalone w CSS od pierwszej klatki, miejsce na liczby zarezerwowane (WG-05), dane z podsumowań w budżecie (RZ-08). Firefox pozwala okienku najwyżej na 800×600.


## HAK-068 [ikony] Ikona na pasku narzędzi ginie w jednym z motywów
- **Objaw:** ikona Yoinka jest niewidoczna albo słabo widoczna na ciemnym albo jasnym pasku narzędzi.
- **Przyczyna:** dwie. Warianty w `theme_icons` mają nazwy `light` i `dark`, które łatwo odczytać odwrotnie: nie wiadomo bez sprawdzenia, czy nazwa mówi o kolorze ikony, czy o motywie. Do tego wywołanie `action.setIcon` zastępuje ikony z `theme_icons` aż do wywołania `setIcon({})`, więc ikona zmieniana przy stanach wskaźnika (RZ-08) przestaje reagować na motyw.
- **Rozwiązanie:** według MDN (sprawdzone 2026-12-09) ikona pod kluczem `dark` pokazuje się przy motywie z ciemnym tekstem, czyli na jasnym pasku, a pod `light` przy motywie z jasnym tekstem, czyli na ciemnym. Pliki z paczki mają nazwy według koloru kreski, więc pomyłkę widać w samym manifeście: `src/icons/toolbar-ink-dark.svg` pod `dark`, `toolbar-ink-light.svg` pod `light`. Ikony stanów (`toolbar-<stan>.svg`) dobierają kolor kreski same, regułą `@media (prefers-color-scheme: dark)` wewnątrz SVG, którą Firefox stosuje w ikonach dodatków, więc działają po `setIcon` w obu motywach. Test robi zrzut paska w jasnym i ciemnym motywie, w każdym stanie (TE-11). Plakietka ma kolory z tokenów, czytelne w obu (RZ-08).


## HAK-069 [wygląd] Przy ciemnym motywie Firefoksa część Yoinka ciemnieje
- **Objaw:** Yoink ma jeden, jasny wygląd, a mimo to przy ciemnym motywie Firefoksa albo systemu paski przewijania, pola formularzy i listy rozwijane w stronach dodatku robią się ciemne; na ciemnej cudzej stronie pole notatki na pasku po zgarnięciu jest ciemne.
- **Przyczyna:** elementy rysowane przez samą przeglądarkę biorą kolory ze schematu kolorów (`color-scheme`), a ten zależy od motywu i od strony. Właściwość `color-scheme` jest dziedziczona, więc na cudzej stronie z `color-scheme: dark` przechodzi także do paska w shadow DOM.
- **Rozwiązanie:** `color-scheme: light` jawnie na korzeniu każdej strony dodatku i na korzeniu paska oraz dymku; tło okienka ustawione w CSS od pierwszej klatki, żeby nie mignęło tłem motywu Firefoksa (HAK-067). Zrzuty przy ciemnym motywie Firefoksa i na ciemnej stronie testowej (TE-11). Zasady: WG-08, D-0003.


## HAK-070 [strony dodatku] Biała strona i błąd polityki bezpieczeństwa w konsoli
- **Objaw:** strona dodatku jest pusta albo działa tylko częściowo, a w konsoli jest komunikat o zablokowanym skrypcie (`Content-Security-Policy`, `script-src`).
- **Przyczyna:** skrypt wpisany wprost w HTML, np. kilka linii inicjalizacji przed startem Svelte albo wstawka dodana przez narzędzie budowania, a polityka stron dodatku w MV3 dopuszcza tylko skrypty z plików dodatku.
- **Rozwiązanie:** każdy skrypt w osobnym pliku, także ten najwcześniejszy; po każdej zmianie konfiguracji budowania sprawdzenie zbudowanych plików HTML pod kątem skryptów wbudowanych. Polityki nie luzujesz (RZ-01).


## HAK-071 [dźwięk] Pierwszy dźwięk po przebudzeniu tła spóźniony
- **Objaw:** po przerwie dźwięk zgarnięcia przychodzi wyraźnie po pasku, a kolejne już równo.
- **Przyczyna:** przebudzenie tła, utworzenie kontekstu dźwięku i jego start kosztują kilkadziesiąt milisekund, a dźwięk jest planowany dopiero po zapisie.
- **Rozwiązanie:** kontekst tworzony na początku obsługi zgarnięcia, równolegle z zapisem, żeby był gotowy, gdy zapis się skończy; dźwięk gra po zapisie, nigdy przed nim (DZ-01). Lekkie spóźnienie dźwięku względem paska razi mniej niż wyprzedzenie (DZ-06). W zestawie „Cisza” kontekst nie powstaje wcale (DZ-13).


## HAK-072 [ikony] Ikony Yoinka nie ma na pasku narzędzi
- **Objaw:** po instalacji przycisku Yoinka nie widać na pasku: siedzi w menu rozszerzeń (przycisk z puzzlem), a razem z nim wskaźnik stanu i plakietka, których właściciel nie widzi.
- **Przyczyna:** bez klucza `action.default_area` Firefox umieszcza przycisk nowego dodatku w menu rozszerzeń (wartość `menupanel`). Miejsce zapamiętuje dla identyfikatora dodatku nawet po odinstalowaniu i ponownej instalacji, a identyfikatora Yoinka nie zmienia się nigdy (RZ-01), więc pomyłki z pierwszej instalacji nie naprawi już żaden manifest.
- **Rozwiązanie:** `"default_area": "navbar"` w kluczu `action` od pierwszej wersji (RZ-01, D-0034), pilnowane przez strażnika (ST-28). Przycisk, który już trafił do menu rozszerzeń, właściciel przypina ręcznie z menu pod prawym przyciskiem; podręcznik pokazuje jak (OD-02).

## HAK-073 [budowanie] Build twierdzi, że strony z manifestu nie powstały
- **Objaw:** `npm run build` przerywa się komunikatem „Manifest wskazuje pliki, których build nie wytworzył: pages/settings/index.html”, choć strona istnieje w `src/` i jest w `ENTRIES`.
- **Przyczyna:** Vite dopisuje pliki HTML do wyniku w kroku `generateBundle`, tym samym, w którym wtyczka Yoinka sprawdza manifest. Wtyczka uruchomiona w zwykłej kolejności widzi wynik bez stron.
- **Rozwiązanie:** krok `generateBundle` wtyczki `yoink-addon` ma `order: 'post'`, więc działa po wtyczkach Vite (D-0037).
- **Odkryto:** P01-K01-E02, `vite.config.ts`, wtyczka `addon()`.

## HAK-074 [liczby] „1 strony”, „5 wycinka” albo „1000 tys.” przy liczbie zaokrąglonej
- **Objaw:** liczba wyświetlona po zaokrągleniu jako „1” albo „5” stoi przy formie ułamka („1 strony”, „5 wycinka”); duża liczba ze skrótem pokazuje „1000 tys.” zamiast „1 mln”.
- **Przyczyna:** `Intl.NumberFormat` zaokrągla, a `Intl.PluralRules` bez tych samych opcji dostaje surowe 1,04 albo 4,96, czyli ułamek; rząd wielkości wybrany przed zaokrągleniem nie widzi przeniesienia 999,95 tys. do 1 mln.
- **Rozwiązanie:** zapis liczby i jej kategoria z tym samym `maximumFractionDigits`, a rząd wielkości wybierany z liczby już zaokrąglonej (`pluralRule` i `scaleOf` w `src/i18n/numbers.ts`). Zasady: PL-03, PL-04.
- **Odkryto:** P01-K02-E02, `src/i18n/numbers.ts`.

## HAK-075 [dane] Indeks po fladze nic nie znajduje
- **Objaw:** zapytanie po indeksie `toExplore` daje pustą listę albo liczbę 0, choć wycinki z flagą „Do zgłębienia” są w magazynie; zapis przechodzi bez błędu.
- **Przyczyna:** wartości logiczne nie są kluczami IndexedDB. Rekord, w którym pole indeksu ma `true` albo `false`, po cichu nie trafia do indeksu.
- **Rozwiązanie:** flaga z indeksem leży w bazie jako `1` albo `0` (typ `IndexedFlag` w `src/data/schema.ts`), a kopie i interfejs dalej mówią prawda/fałsz (FM-06); zamiana jest w warstwie danych (D-0052). Flagi bez indeksu (`highlightDisabled`, `fallbackCapture`) zostają logiczne.
- **Odkryto:** P01-K02-E03, `src/data/schema.ts`, test „znajduje wycinek po indeksie przełącznika…”.

## HAK-076 [dane] Nieudana migracja zostawia bazę w nowej wersji, w połowie
- **Objaw:** krok migracji rzucił wyjątek, a baza i tak ma nowy numer wersji, część rekordów przepisanych i część nie; w konsoli nieobsłużone odrzucenie obietnicy.
- **Przyczyna:** `openDB` z biblioteki `idb` nie czeka na obietnicę zwróconą z `upgrade`. Wyjątek w asynchronicznym kroku nie przerywa transakcji zmiany wersji, więc ta zatwierdza się z tym, co zdążyło się zapisać.
- **Rozwiązanie:** kroki idą w `runMigration` w `src/data/connection.ts`, który łapie wyjątek i woła `abort()` na transakcji; otwarcie kończy się problemem `migrationFailed`, a baza zostaje w starej wersji, nietknięta (DN-09). Test bez tego przerwania nie przechodzi.
- **Odkryto:** P01-K02-E03, `src/data/connection.ts`.

## HAK-077 [dane] Przebudowa w paczkach czyta cały magazyn naraz i nie kończy się
- **Objaw:** pierwsza paczka przebudowy trwa tyle co cała przebudowa, a potem pętla paczek kręci się bez końca, choć baza się nie zmienia.
- **Przyczyna:** w IndexedDB `getAll(zakres, 0)` i `getAllKeys(zakres, 0)` znaczą „bez limitu”, a nie „nic”. Rozmiar paczki równy zero (z dzielenia, z ustawienia, z pomyłki) czyta wszystko, a warunek końca „paczka krótsza niż jej rozmiar” nigdy nie zachodzi.
- **Rozwiązanie:** rozmiar paczki co najmniej 1, ustalany w jednym miejscu, w `continueRebuild` w `src/data/rebuild.ts`; każda kolejna przebudowa w paczkach (formy w P01-K07) robi tak samo.
- **Odkryto:** P01-K02-E04, `src/data/rebuild.ts`.

## HAK-078 [dane] Po przebudowie podsumowań dzień ma za mało albo za dużo faktów
- **Objaw:** po przebudowie w paczkach liczby jednego dnia nie zgadzają się z dziennikiem: brakuje części faktów albo zgarnięcie z czasu przebudowy jest liczone dwa razy.
- **Przyczyna:** paczka urwała dzień w połowie i następna nadpisała jego podsumowanie samą resztą, albo przebudowa liczyła do osobnego miejsca, a fakty zapisane w tym czasie trafiały i do starego podsumowania, i do nowego.
- **Rozwiązanie:** paczka bierze zawsze całe dni i w tej samej transakcji zastępuje wszystkie podsumowania w swoim zakresie dni, a stan przebudowy zmienia się w tej transakcji (D-0053). Test przebudowy zapisuje fakty w trakcie, przed miejscem przebudowy i za nim; bez dociągnięcia reszty ostatniego dnia nie przechodzi.
- **Odkryto:** P01-K02-E04, `src/data/rebuild.ts`.

## HAK-079 [strony dodatku] Dwie karty ustawień zostają otwarte albo zamyka się ta starsza
- **Objaw:** druga karta ustawień otwarta chwilę po pierwszej nie zamyka się, albo zamyka się pierwsza; zdarza się raz na kilka razy.
- **Przyczyna:** karta otwarta mniej niż 400 ms temu nie jest jeszcze zadomowiona, a jej ogłoszenie poszło, zanim powstała druga, więc druga go nie słyszała. Rozstrzygnięcie samym porównaniem identyfikatorów działa tylko wtedy, gdy obie karty słyszą siebie nawzajem.
- **Rozwiązanie:** świeża karta, która usłyszy świeżą o mniejszym identyfikatorze, ogłasza się ponownie, a ta przełącza na siebie (D-0061). Testy jednej karty czekają, aż pierwsza się zadomowi, a osobny test otwiera dwie naraz i sprawdza, że zostaje dokładnie jedna.
- **Odkryto:** P01-K02-E06, `src/pages/singleTab.ts`.

## HAK-080 [strony dodatku] Adres z sekcją po `#` przewija kartę i chowa nagłówek
- **Objaw:** karta ustawień otwarta pod adresem z `#o-dodatku` pokazuje się przewinięta w dół, bez tytułu i przełącznika sekcji.
- **Przyczyna:** przeglądarka przewija do elementu, którego `id` równa się końcówce adresu po `#`, a panel sekcji miał właśnie taki identyfikator.
- **Rozwiązanie:** końcówka adresu wybiera sekcję, a elementy mają ją tylko z przyrostkiem (`o-dodatku-panel`, `o-dodatku-tab`); zrzut sekcji z adresem z `#` jest osobnym widokiem w `tests/support/views.ts`.
- **Odkryto:** P01-K02-E06, `src/pages/settings/`.

## HAK-081 [czcionki] Paczka dodatku puchnie od krojów cyrylicy, greki i wietnamskiego
- **Objaw:** po dołączeniu kroju z Fontsource do paczki trafia kilkanaście plików `.woff2`, choć interfejs jest po polsku.
- **Przyczyna:** pakiety Fontsource mają jeden plik CSS ze wszystkimi zestawami znaków, a Vite dokłada do paczki każdy plik wskazany w `url()`, bez względu na `unicode-range`.
- **Rozwiązanie:** własne `@font-face` w `src/styles/fonts.css` tylko dla zestawów łacińskiego i łacińskiego rozszerzonego, z zakresami przepisanymi z pakietu (D-0058); po aktualizacji pakietu porównujesz zakresy.
- **Odkryto:** P01-K02-E06, `src/styles/fonts.css`.

## HAK-082 [strony dodatku] Błąd „Promise resolved after context unloaded” po zamknięciu drugiej karty
- **Objaw:** czasem, zwykle na obciążonym komputerze, po otwarciu drugiej karty ustawień konsola dodatku ma błąd „Promise resolved after context unloaded” z pliku żywej kopii ustawień.
- **Przyczyna:** druga karta zamyka się sama (HAK-079), zanim skończy się jej pierwszy odczyt `storage.local`; Firefox zgłasza obietnicę API dodatku spełnioną po zamknięciu strony jako błąd.
- **Rozwiązanie:** `keepSingleTab` czeka przed zamknięciem karty na pracę strony z API dodatku (`beforeClose`, w `startPage` to `live.ready`). Strona, która dokłada własne wywołania API na starcie, dokłada je do tego oczekiwania. Test stron wstrzymuje odczyty atrapy (`browserMockHoldReads`) i sprawdza, że druga karta czeka z zamknięciem.
- **Odkryto:** P01-K02-E07 (raz już w E06, bez treści), `src/pages/singleTab.ts`.

## HAK-083 [tło] Wznowienie Yoinka w ustawieniach nie wraca do menu, gdy tło spało
- **Objaw:** po „Wznów Yoinka” na karcie ustawień pozycja „Zgarnij” dalej nie pokazuje się przy zaznaczeniu; wstrzymanie działa, a po chwili albo po ponownej zmianie wszystko wraca do normy.
- **Przyczyna:** zmiana w `storage.local` budzi uśpione tło, a jego żywa kopia ustawień dostaje ją przed końcem pierwszego odczytu, gdy ma jeszcze wartości domyślne. Nowe `paused: false` równa się domyślnemu, więc porównanie uznawało, że nic się nie zmieniło, i nie dawało `settingChanged`, na które czeka menu.
- **Rozwiązanie:** przed pierwszym odczytem każda zmiana ze storage jest zmianą i daje zdarzenie, bo poprzednia wartość nie jest jeszcze znana (`src/data/settings/live.ts`). Test logiki wstrzymuje odczyt atrapy, a test w Firefoksie wznawia Yoinka z karty ustawień przy uśpionym tle.
- **Odkryto:** P01-K03-E01, `src/data/settings/live.ts`.

## HAK-084 [menu] Dwie pozycje Yoinka lądują w podmenu „Yoink”
- **Objaw:** przy ustawieniu „Dwie pozycje” w menu kontekstowym nie ma „Zgarnij słówko” i „Zgarnij fragment”, tylko pozycja „Yoink” z podmenu.
- **Przyczyna:** Firefox zbiera w podmenu z nazwą dodatku każde więcej niż jedną pozycję dodatku na najwyższym poziomie menu kontekstowego strony (`buildTopLevelElements` w `ext-menus.js`); dodatek nie ma na to wpływu.
- **Rozwiązanie:** to zachowanie Firefoksa, a nie błąd: opis opcji mówi o podmenu, a test z wczytanym dodatkiem sprawdza podmenu z dwiema pozycjami. Ukryte pozycje (wstrzymanie) nie liczą się do tego progu.
- **Odkryto:** P01-K03-E01, `src/background/menus.ts`.

## HAK-085 [strony dodatku] „Przerwano cykl reakcji” po otwarciu karty ustawień
- **Objaw:** w konsoli strony dodatku błąd „Przerwano cykl reakcji na addonPageOpened po 8 ogniwach”, choć otwarta jest jedna karta.
- **Przyczyna:** droga zdarzeń doręcza zdarzenie także słuchaczom w części, która je opublikowała, czego BroadcastChannel nie robił. Karta słyszała więc własne ogłoszenie, brała je za ogłoszenie innej świeżej karty i ogłaszała się ponownie, aż bezpiecznik przerwał łańcuch.
- **Rozwiązanie:** słuchacz, który odpowiada zdarzeniem tego samego rodzaju, pomija zdarzenia z własnym identyfikatorem (`event.instance === instance` w `src/pages/singleTab.ts`). Każde `addonErrors()` w testach z wczytanym dodatkiem łapie taki cykl.
- **Odkryto:** P01-K03-E01, `src/pages/singleTab.ts`.

## HAK-086 [tło] Zmiana ustawienia w chwili usypiania tła nie dociera do tła
- **Objaw:** po „Wstrzymaj Yoinka” na karcie ustawień pozycja „Zgarnij” raz na kilka razy zostaje w menu, a tło śpi, jakby nic się nie stało.
- **Przyczyna:** Firefox 163 przy usypianiu strony zdarzeń najpierw ustawia stan `stopped`, a dopiero potem przygotowuje słuchaczy, którzy mają ją budzić (`setBgStateStopped` i `primeBackground` w `ext-backgroundPage.js`). Zmiana `storage.local` w tej chwili nie budzi tła i przepada.
- **Rozwiązanie:** tło nie polega wyłącznie na zdarzeniu: `menus.onShown` przy każdym otwarciu menu z zaznaczeniem porównuje pozycje, które Firefox pokazał, z ustawieniem `paused` i w razie rozbieżności poprawia je w otwartym menu (`onMenuShown` w `src/background/menus.ts`). Każda inna praca tła wywoływana zmianą ustawienia, np. przeliczenie dni po zmianie granicy dnia, potrzebuje podobnego sprawdzenia przy najbliższym przebudzeniu.
- **Odkryto:** P01-K03-E01, `tests/firefox/menus.test.ts` (test wstrzymania przy uśpionym tle).
