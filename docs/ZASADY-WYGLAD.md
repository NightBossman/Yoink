# Zasady: wygląd

Yoink nie może wyglądać jak coś doklejonego do przeglądarki (KONCEPCJA, „Granice”): nawet najlepszy kod nic nie znaczy, jeśli nie da się na to patrzeć. Identyfikatory `WG-NN` pozwalają opisom etapów wskazywać konkretne punkty. Kierunek wizualny opisuje KONCEPCJA (C · Matówka), jego wartości są w `src/styles/tokens.css`, a wzorzec w `docs/wzorce/matowka.dc.html`. To plik z pokazu stylów: otwarty wprost w przeglądarce nie wyrenderuje się w pełni, bo brakuje mu skryptu pokazu, więc wygląd oglądasz na zrzucie `docs/wzorce/matowka.webp`, a wartości (kolory, odstępy, rozmiary) czytasz ze źródła.

## WG-01 Jedno źródło

- **Kolory, odstępy, zaokrąglenia, cienie, parametry szkła, fonty i czasy animacji** pochodzą wyłącznie z `src/styles/tokens.css`. Nigdzie indziej nie ma wpisanych wartości kolorów. Dotyczy to także elementów Yoinka na cudzych stronach (WG-08): dostają te same tokeny, wstrzyknięte do ich własnego, odizolowanego drzewa.
- **Żadnych frameworków CSS ani bibliotek komponentów interfejsu.** Style piszesz sam, na tokenach.
- **Zgodność z tokenami sprawdza automat**, a nie dobra wola: Stylelint, standardowy linter CSS (dla plików `.svelte` ze składnią `postcss-html`), z regułą wymuszającą zmienne zamiast wartości wpisanych na sztywno (np. wtyczka `stylelint-declaration-strict-value`), uruchamiany w bramce. Zgłasza kolory, cienie, gradienty i inne właściwości spoza tokenów. Własny skrypt tylko tam, gdzie wzorca brak (kontrola brązu w tokenach, WG-16). Uzasadnione wyjątki są na jawnej liście w konfiguracji tej kontroli, każdy z odwołaniem do DECYZJI.
- **Powtarzalne elementy mają jeden komponent**: przycisk, pole tekstowe, przełącznik, lista wyboru, suwak, wielki licznik, wskaźnik stanu, wpis magazynu, znacznik nowości, pasek stronicowania, ikona. Nowy wygląd albo stan elementu to nowy wariant tego komponentu, a nie nowy komponent obok.

## WG-02 Przeciw 2002 rokowi

Wygląd z 2002 roku bierze się z kilku powtarzalnych zaniedbań:

| Zaniedbanie | Zamiast tego |
|---|---|
| Wartości wpisywane ręcznie w komponentach | Tokeny; odstępy ze skali (wielokrotności 4 px) |
| Domyślne fonty przeglądarki albo wiele krojów | Dwa kroje z tokenów: Manrope (tytuły i liczby) i Inter (tekst), dołączone do dodatku przez pakiety Fontsource, z zestawami znaków łacińskim i łacińskim rozszerzonym |
| Obramowania `1px solid` jako jedyny sposób oddzielania | Głębia przez miękkie cienie, szkło i odstępy; spójne zaokrąglenia |
| Gołe kontrolki formularzy | Każde pole, lista, przełącznik i suwak ostylowane zgodnie z resztą |
| Brak reakcji na mysz i klawiaturę | Widoczne stany najechania, fokusu i wciśnięcia przy każdym elemencie interaktywnym |
| Pusta dziura, gdy nie ma danych | Pusty stan zawsze coś mówi i wygląda na zaprojektowany: pusty magazyn mówi, jak zgarnąć pierwszy wycinek, a okienko z zerami nie wygląda na zepsute |
| Martwa, czysta szarość | Neutralne odcienie podbarwione fioletem atramentowym z tokenów |

**Fonty wyłącznie z dodatku.** Żadnego wczytywania krojów z internetu: Mozilla zabrania ładowania zdalnego kodu, a każde żądanie do serwera fontów to coś, co opuszcza przeglądarkę (AGENTS, twarde reguły). Oba kroje mają polskie znaki; każdy kolejny krój sprawdzasz pod tym kątem przed użyciem, bo wiele efektownych krojów nie ma „ł” ani „ą” i wyświetla je zupełnie innym, systemowym krojem.

## WG-03 Kolory

- **Najwyżej cztery kolory interfejsu w jednym oknie.** W Matówce to turkus (przewodni), koral (akcent), fiolet atramentowy (tekst i podbarwienia) oraz biel szkła. Kolor oznacza rodzinę barwy: odcienie, jasności i przezroczystości tej samej barwy to wciąż jeden kolor. Pas zakreślacza na stronach należy do rodziny koralu.
- **Szarość tylko w dwóch rolach:** tło w najszerszym sensie (łącznie z elementami nieaktywnymi i separatorami) oraz drobny druk (wiersz informacji nad wpisem, podpowiedzi, opisy opcji). Nieaktywny element może być szary, bo przestając być interaktywny, staje się częścią tła.
- **Wyjątek właściciela: #1E1E1E.** Każde ciemne tło, na którym czyta się tekst, ma kolor `--color-reading-dark` (#1E1E1E). To świadomy wybór właściciela, zapisany w DECYZJACH (D-0004), a nie furtka: przyciski, paski, dymki i reszta interfejsu zostają w barwach Matówki. Yoink ma jeden wygląd, jasną Matówkę, bez trybu ciemnego (D-0003).
- **Powierzchnie nie są szare.** Panele, karty i wiersze, czyli wszystko, z czym właściciel wchodzi w interakcję, mają kolor, choćby przez zabarwione szkło.
- **Kolory stanów** (wskaźnik: szary, zielony, żółty, czerwony, niebieski) są poza limitem. To technikalia, a nie część estetyki. Można je co najwyżej dostroić nasyceniem do palety, a zawsze idą w parze z kształtem (KONCEPCJA, „Wskaźnik stanu”).
- **Warianty stanów elementu** (najechanie, wciśnięcie, nieaktywność) są techniczne i nie liczą się do limitu.
- **Proporcje 60-30-10:** kolor dominujący na około 60% powierzchni, uzupełniający na 30%, akcent na 10%. Koral działa tylko wtedy, gdy jest rzadki: przycisk główny, znacznik nowości, pas zakreślacza.

## WG-04 Szkło

- **Tekst na szkle ma kontrast co najmniej 4,5:1.** W razie potrzeby panel jest mocniej zabarwiony w miejscu, gdzie leży tekst. Szkło ma budować nastrój, a nie przeszkadzać w czytaniu.
- **Długi tekst leży na pełnym tle.** Treść wycinków w magazynie, szczegóły wpisu, ustawienia i „Co nowego” mają pod tekstem powierzchnię pełną (`--color-surface-solid`), a szkło zostaje dookoła: w nagłówkach, paskach i panelach nawigacji (WG-16).
- **Rozmycie ma stałą siłę (`--glass-blur`), a animujesz jego przezroczystość** (WD-04). Ograniczasz liczbę jednocześnie rozmytych warstw.
- **Rozmycie ma ustawienie**: lista „Rozmycie szkła i kolorowe plamy tła” (pełne / uproszczone), ozdoba z KONCEPCJI. Wersja uproszczona to lekko przezroczyste panele bez rozmycia i spokojne tło, nadal w barwach Matówki.

## WG-05 Płynność: żadnego 0/1

Nic nie pojawia się i nie znika skokowo.

- **Wyjście szybsze niż wejście.** Czasy i krzywe przejść pochodzą z tokenów (`--dur-in`, `--dur-out`, `--ease-in`, `--ease-out`). Wejście zwalnia na końcu, wyjście przyspiesza na początku. Pasek po zgarnięciu znika szybciej, niż się pojawił (KONCEPCJA).
- **Animujesz wyłącznie `transform` i `opacity`** (WD-04).
- **Ograniczony ruch to wciąż nie 0/1.** Gdy system zgłasza preferencję ograniczonego ruchu albo włączone jest „Ogranicz ruch”, przesunięcia, powiększenia i obroty zamieniają się w przenikanie, a nie znikają.
- **Okienko nie mruga.** Firefox otwiera okienko natychmiast, więc jego zawartość musi być gotowa w budżecie z KONCEPCJI. Miejsce na liczby jest zarezerwowane od pierwszej klatki, żeby wczytanie wartości niczego nie przesunęło.
- **Ważne okna w natywnym `<dialog>`** otwieranym jako modalny, np. potwierdzenie importu w trybie „Zastąp”. Jego warstwa tła (`::backdrop`) daje przyciemnienie i rozmycie tego, co pod spodem, a element blokuje interakcję z resztą i obsługuje fokus klawiatury.
- **Gotowe narzędzia:** wbudowane przejścia Svelte (w tym `crossfade` do przenoszenia elementu między miejscami) oraz View Transitions API do przejść między widokami magazynu, jeśli Firefox ją obsługuje (sprawdzasz aktualny stan); w przeciwnym razie przejścia Svelte.

## WG-06 Interaktywność

- **Każdy panel, wiersz i ekran daje właścicielowi jakąś akcję.** Panele, które tylko wyświetlają, są zakazane (AGENTS, twarde reguły). W Yoinku oznacza to między innymi:
  - **liczniki w okienku są klikalne:** „Dziś” otwiera magazyn w widoku Dni na dzisiejszym dniu, „W {miesiącu}” na bieżącym miesiącu, a „Od początku” zakładkę Statystyki,
  - **wpis magazynu** otwiera szczegóły, ma flagę „Do zgłębienia”, notatkę, link do fragmentu na stronie i usuwanie,
  - **nagłówek strony w widoku Stron** wchodzi w stronę i gasi jej znacznik nowości,
  - **wskaźnik stanu** otwiera Diagnostykę.
- **Zmieniające się cyfry to nie interaktywność.** Nowy wykres, licznik ani zakładka nie są zawartością.
- **Liczniki** przechodzą do nowych wartości przez harmonogram animacji (WD-05), z cyframi o stałej szerokości (PL-07).

## WG-07 Układ i sposób obsługi

- **Układ zależy od szerokości, a sposób interakcji od rodzaju wskaźnika.** Połowa ekranu 1080p ma szerokość tabletu, ale obsługuje się ją myszą. Do układu służą zapytania kontenerowe CSS (`@container`), które dopasowują komponent do miejsca, jakie dostał, a do interakcji media query `hover` i `pointer`.
- **Okienko ma stały rozmiar 4:3** (w pokazie stylów 560×420, Firefox pozwala najwyżej na 800×600) i układ zaprojektowany pod ten rozmiar, a nie ściśniętą wersję magazynu. Przy powiększonym piśmie jego zawartość się przewija, zamiast wypadać za krawędź (TE-11).
- **Żadnego poziomego przewijania strony.** Szerokie elementy (tabele w treści wycinków, tabele statystyk) w ostateczności przewijają się wewnątrz własnego pojemnika; najpierw stronicowanie i chowanie mniej ważnych kolumn (WG-16).
- **Żadnej informacji dostępnej wyłącznie po najechaniu kursorem.** W stronach dodatku każda podpowiedź pokazuje się także przy fokusie klawiatury. Na cudzych stronach dymek podświetlenia jest skrótem, a nie jedynym źródłem: to samo jest w magazynie.
- **Profile ekranu** do sprawdzenia: TE-11.

## WG-08 Elementy na cudzych stronach

Pasek po zgarnięciu, dymek i podświetlenia to jedyne miejsca, w których Yoink pokazuje się w cudzym domu. Gospodarz może mieć dowolny wygląd, dowolne style i dowolne skrypty, a Yoink ma wyglądać jak Yoink i niczego gospodarzowi nie psuć.

- **Izolacja w obie strony.** Pasek i dymek żyją we własnym drzewie shadow DOM, z resetem dziedziczonych stylów na granicy, więc style strony ich nie rozjadą, a ich style nie wyciekną na stronę. Poza swoim jednym elementem-gospodarzem Yoink nie dodaje do strony żadnych elementów; jedynym innym dodatkiem jest arkusz z kolorem zakreślacza, wstrzyknięty przez `scripting.insertCSS` (RZ-05).
- **Krój:** deklaracje `@font-face` wewnątrz shadow DOM przeglądarki traktują niejednolicie, a niektóre strony ograniczają ładowanie fontów. Sprawdzasz w Firefoksie, jak jest naprawdę, wynik zapisujesz w HACZYKACH, a zapasem jest krój systemowy z tokenów.
- **Warstwa:** pasek i dymek leżą nad treścią strony. Najwyższy możliwy `z-index` to 2147483647, czyli 2³¹−1, bo przeglądarki przechowują tę wartość jako 32-bitową liczbę ze znakiem; to zarazem ulubiona liczba wszystkich, którzy próbowali przebić cudze wyskakujące okienka. Strona, która zrobi to samo, może Yoinka przykryć: wtedy pasek przenosi się do warstwy górnej (`popover`), jeśli Firefox na to pozwala, a test w TE-10 ma stronę z takim agresywnym oknem.
- **Fokus zostaje u gospodarza.** Pasek po zgarnięciu nigdy nie zabiera fokusu: właściciel mógł właśnie pisać w polu tekstowym. Przyciski paska są osiągalne klawiaturą, Esc go zamyka, a odliczanie do zniknięcia staje, gdy kursor albo fokus jest na pasku.
- **Położenie:** przy zaznaczeniu, w widocznej części okna, bez zasłaniania zaznaczonego tekstu.
- **Kontrast na nieznanym tle.** Szkło paska rozmywa cudzą stronę, a pod spodem może być wszystko. Kontrast liczysz względem najgorszego tła (biel i czerń pod rozmyciem), więc szkło paska jest mniej przezroczyste niż w stronach dodatku. Pasek i dymek mają zawsze wygląd jasnej Matówki, niezależnie od tego, czy strona pod nimi jest jasna, czy ciemna.
- **Pas zakreślacza** to `::highlight()` z CSS Custom Highlight API: przeglądarka sama rysuje go wzdłuż każdej linijki, z równymi krawędziami, czyli dokładnie tak, jak opisuje KONCEPCJA. Kolor: `--color-highlight` na jasnym tle strony, `--color-highlight-on-dark` na ciemnym, dobierany według tła pod tekstem. Tekst pod pasem zostaje w kolorze strony.

## WG-09 Ikony i grafika

- **Lucide** (pakiet `@lucide/svelte`) do ikon interfejsu: ustawienia, zamykanie, strzałki, kopia, eksport, flaga, notatka. Ikony importujesz pojedynczo.
- **Własne SVG** tylko tam, gdzie zestaw nie ma odpowiednika: nazwa Yoink z kropką nad „i”, kształty wskaźnika stanu (pusty pierścień, pełne kółko, trójkąt, krzyżyk, romb) i ikona dodatku. Rysujesz je według siatki Lucide (płótno 24×24, kreska 2, zaokrąglone końcówki i łączenia), z prostych kształtów, bo SVG pisane przez model powstaje „na ślepo”. Renderujesz je do obrazka i oglądasz przed uznaniem za gotowe.
- **Kropka nad „i” jest niezależna od fontu.** Wskaźnik stanu stoi na wspólnej siatce z literą, zakotwiczony do linii bazowej i wysokości małych liter (`ex`), tak jak we wzorcach w `docs/wzorce/`. Zmiana kroju, rozmiaru albo powiększenie pisma nie może przesunąć kropki z miejsca, w którym była kropka litery.
- **Ikona na pasku narzędzi Firefoksa** ma warianty dla jasnego i ciemnego motywu przeglądarki (klucz `theme_icons` w manifeście) i jest czytelna w obu. Kolory plakietki na ikonie pochodzą z tokenów.
- **Ikona strony przy wpisie:** tylko z tego, co Firefox już ma w chwili zgarnięcia, zapisana lokalnie razem z wycinkiem. Jeśli nie da się jej zapisać bez nowego żądania sieciowego, wpis dostaje literę strony w kolorze z tokenów. Magazyn nigdy niczego nie wczytuje z internetu (sposób zapisuje się w DECYZJACH).
- **Emoji nie są ikonami.** Wyglądają inaczej na każdym systemie, a Windows w ogóle nie wyświetla emoji flag. Plakietka języka to tekst („PL”, „EN”), a nie flaga.
- **Nie wciskasz ikony, która „mniej więcej pasuje”.** Jeśli Lucide nie ma właściwej, rysujesz własną według siatki.

## WG-10 Zasoby z zewnątrz

Zasoby zrobione przez ludzi są mile widziane: wnoszą do dodatku coś, czego generowanie nie da.

- **Dozwolone licencje:** CC0 (bez obowiązków), CC BY (wymaga wskazania autora), SIL Open Font License dla fontów, MIT, ISC i BSD (np. słownik PoliMorf: BSD 2-clause). CC BY-SA dozwolona z adnotacją w `AUTORZY.md` (zmienione wersje zasobu muszą mieć tę samą licencję). MPL 2.0 dozwolona dla danych, które ją mają (np. lista końcówek domen, Public Suffix List): plik zachowuje swoją licencję i informację o niej, a reszta repo zostaje na MIT. Licencje z klauzulą „NC” (bez użytku komercyjnego) tylko z wpisem w DECYZJACH.
- **Zakazane:** zasoby bez licencji albo z niejasną, opisy typu „za darmo do użytku osobistego”, zasoby wyjęte z cudzych programów, gier i filmów.
- **Każdy zasób** trafia do `AUTORZY.md` z nazwą pliku w repo, autorem, adresem źródła, licencją i opisem zmian, jeśli plik zmieniono (strażnik repo, ST-23). Zasoby kompilowane przy budowaniu (słownik odmian) mają wpis ze źródłem, z którego powstają.
- **Repo jest publiczne** (RP-01). Część licencji pozwala używać zasobu w programie, ale nie pozwala rozpowszechniać surowych plików, a publiczne repo właśnie to robi. Każdy zasób sprawdzasz pod tym kątem już przy dodawaniu; taki, którego licencja na to nie pozwala, do repo nie trafia. Źródło PoliMorf i tak nigdy nie trafia do repo (GT-11).

## WG-11 Ozdoby i ustawienia

- **Każdy element oznaczony w KONCEPCJI jako ozdoba** (sekcja „Ozdoby”) ma przełącznik, suwak albo listę wyboru w ustawieniach i powstaje razem z nimi, w tym samym etapie.
- **Presety charakteru** z KONCEPCJI: „Minimalizm”, „Wizja autora” i „Balans”. „Wizja autora” to dokładnie to, co pokazał pokaz stylów i co opisuje KONCEPCJA.
- **Preset to punkt startowy.** Zmiana dowolnej opcji ręcznie przełącza etykietę presetu na „Własne”.
- **Podgląd na żywo.** Zmiana ustawienia działa natychmiast, w otwartych stronach dodatku i na pasku po zgarnięciu.
- **Wartości startowe z systemu:** jeśli system zgłasza preferencję ograniczonego ruchu, ozdobne animacje startują wyłączone. Potem decydują ustawienia właściciela.
- **Presetów graficznych nie ma**, bo nic w Yoinku nie obciąża karty graficznej. Rolę takiego ustawienia pełni lista rozmycia z WG-04.

## WG-12 Pokaz wariantów

Gdy etap wymaga decyzji wizualnej, której dokumentacja nie rozstrzyga:

1. Budujesz ukrytą stronę deweloperską z dwoma do czterech wyraźnie różnymi wariantami obok siebie, na prawdziwych elementach dodatku i z prawdziwą polską treścią (prawdziwe wycinki, długie tytuły, liczby w licznikach).
2. Wybierasz wariant tymczasowy, zapisujesz go w DECYZJACH i pracujesz dalej. Pokaz nie blokuje etapu.
3. W podsumowaniu etapu jednym zdaniem informujesz, że pokaz czeka. Nie przypominasz o nim w kolejnych etapach.
4. Wybór właściciela, kiedykolwiek przyjdzie, trafia do triażu jako zwykła uwaga.

Strona pokazu istnieje tylko w trybie deweloperskim i nie trafia do zbudowanego dodatku.

## WG-13 Sekcja „O dodatku”

Ustawienia mają od P1 sekcję „O dodatku” (KONCEPCJA): wersja, wejście do „Co nowego” i autorzy zasobów z zewnątrz. Lista autorów pochodzi z tego samego źródła co `AUTORZY.md`, generowana przy budowaniu. Nigdy nie ma dwóch ręcznie prowadzonych list. Build dokłada do paczki dodatku plik `licencje.txt` z pełnymi tekstami licencji wszystkiego, co w niej jest (biblioteki z npm, fonty, ikony, słownik odmian), bo licencje MIT, ISC, BSD i SIL OFL wymagają, żeby nota o prawach autorskich i tekst licencji szły razem z każdą kopią (AUTORZY.md, D-0016).

## WG-14 Prezentacja na GitHubie

README to wizytówka dodatku, a całe repo to wizytówka projektu (ZASADY-REPO). README powstaje z szablonu od pierwszego etapu i rośnie razem z dodatkiem, przy każdym oddaniu jest odświeżany, a pętla 2 go szlifuje, zamiast budować od zera.

**Odznaki** (shields.io) w rzędzie pod banerem:

- wersja, status CI, licencja, technologie (Svelte, TypeScript, Vite), platforma (Firefox) i odznaka „Pobierz” z linkiem do najnowszego wydania z plikiem `.xpi` (RP-07),
- etykiety po polsku, logotypy technologii z biblioteki Simple Icons (parametr `logo`),
- kolory odznak wersji, statusu i platformy z palety dodatku (turkus albo koral z tokenów), a odznaki technologii w barwach ich marek,
- **odznaki czytające dane z repo** (repo jest publiczne): wersja prosto z `package.json` (shields.io `github/package-json/v`), licencja z pliku `LICENSE`, status CI z GitHuba. Same się aktualizują, więc nie da się ich zapomnieć,
- status według pętli: „w budowie (przed 1.0)” w P1, „rozbudowa” w P2, „stabilny” po 2.0.0.

**Grafiki robione pod GitHuba**, w `.github/media/`. To osobne zasoby, a nie powiększone ikony interfejsu. Kolumna README ma kilkaset pikseli szerokości, więc grafika może mieć detale, które przy rozmiarze ikony by zniknęły:

- **baner** (szeroki, np. 1280×320), jeden, w jasnej Matówce, z pełnym, nieprzezroczystym tłem, dzięki czemu wygląda dobrze przy jasnym i ciemnym motywie GitHuba; osobnej ciemnej wersji nie ma, bo Yoink ma jeden wygląd (D-0003),
- **emblemat** (np. 512×512): nazwa Yoink z kropką nad „i”, większa i bardziej szczegółowa niż ikona dodatku,
- **ikony sekcji** w większym rozmiarze (48–64 px), w stylu Matówki,
- **zrzuty i krótkie animacje**, gdy jest już co pokazać: okienko, trzy widoki magazynu, pasek po zgarnięciu na stronie testowej, podświetlenia. Robione automatem w stałych profilach (TE-11), spójnie kadrowane, wyłącznie na stronach testowych z `tests/strony/` i na wygenerowanych wycinkach, nigdy na prawdziwych danych właściciela,
- **obraz podglądu** 1280×640 (RP-08).

**Napisy w grafikach.** GitHub wyświetla SVG jako zwykły obraz, w którym nie ładują się fonty dodatku, więc napis w SVG pokaże się zastępczym krojem (WAR-008). Źródła grafik z napisami trzymasz w `.github/media/zrodla/`, a do README trafiają wersje wyrenderowane z fontami dodatku (PNG albo WebP), generowane skryptem (np. `npm run media`) przez przeglądarkę testową. Źródła z paczki startowej to strony HTML (`baner.html`, `emblemat.html`, `podglad.html`), które biorą kolory i kroje z `src/styles/tokens.css` i wspólny wygląd z `wspolne.css`, oraz ikony sekcji jako SVG w `zrodla/ikony/`. Skrypt dokleja do stron fonty z pakietów Fontsource, robi zrzut elementu `.plotno` w jego naturalnym rozmiarze i renderuje ikony do 48 px.

**Elementy, które GitHub obsługuje**, a które dają README profesjonalny wygląd: wyśrodkowanie przez atrybut `align="center"` (GitHub usuwa style CSS z README, ale ten stary atrybut przepuszcza), wyróżnione bloki `> [!NOTE]` i `> [!TIP]`, zwijane sekcje `<details>` dla długich treści i diagramy Mermaid, które GitHub rysuje sam.

**Treść** pisana dla człowieka, który widzi Yoinka pierwszy raz: najpierw co robi i jak go zainstalować (podpisany plik `.xpi`, jedno kliknięcie, potem aktualizacje same), potem budowanie ze źródeł i stan projektu. Pliki w `.github/media/` mają nazwy ASCII i są skompresowane (limit rozmiaru pliku: GT-11).

## WG-15 Oko projektanta

Najczęstsza przyczyna brzydkiego interfejsu pisanego przez agenta: agent nie widzi tego, co zbudował. Pisze style na ślepo, testy przechodzą, a piksele ogląda dopiero właściciel. Dlatego **każda zmiana, którą widać, kończy się obejrzeniem jej przez Ciebie**, zanim uznasz etap za skończony. Większość tego, co nazywa się gustem, to mierzalna regularność: wyrównanie, rytm, skala, kontrast. Tę część sprawdzasz według listy, a nie według wyczucia.

**Zrzuty.** `npm run shots` robi zrzuty widoków zmienionych w etapie, w profilach z TE-11 (okienko, karta w 1080p, połowie ekranu i 720p, strony testowe przy zmianach paska, dymku i podświetleń), do `.cache/zrzuty/`. Do repo nie trafiają. Każdy widok w trzech wersjach:

1. **Zwykła**, w pełnym rozmiarze: do listy kontrolnej.
2. **Zmrużone oczy:** zrzut rozmyty i mały (ok. 640 px szerokości). Pierwsze, co przyciąga wzrok, musi być najważniejszą rzeczą na ekranie, a ekran ma jeden wyraźny punkt ciężkości, nie pięć równorzędnych plam. W okienku to trzy liczniki, w magazynie treść wycinków. Mały obraz sam w sobie jest testem patrzenia z daleka i kosztuje ułamek kontekstu.
3. **Bez koloru:** skala szarości, też mała. Hierarchia i stany nadal muszą być czytelne; kolor nie może być jedynym nośnikiem znaczenia. Wskaźnik stanu przechodzi ten test dzięki kształtom.

Oglądasz tylko widoki zmienione w etapie, a przy zamknięciu kategorii wszystkie widoki kategorii.

**Lista kontrolna:**

- **Wyrównanie:** krawędzie elementów leżą na wspólnych liniach, a bloki symetryczne mają oś w punkt (WG-16). Przesunięcie o piksel to błąd, nie styl.
- **Rytm odstępów:** tylko ze skali w tokenach; elementy powiązane bliżej siebie niż niepowiązane, bo oko grupuje to, co blisko.
- **Pismo:** najwyżej 4–5 rozmiarów na ekranie, ze skali w tokenach; tekst podstawowy nie mniejszy niż 15 px na 1080p; linia tekstu ciągłego 45–75 znaków (Worek i szczegóły wpisu mają kolumnę tekstu, a nie tekst na całą szerokość karty 1080p). Liczby zmieniające się w czasie mają cyfry o stałej szerokości (`font-variant-numeric: tabular-nums`), żeby licznik nie drgał w poziomie przy każdej zmianie.
- **Kontrast:** tekst co najmniej 4,5:1, duży tekst i kontrolki co najmniej 3:1. Mierzy go automat: axe-core w testach Playwrighta (`@axe-core/playwright`), standardowe narzędzie do sprawdzania dostępności, na stronach dodatku (TE-10). Na szkle i rozmyciu axe nie potrafi ocenić tła, więc tam liczysz kontrast sam, względem najgorszego tła, jakie może się pod tekstem znaleźć.
- **Jeden przycisk główny na obszar**, reszta wyraźnie drugorzędna. W okienku przyciskiem głównym jest „Otwórz magazyn”.
- **Spójność:** jedna rodzina zaokrągleń, jeden system cieni, ikony w jednej grubości kreski i w stopniach rozmiaru, ikona wyrównana do linii tekstu obok.
- **Polska treść:** najdłuższe prawdziwe napisy i liczby (TE-14) nie łamią układu: „W październiku” w liczniku, długie nazwy stron, tytuły podstron na dwie linijki.
- **Nic nie skacze:** zmiana wartości nie przesuwa układu.

**Odruchy, które dają brzydki interfejs:**

| Odruch agenta | Zamiast tego |
|---|---|
| Karta w karcie w karcie | Jeden poziom paneli, wewnątrz grupowanie odstępem |
| Wyśrodkowane akapity i listy | Symetryczny blok (WG-16), a tekst ciągły w nim wyrównany do lewej |
| Ten sam odstęp wszędzie | Ciaśniej wewnątrz grup, luźniej między nimi |
| Fioletowo-niebieski gradient „na nowoczesność” | Kolory z tokenów; kolorowe plamy tła Matówki to jedyny gradientowy element stylu |
| Każdy przycisk równie ważny | Jeden główny, reszta drugorzędna albo tekstowa |
| Drobny druk wszędzie | Hierarchia: treść wycinka duża i czytelna, wiersz informacji mały, szczegóły o jedno kliknięcie dalej |
| Ciężkie, czarne cienie | Miękkie, zabarwione cienie z tokenów, a na ciemnym tle nie ciepłe, bo brązowieją (WG-16) |
| Ściana danych | Najpierw to, co właściciel musi wiedzieć teraz; reszta o jedno kliknięcie dalej. Wyjątek: Worek jest ścianą tekstu z założenia, ale ścianą treści, a nie metadanych |

**Właściciel nie diagnozuje wyglądu.** Nie znać się na estetyce to jego prawo, a nie brak, który ma nadrabiać. Nie pytasz go, co jest nie tak ani co poprawić. Jego „brzydkie”, „coś tu nie gra” czy „nie podoba mi się” to wystarczający sygnał: diagnozę stawiasz sam według tej zasady, a gdy istnieją realne alternatywy, pokazujesz gotowe warianty do wyboru „który lepszy” (WG-12).

**W raporcie etapu** jedno zdanie: które widoki obejrzano i co poprawiono po obejrzeniu.

## WG-16 Gust właściciela

Cztery upodobania właściciela. Każde to mocna zasada domyślna, a nie prawo bez wyjątków: odstępstwo jest świadomą decyzją układu, nigdy przypadkiem.

**Oś symetrii.**

- Domyślnie kompozycja widoku i każdego bloku jest symetryczna względem osi pionowej: główna kolumna na środku, elementy lustrzane po obu stronach równe, rząd przycisków wyśrodkowany jako grupa. Okienko to wzorcowy przykład: nazwa z kropką na osi, trzy liczniki w równych kolumnach, dwa zaproszenia wyśrodkowane jako grupa.
- Asymetria tylko wtedy, gdy wymaga jej treść (np. filtry obok listy wpisów). Symetryczne zostają wtedy bloki w jej obrębie.
- Symetryczny jest blok, a nie każda linijka: tekst ciągły i listy wewnątrz bloku wyrównujesz do lewej, bo wyśrodkowany akapit czyta się źle. Treść wycinków zawsze do lewej.

**Piksel w piksel.**

- Właściciel widzi przesunięcia o jeden piksel, więc symetrię sprawdza pomiar, nie oko. Zrzuty, które oglądasz (WG-15), są pomniejszone i takie przesunięcie na nich ginie.
- Test w Playwrighcie mierzy prostokąty elementów w blokach oznaczonych jako symetryczne (np. atrybutem `data-os`): środek dziecka zgadza się ze środkiem rodzica, a lustrzane marginesy różnią się o mniej niż pół piksela. Przy skalowaniu ekranu 100% i 125% (HAK-022).
- Typowy winowajca to nieparzystość: element szeroki na 101 px wyśrodkowany w 200 px dostaje pół piksela, które przeglądarki zaokrąglają różnie. Pomagają parzyste wymiary w tokenach.
- **Korekta optyczna jest domyślna** dla kształtów o nierównym rozkładzie masy: trójkątów, strzałek, ikon „dalej”. Trójkąt wyśrodkowany według obrysu wygląda na uciekający w dół, a wyśrodkowany optycznie wygląda po prostu właściwie. W Yoinku dotyczy to zwłaszcza żółtego trójkąta wskaźnika stanu w kropce nad „i”: ma stać w tym samym miejscu co kółko, pierścień i romb. To ustalony wzorzec, a nie fanaberia (AGENTS: nie wynajdujesz koła na nowo).
- **Ikony z zestawów** (Lucide) mają korektę wbudowaną w swoją ramkę. Wyśrodkowujesz ramkę ikony, nigdy obrys samego kształtu: wyśrodkowanie obrysu cofnęłoby pracę projektanta zestawu.
- **Własne kształty** wyśrodkowujesz według ich środka ciężkości, a nie obrysu. Test symetrii mierzy takie elementy według ramki ikony albo środka ciężkości, nie według obrysu.

**Ekrany do czytania i ustawień: najpierw czytelność, potem wygląd.** Ustawienia (zwłaszcza głębokie sekcje), Diagnostyka, „Co nowego”, „O dodatku”, szczegóły wpisu i treść wycinków:

- pełne, nieprzezroczyste tło pod tekstem zamiast szkła i rozmycia, kontrast wyższy niż wymagane minimum,
- każda opcja z etykietą, aktualną wartością i jednym zdaniem opisu, opcje pogrupowane w nazwane sekcje z „Przywróć domyślne” (KONCEPCJA, „Ustawienia”),
- bez ozdobnych animacji. Styl Matówki zostaje w kolorach, kroju i detalach, a nie w efektach, które utrudniają czytanie.

**Bez brązu.**

- Brąz wygląda jak błoto. Ciemny, zgaszony brąz (Pantone 448 C) wybrano w badaniach jako najmniej atrakcyjny kolor i dlatego trafił na australijskie paczki papierosów.
- Brąz nie jest osobną barwą widma, tylko ciemnym, przygaszonym pomarańczem albo żółcią, więc łatwo powstaje przypadkiem: przyciemniony żółty stanu ostrzeżenia, koral przygaszony na ciemnym tle, ciepły cień, brzoskwiniowa plama tła Matówki przyciemniona za ciemnym blokiem tekstu (D-0004).
- Kontrola stylów (WG-01) zgłasza w tokenach barwy z przedziału brązu (w HSL: odcień ok. 15–45°, nasycenie powyżej ok. 15%, jasność poniżej ok. 45%), chyba że KONCEPCJA świadomie go wymaga.
- Ciepłe kolory przyciemniasz bez gaszenia nasycenia, a ciepłe plamy na ciemnym tle zamiast przyciemniać robisz bardziej przezroczystymi.

**Strony zamiast przewijania.**

- Widoki mieszczą się w oknie. Długie listy, tabele i grupy dzielisz na strony, a nie wkładasz do przewijanych pojemników. Magazyn ma stronicowanie z zakresem („21–40 z 734”) i przejściem klawiaturą; słowo „strona” jest zarezerwowane dla hosta (SLOWNIK), więc stronicowanie go nie używa.
- Liczbę wpisów na stronie ustala ustawienie (domyślnie 20, KONCEPCJA). Tam, gdzie wiersze mają stałą wysokość (lista stron, statystyki), liczbę pozycji liczysz z dostępnej wysokości: na 720p stron jest więcej, a suwak się nie pojawia.
- Wyjątki tam, gdzie przewijanie jest standardem: tekst do czytania, czyli Worek i szczegóły wpisu (wycinki mają dowolną długość, więc strona 20 wpisów może być wyższa niż okno), oraz „Co nowego”.
- Nigdy przewijania w przewijaniu: długi wycinek w Worku nie dostaje własnego przewijanego okienka. Jeśli suwak już jest, jest cienki i ostylowany tokenami (`scrollbar-width`, `scrollbar-color`).
- Przewijanie szerokiej tabeli wewnątrz pojemnika (WG-07) to ostateczność: najpierw w węższych układach chowasz mniej ważne kolumny.
