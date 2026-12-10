# Zasady: dźwięk

Identyfikatory `DZ-NN` pozwalają opisom etapów wskazywać konkretne punkty. Brzmienie Yoinka jest już ustalone: właściciel odsłuchał i zaakceptował wzorzec `docs/wzorce/pokaz-brzmien.html`. Te zasady mówią, jak przenieść go do dodatku bez zmiany choćby jednego herca i jak sprawić, żeby grał zawsze wtedy, kiedy powinien.

## DZ-01 Rola dźwięku

- **Cztery krótkie sygnały, nic więcej:** zgarnięcie (krótki dźwięk w górę), usunięcie (ten sam w dół, jak odbicie lustrzane), ostrzeżenie (miękkie podwójne „pyk”) i błąd (niski, głuchy stuk, nigdy brzęczyk). Bez muzyki, bez dźwięku tła (ambience) i bez dźwięków przy najechaniu czy przewijaniu. Yoink jest narzędziem używanym w trakcie czytania, często przy muzyce albo filmie (KONCEPCJA, „Dźwięk”).
- **Dźwięk gra wyłącznie w odpowiedzi na działanie właściciela** (KONCEPCJA, „Dźwięki”). Problem, który pojawił się sam (automatyczna kopia się nie udała, minęło 30 dni bez kopii, przyszła aktualizacja), zmienia wskaźnik stanu po cichu. Ostrzeżenie i błąd grają tylko wtedy, gdy wynikają z tego, co właściciel właśnie zrobił: zgarnięcie przeszło w tryb awaryjny, zgarnięcie albo import się nie udały.
- **Dźwięk nie kłamie.** Zgarnięcie gra dopiero wtedy, gdy wycinek naprawdę jest w bazie. Jeśli zapis się nie udał, gra błąd, a nie zgarnięcie.

Takie krótkie dźwiękowe znaki interfejsu mają swoją nazwę: *earcons*, od angielskiego *ear* (ucho) i gry słów z *icon* (ikona). Termin ukuli w 1989 roku Meera Blattner i jej współpracownicy. Trzy lata wcześniej William Gaver opisał ich krewnych, *auditory icons*, czyli dźwięki naśladujące świat (jak szelest gniecionego papieru przy opróżnianiu kosza). Yoink używa earconów: abstrakcyjnych, ale z wyraźnym kierunkiem w górę i w dół.

## DZ-02 Jeden moduł, czyste Web Audio

- **Jeden moduł dźwięku** (AGENTS, „Jedno źródło prawdy”), napisany wprost na Web Audio API, tak jak wzorzec. **Bez bibliotek dźwiękowych:** cztery krótkie dźwięki to kilkadziesiąt linii kodu, a każda biblioteka (Tone.js i podobne) oznacza tłumaczenie wzorca na inny zapis, czyli ryzyko, że coś zabrzmi inaczej, plus kilkaset kilobajtów paczki. Decyzja zapisana w DECYZJACH.
- **Dźwięki planujesz na zegarze dźwiękowym**, a nie odpalasz z JavaScriptu „teraz”. Timery JavaScriptu potrafią się spóźnić o kilkadziesiąt milisekund, a karta dźwiękowa ma własny, równy zegar. Wzorzec planuje każdy dźwięk na `ctx.currentTime + 0.03`, a dwudźwiękowe sygnały (Szkło, Drewno, ostrzeżenie) mają drugi ton zaplanowany z góry, z dokładnością co do próbki.

## DZ-03 Wierność wzorcowi

- **Parametry przenosisz dosłownie**: częstotliwości, ślizgi wysokości (`f2`, `glide`), czasy trwania, głośności, alikwoty (`partials`), filtry dolnoprzepustowe (`lp`), szum, kształt fali i czasy narastania. Tor sygnału też jest ten sam: głośność główna, potem filtr górnoprzepustowy 80 Hz, potem kompresor (próg −18 dB, stosunek 3:1). Wzorzec zmienia głośność główną przez `setTargetAtTime`, więc Ty też.
- **Nazwy w kodzie według SLOWNIKA**, z jawną mapą od nazw wzorca: `szklo` → `glass`, `babel` → `bubble`, `drewno` → `wood`; `up` → `capture`, `down` → `delete`, `warn` → `warning`, `err` → `error`.
- **Parametry w jednym miejscu**: tabela dźwięków i ustawienia toru leżą w jednym pliku danych modułu, tak jak kolory w tokenach. Nigdzie indziej nie ma wpisanych częstotliwości ani głośności.
- **Zmiana brzmienia to sprawa właściciela.** Nie słyszysz, więc nie poprawiasz dźwięków „na lepsze”. Jeśli zmiana jest potrzebna (np. właściciel zgłosi uwagę), budujesz warianty do odsłuchu jak w pokazie wariantów (WG-12), a właściciel wybiera. Wybrany wariant trafia równocześnie do modułu i do `docs/wzorce/pokaz-brzmien.html`, w jednym commicie.
- **Próbek nagranych nie ma.** Gdyby kiedyś były potrzebne: licencje i źródła według WG-10, wpis w `AUTORZY.md` (ST-23), format Opus, który daje świetną jakość przy małym rozmiarze i działa w Firefoksie.

## DZ-04 Agent nie słyszy

Nie możesz ocenić, czy dźwięk brzmi dobrze, ale nie musisz: brzmienie zatwierdził właściciel. Twoim zadaniem jest **udowodnić pomiarem, że dodatek gra dokładnie to samo co wzorzec**:

- **Test wierności:** w Firefoksie (TE-10) każdy z dwunastu dźwięków (4 sygnały × 3 charaktery) jest renderowany przez `OfflineAudioContext` dwa razy, kodem wzorca i kodem modułu, i porównywany: obwiednia głośności w oknach po kilka milisekund, czas trwania i dominująca częstotliwość. Szum we wzorcu jest losowy, więc porównanie fragmentów z szumem ma tolerancję, a części tonalne muszą się zgadzać prawie co do próbki.
- **Higiena mierzona:** szczyt poniżej pełnej skali (żadnego przesterowania przy maksymalnej głośności), cisza na końcu, żadnego kliknięcia na początku i na końcu (DZ-08).
- **Pracownia dźwięku** (DZ-15) pozwala właścicielowi posłuchać wszystkiego w dowolnym momencie. Nie prosisz go o ocenę: właściciel nie jest testerem. Jeśli coś mu się nie spodoba, uwaga przyjdzie sama i trafi do triażu.

## DZ-05 Miks i głośność

- **Jedna szyna** dla wszystkich czterech dźwięków i jedna głośność główna. Szyn na ambience, muzykę czy powiadomienia nie ma, bo nie ma takich dźwięków.
- **Krzywa głośności z wzorca:** wartość suwaka (0–100) zamieniana na wzmocnienie wzorem z pokazu (kwadrat ułamka razy 0,9), bo ucho słyszy głośność logarytmicznie, a liniowy suwak dawałby całą zmianę na pierwszych kilku procentach.
- **Domyślnie cicho** (KONCEPCJA): wartość startowa suwaka to 30% (pokaz brzmień startował od 50%), zapisana w pliku wartości domyślnych ustawień, jedynym miejscu wartości domyślnych (DN-10, D-0055).
- **Zestaw decyduje, co gra:** „Pełne” (domyślnie) wszystkie cztery, „Tylko problemy” ostrzeżenie i błąd, „Cisza” nic. Charakter (Szkło, Bąbel, Drewno; domyślnie Bąbel) decyduje, jak brzmi to, co gra.

## DZ-06 Gdzie gra dźwięk

Zgarnięcie dzieje się w tle dodatku (menu, skrót), przełącznik też, a „Cofnij” klika się na cudzej stronie. Dlatego:

- **Jedno miejsce odtwarzania: tło dodatku.** Strony dodatku i pasek po zgarnięciu nie grają same, tylko wysyłają do tła prośbę z nazwą dźwięku. Jedna droga to jedna głośność, jeden zestaw, jeden charakter i brak dwóch dźwięków nakładających się z dwóch miejsc. Podgląd w ustawieniach idzie tą samą drogą, więc właściciel słyszy dokładnie to, co usłyszy przy zgarnięciu.
- **Kontekst dźwięku tworzony leniwie**, przy pierwszym dźwięku po przebudzeniu tła. Uśpienie tła (WD-06) kasuje go razem z resztą pamięci i to jest w porządku: odtworzenie kosztuje milisekundy.
- **Blokada autoodtwarzania.** Firefox domyślnie blokuje dźwięk, który nie wynika z gestu na stronie, a tło dodatku nie dostaje gestów bezpośrednio. Od Firefoksa 63 skrypty tła dodatków mają wyjątek od tej blokady dla elementów audio; czy obejmuje też Web Audio, sprawdzasz na prawdziwej ścieżce (DZ-10) w pierwszym etapie z dźwiękiem i zapisujesz w HACZYKACH.
- **Plan B, jeśli Web Audio w tle jest blokowane:** te same dźwięki renderowane kodem modułu przez `OfflineAudioContext` (render bez wyjścia na głośniki niczego nie odtwarza, więc blokada go nie dotyczy) do krótkich nagrań w pamięci, odtwarzanych elementem audio, który ma wyjątek. Ponowny render po zmianie głośności albo charakteru. Wierność wzorcowi zostaje, bo syntezę robi wciąż ten sam kod.
- **Gdy dźwięk mimo wszystko nie zagra**, zgarnięcie działa normalnie, bo dźwięk to ozdoba. Diagnostyka pokazuje wpis prostym językiem („Firefox blokuje dźwięki Yoinka”, dlaczego i co z tym zrobić), ale wskaźnik nie zmienia koloru.
- **Dźwięk i pasek to jedno potwierdzenie.** Ludzie najlepiej znoszą dźwięk lekko spóźniony względem obrazu, a gorzej dźwięk, który go wyprzedza. Zalecenie ITU-R BT.1359 dla telewizji podaje próg wykrywalności około 45 ms dla dźwięku przed obrazem i około 125 ms dla dźwięku po nim; w naturze dźwięk zawsze przychodzi po świetle, bo jest wolniejszy, więc mózg jest przyzwyczajony do tej kolejności. Dźwięk zgarnięcia nie wyprzedza paska o więcej niż kilkadziesiąt milisekund; jeśli ma się z czymś rozjechać, niech lekko się spóźni.

## DZ-07 Nie przeszkadzać

- **Yoink nie przycisza ani nie zatrzymuje niczego**, co gra na stronie albo w systemie. Muzyka i film właściciela mają pierwszeństwo.
- **Każdy sygnał jest krótki**: najdłuższy dźwięk wzorca trwa około 0,2 sekundy.
- **Operacje zbiorcze** (import, eksport, przebudowa form, usunięcie wielu wycinków naraz) grają najwyżej jeden dźwięk na końcu: ostrzeżenie albo błąd, gdy coś poszło nie tak, a usunięcie wielu wycinków jeden dźwięk usunięcia. Sukces importu czy eksportu jest cichy, bo widać go na ekranie, a cztery sygnały Yoinka nie obejmują „gotowe”.
- **Wstrzymany Yoink milczy**, bo niczego nie zgarnia ani nie usuwa.

## DZ-08 Higiena sygnału

Rzeczy oczywiste dla każdego, kto pracował z dźwiękiem, i dlatego łatwe do pominięcia przez agenta:

- **Każdy dźwięk ma narastanie i wygaszanie.** Wzorzec zaczyna i kończy każdy ton na wzmocnieniu 0,0001, a nie na zerze, bo rampa wykładnicza nie może zaczynać się ani kończyć na zerze. Fala ucięta w miejscu innym niż przejście przez zero daje słyszalne kliknięcie, więc oscylator zatrzymuje się dopiero po wygaszeniu (wzorzec: 30 ms zapasu).
- **Filtr górnoprzepustowy 80 Hz** usuwa z dołu pasma to, czego małe głośniki i tak nie zagrają, a duże zagrałyby jako buczenie. **Kompresor** wyrównuje szczyty, żeby błąd (najgłośniejszy z sygnałów) nie wyskakiwał ponad resztę.
- **Płynne przejścia także w ustawieniach:** zmiana głośności w trakcie dźwięku nie skacze (`setTargetAtTime`).

## DZ-09 Zmienność i dawkowanie

- **Bez losowych wariacji wysokości.** W grach losowo przesuwa się wysokość powtarzanych dźwięków, żeby uniknąć tak zwanego efektu karabinu maszynowego (ten sam dźwięk wiele razy pod rząd brzmi sztucznie). Yoink tego nie robi: jego dźwięki są rzadkie, a wzorzec został zaakceptowany co do herca. Jedyna losowość to szum w błędzie Bąbla i Drewna, dokładnie taka jak we wzorcu.
- **Dawkowanie.** Ten sam dźwięk nie gra częściej niż co około 100 ms; szybka seria zdarzeń jednego rodzaju (np. kilka usunięć w magazynie jedno po drugim) daje jeden dźwięk na serię, a nie nakładające się pyknięcia. Najwyżej dwa dźwięki brzmią naraz.
- **„Cofnij” na pasku po zgarnięciu gra usunięcie**, bo jest usunięciem: dźwięk w górę, a po cofnięciu ten sam w dół, jak odbicie lustrzane. Pozycja „Usuń” w menu kontekstowym gra tak samo (KONCEPCJA, „Przełącznik Zgarnij/Usuń”).

## DZ-10 Sprawdzenie na prawdziwej ścieżce

Testy automatyczne zwykle uruchamiają przeglądarkę z wyłączoną blokadą autoodtwarzania, więc działający dźwięk w teście nic nie mówi o tym, czy zadziała u właściciela. Dlatego test z wczytanym dodatkiem (TE-10) ustawia w swoim profilu domyślne ustawienia autoodtwarzania Firefoksa (blokada słyszalnego dźwięku) i sprawdza zgarnięcie przez obsługę menu i przez skrót: kontekst dźwięku w tle jest uruchomiony (albo plan B odtwarza nagranie), a moduł zgłasza odtworzenie właściwego dźwięku. Sam dźwięk z głośników to już sprawa systemu.

## DZ-11 Wyciszenie w Firefoksie i w systemie

Wyciszenie karty w Firefoksie dotyczy kart, a dźwięki Yoinka grają w tle dodatku, więc wyciszenie karty ich nie ucisza. Do tego jest zestaw „Cisza” i suwak głośności w ustawieniach Yoinka; opis zestawu w ustawieniach mówi to jednym zdaniem. Głośność systemu działa jak zawsze.

## DZ-12 Dostępność

Dźwięk nigdy nie jest jedynym nośnikiem informacji. Każdy sygnał ma wizualny odpowiednik: zgarnięcie i usunięcie pasek na stronie, ostrzeżenie i błąd wskaźnik stanu z opisem w diagnostyce. Yoink jest w pełni używalny z zestawem „Cisza”.

## DZ-13 Wydajność

- **Tor główny tworzysz raz** na kontekst: głośność, filtr górnoprzepustowy, kompresor. Oscylatory i źródła szumu są w Web Audio jednorazowe z założenia (każdy można uruchomić tylko raz), więc nowe przy każdym dźwięku to właściwy wzorzec, a nie marnotrawstwo; są lekkie i sprzątają się same po zatrzymaniu.
- **Bufor szumu** wypełniasz przy każdym błędzie tak jak wzorzec, bo trwa kilkadziesiąt milisekund; nie ma czego optymalizować.
- **Moduł dźwięku nie jest wczytywany**, dopóki żaden dźwięk nie ma zagrać. Zestaw „Cisza” oznacza, że kontekst dźwięku w ogóle nie powstaje.

## DZ-14 Ustawienia

W sekcji „Wygląd i dźwięk”:

- **Zestaw** (Cisza, Tylko problemy, Pełne) i **charakter** (Szkło, Bąbel, Drewno), każdy charakter z przyciskiem podglądu, który odtwarza cztery dźwięki po kolei, jak przycisk „Wszystkie po kolei” we wzorcu.
- **Suwak głośności**: po puszczeniu suwaka gra dźwięk zgarnięcia w bieżącym charakterze, żeby było słychać, co się zmieniło.
- **Presety charakteru** (WG-11) ustawiają też dźwięk: „Minimalizm” daje „Tylko problemy”, „Wizja autora” „Pełne”, „Balans” „Pełne” cicho. Ręczna zmiana przełącza preset na „Własne”.

## DZ-15 Pracownia dźwięku

Ukryta strona deweloperska z dwunastoma dźwiękami w układzie wzorca (trzy charaktery po cztery sygnały), odtwarzanymi przez prawdziwy moduł i tę samą drogę co w dodatku, z podglądem zmierzonej głośności, czasu trwania i wyniku porównania ze wzorcem (DZ-04). Istnieje tylko w trybie deweloperskim i nie trafia do zbudowanego dodatku. Wzorcem pozostaje `docs/wzorce/pokaz-brzmien.html`.
