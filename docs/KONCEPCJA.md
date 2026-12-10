# Koncepcja: Yoink

Czym ten dodatek jest. Plik zmienia się rzadko: przy nowej pętli albo decyzją. Każda zmiana w kolejnej pętli jest oznaczona w sekcji „Zmiany w kolejnych pętlach”, a stary opis nie jest po cichu nadpisywany.

## Dodatek w jednym zdaniu

Yoink to dodatek do Firefoksa, który jednym kliknięciem w menu kontekstowym zgarnia zaznaczony tekst ze strony, od pojedynczego słowa po całą sekcję, i odkłada go w jednym, łatwo dostępnym magazynie, uporządkowanym według stron i dni.

## Po co i dla kogo

Dodatek jest dla jednej osoby: właściciela. Na stronach internetowych, w artykułach i w rozmowach z czatbotami regularnie pojawiają się zdania albo pojedyncze słowa, które są ciekawe, coś dobrze tłumaczą albo są tematem do zgłębienia na później. Yoink łapie je bez wysiłku i bez wychodzenia ze strony, a potem pozwala do nich wracać.

**Nazwa.** „Yoink” to angielski, żartobliwy okrzyk przy szybkim zabraniu czegoś (wymowa: „jojnk”), spopularyzowany przez serial „Simpsonowie”. W interfejsie po polsku tę czynność nazywa czasownik „zgarnąć”, a nazwa Yoink zostaje nazwą własną i normalnie się odmienia (SLOWNIK).

**Punkty odniesienia:**

- Renesansowe *commonplace books* i staropolskie *silva rerum*: zeszyty, do których przepisywano ciekawe fragmenty. Yoink robi to samo, z automatycznym zapisem, skąd i kiedy fragment pochodzi.
- Pocket, czyli wbudowane w Firefoksa „zapisz na później”, które Mozilla zamknęła w 2025 roku: zapisywał całe artykuły, a Yoink zapisuje zdania i słowa.
- Zakreślacz: zgarnięte fragmenty świecą się na stronach, jakby ktoś przeciągnął po nich mazakiem wzdłuż linijki.

## Pętla użycia

| Skala | Co robi właściciel | Co go ciągnie z powrotem |
|---|---|---|
| Co kilka minut, w trakcie czytania | Zaznacza tekst i zgarnia go z menu kontekstowego albo skrótem; po pomyłce zaznacza to samo i usuwa | Natychmiastowe potwierdzenie (pasek przy zaznaczeniu i pyknięcie); podświetlenie pokazujące, co już kiedyś zgarnął |
| Co sesję | Otwiera magazyn: czyta Worek, zagląda na strony ze znacznikami nowości, wraca do wycinków oznaczonych „Do zgłębienia”, robi eksport | Znaczniki nowości przy stronach, linia „Od ostatniej wizyty”, liczniki w okienku |
| Przez miesiące | Kolekcja rośnie; przegląda statystyki, kamienie milowe i powracające słowa; robi kopie | Statystyki z filtrami, kamienie milowe, przypomnienie o kopii |

## Systemy

| System | Czym jest dla właściciela | Zależy od |
|---|---|---|
| Zgarnianie | Zapis zaznaczonego tekstu z formatowaniem i metadanymi jednym kliknięciem | Rdzeń, Ustawienia |
| Przełącznik Zgarnij/Usuń | Ponowne zaznaczenie tego samego tekstu na tej samej podstronie zamienia w menu „Zgarnij” na „Usuń” | Zgarnianie |
| Magazyn | Osobna karta z trzema widokami: Worek, Strony, Dni | Rdzeń, Odmiany |
| Katalog | Grupowanie według strony i według dnia; szczegóły wycinka pokazują podstronę i godzinę | Zgarnianie |
| Znaczniki nowości | Liczba nowych wycinków przy nagłówku strony, gaszona wejściem w tę stronę | Magazyn |
| Okienko | Okno w proporcjach 4:3 pod ikoną na pasku: trzy liczniki i zaproszenia do magazynu i ustawień | Dziennik, Wskaźnik stanu |
| Wskaźnik stanu | Kropka nad „i” w nazwie Yoink, pokazująca pięć stanów kolorem i kształtem | Diagnostyka |
| Diagnostyka | Samosprawdzenie oraz lista problemów z opisem i naprawą | Rdzeń |
| Dziennik | Zapis faktów (zgarnięć i usunięć), do którego się wyłącznie dopisuje | Rdzeń |
| Eksport | Pliki TXT, MD i JSON do czytania | Magazyn |
| Kopie | Dwie niezależne kopie do odtworzenia: magazynu oraz ustawień ze statystykami | Rdzeń, Dziennik |
| Odmiany | Rozpoznawanie odmienionych form słów: polskich ze słownika, angielskich algorytmem | — |
| Podświetlanie | Zgarnięte fragmenty świecą się na stronach, z których coś zgarnięto | Odmiany, Zgarnianie |
| Statystyki | Rozbudowane statystyki z filtrami, w ustawieniach | Dziennik |
| Dźwięki | Cztery dźwięki w trzech charakterach do wyboru | Ustawienia |
| Wygląd | Jasna Matówka z tokenów, jedna dla wszystkich widoków | Tokeny |
| Ustawienia | Osobna karta z nazwanymi sekcjami, opisem każdej opcji i przywracaniem wartości domyślnych | Rdzeń |

## Zasada produktu: wszystkie opcje

Właściciel jest fanem wyboru. Gdy nie ma wyraźnego zwycięzcy między wariantami A, B i C, budowane są wszystkie, jako opcja w ustawieniach. Każda taka opcja ma sensowną wartość domyślną, etykietę, aktualną wartość i jedno zdanie opisu, a wybór domyślny z uzasadnieniem trafia do `docs/DECYZJE.md`. Zasada dotyczy też kierownika: gdy w trakcie budowy staje przed wyborem sposobu działania bez wyraźnego zwycięzcy, robi wszystkie warianty i wybiera domyślny, zamiast pytać.

## Funkcje

### Zgarnianie

- **Menu kontekstowe** pokazuje pozycję tylko wtedy, gdy coś jest zaznaczone: *Zgarnij „palimpsest”* (zaznaczony tekst w etykiecie podstawia Firefox). Opcja: jedna pozycja z automatycznym rozpoznawaniem rodzaju albo dwie osobne („Zgarnij słówko” i „Zgarnij fragment”); domyślnie jedna.
- **Skrót klawiszowy** zgarnia zaznaczenie bez menu. Domyślny proponuje kierownik po sprawdzeniu konfliktów w Firefoksie; zmienia się go w menedżerze skrótów Firefoksa.
- **Odczyt zaznaczenia** robi skrypt wstrzykiwany do strony dopiero w chwili zgarnięcia. Zaznaczenie jest odczytywane razem ze strukturą (HTML) i zamieniane na Markdown: akapity, nagłówki, pogrubienie, kursywa, przekreślenie, listy (z zagnieżdżeniem), cytaty, linki, kod i tabele. Obrazki są pomijane.
- **Dwie postacie treści:** sformatowana (Markdown) do wyświetlania i eksportu oraz czysty tekst do wyszukiwania, statystyk i porównań.
- **Obcinanie brzegów:** białe znaki z początku i końca są usuwane przy zapisie i przy porównaniu (Firefox na Windowsie przy podwójnym kliknięciu zaznacza słowo razem ze spacją za nim).
- **Odnośniki przypisów** w rodzaju `[12]` (np. z Wikipedii) są wycinane przy zapisie. Opcja, domyślnie włączona.
- **Metadane każdego wycinka:** adres podstrony (bez kotwicy `#…` i parametrów śledzących w rodzaju `utm_…`), tytuł podstrony, strona, rodzina, moment zapisu ze strefą czasową, język strony (z deklaracji w kodzie strony), „ładna” nazwa witryny z metadanych strony (np. „Wikipedia”) oraz link prowadzący dokładnie do fragmentu (`#:~:text=…`), który przewija stronę do zgarniętego miejsca i je podświetla.
- **Rodzaj:** słówko (do 3 słów, próg w ustawieniach) albo fragment (dłuższe).
- **Kontekst przy słówku:** zdanie, w którym słowo wystąpiło. Opcja: samo zdanie albo zdanie z sąsiednimi; domyślnie samo zdanie.
- **Pasek po zgarnięciu** wysuwa się przy zaznaczeniu, na stronie: „Zgarnięto · Cofnij · Dodaj notatkę”. Znika sam po kilku sekundach (czas w ustawieniach, domyślnie 5 s), szybciej niż się pojawił. Jest odizolowany wyglądem od strony, żeby jej style go nie rozjechały, a on nie rozjechał jej.
- **Flaga „Do zgłębienia”** i **notatka** przy każdym wycinku.
- **Tryb awaryjny:** na stronach zablokowanych dla dodatków (strony Mozilli, strony `about:`, przeglądarka PDF) Yoink zapisuje sam tekst przekazany przez menu, bez formatowania i kontekstu. Właściciel widzi jasny komunikat, a wskaźnik przechodzi w stan ostrzeżenia. Nigdy po cichu.
- **Strony szczególne:** widok czytania Firefoksa (`about:reader?url=…`) dostaje stronę z adresu wewnętrznego; pliki lokalne trafiają do grupy „Pliki na dysku”.
- **Wstrzymanie:** pozycja w menu pod prawym przyciskiem na ikonie Yoinka („Wstrzymaj Yoinka” / „Wznów Yoinka”) i ten sam przełącznik w ustawieniach. Wstrzymany Yoink nie pokazuje pozycji w menu kontekstowym, nie podświetla stron, a wskaźnik jest szary.

### Przełącznik Zgarnij/Usuń

- Przy otwarciu menu Yoink sprawdza, czy dokładnie ten tekst (czysty, po obcięciu brzegów, co do znaku) jest już zgarnięty z tej samej podstrony. Jeśli tak, pozycja brzmi *Usuń „palimpsest” z Yoinka*, a dźwięk zgarnięcia gra odwrócony.
- Ten sam tekst na innej podstronie to nowe zgarnięcie, do kategorii tamtej strony.
- Przełącznik wymaga stałego dostępu do wszystkich stron, bo Firefox podaje dodatkowi zaznaczony tekst w chwili otwarcia menu tylko przy takim uprawnieniu. Właściciel przyjął tę prośbę przy instalacji jako cenę wygody.
- Odmiany nie dotyczą przełącznika: porównanie jest dokładne.

### Magazyn

- **Osobna karta** z trzema widokami, otwierana na widoku używanym ostatnio:
  - **Worek:** wszystkie wycinki jeden pod drugim, od najnowszego, jak jedna ściana tekstu. Między wpisami cienka linia, a nad każdym jeden drobny wiersz informacji (strona, data, godzina). Linia „Od ostatniej wizyty” oddziela nowe wpisy od starych.
  - **Strony:** grupy według strony. Siostrzane subdomeny (np. `pl.wikipedia.org` i `en.wikipedia.org`) to osobne strony, ale stoją obok siebie pod wspólnym podpisem rodziny. Sortowanie według ostatniej aktywności, z opcją alfabetycznie albo według liczby wycinków.
  - **Dni:** grupy według dnia, z nagłówkami „Dziś”, „Wczoraj”, a dalej pełnymi datami.
- **Stronicowanie zamiast przewijania:** zakres „21–40 z 734”, domyślnie 20 wpisów (ustawienie), przejścia także klawiaturą. Słowo „strona” jest zarezerwowane dla hostu (SLOWNIK), więc stronicowanie go nie używa.
- **Wpis:** litera albo ikona strony i host, data i godzina, plakietka języka (PL, EN…), flaga „Do zgłębienia”, treść sformatowana. **Szczegóły wpisu:** pełny adres podstrony, tytuł, godzina, kontekst, notatka i link do fragmentu.
- **Znaczniki nowości:** przy nagłówku strony liczba wycinków przybyłych od ostatniego wejścia w tę stronę („+3”). Znika dopiero po wejściu w stronę, jak nowy wpis w bestiariuszu gry RPG. Podpis rodziny pokazuje sumę. Przeglądanie Worka nie gasi znaczników (opcja „Przeglądanie Worka oznacza jako widziane”, domyślnie wyłączona). Znacznik ma inny kształt niż wskaźnik stanu.
- **Usuwanie** bez pytania „Czy na pewno?”, z paskiem „Usunięto · Cofnij”.
- **Wyszukiwanie** w treści, z trybem dopasowania z ustawień (Odmiany), oraz filtry: strona, rodzaj, język, flaga i zakres dat. Wielkość liter nie ma znaczenia, a ignorowanie polskich znaków („zrodlo” znajduje „źródło”) to opcja „Szukaj bez polskich znaków”, domyślnie włączona.
- **Pusty stan** jest zaprojektowany i mówi, jak zgarnąć pierwszy wycinek.
- **Bezpieczeństwo:** treść wyświetla się wyłącznie jako Markdown przez bezpieczny renderer. Surowy HTML ze strony nigdy nie trafia do stron dodatku (ZASADY-ROZSZERZENIE).

### Okienko

- Okno pod ikoną na pasku narzędzi w proporcjach **4:3** (w pokazie stylów 560×420; Firefox pozwala najwyżej na 800×600).
- U góry, na osi symetrii, nazwa Yoink z wskaźnikiem stanu jako kropką nad „i”.
- Trzy wielkie liczniki w równych kolumnach: **„Dziś”**, **„W {miesiącu}”** (miejscownik: „w grudniu”, „we wrześniu”) i **„Od początku”**, a pod liczbą odmieniony rzeczownik („7 wycinków”, „142 wycinki”).
- Liczniki liczą zgarnięcia z dziennika: usunięcie niczego nie odejmuje, bo fakt zgarnięcia już się dokonał. Ponowne zgarnięcie to kolejny fakt. Granica dnia jest ta sama co w magazynie.
- Animacja przyrostu od ostatniego otwarcia (liczniki dobijają o tyle, ile przybyło) to ozdoba z przełącznikiem.
- Dwa zaproszenia na dole: „Otwórz magazyn” (przycisk główny) i „Ustawienia”.
- Okienko otwiera się też natywnym skrótem Firefoksa.

### Wskaźnik stanu i diagnostyka

| Kolor | Kształt | Stan | Przykłady przyczyn |
|---|---|---|---|
| Szary | pusty pierścień | Wstrzymany | właściciel wstrzymał Yoinka |
| Zielony | pełne kółko | Działa | wszystko w porządku |
| Żółty | trójkąt | Ostrzeżenie | brak kopii magazynu od dłuższego czasu; na tej karcie zapis tylko w trybie awaryjnym; ostatni zapis przeszedł w tryb awaryjny; cofnięty dostęp do stron (zgarnianie działa, przełącznik i podświetlanie nie) |
| Czerwony | krzyżyk | Nie działa | baza się nie otwiera albo nie przyjmuje zapisu; samosprawdzenie się nie udało; ostatni zapis się nie udał; brak miejsca |
| Niebieski | romb | Informacja | Yoink się zaktualizował (kliknięcie otwiera „Co nowego”) |

- **Kolejność ważności**, gdy zachodzi kilka rzeczy naraz: czerwony > szary > żółty > niebieski > zielony.
- **Kształt, a nie tylko kolor**, bo czerwień i zieleń to najczęściej mylona para przy zaburzeniach widzenia barw. Kształty idą za znakami drogowymi.
- **Zachowanie:** podpowiedź po najechaniu, opis dla czytników ekranu, płynne przejścia między stanami, bez migania. Kliknięcie otwiera ustawienia w sekcji „Diagnostyka”.
- **Plakietka na ikonie paska:** opcja „przy problemie” (domyślnie), „dzisiejsza liczba wycinków” albo „brak”.
- **Diagnostyka:** samosprawdzenie (baza otwiera się i przyjmuje zapis, menu jest zarejestrowane, uprawnienia są nadane), lista bieżących problemów z opisem prostym językiem (co się stało, dlaczego, co zrobić) i przyciskiem naprawy, gdzie się da („Zrób kopię teraz”, „Spróbuj ponownie”), oraz przycisk „Sprawdź teraz”.
- **Przypomnienie o kopii:** żółty stan po 30 dniach bez kopii magazynu, tylko gdy od ostatniej kopii przybyły wycinki. Próg w ustawieniach.

### Eksport

Wzorce znak po znaku: `docs/FORMATY.md`.

- **Ręczny**, przyciskiem w magazynie. Formaty: **TXT, MD, JSON**, każdy z formatowaniem właściwym dla siebie.
- **Zakres:** całość, jedna strona, jeden dzień, zakres dat albo bieżący widok.
- **Układ:** według stron (dni w środku), według dni (strony w środku) albo chronologicznie bez grupowania (zawartość Worka). Domyślnie układ zgodny z widokiem, z którego robiony jest eksport.
- **Kolejność w pliku:** chronologiczna, czyli od najstarszego, jak w dzienniku; opcja: od najnowszego.
- **Daty w pliku** zawsze pełne (nigdy „Dziś”). Nazwa pliku w rodzaju `Yoink-2026-12-06.md`. Kodowanie UTF-8 bez BOM.
- **TXT:** linki jako przypisy w indeksie górnym (¹ ²) z adresami pod wycinkiem (opcja „bez linków”); zawijanie długich wierszy z wcięciem (opcja, bo utrudnia kopiowanie).
- **Statystyki się nie eksportuje:** są do oglądania w ustawieniach.

### Kopie

- **Dwie niezależne kopie**, każda robiona i importowana osobno: **kopia magazynu** (wycinki ze wszystkimi danymi) oraz **kopia ustawień i statystyk** (ustawienia, dziennik, znaczniki nowości, zapamiętane widoki). Przycisk „Zrób obie” robi oba pliki naraz.
- **Import:** „Połącz” (domyślnie; rozpoznawanie po identyfikatorach, bez duplikatów, dzienniki zlewają się w jeden) albo „Zastąp”, przed którym Yoink zawsze sam robi kopię bieżącego stanu.
- **Plik kopii** nosi swój rodzaj, wersję formatu i sumę kontrolną: zły rodzaj daje jasny komunikat, a plik ucięty albo uszkodzony jest odrzucany w całości.
- **Import samego magazynu do pustych statystyk:** Yoink proponuje odtworzenie przybliżonych statystyk z dat zapisu wycinków (zgarnięcia da się odtworzyć, usunięć nie), oznaczonych jako przybliżone.
- **Automatyczne kopie** co kilka dni do folderu `Pobrane/Yoink`, z rotacją: Yoink trzyma kilka ostatnich plików i sam usuwa starsze. Opcja, domyślnie wyłączona (co 7 dni, 5 plików).
- **Eksport to nie kopia:** eksport jest do czytania i nigdy niczego nie przywraca, a kopia jest zawsze kompletna i służy do odtworzenia.
- Odinstalowanie dodatku albo „Odśwież Firefoksa” kasuje bazę, dlatego kopie są w P1 od początku.

### Odmiany

- **Polski:** słownik PoliMorf (licencja BSD 2-clause), przerobiony przy budowaniu dodatku na zwarty automat. Przy zapisie Yoink rozwija każde słowo wycinka we wszystkie formy („jezioro” → jeziora, jezioru, jeziorem, jeziorze…).
- **Słowa spoza słownika** (nazwy własne, np. „Retba”) dostają zapasowe dopasowanie algorytmiczne.
- **Angielski:** algorytm Portera. Wybór języka idzie po plakietce języka wycinka.
- **Tryby dopasowania** w ustawieniach: „Dokładne”, „Odmiany ze słownika”, „Odmiany i zgadywanie nieznanych słów” (domyślny).
- **Gdzie działa:** podświetlanie, wyszukiwanie w magazynie i statystyka „powracające słowa”. Przełącznik Zgarnij/Usuń zostaje dokładny.

### Podświetlanie

- Działa tylko na **stronach-źródłach**, czyli hostach, z których coś zgarnięto. Na pozostałych stronach Yoink nie robi nic.
- **Zasięg:** domyślnie świecą się wycinki zgarnięte z tej samej strony, na dowolnej podstronie; opcja „Podświetlaj wycinki ze wszystkich źródeł”, domyślnie wyłączona.
- **Technika:** podświetlenie nakładane bez zmieniania struktury strony (CSS Custom Highlight API), więc strony-aplikacje, jak czatboty, nie walczą z dodatkiem. Treść, która rośnie na oczach (odpowiedź czatbota), jest sprawdzana z opóźnieniem i w wolnych chwilach przeglądarki.
- **Dopasowanie:** słówka całymi słowami; tryb dopasowania z Odmian; minimalna długość (ustawienie); opcja „Nie podświetlaj tego” przy każdym wycinku.
- **Wygląd:** prosty pas koloru o równych krawędziach, jak zakreślacz przeciągnięty wzdłuż linijki, dopasowany do jasnych i ciemnych stron.
- **Dymek** po najechaniu: „Zgarnięte {data} · Otwórz w magazynie”.
- Wstrzymanie gasi podświetlenia. Globalny przełącznik, domyślnie włączony.

### Statystyki

- Zakładka „Statystyki” w ustawieniach. Liczniki w okienku to ich wersja prosta.
- **Pasek filtrów** działa na wszystkie działy jednocześnie: okres, strona albo rodzina, rodzaj, język. Do tego **filtrowanie krzyżowe:** kliknięcie elementu dowolnego wykresu ustawia filtr.
- **Działy:**
  1. Przebieg: wszystkie zgarnięcia, usunięcia, stan magazynu, liczba stron i dni z aktywnością, łączna liczba znaków przeliczona na strony znormalizowane (1800 znaków ze spacjami) i arkusze wydawnicze (40 000 znaków).
  2. Kalendarz: cały rok w kratkach, natężenie według liczby zgarnięć.
  3. Zegar: tarcza 24-godzinna i siatka dzień tygodnia × godzina, z jednym zdaniem podsumowania.
  4. Serie i rekordy: obecna i najdłuższa seria dni, najbardziej pracowity dzień, tydzień i miesiąc, najdłuższy i najkrótszy wycinek, maraton (najwięcej z jednej strony jednego dnia).
  5. Kamienie milowe: pierwsze, 10., 100., 1000. zgarnięcie; usunięty wycinek zostaje jako fakt, bez treści.
  6. Mapa źródeł: najczęstsze strony i rodziny, odkrycia, zapomniane źródła, wierne źródło.
  7. Słówka i fragmenty: proporcje, rozkład długości, trend oraz powracające słowa (to samo słówko z różnych stron, z odmianami).
  8. Języki: udział i trend.
  9. Rozmyślenia: usunięcia, odsetek zgarnięć, które przetrwały, szybkie poprawki (usunięcia w ciągu minuty).
  10. Porównania: okres wobec poprzedniego, w procentach.
- **Wygląd:** najpierw czytelność; skale jednego koloru w różnych natężeniach zamiast tęczy; długie listy stronicowane zakresem.
- **Źródło danych:** dziennik, liczony z dziennych podsumowań, żeby zakładka otwierała się od razu po latach używania.

### Dźwięki

- **Cztery dźwięki:** zgarnięcie (krótki dźwięk w górę), usunięcie (ten sam w dół, jak odbicie lustrzane), ostrzeżenie (miękkie podwójne „pyk”), błąd (niski, głuchy stuk, nigdy brzęczyk).
- **Trzy charaktery do wyboru:** Szkło, **Bąbel (domyślny)**, Drewno, każdy z przyciskiem podglądu w ustawieniach.
- **Zestawy:** „Cisza”, „Tylko problemy”, „Pełne” (domyślny), plus suwak głośności (domyślnie cicho).
- Dźwięki są generowane w dodatku dokładnie według wzorca `docs/wzorce/pokaz-brzmien.html`, który właściciel odsłuchał i zaakceptował. Grają wyłącznie w odpowiedzi na działanie właściciela.

### Wygląd

- **Jeden wygląd: jasna Matówka** (wzorzec `docs/wzorce/matowka.dc.html`), we wszystkich widokach, na pasku i w dymku. Yoink nie ma trybu ciemnego ani przełącznika motywu.
- **#1E1E1E** to kolor każdego ciemnego tła, na którym czyta się tekst, jeśli taki element się pojawi. Przyciski, paski i dymki zostają w barwach Matówki. To świadomy wybór właściciela, zapisany w DECYZJACH.

### Ustawienia

- Osobna karta z pełnym, nieprzezroczystym tłem: najpierw czytelność, potem efekty (WG-16).
- Nazwane sekcje: Zgarnianie, Magazyn, Podświetlanie i odmiany, Eksport i kopie, Okienko i wskaźnik, Wygląd i dźwięk, Statystyki, Diagnostyka, O dodatku (wersja, „Co nowego”, autorzy).
- Każda opcja: etykieta, aktualna wartość i jedno zdanie opisu; w każdej sekcji „Przywróć domyślne”.

### Co nowego

Po aktualizacji wskaźnik przechodzi w stan informacji, a kliknięcie otwiera widok „Co nowego”: zmiany z perspektywy właściciela, pisane po ludzku, na podstawie `CHANGELOG.md`.

## Dane i skala

- **Skala testowa:** 50 000 wycinków i 250 000 wpisów dziennika. Magazyn, wyszukiwanie, eksport i statystyki muszą przy niej działać płynnie.
- **Wycinek** nie ma sztywnego limitu długości; wydajność sprawdza się na fragmencie długim na 50 000 znaków.
- **Sytuacje brzegowe:** pusty magazyn i pierwsze uruchomienie; zmiana czasu letniego i strefy czasowej (zapis ze strefą, grupowanie według daty lokalnej); uszkodzony albo obcy plik kopii; brak miejsca na dysku (stan czerwony z opisem); strona bez tytułu albo bez deklaracji języka (wartości zastępcze z jasną etykietą).
- **Wartości domyślne** wszystkich ustawień leżą w jednym miejscu kodu, łatwym do zmiany bez grzebania w logice.

## Czas

- Dzień to data lokalna. Każdy zapis ma pełny znacznik czasu ze strefą.
- **Granica dnia:** domyślnie północ; opcja „Dzień zaczyna się o…” dla czytania po północy. Szczegóły wycinka pokazują wtedy prawdziwy czas, np. „01:30, w nocy z 6 na 7 grudnia”.
- W tle Yoink nie robi nic poza automatycznymi kopiami (gdy włączone) i sprawdzaniem aktualizacji przez Firefoksa.

## Zakres wersji 1.0.0

| Element | Ile |
|---|---|
| Widoki magazynu | 3 (Worek, Strony, Dni) |
| Formaty eksportu | 3 (TXT, MD, JSON) |
| Rodzaje kopii | 2 (magazyn, ustawienia ze statystykami) |
| Stany wskaźnika | 5 |
| Dźwięki × charaktery | 4 × 3 |
| Zestawy dźwięków | 3 |
| Tryby dopasowania | 3 |
| Działy statystyk | 10 |

## Ekrany i sterowanie

- **Menu kontekstowe** na stronie (zgarnianie i usuwanie) oraz menu pod prawym przyciskiem na ikonie Yoinka (wstrzymanie).
- **Pasek po zgarnięciu** i **dymek podświetlenia** na stronach.
- **Okienko** pod ikoną na pasku narzędzi.
- **Magazyn** w karcie, z trzema widokami i szczegółami wpisu.
- **Ustawienia** w karcie, z zakładkami Statystyki i Diagnostyka.
- **Co nowego** po aktualizacji.
- **Sterowanie:** mysz i klawiatura. Skróty: zgarnięcie, otwarcie okienka, strzałki w stronicowaniu. Każdy element interaktywny ma widoczny stan najechania, fokusu i wciśnięcia oraz obsługę klawiaturą.

## Pierwsze uruchomienie

- **Instalacja:** właściciel instaluje podpisany plik `.xpi`; Firefox pokazuje prośbę o uprawnienia (dostęp do stron, menu, pobieranie plików).
- **Pierwsze kroki:** okienko pokazuje zera, a pusty magazyn mówi, jak zgarnąć pierwszy wycinek.
- **Brak końca:** dodatek się nie „kończy”, kolekcja rośnie.
- **Awarie** zawsze widać na wskaźniku, z opisem w diagnostyce.
- **Zapis:** baza w przeglądarce, plus kopie do plików.

## Kierunek wizualny

Wybrany w pokazie stylów: **C · Matówka**, czyli jasne, matowe szkło na kolorowym rozmyciu. Turkus jako kolor przewodni, koral jako akcent, fioletowy atrament w tekście, kroje Manrope (tytuły i liczby) oraz Inter (tekst), duże zaokrąglenia. Wartości są w `src/styles/tokens.css`, a wzorzec w `docs/wzorce/matowka.dc.html`.

**Presety charakteru:**

| Preset | Co oznacza w Yoinku |
|---|---|
| Minimalizm | Panele bez rozmycia, z lekko przezroczystym tłem, bez animacji przyrostu liczników, dźwięki w zestawie „Tylko problemy” |
| Wizja autora | Dokładnie jak w pokazie stylów: pełne matowe szkło z rozmyciem, wszystkie przejścia, animacja przyrostu, dźwięki „Pełne” |
| Balans | Szkło z rozmyciem, przejścia skrócone, animacja przyrostu włączona, dźwięki „Pełne” cicho |

## Dźwięk

- **Charakter:** trzy do wyboru (Szkło, Bąbel, Drewno), domyślnie Bąbel. Wzorzec: `docs/wzorce/pokaz-brzmien.html`.
- **Ambience:** brak. Yoink jest narzędziem używanym w trakcie czytania, często przy muzyce albo filmie.
- **Krytyczne momenty:** nie dotyczy. Dźwięki niczego nie przyciszają.

## Ozdoby

Każdy element wizualny i dźwiękowy jest fundamentalny albo jest ozdobą. Każda ozdoba ma ustawienie (WG-11).

| Element | Rodzaj | Ustawienie |
|---|---|---|
| Wskaźnik stanu | fundamentalne | — |
| Znaczniki nowości i linia „Od ostatniej wizyty” | fundamentalne | — |
| Pasek po zgarnięciu | fundamentalne | czas wyświetlania |
| Podświetlanie na stronach | fundamentalne (funkcja) | przełącznik, zasięg, minimalna długość |
| Rozmycie szkła i kolorowe plamy tła | ozdoba | lista: pełne / uproszczone |
| Przejścia i animacje interfejsu | ozdoba | przełącznik „Ogranicz ruch” (oraz systemowe ustawienie ograniczonego ruchu) |
| Animacja przyrostu liczników | ozdoba | przełącznik |
| Dźwięki | ozdoba | zestaw, charakter, głośność |
| Plakietka na ikonie paska | ozdoba | lista: przy problemie / dzisiejsza liczba / brak |

## Platformy

- **Przeglądarka:** Firefox na komputerze, sprzęt odniesienia to komputer właściciela z Firefoksem Beta (Windows 10, ekran 1920×1080, także praca na pół ekranu). Inne przeglądarki nie są celem.
- **Wersja desktopowa jako osobna aplikacja:** nie dotyczy.
- **Telefon:** brak. Firefox na Androidzie nie daje dodatkom menu kontekstowego, a strony, z których właściciel zgarnia najczęściej, mają na telefonie własne aplikacje.

## Opcje warte świeczki

| Opcja | Decyzja | Dlaczego |
|---|---|---|
| PWA z trybem offline | nie | Yoink jest dodatkiem do przeglądarki, nie instalowaną stroną |
| 3D | nie | Nic w dodatku go nie potrzebuje |
| Svelte 5 na stronach dodatku | tak | Magazyn, ustawienia i okienko to małe aplikacje webowe; ulubiony stos właściciela |
| IndexedDB przez `idb` | tak | Tysiące wycinków z indeksami do filtrowania i wyszukiwania |
| Słownik PoliMorf | tak | Jedyne pewne rozpoznawanie polskich odmian; licencja BSD 2-clause zgodna z MIT |
| Narzędzie budowania dodatku | do rozstrzygnięcia w P01-K01 | Kierownik wybiera między gotowym szkieletem do rozszerzeń a Vite z narzędziem Mozilli `web-ext`, po sprawdzeniu aktualnego stanu |
| Biblioteki pomocnicze | do rozstrzygnięcia przy pierwszym użyciu | Zamiana HTML na Markdown, bezpieczne wyświetlanie Markdowna, lista końcówek domen (Public Suffix List): kierownik wybiera i zapisuje w DECYZJACH |

## Budżety dodatku

Punkt wyjścia: WD-03. Przekroczenia trafiają do `docs/DLUG.md` z terminem spłaty, a nie są naprawiane w trakcie zwykłego etapu.

| Miara | Budżet |
|---|---|
| Od kliknięcia „Zgarnij” do pokazania paska | do 200 ms |
| Otwarcie okienka do pokazania liczników | do 150 ms |
| Pierwsza strona magazynu przy 50 000 wycinków | do 500 ms |
| Praca podświetlania na jednej stronie | kawałkami po najwyżej 8 ms, w wolnych chwilach przeglądarki |
| Eksport 10 000 wycinków | bez zamrożenia karty, z widocznym postępem |
| Koszt na stronach, które nie są źródłami | zero: skrypt w ogóle nie jest tam wstrzykiwany |

## Prywatność i uprawnienia

- **Nic nie opuszcza przeglądarki.** Deklaracja zbierania danych w manifeście: „none”.
- **Stały dostęp do wszystkich stron** służy wyłącznie przełącznikowi Zgarnij/Usuń i podświetlaniu.
- **Żadnego kodu ładowanego z internetu**, zgodnie z wymogiem Mozilli.
- **Dziennik** przechowuje fakty bez treści, więc usunięty wycinek naprawdę znika.
- **Pełna lista uprawnień.** Manifest ma dokładnie te pozycje i żadnych innych; pilnuje tego strażnik (ST-28), a zmiana to sprawa zastrzeżona dla właściciela (AGENTS):

| Uprawnienie | Po co |
|---|---|
| dostęp do wszystkich stron (`<all_urls>`) | przełącznik Zgarnij/Usuń (Firefox podaje zaznaczony tekst przy otwarciu menu tylko z tym dostępem) i podświetlanie na stronach-źródłach |
| `menus` | pozycje w menu kontekstowym na stronie i w menu pod prawym przyciskiem na ikonie Yoinka |
| `activeTab` | zapas: zgarnięcie działa nawet wtedy, gdy właściciel cofnie dostęp do stron w panelu dodatków |
| `scripting` | wstrzyknięcie skryptu zgarnięcia i skryptu podświetlania oraz koloru zakreślacza |
| `storage` | ustawienia dostępne we wszystkich częściach dodatku, łącznie ze stronami, i stan tła między uśpieniami |
| `unlimitedStorage` | trwała baza wycinków: Firefox nie skasuje jej przy braku miejsca na dysku (wybór właściciela z 9 grudnia 2026 roku); nie pojawia się w oknie instalacji |
| `alarms` | budzik automatycznych kopii |
| `downloads` | zapis eksportu i kopii do pliku oraz automatyczne kopie do `Pobrane/Yoink` z rotacją |

## Granice

- **Yoink nie robi:** synchronizacji między urządzeniami (w P1), zapisu obrazków, wersji na telefon, eksportu statystyk, wysyłania czegokolwiek poza przeglądarkę.
- **Byłby nieudany, gdyby** (wynika z priorytetów właściciela w rozmowie): gubił wycinki, spowalniał przeglądanie albo wyglądał jak coś doklejonego do przeglądarki.

## Założenia przyjęte domyślnie

Rzeczy, o których właściciel nie mówił, a które przyjęto według ustawień domyślnych albo zdrowego rozsądku. Każde można zmienić w kolejnej pętli.

- Dodatek tylko dla właściciela, wyłącznie po polsku, z formami męskimi.
- Repo publiczne `NightBossman/Yoink` z licencją MIT; podpis Mozilli jako dodatek niepubliczny (unlisted); identyfikator `yoink@nightbossman`, ustalony raz na zawsze.
- Domyślne wartości opcji z tego pliku: menu z jedną pozycją, próg słówka 3 słowa, kontekst jako samo zdanie, pasek po zgarnięciu przez 5 s, 20 wpisów na stronę magazynu, kolejność w eksporcie od najstarszego, przypisy w TXT włączone, zawijanie w TXT wyłączone, usuwanie odnośników `[12]` włączone, podświetlanie z tej samej strony, tryb dopasowania „Odmiany i zgadywanie nieznanych słów”, automatyczne kopie wyłączone, próg przypomnienia o kopii 30 dni, wyszukiwanie bez polskich znaków włączone, granica dnia o północy, dźwięki „Pełne” cicho w charakterze Bąbel, plakietka na ikonie „przy problemie”.
- Domyślny skrót zgarnięcia proponuje kierownik po sprawdzeniu konfliktów.

## Zmiany w kolejnych pętlach

Brak: to opis pętli 1. Szkielet pętli 2 jest w `docs/PETLA-2.md`.
