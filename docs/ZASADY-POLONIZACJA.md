# Zasady: polonizacja

Yoink jest w pełni po polsku od pierwszego etapu. Identyfikatory `PL-NN` pozwalają opisom etapów wskazywać konkretne punkty.

## PL-01 Gdzie żyją teksty

- **Wszystkie teksty dla właściciela** leżą w `src/i18n/`. Żaden komponent nie zawiera tekstu wpisanego na sztywno.
- **Teksty, które pokazuje sam Firefox**, też są po polsku i też mają jedno źródło: opis dodatku, podpowiedź ikony na pasku, pozycje menu, opisy skrótów w menedżerze skrótów Firefoksa. Jeśli trafiają do manifestu albo do `_locales/pl/messages.json`, build bierze je z `src/i18n/`, a nie z drugiej, ręcznie prowadzonej kopii.
- **Nazwy pojęć** pochodzą ze `docs/SLOWNIK.md`, bez synonimów. Jeśli w interfejsie pojawia się nowe pojęcie, najpierw trafia do słownika.
- **Każdy rzeczownik używany z liczbami** ma w `src/i18n/` zapisane wszystkie potrzebne formy jawnie: sześć przypadków (bez wołacza) w liczbie pojedynczej i mnogiej oraz oznaczenie, czy jest męskoosobowy (PL-05).

## PL-02 Odmiana: tylko jawne formy, nigdy reguły

**Zakaz bezwzględny: formy odmiany generowane regułami.** Agent, który odmienia słowa regułą („dodaj -ów”), robi błędy, których nikt nie wyłapie, bo każda zła forma osobno wygląda wiarygodnie. Polszczyzna jest pełna wyjątków nawet w miejscach, które wyglądają na regularne: „dzień” ma w liczbie mnogiej „dni”, a nie „dnie”, a „tysiąc” w dopełniaczu liczby mnogiej „tysięcy”.

Kod Yoinka tylko **wybiera**, której z jawnie zapisanych form użyć (PL-04). Nigdy jej nie tworzy.

Dotyczy to także nazwy dodatku. „Yoink” odmienia się jak zwykły rzeczownik: Yoinka, Yoinkowi, Yoinka (biernik, jak w „Wstrzymaj Yoinka”), Yoinkiem, Yoinku. Formy leżą jawnie obok stałej `APP_NAME`, a teksty biorą właściwą formę, zamiast doklejać końcówki.

To nie to samo co słownik odmian PoliMorf. PoliMorf rozpoznaje formy słów w **treści wycinków**, żeby podświetlanie i wyszukiwanie znajdowały „palimpsestu” po zgarnięciu „palimpsestu” (KONCEPCJA, „Odmiany”). Teksty interfejsu Yoinka nigdy nie biorą form z PoliMorfa: mają własne, jawnie zapisane i sprawdzone.

## PL-03 Duże liczby

- **Liczby w Yoinku są małe** w porównaniu z grami: liczniki dochodzą do setek tysięcy, a największe wartości to liczby znaków w statystykach (miliony). Pokazujesz je w pełnym zapisie z polskim grupowaniem cyfr (PL-07).
- **Skróty tylko tam, gdzie brak miejsca** (np. bardzo duża liczba w liczniku okienka). Polszczyzna ma ustalone skróty dla tysiąca, miliona i miliarda: „tys.” z kropką oraz „mln” i „mld” bez kropki. Skrót kończący się ostatnią literą pełnego słowa nie dostaje kropki (milio**n**, miliar**d**), a kończący się wcześniej dostaje (**tys**iąc). Nigdy „k”, „M” ani „1.2M”.
- **Polska stosuje długą skalę**, a angielski krótką: angielskie „billion” (10⁹) to polski **miliard**, a polski **bilion** (10¹²) to angielskie „trillion”. Nazw nie wyprowadzasz z angielskich.
- **Formy nazw** bierzesz z `src/i18n/number-names.ts` (gotowy plik z paczki ze wszystkimi formami jawnie). Yoink potrzebuje z niego najwyżej tysiąca, miliona i miliarda.

## PL-04 Wybór formy

Formę rzeczownika przy liczbie wybierasz z dwóch rzeczy: przypadku, którego wymaga zdanie, i kategorii liczby z `Intl.PluralRules('pl')`, która zwraca dokładnie cztery kategorie:

| Kategoria | Liczby | Mianownik i biernik | Pozostałe przypadki |
|---|---|---|---|
| `one` | 1 | lp, ten przypadek: „1 wycinek” | lp, ten przypadek: „z 1 wycinkiem” |
| `few` | 2–4, 22–24, 32–34… (bez 12–14) | lm, mianownik: „3 wycinki” | lm, ten przypadek: „z 3 wycinkami” |
| `many` | 0, 5–21, 25–31… | lm, **dopełniacz**: „5 wycinków” | lm, ten przypadek: „z 5 wycinkami” |
| `other` | ułamki | lp, **dopełniacz**: „1,5 strony” | lp, dopełniacz: „z 1,5 strony” |

Dwie pułapki:

- **12, 13 i 14 to `many`**, mimo że kończą się na 2, 3 i 4: „22 wycinki”, ale „12 wycinków”. Reguła „końcówka 2–4” bez wyjątku dla nastek to najczęstszy błąd w polskich licznikach.
- **Ułamek zawsze łączy się z dopełniaczem liczby pojedynczej**, w każdym przypadku: „1,5 strony”, „brakuje 2,5 strony”, „z 0,3 arkusza”. W Yoinku ułamki pojawiają się w statystykach (strony znormalizowane, arkusze wydawnicze).

Między liczbą a rzeczownikiem stoi spacja nierozdzielająca (U+00A0), żeby „142” i „wycinki” nigdy nie trafiły do dwóch różnych linii.

## PL-05 Rzeczowniki z liczbami

- **Ta sama tabela z PL-04 obowiązuje dla każdego rzeczownika** liczonego w Yoinku. Minimalny zestaw w `src/i18n/`: wycinek, słówko, fragment, strona, rodzina, dzień (1 dzień, 2 dni, 5 dni), znak, słowo, wpis, kopia (1 kopia, 2 kopie, 5 kopii), plik, notatka, strona znormalizowana, arkusz wydawniczy.
- **Wyrażenia z przymiotnikiem zapisujesz w całości**, a nie składasz z rzeczownika i przymiotnika: „2 strony znormalizowane”, „5 stron znormalizowanych”, „1,5 strony znormalizowanej”; „2 arkusze wydawnicze”, „5 arkuszy wydawniczych”, „0,3 arkusza wydawniczego”. Przymiotnik ma własną odmianę i składanie go regułą to dokładnie ten błąd, którego zakazuje PL-02.
- **Rzeczowniki męskoosobowe** (ludzie płci męskiej lub grupy mieszane) mają w mianowniku przy liczbach od 2 wzwyż dopełniacz liczby mnogiej: „3 autorów”, a nie „3 autorzy”. W Yoinku prawie ich nie ma, ale słownik i tak je oznacza.
- **Zgoda czasownika z liczebnikiem to pułapka.** „Przybyło 5 wycinków”, ale „przybyły 2 wycinki”. Najprościej jej unikać przez formy bezosobowe, które nie zależą od liczby ani rodzaju: „Zgarnięto 3 wycinki”, „Usunięto 5 wycinków”, „Zaimportowano 734 wycinki”.

## PL-06 Miesiące, dni i pora

- **Miejscownik miesięcy** (licznik „W {miesiącu}”) to jawna tablica, bo `Intl` go nie podaje: w styczniu, w lutym, w marcu, w kwietniu, w maju, w czerwcu, w lipcu, w sierpniu, **we** wrześniu, w październiku, w listopadzie, w grudniu. „We” stoi przed „wrześniu”, bo dwa „w” obok siebie trudno wymówić; ta sama zasada daje „we wtorek” i „we Wrocławiu”.
- **Dni tygodnia z przyimkiem** (statystyki, np. najaktywniejszy dzień) też z tablicy: w poniedziałek, **we** wtorek, w środę, w czwartek, w piątek, w sobotę, w niedzielę.
- **Dopełniacz miesiąca w dacie** („7 grudnia”) daje `Intl.DateTimeFormat('pl-PL')` sam, gdy formatuje dzień razem z miesiącem. Sama nazwa miesiąca bez dnia to mianownik („grudzień”). Nie składasz dat ręcznie z nazw.
- **Nagłówki dni w magazynie:** „Dziś”, „Wczoraj”, a dalej pełne daty z dniem tygodnia (KONCEPCJA): „środa, 3 grudnia”, a rok dopisany wtedy, gdy różni się od bieżącego.
- **Noc po północy przy przesuniętej granicy dnia:** szczegóły wpisu pokazują prawdziwy czas w postaci „01:30, w nocy z 6 na 7 grudnia” (KONCEPCJA, „Czas”). Dni w tym zwrocie to liczby, a miesiąc w dopełniaczu, z tablicy albo z `Intl`; przełom miesiąca ma własną postać („w nocy z 30 listopada na 1 grudnia”) i własny test.

## PL-07 Formatowanie liczb, dat i czasu

- **Liczby przez `Intl.NumberFormat('pl-PL')`**: przecinek dziesiętny, spacja jako separator tysięcy. Polska lokalizacja nie grupuje cyfr w liczbach czterocyfrowych: 1234 wyświetla się jako „1234”, a 12 345 jako „12 345”. To reguła z bazy CLDR, z której korzystają przeglądarki, i jest zgodna z polską normą typograficzną. Licznik przechodzący przez 10 000 zyskuje spację i to nie jest błąd.
- **Separator tysięcy to spacja nierozdzielająca**, a nie zwykła. Test, który porównuje wynik z napisem „12 345” wpisanym zwykłą spacją, nie przejdzie, choć na ekranie oba wyglądają tak samo; w testach wpisujesz znak jawnie (`\u00A0`) albo porównujesz z wynikiem `Intl`.
- **Cyfry o stałej szerokości** w licznikach (`font-variant-numeric: tabular-nums`).
- **Daty i godziny przez `Intl.DateTimeFormat('pl-PL')`**, zegar 24-godzinny, godzina z zerem wiodącym („01:30”).
- **Jednostki** po spacji nierozdzielającej: „5 s”, „30 dni”.

## PL-08 Zwracanie się do właściciela

- **Formy bezosobowe przede wszystkim**: „Zgarnięto”, „Usunięto”, „Zrobiono kopię”, „Nie udało się zapisać wycinka”. Nie zależą od rodzaju ani liczby i brzmią naturalnie w komunikatach narzędzia.
- **Gdy forma osobowa jest nieunikniona, męska**, bo dodatek jest robiony dla właściciela. Teksty zależne od rodzaju i tak oznaczasz w słowniku, żeby dodanie wariantów było później mechaniczne.
- **„Ty”, „twój” małą literą**, chyba że KONCEPCJA ustala inaczej. Wielka litera to forma grzecznościowa z listów, a nie z interfejsu.

## PL-09 Typografia i styl

- **Wielka litera tylko na początku**, nie w każdym wyrazie: „Eksport i kopie”, a nie „Eksport I Kopie”. Wielkie litery w każdym słowie tytułu to angielski zwyczaj, który agenci przenoszą odruchowo.
- **Polskie cudzysłowy** „…” (a wewnątrz »…«), półpauza ze spacjami jako myślnik ( – ), wielokropek jako jeden znak (…). Menu kontekstowe to także tekst: *Zgarnij „palimpsest”*, nie *Zgarnij "palimpsest"*.
- **Znak „&” w pozycjach menu.** Firefox traktuje „&” w nazwie pozycji menu jako oznaczenie klawisza skrótu: pokazuje kolejną literę podkreśloną i zjada sam znak, a „&&” wyświetla jako jeden „&”. Każdy tekst wstawiany do nazwy pozycji przez kod ma więc każdy „&” podwojony. Czy Firefox robi to sam z tekstem wstawianym przez `%s`, sprawdzasz w praktyce na zaznaczeniu „Tom & Jerry” i zapisujesz w HACZYKACH.
- **Przyciski i polecenia w trybie rozkazującym**: „Zgarnij”, „Usuń”, „Cofnij”, „Zrób kopię teraz”, „Sprawdź teraz”.
- **Bez angielskich wtrąceń**, poza powszechnie przyjętymi w polszczyźnie (np. „OK”).
- **Nazwy obce odmieniasz po polsku, według słowników:** Firefox, Firefoksa, w Firefoksie (a nie „Firefoxa”: w odmianie „x” zamienia się na „ks”, jak w „Linux, Linuksa”). Nazwy elementów Firefoksa (menedżer skrótów, panel dodatków, menu) piszesz dokładnie tak, jak brzmią w polskiej wersji Firefoksa, sprawdzone, a nie przetłumaczone z angielskiego.
- **Polskie teksty są zwykle wyraźnie dłuższe od angielskich odpowiedników.** Interfejs nie może zakładać krótkich etykiet: przyciski nie mają sztywnej szerokości ucinającej słowa, a długie słowa mogą być dzielone (`hyphens: auto`). Dzielenie wyrazów i czytniki ekranu wymagają `<html lang="pl">` na każdej stronie dodatku.

## PL-10 Sortowanie i wyszukiwanie

- **Alfabetycznie przez `Intl.Collator('pl')`.** Zwykłe sortowanie JavaScriptu porównuje kody znaków, więc „łódź.pl” wylądowałaby za „zielone.pl”, po wszystkich literach bez ogonków. Strony sortujesz po nazwie wyświetlanej (domeny z polskimi znakami w postaci czytelnej, a nie zakodowanej `xn--…`).
- **Wyszukiwanie ignoruje wielkość liter.** Ignorowanie polskich znaków („zrodlo” znajduje „źródło”) to opcja „Szukaj bez polskich znaków”, domyślnie włączona; po jej wyłączeniu wyszukiwanie rozróżnia „kat” i „kąt”.
- **Pułapka „ł”.** Popularny sposób usuwania znaków diakrytycznych, czyli rozłożenie tekstu do postaci NFD i wyrzucenie znaków łączących, zamienia „ą” na „a”, ale „ł” zostawia bez zmian, bo w Unicode „ł” nie jest literą „l” z doklejoną kreską, tylko osobną literą. Mapę „ł” → „l” (i „Ł” → „L”) dopisujesz jawnie, a test sprawdza, że „lodz” znajduje „Łódź”.

## PL-11 Fonty

Każdy font musi mieć polskie znaki (zestaw latin-ext). Sprawdzasz to przed wyborem, a nie po. Font bez „ł” i „ą” wyświetli te litery w zupełnie innym, systemowym kroju. Szczegóły: `docs/ZASADY-WYGLAD.md`.

## PL-12 Treść wycinków to nie interfejs

Zasady tego pliku dotyczą tekstów Yoinka, a nie treści zgarniętej ze stron.

- **Wycinek zostaje taki, jaki był na stronie.** Yoink nie poprawia w nim cudzysłowów, myślników ani wielkich liter, nie tłumaczy go i nie zmienia pisowni. Jedyne zmiany to te z KONCEPCJI: obcięcie białych znaków z brzegów, wycięcie odnośników przypisów i zamiana struktury na Markdown.
- **Treść wycinka ma swój język.** Element z treścią dostaje atrybut `lang` z języka strony (ten sam, który pokazuje plakietka „PL”, „EN”), żeby dzielenie wyrazów i czytniki ekranu traktowały angielski fragment jak angielski. Strona bez deklaracji języka daje treść bez `lang`, a nie z „pl”.
- **Kierunek pisma:** treść wycinka ma `dir="auto"`, żeby fragment po arabsku czy hebrajsku układał się od prawej do lewej, nie rozbijając układu wpisu.
- **Wiersz informacji nad wycinkiem jest już interfejsem:** strona, data i godzina idą według zasad tego pliku.

## PL-13 Słownictwo produktu

Właściciel opisuje pomysły porównaniami, metaforami i potocznymi określeniami, bo tak najlepiej pokazuje, o co mu chodzi („śmietnisko”, „kropka diagnostyczna”, „wpis w glosariuszu po pokonaniu bestii”). W dokumentacji takie określenia oddają intencję, a nie słownictwo dodatku.

- **W produkcie końcowym** (teksty dodatku, README, podręcznik, widok „Co nowego”, notatki wydań) używasz słów zrozumiałych bez kontekstu: nikt nie powinien musieć sprawdzać w wyszukiwarce, co znaczą. Określenia robocze ze SLOWNIKA (sekcja „Określenia robocze”) zamieniasz na słowa z kolumny „W produkcie”: „śmietnisko” to Worek, „kropka diagnostyczna” to wskaźnik stanu.
- **Bez języka korporacyjnego.** Wyjątek to sekcje licencji i praw autorskich.

| Zamiast | Piszesz |
|---|---|
| dedykowany przycisk | osobny przycisk, przycisk do… |
| zaimplementowano funkcjonalność | dodano funkcję |
| w celu optymalizacji | żeby przyspieszyć |
| kluczowa wartość dodana | najważniejsza zaleta |
| dokonano archiwizacji danych | zrobiono kopię |

- **Nazwy własne** (`APP_NAME`, nazwy widoków, presetów i charakterów dźwięku) mogą być polskie albo angielskie. Liczą się trzy rzeczy: czytelność, brak potrzeby sprawdzania znaczenia i brak znaków diakrytycznych w nazwach technicznych. Nazwa dodatku to Yoink (z angielskiego potocznego „capnąć, zgarnąć”, wymawiane mniej więcej „jojnk”).
- **Proponując nazwę angielską**, najpierw wyjaśniasz, co znaczy i jak się ją wymawia: właściciel zna angielski na poziomie średnio zaawansowanym i może nie kojarzyć słowa, które wcale nie jest rzadkie.
