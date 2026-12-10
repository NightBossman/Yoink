# Zasady: testy

Testy mają chronić to, co ważne, a nie zjadać czas. Bez dyscypliny z czasem zaczynają zajmować dwie trzecie pracy nad etapem, a tak nie może być. Identyfikatory `TE-NN` pozwalają opisom etapów wskazywać konkretne punkty.

## TE-01 Gdzie leżą testy

- W folderze `tests/`, w strukturze odzwierciedlającej `src/`: test `src/data/journal.ts` to `tests/data/journal.test.ts`. Nigdy w `src/` (strażnik repo, ST-15).
- Importy w testach przez alias (np. `@/data/journal`), a nie przez drabinki `../../../../src/`.
- Lustrzana struktura od razu pokazuje luki: plik w `src/` bez odpowiednika w `tests/` widać na pierwszy rzut oka.
- Wspólne narzędzia testów leżą w `tests/support/`: atrapa interfejsu `browser.*`, generator danych testowych, podstawiany zegar. Każde istnieje w jednej wersji (AGENTS, „Jedno źródło prawdy”).

## TE-02 Co testujemy

Testy celują w **miejsca newralgiczne**, czyli w to, od czego zależy coś innego, i gdzie błąd rozchodzi się najdalej. W Yoinku, od najgroźniejszych:

- **baza, migracje i kopie**: zapis i odczyt wycinka, aktualizacja schematu bazy, kopia i import w trybach „Połącz” i „Zastąp”, suma kontrolna. Utrata wycinków to najgorszy błąd, jaki dodatek może mieć, gorszy od każdego brzydkiego ekranu;
- **dziennik i liczniki**: dziennik tylko przybywa, usunięcie wycinka nie zmniejsza liczników, w dzienniku nie ma treści wycinków;
- **moduł czasu i granica dnia**: przypisanie zgarnięcia do dnia, zmiana czasu letniego, opcja „Dzień zaczyna się o…”;
- **katalog**: strona wyliczona z adresu (podstrony się nie liczą), rodzina stron z listy końcówek domen, wersje językowe jako osobne strony stojące obok siebie, czyszczenie adresu z kotwic i parametrów śledzących;
- **przełącznik Zgarnij/Usuń**: dokładne porównanie po obcięciu brzegów, tylko w obrębie tej samej podstrony;
- **zamiana HTML na Markdown i oczyszczanie**: nic wykonywalnego ze strony nie przechodzi do stron dodatku;
- **formatery eksportu** (TXT, MD, JSON): wynik zgodny znak po znaku z `docs/FORMATY.md` (TE-14);
- **odmiany**: rozwijanie form ze słownika, zgadywanie dla słów spoza słownika, angielski algorytm Portera, trzy tryby dopasowania;
- **dopasowanie podświetleń**: które miejsca strony dostają podświetlenie w każdym trybie i zasięgu;
- **moduł liczb i odmian** („1 wycinek”, „3 wycinki”, „5 wycinków”, polskie daty), używany na każdym ekranie;
- każdą logikę, od której zależy więcej niż jeden system.

**Nowy test powstaje tylko dla logiki dodatku albo dla regresji naprawionego błędu.** Nie testujemy układu ekranów, tekstów interfejsu ani prostego łączenia komponentów. Nie robimy migawek (snapshotów) całych komponentów: są wolne, kruche, wymagają aktualizacji przy każdej zmianie wyglądu i nie łapią prawdziwych błędów logiki. Pliki wzorcowe eksportu z TE-14 to nie migawki: utrwalają umówiony format, który ma się nie zmieniać, a nie przypadkowy wygląd.

## TE-03 Testy w etapie

W etapie testujesz tylko to, co etap dodał albo zmienił, i to, co od tego zależy. Narzędzia:

- `vitest related <zmienione pliki>` uruchamia testy, które importują podane pliki, bezpośrednio albo przez inne moduły, korzystając z grafu modułów Vite,
- flaga `--changed` robi to samo na podstawie zmian w gicie.

Pełny zestaw testów uruchamia CI przy każdym pushu i zamknięcie kategorii. Lokalnie nie uruchamiasz go w zwykłym etapie.

Testy uruchamiasz wyłącznie przez skrypty npm, które idą przez ogranicznik obciążenia (SR-13), i zawsze jednorazowo (`vitest run`), nigdy w trybie obserwacji.

**Po porażce powtarzasz tylko to, co zawiodło**, a nie wszystkie testy, lint i resztę od nowa:

- test jednostkowy: jego plik (`vitest run ścieżka`) albo sam test (`-t "nazwa"`),
- test w Firefoksie: tylko testy, które zawiodły (w Playwrighcie `--last-failed`, w narzędziu do testów z wczytanym dodatkiem jego odpowiednik),
- lint, typy, format: pliki, których dotyczył błąd,
- do tego to, czego dotknęła poprawka: `vitest related` dla zmienionych plików, lint tych plików, a sprawdzenie typów tylko wtedy, gdy poprawka zmieniła typy,
- całą grupę testów tylko wtedy, gdy porażka dotyczy czegoś dla niej wspólnego, np. wszystkich testów jednego widoku magazynu.

Bramka `npm run check` wznawia pracę od kroku, który zawiódł (`npm run check -- --od <krok>`), zamiast zaczynać od początku. Przebieg CI, który zawiódł z przyczyny niezwiązanej z kodem (sieć, awaria usługi), ponawiasz przez `gh run rerun <id> --failed`, a nie pustym commitem.

## TE-04 Środowisko testów

- **Logika dodatku: środowisko `node`** (domyślne w Vitest). Startuje błyskawicznie.
- **Baza w testach:** IndexedDB w pamięci (np. pakiet `fake-indexeddb`), świeża dla każdego testu. Nigdy prawdziwy profil przeglądarki.
- **Interfejs `browser.*` w testach:** jedna wspólna atrapa w `tests/support/`. Jeśli narzędzie budowania wybrane w P01-K01 ma gotową atrapę, używasz jej zamiast pisać własną. Atrapa udaje tylko to, czego dodatek naprawdę używa, i rośnie razem z nim.
- **Emulacja przeglądarki** (happy-dom albo jsdom) tylko tam, gdzie potrzebny jest DOM: komponenty i zamiana HTML na Markdown, włączana dla konkretnego pliku. Potrafi dodać setki milisekund do każdego pliku testowego. Emulacja różni się od Firefoksa w szczegółach parsowania HTML i zaznaczania, więc przypadki zależne od prawdziwego silnika (zaznaczenie przez kilka akapitów, tekst w shadow root, listy i tabele w zaznaczeniu) sprawdzasz w Firefoksie (TE-10).
- Rozdzielenie logiki od interfejsu procentuje tutaj: większość testów nie potrzebuje DOM w ogóle.

## TE-05 Czas w testach

- **Nigdy prawdziwe czekanie.** Test, który czeka prawdziwą sekundę, żeby sprawdzić, co się stanie po sekundzie, to złodziej czasu. Używasz fałszywego zegara Vitest (`vi.useFakeTimers()`) albo podstawiasz moduł czasu, który i tak jest jedynym źródłem czasu w dodatku (AGENTS, twarde reguły).
- **Strefa czasowa ustalona w testach.** Komputer właściciela ma czas polski, a maszyna CI zwykle UTC. Testy dat ustawiają strefę jawnie (w konfiguracji testów albo parametrem modułu czasu), żeby dawały ten sam wynik na Windowsie i w CI. Test, który przechodzi tylko w jednej strefie, jest błędny.
- **Obowiązkowe przypadki kalendarza:**
  - noc zmiany czasu na letni (w Polsce ostatnia niedziela marca: zegar skacze z 2:00 na 3:00, więc godzina 2:30 tej nocy nie istnieje) i na zimowy (ostatnia niedziela października: godzina między 2:00 a 3:00 zdarza się dwa razy),
  - zgarnięcie tuż przed i tuż po północy,
  - granica dnia przesunięta opcją „Dzień zaczyna się o…” (zgarnięcie o 1:30 przy granicy 4:00 należy do poprzedniego dnia, a szczegóły wpisu pokazują prawdziwą godzinę),
  - sylwester, 29 lutego i przełom miesiąca w liczniku „w miesiącu”,
  - wycinki zapisane w innej strefie niż obecna (właściciel na wyjeździe).
- **Automatyczne kopie** testujesz, przesuwając podstawiony czas o dni, a nie czekając: kopia należna po 7 dniach, kopia po przebudzeniu komputera, który przespał termin, rotacja najstarszego pliku.
- **Testy w przeglądarce czekają na zdarzenie, a nie na stały czas**, bo komputer właściciela bywa zajęty i stały limit, który wystarcza na wolnej maszynie, pada pod obciążeniem (HAK-010). Fonty przez `FontFace.load`, zniknięcie paska po zgarnięciu przez `MutationObserver`, koniec ruchu przez `finished` animacji, gotowość podświetleń przez zdarzenie dodatku.

## TE-06 Losowość w testach

Yoink prawie nie losuje: losowe są tylko identyfikatory wycinków, a w testach generator identyfikatorów jest podstawiany, żeby wynik był powtarzalny.

Losowość z ziarnem ma za to **generator danych testowych**. Skala testowa z KONCEPCJI (50 000 wycinków i 250 000 wpisów dziennika) powstaje z niego zawsze identyczna dla tego samego ziarna, więc pomiar i test da się powtórzyć co do wycinka. Ziarno jest zapisane w teście, a test, który przechodzi „czasem”, jest błędem do naprawienia, a nie do ponownego uruchomienia.

## TE-07 Zakazy

- Wyłączanie testu (`.skip`), zatwierdzanie zawężenia (`.only`), osłabianie asercji i usuwanie nieprzechodzących testów, żeby etap „przeszedł”. ESLint z wtyczką dla Vitest pilnuje zawężeń.
- Test nie przechodzi, a przyczyna leży poza zakresem etapu: naprawiasz ją, jeśli to mała zmiana. W przeciwnym razie wpisujesz pozycję do `docs/DLUG.md` z terminem „najbliższe porządki” i idziesz dalej, nie ruszając testu.

## TE-08 Migracje bazy i kopii

- **Każdy format ma numer wersji:** schemat bazy (wersja bazy IndexedDB) i oba formaty kopii (`libraryBackup`, `settingsBackup`), opisane w `docs/FORMATY.md`.
- **Przy każdej zmianie formatu** dodajesz przykład w poprzednim formacie: plik kopii do `tests/fixtures/kopie/`, a stan bazy (zrzut zawartości, z którego test odtwarza starą bazę) do `tests/fixtures/baza/`. Te pliki zostają w repo na zawsze.
- **Test migracji sprawdza każdą historyczną wersję**, a nie tylko poprzednią: baza otwiera się po aktualizacji dodatku bez utraty jednego wycinka, a każda historyczna kopia importuje się w obu trybach, „Połącz” i „Zastąp”.
- **Złe pliki też są przykładami:** kopia z niezgodną sumą kontrolną, ucięta w połowie, pusta, kopia magazynu podana jako kopia ustawień, kopia z formatem z przyszłości (nowsza wersja, niż dodatek zna) i plik JSON z zupełnie innego programu. Każdy kończy się jasnym komunikatem i nie zmienia w magazynie niczego. Import, który pada w połowie, nie zostawia magazynu w połowie zaimportowanego.
- Zmiana formatu bez migracji to sprawa zastrzeżona dla właściciela (AGENTS).

## TE-09 Wielkie Testy

Ostatni etap każdej kategorii przeprowadza Wielkie Testy:

1. **Testy scenariuszowe** w `tests/scenariusze/`, sprawdzające systemy kategorii razem, a nie każdy osobno. Przykłady:
   - „zgarnięcie słowa z polskiej i z angielskiej Wikipedii: dwie osobne strony stojące obok siebie w katalogu, liczniki rosną o dwa, a usunięcie jednego wycinka liczników nie zmniejsza”,
   - „ponowne zaznaczenie identycznego fragmentu na tej samej podstronie zamienia »Zgarnij« w »Usuń«, a na innej podstronie tej samej strony już nie”,
   - „zgarnięcie, usunięcie, obie kopie, import do czystego profilu w trybie »Zastąp«: wracają magazyn, ustawienia, dziennik i liczniki, a usunięty wycinek nie wraca”,
   - „zgarnięcie o 1:30 przy granicy dnia 4:00 trafia do poprzedniego dnia w widoku Dni i w liczniku »dzisiaj«”.
2. **Pełny zestaw testów** i wszystkie narzędzia jakości (`npm run check:category`).
3. **Testy w Firefoksie** (TE-10) na zbudowanym dodatku: strony dodatku w profilach z TE-11 i całość z wczytanym dodatkiem dla kluczowych ścieżek: zgarnięcie przez menu i skrót, pasek po zgarnięciu, przełącznik Zgarnij/Usuń, podświetlenia na stronie źródłowej, wskaźnik stanu.
4. **Przegląd spójności** w poszukiwaniu czerwonych szwów, których test nie złapie:
   - czy nazwy pojęć w interfejsie i w kodzie zgadzają się ze SLOWNIKIEM,
   - czy nowe widoki wyglądają spójnie z istniejącymi, korzystają wyłącznie z tokenów,
   - czy teksty mają spójny ton i poprawną odmianę,
   - czy każda ozdoba ma przełącznik w ustawieniach,
   - czy każdy nowy problem ma swój stan wskaźnika i opis w diagnostyce (co się stało, dlaczego, co zrobić),
   - czy nic nie opuszcza przeglądarki: w kodzie dodatku nie pojawiło się żadne wywołanie sieci,
   - czy nie powstały dwie implementacje tej samej rzeczy.

   Wynik przeglądu, łącznie z kandydatami na czerwone szwy dla pętli 2, trafia do podsumowania kategorii.
5. **Higiena zestawu:** lista najwolniejszych testów (Vitest oznacza testy przekraczające próg `slowTestThreshold`) i przegląd duplikatów. Pięć testów sprawdzających to samo z drobną wariacją to cztery testy, które tylko wydłużają czas.

## TE-10 Testy w Firefoksie

Yoink działa tylko w Firefoksie (SR-08), więc tylko w nim go testujesz, na dwóch poziomach:

1. **Strony dodatku jako zwykłe strony.** Okienko, magazyn, ustawienia i „Co nowego” to zwykły HTML ze skryptem. Uruchamiasz je na serwerze testowym na Twoim porcie, nigdy na 5173 (SR-07), z atrapą `browser.*` z TE-04, w Playwrighcie z jego kompilacją Firefoksa. Szybko i w dowolnej liczbie: tu powstaje większość testów interfejsu, zrzuty (TE-12) i pomiar kontrastu.
2. **Całość z wczytanym dodatkiem.** Menu kontekstowe, skrypt na stronie, podświetlanie, pasek po zgarnięciu, okienko spod ikony i skróty działają tylko w prawdziwym Firefoksie z dodatkiem wczytanym tymczasowo. Playwright tego nie zrobi, bo rozszerzenia wczytuje wyłącznie w Chromium. Narzędzie wybierasz w P01-K01 po sprawdzeniu aktualnego stanu (kandydaci: sterownik geckodriver, który potrafi zainstalować dodatek tymczasowy, i protokół WebDriver BiDi) i zapisujesz w DECYZJACH. Warunek: działa lokalnie na Windowsie i w CI na Linuksie, w trybie bez okna.

- **Strony, na których zgarniasz, są Twoje.** Leżą w `tests/strony/` i serwujesz je lokalnie: testy nigdy nie zależą od prawdziwych stron w internecie, które zmieniają się bez ostrzeżenia. Strona udająca Wikipedię w dwóch wersjach językowych to po prostu dwa lokalne pliki pod dwoma nazwami hostów.
- **Menu kontekstowe to natywny interfejs przeglądarki**, do którego narzędzia automatyzacji nie sięgają. Testujesz je tą samą ścieżką kodu: obsługę otwarcia i kliknięcia menu wywołaną z danymi takimi, jakie podaje Firefox (zaznaczony tekst, adres, karta), oraz skrótem klawiszowym, który robi to samo co pozycja menu. Etykietę „Zgarnij”/„Usuń” sprawdza test obsługi otwarcia menu; samo rysowanie menu to już sprawa Firefoksa.
- **Profilu właściciela nie dotykasz** (SR-08). Każdy przebieg dostaje świeży profil, który potem znika.
- **Na buildzie.** Testy przy zamknięciu kategorii idą na zbudowanym dodatku, tym samym, który przechodzi `web-ext lint`. Szybkie sprawdzenia w trakcie etapu mogą iść na stronach dodatku z serwera deweloperskiego.
- **Gdy coś pada tylko w Firefoksie Beta**, porównujesz z wydaniem stabilnym, zanim uznasz to za błąd dodatku (SR-08).

## TE-11 Profile ekranu

| Profil | Obszar | Kiedy |
|---|---|---|
| Okienko | 560×420 (4:3, jak w pokazie stylów; Firefox pozwala najwyżej na 800×600) | zawsze |
| Karta, 1080p, pełne okno | ok. 1920×950 | zawsze |
| Karta, 1080p, połowa ekranu | ok. 950×950 | zawsze; mysz i klawiatura, a nie dotyk |
| Karta, 720p | ok. 1280×600 | zawsze |
| Strona źródłowa | każdy z profili kart | gdy etap zmienia pasek po zgarnięciu, dymek albo podświetlenia |

„Karta” to magazyn, ustawienia i „Co nowego”. Połowa ekranu ma szerokość tabletu, ale obsługuje się ją myszą. Układ zależy od szerokości, a sposób interakcji od rodzaju wskaźnika (`docs/ZASADY-WYGLAD.md`).

**Elementy na cudzych stronach** (pasek po zgarnięciu, dymek podświetlenia) sprawdzasz na kilku stronach testowych o różnym charakterze: jasnej, ciemnej, z bardzo dużym i bardzo małym pismem oraz z agresywnymi stylami, które próbują przestawić wszystko na stronie. Yoink jest na cudzej stronie gościem: jego elementy mają wyglądać jak Yoink niezależnie od gospodarza i niczego gospodarzowi nie psuć.

Wymiary, które łatwo pominąć, bo nie zmieniają rozmiaru okna:

- **Większe pismo.** Przegląd przy piśmie powiększonym do 150%, a przy zamknięciu kategorii w zakresie 125–200%. Interfejs, który mieści się przy 100%, przy powiększonym piśmie potrafi uciąć etykiety albo wypchnąć przyciski poza okno. Okienko ma stały rozmiar, więc jego zawartość ma się wtedy przewijać, a nie wypadać za krawędź.
- **Skalowanie ekranu Windows** 125–175%. Cienkie linie i drobny rysunek zachowują się przy nim inaczej (HAK-022); w Yoinku szczególnie kropka wskaźnika nad „i” w nazwie i obrysy szklanych paneli.
- **Jasny i ciemny motyw Firefoksa.** Yoink ma jeden wygląd, ale ikona na pasku narzędzi i plakietka leżą na pasku Firefoksa, więc sprawdzasz je przy jasnym i ciemnym motywie przeglądarki (HAK-068). Przy ciemnym motywie oglądasz też strony dodatku, które mają zostać jasne (HAK-069).

## TE-12 Samokontrola wizualna

Oglądanie własnej pracy na zrzutach jest obowiązkowe przy każdej zmianie, którą widać, i ma swoją procedurę: WG-15. To Twoja kontrola, a nie prośba do właściciela: właściciel nie jest testerem.

## TE-13 Testy reguł lintera

Każdy zakaz zamieniony w regułę ESLinta ma fragment negatywny w `tests/lint-fixtures/`: mały plik łamiący regułę. Osobny test podaje te fragmenty linterowi i oczekuje błędu. Reguła, która po cichu przestała działać (np. przez literówkę w konfiguracji albo zły typ reguły, WAR-011), wychodzi wtedy od razu. Folder fragmentów jest wyłączony z głównego przebiegu ESLinta, z knipa i z kontroli tekstów.

Fragment leży pod ścieżką, którą udaje, bo zakazy zależą od miejsca pliku: `tests/lint-fixtures/src/data/storage.ts` jest lintowany jako `src/data/storage.ts`. Oczekiwane błędy (linia, reguła, odwołanie do zasady w komunikacie) są tabelą w `tests/eslint.config.test.ts`, a test sprawdza też, że każdy plik w folderze ma w niej wpis. Nowy zakaz albo wyjątek to nowy fragment albo nowy przypadek dozwolony w tym samym teście (D-0041).

## TE-14 Kwoty i dane wzorcowe

- **Kwoty z KONCEPCJI.** Tabela „Zakres wersji 1.0.0” to test ilościowy: 3 widoki magazynu, 3 formaty eksportu, 2 rodzaje kopii, 5 stanów wskaźnika, 4 dźwięki w 3 charakterach, 3 zestawy dźwięków, 3 tryby dopasowania i 10 działów statystyk. Test liczy to, co faktycznie jest zarejestrowane w kodzie (np. listę formatów w module eksportu), i powstaje wtedy, gdy istnieje to, co może liczyć, a nie wcześniej (test bez danych to test pod narzędzie). Brak w tym zestawieniu przed zamknięciem pętli to brak w wersji 1.0.0.
- **Pliki wzorcowe eksportu.** Dla każdego formatu w `tests/fixtures/wzorce/` leży mały, sprawdzony magazyn i oczekiwany wynik eksportu, zgodny znak po znaku z przykładami w `docs/FORMATY.md`, łącznie z końcami linii, kodowaniem i znakiem nowej linii na końcu pliku. Zmiana pliku wzorcowego to zmiana formatu: idzie razem ze zmianą `docs/FORMATY.md`, w tym samym commicie, z wpisem w CHANGELOG.
- **Dane skrajne.** Generator danych testowych (TE-06) zawsze zawiera przypadki, które łamią układ i porównania:
  - najdłuższe prawdziwe nazwy stron i tytuły podstron oraz liczby w licznikach od 0 do setek tysięcy,
  - wycinek długi na 50 000 znaków,
  - słowo zaznaczone razem ze spacją za nim (tak zaznacza Firefox na Windowsie przy podwójnym kliknięciu),
  - polskie litery zapisane w obu postaciach Unicode: „ą” jako jeden znak i jako „a” z doklejonym ogonkiem; na ekranie wyglądają identycznie, a dla porównania znak po znaku są różnymi tekstami,
  - emoji, tekst pisany od prawej do lewej, twarde spacje,
  - strona bez tytułu i bez deklaracji języka.

  Jak przełącznik, katalog i dopasowanie traktują każdy z tych przypadków, ustala KONCEPCJA albo DECYZJE; test to utrwala.
