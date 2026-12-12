# P01-K03 · Zgarnianie

**Cel kategorii:** najcieńsza pełna pętla użycia, w której każde ogniwo jest prawdziwe: zaznaczam tekst, wybieram „Zgarnij”, przy zaznaczeniu pojawia się pasek, okienko pokazuje +1, a wycinek leży w Worku z formatowaniem. Ponowne zaznaczenie proponuje „Usuń”. Po tej kategorii Yoink jest używalny, a każdy następny etap ma gdzie się wpiąć i na czym sprawdzić swoją pracę.
**Wejście:** K01 (testy w Firefoksie z wczytanym dodatkiem, strony testowe), K02 (czas, teksty, baza, dziennik, ustawienia, komponenty).
**Zasady ponad obowiązkowe:** ROZSZERZENIE, DANE, WYGLAD.

---

### P01-K03-E01 · Tło i menu kontekstowe

**Cel:** Yoink pojawia się w menu kontekstowym przy zaznaczeniu i daje się wstrzymać.
**Zakres:** skrypt tła jako strona zdarzeń ze słuchaczami na najwyższym poziomie (RZ-03); jeden moduł typowanych wiadomości między częściami dodatku, razem z jedną drogą rozsyłania zdarzeń i skryptem `npm run check:events` w bramce (ZDARZENIA); rejestracja menu w `onInstalled` i `onStartup`, idempotentna (RZ-04); pozycja `Zgarnij „%s”` w kontekście `selection`; opcja „jedna pozycja / dwie pozycje” („Zgarnij słówko”, „Zgarnij fragment”) w nowej sekcji ustawień „Zgarnianie”; menu ikony „Wstrzymaj Yoinka” / „Wznów Yoinka” i ten sam przełącznik w ustawieniach; wstrzymanie ukrywa pozycje menu na stronach.
**Pułapki:** słuchacz zarejestrowany po `await` nie złapie zdarzenia, które obudziło tło (RZ-03). Znak „&” w tytule pozycji: test na zaznaczeniu „Tom & Jerry”, wynik do HACZYKÓW (PL-09). Stan wstrzymania leży w ustawieniach, nie w zmiennej tła. Stałe etykiety brzmią dokładnie jak w SLOWNIKU.
**Gotowe, gdy:** w teście z wczytanym dodatkiem pozycja istnieje tylko przy zaznaczeniu, po restarcie przeglądarki i po aktualizacji jest dokładnie raz, wstrzymanie ją ukrywa, a zaznaczenie „Tom & Jerry” daje w tytule znak „&”.

Wynik (2026-12-12): Tło z menu „Zgarnij „%s””, dwiema pozycjami w podmenu i wstrzymaniem z menu ikony i z sekcji „Zgarnianie”; droga zdarzeń `src/messages/` z `check:events` w bramce; test w Firefoksie otwiera prawdziwe menu, także po przeładowaniu, włączeniu i aktualizacji (D-0063, D-0064).

---

### P01-K03-E02 · Skrypt zgarnięcia i zamiana na Markdown

**Cel:** zaznaczenie trafia do Yoinka razem z formatowaniem, a nic wykonywalnego ze strony nie przechodzi dalej.
**Zakres:** jednorazowy skrypt wstrzykiwany w chwili zgarnięcia do właściwej ramki (`frameId`, RZ-04, RZ-05): odczyt zaznaczenia ze strukturą, tytułu, języka strony i ładnej nazwy witryny z metadanych; zamiana HTML na Markdown w kontekście dodatku, z obsługą akapitów, nagłówków, pogrubienia, kursywy, przekreślenia, list z zagnieżdżeniem, cytatów, linków (w postaci `[tekst](<adres>)`, FM-04), kodu i tabel, bez obrazków (KONCEPCJA); wycinanie odnośników przypisów w rodzaju `[12]` (opcja, domyślnie włączona); czysty tekst z obciętymi brzegami; rodzaj (słówko do progu z ustawień, domyślnie 3 słowa, albo fragment); kontekst słówka jako zdanie albo zdanie z sąsiednimi (opcja), dzielony przez `Intl.Segmenter` z podziałem na zdania; bezpieczne wyświetlanie Markdowna jako jedyna droga treści do stron dodatku. Biblioteki do zamiany i do wyświetlania wybierasz i zapisujesz w DECYZJACH. Strony testowe w `tests/strony/` z każdą z tych struktur.
**Pułapki:**
- Zaznaczenie wycina kawałki elementów: pół listy daje `<li>` bez `<ul>`, pół tabeli daje komórki bez wiersza. Zamiana musi odtworzyć brakujących rodziców, zanim zacznie tłumaczyć.
- Odnośniki przypisów rozpoznajesz po budowie (indeks górny z samym numerem w nawiasie i linkiem do kotwicy na tej samej stronie), a nie po tekście: „[2020]” w zdaniu to treść, nie przypis.
- Komórka tabeli z kilkoma akapitami nie ma odpowiednika w Markdownie; łączysz je, zamiast wstawiać HTML.
- Blok kodu zawierający potrójne lewe apostrofy potrzebuje dłuższego ogrodzenia.
- Skrypt wstrzykiwany budujesz osobno jako IIFE z jawnym wynikiem dla `executeScript` (WAR-033, sprawdzone w próbie); ustawienia czyta przez `liveSettings()`, jedną kopię na stronę (D-0055).
- Zaznaczenie w polu formularza (`<textarea>`, `<input>`) jest niewidoczne dla odczytu struktury: zapisujesz tekst z danych menu, bez formatowania, ale bez stanu ostrzeżenia, bo strona działa normalnie.
- Skrypt działa w piaskownicy Xray (RZ-05) i zwraca zwykłe dane, bez odwołań do elementów strony.
- Surowy HTML ze strony nigdy nie trafia do stron dodatku (AGENTS); renderer Markdowna ma wyłączony HTML w treści, a test podaje mu fragment ze `<script>`, `onerror` i linkiem `javascript:`.
**Gotowe, gdy:** dla każdej strony testowej z typową strukturą zapisany Markdown zgadza się z oczekiwanym, wycięte są przypisy, a nie liczby w nawiasach, a wyświetlenie wycinka ze złośliwym HTML niczego nie wykonuje.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K03-E03 · Katalog i metadane

**Cel:** każdy wycinek wie, z której strony, rodziny i podstrony pochodzi i prowadzi z powrotem do swojego miejsca.
**Zakres:** adres podstrony bez kotwicy i parametrów śledzących (lista parametrów w jednym miejscu, zaczynając od `utm_…`, `fbclid`, `gclid`); strona jako host, rodzina z listy końcówek domen (Public Suffix List, biblioteka w DECYZJACH, licencja danych MPL 2.0 z wpisem w `AUTORZY.md`, WG-10); widok czytania (`about:reader?url=…`) dostaje stronę z adresu wewnętrznego; pliki lokalne trafiają do grupy „Pliki na dysku”; adresy IP i `localhost` są rodziną same dla siebie; domeny z polskimi znakami wyświetlane w czytelnej postaci, a nie `xn--…` (PL-10); język z deklaracji strony; link do fragmentu `#:~:text=` według RZ-06, z przedrostkiem albo przyrostkiem, gdy tekst występuje na stronie kilka razy.
**Pułapki:** prywatna część listy końcówek domen sprawia, że `nightbossman.github.io` i `ktos.github.io` to dwie osobne rodziny, a nie siostry; to pożądane, bo to różne witryny. Przedrostek `www.` usuwasz z nazwy strony, żeby `www.example.com` i `example.com` nie były dwiema stronami (zapis w DECYZJACH). Link do fragmentu dla długiego tekstu to `start,koniec`, z zakodowanymi `-`, `,` i `&` (RZ-06). Strona bez tytułu i bez deklaracji języka dostaje `null`, a nie zgadywaną wartość (FM-06).
**Gotowe, gdy:** testy jednostkowe pokrywają czyszczenie adresów, rodziny (w tym `github.io`, `co.uk`, IP, plik lokalny, widok czytania) i kodowanie fragmentów, a link z wycinka otwarty na stronie testowej przewija ją do zgarniętego miejsca (TE-10).

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K03-E04 · Zapis, przełącznik i skrót

**Cel:** zgarnięcie zapisuje się atomowo, a ten sam tekst na tej samej podstronie zamienia „Zgarnij” w „Usuń”.
**Zakres:** zgarnięcie w jednej transakcji z wpisem dziennika i podsumowaniem (DN-04, DN-06); klucz przełącznika z tekstu podanego przez Firefoksa w danych menu (DN-03); sprawdzenie w `menus.onShown` przez indeks złożony i zmiana tytułu na `Usuń „%s” z Yoinka` (RZ-04); usunięcie z menu jako zwykłe usunięcie z wpisem `delete`; polecenie skrótu zgarnięcia z domyślnym klawiszem wybranym po sprawdzeniu konfliktów (RZ-07, DECYZJE); skrót na tekście już zgarniętym nie dubluje i nie usuwa (pasek „Już w Yoinku” przychodzi w E05).
**Pułapki:**
- Menu jest już otwarte, gdy tło dopiero sprawdza bazę: jedno zapytanie do indeksu, bez słownika i bez czytania wycinków. Kliknięcie wykonuje to, co pokazywała etykieta (RZ-04).
- Klucz przy zgarnięciu skrótem musi powstać tak samo, jak Firefox podaje tekst w menu; test na stronach testowych porównuje obie drogi, także dla zaznaczeń przez kilka akapitów (DN-03).
- Porównanie jest dokładne: odmiany go nie dotyczą (KONCEPCJA).
- Usunięcie nie zmniejsza liczników (DN-05).
**Gotowe, gdy:** w teście z wczytanym dodatkiem drugie otwarcie menu na tym samym zaznaczeniu pokazuje „Usuń”, na innej podstronie znów „Zgarnij”, zgarnięcie skrótem i menu daje ten sam klucz, a pierwszy pomiar od kliknięcia do zapisu trafia do raportu etapu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K03-E05 · Pasek po zgarnięciu

**Cel:** natychmiastowe potwierdzenie przy zaznaczeniu, z możliwością cofnięcia i dodania notatki.
**Zakres:** pasek wstrzykiwany po udanym zapisie: „Zgarnięto · Cofnij · Dodaj notatkę” (stałe etykiety); „Usunięto · Cofnij” po usunięciu z menu; „Już w Yoinku · Usuń” po skrócie na zgarniętym tekście; „Cofnij” po zgarnięciu to usunięcie (szybka poprawka), a po usunięciu przywrócenie z wpisem `restore` (DN-06); notatka wpisywana w polu na pasku i zapisywana do wycinka; czas wyświetlania w sekcji „Zgarnianie” (domyślnie 5 s, KONCEPCJA, „Ozdoby”).
**Pułapki:** wszystko z WG-08: własne drzewo shadow DOM z resetem stylów, warstwa nad stroną (z `popover`, gdy strona przebija `z-index`), kontrast liczony na najgorsze tło, zawsze jasna Matówka, niezależnie od wyglądu strony. **Pasek nigdy nie zabiera fokusu**, bo właściciel mógł pisać w polu tekstowym; fokus wchodzi na pasek tylko wtedy, gdy właściciel w niego kliknie albo przejdzie klawiszem Tab. Odliczanie staje przy kursorze albo fokusie na pasku, Esc zamyka. Pasek pojawia się dopiero po zapisie, nigdy przed (DZ-01: potwierdzenie nie może kłamać). Krój na stronach: HACZYKI po sprawdzeniu `@font-face` w shadow DOM.
**Gotowe, gdy:** na stronach testowych jasnej, ciemnej, z bardzo dużym pismem i z agresywnymi stylami pasek wygląda tak samo, nie rusza fokusu pola tekstowego, w którym był kursor, a „Cofnij” w obu wariantach zostawia dziennik i liczniki zgodne z DN-06.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K03-E06 · Tryb awaryjny i strony szczególne

**Cel:** zgarnięcie działa wszędzie, gdzie Firefox pozwala dodatkowi cokolwiek zrobić, i nigdy nie zawodzi po cichu.
**Zakres:** wstrzyknięcie, które kończy się błędem (strony `about:`, strony Mozilli objęte ochroną, `view-source:`, przeglądarka PDF), przechodzi w tryb awaryjny: zapis samego tekstu z danych menu, `fallbackCapture`, bez formatowania, kontekstu i linku do fragmentu (KONCEPCJA, RZ-05); stan ostrzeżenia „ostatni zapis przeszedł w tryb awaryjny” i „na tej karcie zapis tylko w trybie awaryjnym” (pamiętany dla karty w `storage.session`); widok czytania i pliki lokalne według E03; cofnięty dostęp do stron: zgarnięcie przez `activeTab`, stan ostrzeżenia (RZ-02).
**Pułapki:** na stronie chronionej **pasek nie może się pojawić**, bo nic nie da się tam wstrzyknąć. Potwierdzenie idzie przez ikonę: plakietka przy problemie (E07) i wskaźnik w okienku z opisem; dźwięk ostrzeżenia dojdzie w K09 (DZ-01). Czy przeglądarka PDF podaje dodatkowi zaznaczony tekst w danych menu, sprawdzasz w praktyce i zapisujesz w HACZYKACH. Błąd wstrzyknięcia nigdy nie kończy się błędem zgarnięcia: zawsze trybem awaryjnym albo jasnym komunikatem.
**Gotowe, gdy:** zgarnięcie w widoku PDF i na stronie `about:` w teście z wczytanym dodatkiem daje wycinek z `fallbackCapture` i stan ostrzeżenia, a zgarnięcie w widoku czytania trafia do strony artykułu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K03-E07 · Okienko, wskaźnik i plakietka

**Cel:** okienko pod ikoną pokazuje liczniki i stan Yoinka.
**Zakres:** okienko 4:3 według KONCEPCJI i wzorca `docs/wzorce/matowka.dc.html`: nazwa z kropką nad „i” jako wskaźnikiem stanu (WG-09), trzy liczniki („Dziś”, „W {miesiącu}”, „Od początku”) z odmienionym rzeczownikiem, przyciski „Otwórz magazyn” (główny) i „Ustawienia”; liczniki z podsumowań, bez czytania dziennika (DN-05); stany wskaźnika, które już mają przyczyny: zielony, szary, żółty (tryb awaryjny, cofnięty dostęp), czerwony (baza, zapis); kolejność ważności z KONCEPCJI; animacja przyrostu liczników z przełącznikiem i plakietka na ikonie z listą „przy problemie / dzisiejsza liczba / brak” (obie to ozdoby, WG-11, WD-05, RZ-08), w nowej sekcji ustawień „Okienko i wskaźnik”; natywny skrót okienka (`_execute_action`, RZ-07); ikony dla jasnego i ciemnego motywu Firefoksa (`theme_icons`).
**Pułapki:** okienko otwiera się w budżecie z KONCEPCJI, a miejsce na liczby jest zarezerwowane od pierwszej klatki (WG-05). Kropka nad „i” niezależna od kroju i powiększenia (WG-09); trójkąt ostrzeżenia wyśrodkowany optycznie (WG-16). Cyfry o stałej szerokości (PL-07). Liczniki są klikalne (WG-06): w tej kategorii wszystkie trzy otwierają magazyn; „Dziś” i „W {miesiącu}” dostaną cel w widoku Dni w K05, a „Od początku” w Statystykach w K10.
**Gotowe, gdy:** okienko w profilu 560×420 i przy piśmie 150% (przewijanie zamiast wypadania za krawędź) zostało obejrzane według WG-15, test symetrii `data-os` przechodzi, a każdy dostępny stan wskaźnika ma zrzut.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K03-E08 · Worek

**Cel:** magazyn z pierwszym widokiem, w którym właściciel czyta zgarnięte wycinki.
**Zakres:** karta magazynu, jedna na raz (RZ-09), z widokiem Worek według KONCEPCJI: wszystkie wycinki od najnowszego, cienka linia między wpisami, nad każdym wiersz informacji (litera albo ikona strony i host, data, godzina, plakietka języka, flaga), treść przez bezpieczne wyświetlanie z E02 z atrybutami `lang` i `dir="auto"` (PL-12); linia „Od ostatniej wizyty”; stronicowanie z zakresem („1–20 z 734”) i przejściem klawiaturą, z liczbą wpisów w ustawieniach (domyślnie 20); zaprojektowany pusty stan, który mówi, jak zgarnąć pierwszy wycinek; zmiany widać od razu, gdy zgarnięcie przyjdzie z innej karty (RZ-09).
**Pułapki:** strona magazynu czyta bazę kursorem i liczy „z 734” z licznika indeksu, nigdy z wczytanej tablicy (WD-08). Wycinek jest tekstem do czytania: pełne tło pod treścią, kolumna 45–75 znaków (WG-15, WG-16), bez przewijanego okienka wewnątrz długiego wycinka. Komponenty wpisu, listy i stronicowania działają w dowolnym pojemniku, bo panel boczny w pętli 2 ich użyje (PETLA-1, „Przygotowania pod pętlę 2”).
**Gotowe, gdy:** pierwsza strona Worka przy skali testowej z generatora otwiera się i została zmierzona, a zrzuty pustego stanu, Worka z danymi skrajnymi (TE-14) i Worka przy 720p zostały obejrzane według WG-15.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K03-E09 · Zamknięcie: Zgarnianie

**Rodzaj:** zamykający
**Cel:** drobne domknięcia, Wielkie Testy kategorii i jej zamknięcie.
**Zakres:** tylko drobne domknięcia; testy scenariuszowe:
- „zgarnięcie słowa z `pl.wikipedia.test` i fragmentu z `en.wikipedia.test`: dwie strony w jednej rodzinie, liczniki rosną o dwa, oba wycinki w Worku z formatowaniem”,
- „ponowne zaznaczenie na tej samej podstronie: »Usuń«; usunięcie: liczniki bez zmian; »Cofnij« na pasku: wycinek wraca z tym samym identyfikatorem”,
- „zgarnięcie po uśpieniu tła (RZ-12) mieści się w budżecie z KONCEPCJI”,
- „zgarnięcie w widoku PDF: tryb awaryjny, żółty stan, plakietka na ikonie”.
**Pułapki:** procedura zamknięcia: PA-01, TE-09, CI-11, WD-09. Pierwszy pełny pomiar budżetów zgarnięcia, okienka i Worka przy skali testowej trafia do podsumowania i do DLUG, jeśli coś przekracza; spłata na Ścinaniu I.
**Gotowe, gdy:** bramka kategorii zielona, podsumowanie i „Co nowego” napisane.

<!-- Wynik (RRRR-MM-DD): … -->
