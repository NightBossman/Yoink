# Słownik: Yoink

Jedno pojęcie to jedna nazwa w interfejsie (po polsku) i jedna nazwa w kodzie (po angielsku). Kierownik czyta ten plik w całości w każdej sesji, więc jest najtańszą ochroną przed czerwonym szwem „ta sama rzecz nazwana inaczej w dwóch kategoriach”.

## Zasady

- **Teksty interfejsu używają dokładnie nazw z kolumny „Nazwa w interfejsie”**, a kod nazw z kolumny „Nazwa w kodzie”.
- **Synonimy są zabronione.** Jeśli pojęcie nazywa się „Wycinek” i `Snippet`, to nigdy „Fragment tekstu”, „Notka”, „Klip”, `Clip` ani `Note`.
- **Znaczenie to jedno zdanie o tym, czym pojęcie jest**, a nie jak działa. Szczegóły działania należą do kodu, a powody do DECYZJI. Słownik, który zaczyna opisywać architekturę, szybko przekracza swój budżet.
- **Nowe pojęcie** dopisujesz na końcu właściwej sekcji, z identyfikatorem etapu w nawiasie, np. `(P01-K04-E02)`. Zanim dopiszesz, sprawdź, czy pojęcie już nie istnieje pod inną nazwą.
- **Zmiana istniejącej nazwy wymaga wpisu w DECYZJACH** i zmiany we wszystkich miejscach naraz, w jednym commicie.
- **Rzeczowniki używane z liczbami** mają w `src/i18n/` wszystkie formy odmiany i oznaczenie, czy są męskoosobowe (PL-01, PL-05).
- **„Strona” znaczy wyłącznie host** (sekcja „Wycinki i katalog”). Stronicowanie list nie używa tego słowa, tylko zakresu w rodzaju „21–40 z 734”.
- **Nazwy w kodzie:** typy i komponenty Svelte w `PascalCase`, zmienne, funkcje i pliki modułów w `camelCase`, stałe w `UPPER_SNAKE_CASE`, nazwy zdarzeń w czasie przeszłym (`ZDARZENIA.md`).
- **Budżet: 24 KB** (ST-25). Gdy słownik go przekracza, dzieli się na części według obszarów dodatku (`SLOWNIK-MAGAZYN.md` itd.), a INDEKS mówi, którą część czytać przy którym etapie. Sekcje „Projekt i proces” oraz „Stałe etykiety” zostają w głównym pliku.

## Projekt i proces

| Nazwa w interfejsie / w dokumentach | Nazwa w kodzie | Znaczenie |
|---|---|---|
| Yoink | `APP_NAME` | Nazwa dodatku, w kodzie wyłącznie jako stała; odmienia się: Yoinka, Yoinkowi, Yoinkiem, w Yoinku. |
| Właściciel | — | Jedyny użytkownik dodatku i jedyny decydent projektu. |
| Pętla | — | Cykl prac opisany plikiem `docs/PETLA-N.md`, zakończony wersją główną. |
| Kategoria | — | Tematyczna grupa etapów w pętli, numerowana od K01 w każdej pętli. |
| Etap | — | Jednostka pracy na jedną sesję, planowana na około 50 minut i wykonywana w całości, o identyfikatorze `PXX-KYY-EZZ`. |
| Warunek odbioru | — | Opisany z perspektywy właściciela warunek ukończenia pętli, `WO-NN`. |
| Kierownik | — | Główny wykonawca projektu, model z rodziny Claude. |
| Pomocnik | — | Model spoza rodziny Claude, wysyłany okresowo do łatania, przeglądów, porządków i optymalizacji. |
| Strażnik repo | `repo-guard` (`tools/repo-guard/`) | Program pilnujący zasad sprawdzalnych maszynowo. |
| Ozdoba | — | Element wizualny lub dźwiękowy niefundamentalny dla działania dodatku; zawsze ma ustawienie. |
| Haczyk | — | Pułapka opisana od strony objawu, `HAK-NNN`. |
| Dług | — | Rzecz świadomie odłożona z terminem spłaty: wydajnościowa `DW-NNN` albo techniczna `DT-NNN`. |
| Przystanek wydajności | — | Kategoria „Ścinanie” spłacająca dług wydajnościowy, co trzy kategorie i na końcu pętli. |
| Odstępstwo | — | Świadome odejście od dokumentacji, wpisane do STATUS i do DECYZJI. |
| Stoper | `docs/STOPER.md`, `scripts/stoper.mjs` | Zapis czasu produkcji: jeden wiersz na etap albo zadanie, z podsumowaniem każdej kategorii (PA-07). |
| Skrzynka | `_skrzynka/` | Folder, do którego właściciel wrzuca sprawy dla kierownika poza sesją; pusty znaczy: nic do załatwienia. |
| Warsztat | `docs/WARSZTAT.md` | Zbiór pułapek procesu produkcji, pisany przez agentów dla agentów: objaw, mylący trop, przyczyna, co zadziałało. |
| Zadanie poboczne | gałąź `poboczne/…` | Samodzielne usprawnienie spoza planu dodatku, proponowane właścicielowi do akceptacji (PA-06). |
| Ogranicznik obciążenia | `scripts/load-limiter.mjs` | Skrypt, przez który idzie każde ciężkie polecenie: niższy priorytet i część rdzeni, żeby właściciel mógł pracować obok (SR-13). |
| Generator danych testowych | `generateLibrary` (`tests/support/generator/`) | Narzędzie testów, które z ziarna tworzy zawsze te same wycinki i fakty, aż po skalę testową. (P01-K02-E04) |
| Galeria komponentów | `tests/galeria/` | Strona testów ze wszystkimi wspólnymi komponentami w ich wariantach, budowana poza paczką dodatku do testów dostępności i zrzutów. (P01-K02-E06) |
| Paczka pomiarowa | `tests/pomiary/browserLoad.ts` | Skrypt pomiarów wykonywany w karcie wczytanego dodatku: wypełnia jego bazę generatorem i mierzy odczyty (WD-09). (P01-K02-E07) |
| Droga zdarzeń | `publish`, `subscribe` (`src/messages/bus.ts`) | Jedyny sposób rozsyłania zdarzeń w części dodatku i między częściami, według zasięgu zdarzenia z `EVENT_REACH`. (P01-K03-E01) |

## Wycinki i katalog

| Nazwa w interfejsie / w dokumentach | Nazwa w kodzie | Znaczenie |
|---|---|---|
| Wycinek | `Snippet` | Zgarnięty tekst razem z jego metadanymi; z liczbami: wycinek, wycinki, wycinków. |
| Słówko | `kind` = `word` | Wycinek o długości do progu słów z ustawień (domyślnie 3 słowa). |
| Fragment | `kind` = `fragment` | Wycinek dłuższy niż próg słówka. |
| Zgarnąć, zgarnięcie | `capture` | Zapisać zaznaczony tekst jako wycinek; to tę czynność liczą liczniki. |
| Usunąć, usunięcie | `deleteSnippet` | Skasować wycinek z magazynu razem z treścią; sam fakt usunięcia trafia do dziennika. |
| Treść sformatowana | `markdown` | Treść wycinka w Markdownie, do wyświetlania i eksportu. |
| Czysty tekst | `plainText` | Treść wycinka bez formatowania, z obciętymi brzegami, do wyszukiwania, statystyk i porównań. |
| Strona | `site` | Host bez `www.` i bez przedrostka wersji mobilnej, np. `pl.wikipedia.org`; podstawowa jednostka katalogu. |
| Podstrona | `pageUrl` | Pełny adres, z którego zgarnięto wycinek, bez kotwicy `#…` i parametrów śledzących. |
| Tytuł podstrony | `pageTitle` | Tytuł karty w chwili zgarnięcia. |
| Rodzina | `siteFamily` | Domena wspólna dla siostrzanych stron według listy końcówek domen, np. `wikipedia.org`. |
| Ładna nazwa witryny | `siteName` | Nazwa witryny z metadanych strony, np. „Wikipedia”, używana tylko do wyświetlania. |
| Dzień | `day` | Data lokalna zgarnięcia, liczona z granicą dnia. |
| Granica dnia | `dayStartHour` | Godzina, o której zaczyna się nowy dzień w katalogu i licznikach (domyślnie 0). |
| Moment zapisu | `savedAt` | Pełny znacznik czasu zgarnięcia ze strefą czasową. |
| Kontekst | `context` | Zdanie, w którym wystąpiło słówko, opcjonalnie z sąsiednimi. |
| Plakietka języka | `lang` | Oznaczenie języka strony przy wycinku, np. PL albo EN. |
| Link do fragmentu | `textFragmentUrl` | Adres z końcówką `#:~:text=…`, który przewija stronę do wycinka i go podświetla. |
| Notatka | `note` | Zdanie właściciela dołączone do wycinka. |
| Do zgłębienia | `toExplore` | Flaga przy wycinku oznaczająca temat do zgłębienia na później. |
| Tryb awaryjny | `fallbackCapture` | Zapis samego tekstu z menu na stronie zablokowanej dla dodatków. |
| Odnośnik przypisu | `referenceMark` | Znacznik w rodzaju `[12]`, wycinany przy zapisie. |
| Pliki na dysku | `localFiles` | Grupa katalogu dla wycinków z plików lokalnych. |
| Pasek po zgarnięciu | `CaptureToast` | Pasek „Zgarnięto · Cofnij · Dodaj notatkę” wysuwany na stronie przy zaznaczeniu. |
| Przełącznik Zgarnij/Usuń | `captureToggle` | Zamiana pozycji menu na „Usuń”, gdy zaznaczony tekst jest już zgarnięty z tej podstrony. |
| Wstrzymanie | `paused` | Stan, w którym Yoink nie pokazuje się w menu kontekstowym i nie podświetla stron. |
| Klucz przełącznika | `toggleKey` | Zaznaczony tekst w postaci podawanej przez Firefoksa w danych menu, po obcięciu brzegów; to on jest porównywany przez przełącznik Zgarnij/Usuń. |
| Moment zmiany | `updatedAt` | Czas ostatniej zmiany notatki albo flagi wycinka; rozstrzyga przy łączeniu kopii. |
| Strefa czasowa | `timeZone` | Nazwa strefy czasowej z chwili zgarnięcia, np. `Europe/Warsaw`. |
| Długość | `charCount` | Liczba znaków czystego tekstu, liczonych jak przez człowieka (grafemy). |
| Ikona strony | `siteIcon` | Ikona strony zapisana przy zgarnięciu, jeśli dało się ją zapisać bez nowego żądania sieciowego. |
| Nie podświetlaj tego | `highlightDisabled` | Wyłączenie podświetlania jednego wycinka. |
| Słowo | `wordUnit` | Jednostka długości tekstu, w której liczy się próg słówka; nie mylić ze słówkiem (`word`). (P01-K02-E02) |
| Przywrócić, przywrócenie | `restoreSnippet` | Powrót usuniętego wycinka przez „Cofnij”, z tym samym identyfikatorem; w dzienniku wpis `restore`. (P01-K02-E04) |
| Pozycje w menu | `menuItems` (`single`, `split`) | Ustawienie: jedna pozycja „Zgarnij „{tekst}”” albo dwie, „Zgarnij słówko” i „Zgarnij fragment”, które Firefox zbiera w podmenu „Yoink”. (P01-K03-E01) |

## Magazyn

| Nazwa w interfejsie / w dokumentach | Nazwa w kodzie | Znaczenie |
|---|---|---|
| Magazyn | `Library` | Karta dodatku z wszystkimi wycinkami i trzema widokami. |
| Worek | `BagView` | Widok wszystkich wycinków jeden pod drugim, od najnowszego. |
| Strony | `SitesView` | Widok wycinków pogrupowanych według strony. |
| Dni | `DaysView` | Widok wycinków pogrupowanych według dnia. |
| Znacznik nowości | `newBadge` | Liczba wycinków strony przybyłych od ostatniego wejścia w nią. |
| Ostatnie wejście | `siteLastVisit` | Moment ostatniego wejścia w stronę w magazynie; gasi znacznik nowości. |
| Od ostatniej wizyty | `sinceLastVisit` | Linia w Worku oddzielająca wpisy nowe od starych. |
| Szczegóły wycinka | `SnippetDetails` | Rozwinięcie wpisu z pełnym adresem, godziną, kontekstem, notatką i linkiem do fragmentu. |
| Zakres stronicowania | `pageRange` | Napis w rodzaju „21–40 z 734”, używany zamiast numeru strony. |

## Okienko, stan i dźwięk

| Nazwa w interfejsie / w dokumentach | Nazwa w kodzie | Znaczenie |
|---|---|---|
| Okienko | `Popup` | Okno 4:3 pod ikoną Yoinka na pasku narzędzi, z licznikami i zaproszeniami. |
| Licznik | `counter` | Liczba zgarnięć w okresie (Dziś, W miesiącu, Od początku), liczona z dziennika. |
| Wskaźnik stanu | `StatusLamp` | Kropka nad „i” w nazwie Yoink, pokazująca stan dodatku kolorem i kształtem. |
| Stan | `status` (`ok`, `paused`, `warning`, `error`, `info`) | Jeden z pięciu stanów: Działa, Wstrzymany, Ostrzeżenie, Nie działa, Informacja. |
| Diagnostyka | `Diagnostics` | Sekcja ustawień z samosprawdzeniem i listą problemów z naprawą. |
| Samosprawdzenie | `selfCheck` | Automatyczny test bazy, menu i uprawnień. |
| Plakietka na ikonie | `actionBadge` | Mały znak na ikonie Yoinka na pasku narzędzi. |
| Dźwięk | `sound` (`capture`, `delete`, `warning`, `error`) | Jeden z czterech sygnałów dźwiękowych. |
| Charakter dźwięków | `soundSet` (`glass`, `bubble`, `wood`) | Szkło, Bąbel albo Drewno. |
| Zestaw dźwięków | `soundProfile` (`silent`, `problemsOnly`, `full`) | Cisza, Tylko problemy albo Pełne. |
| Preset charakteru | `stylePreset` (`minimal`, `authorVision`, `balance`) | Minimalizm, Wizja autora albo Balans. |
| Co nowego | `WhatsNew` | Widok zmian po aktualizacji. |
| Ustawienia | `Settings` | Karta dodatku z sekcjami ustawień, otwierana z okienka i z panelu dodatków Firefoksa (P01-K01-E02). |
| Sekcja ustawień | `SettingsSection` | Nazwana część karty ustawień z własnym „Przywróć domyślne”, np. Zgarnianie albo Magazyn. (P01-K02-E05) |
| Wartości domyślne | `DEFAULT_SETTINGS` | Wartości, z którymi startuje każde ustawienie, zapisane w jednym pliku `src/data/settings/defaults.ts`. (P01-K02-E05) |
| Wersja ustawień | `SETTINGS_VERSION` (`settingsVersion` w storage i w kopii) | Numer kształtu ustawień, równy liczbie kroków migracji ustawień plus jeden. (P01-K02-E05) |
| Żywa kopia ustawień | `LiveSettings` | Bieżące ustawienia jednej części dodatku, odświeżane przy każdej zmianie, z zapisami czekającymi na potwierdzenie. (P01-K02-E05) |
| Ogranicz ruch | `reduceMotion` | Ustawienie ozdoby „Przejścia i animacje interfejsu”: przesunięcia i powiększenia zamieniają się w przenikanie. (P01-K02-E06) |
| Przełącznik widoków | `ViewSwitcher` | Rząd zakładek, z których jedna jest wybrana, np. sekcje karty ustawień albo Worek, Strony i Dni. (P01-K02-E06) |
| O dodatku | `AboutSection` | Sekcja ustawień z wersją, autorami zasobów z zewnątrz i tekstami licencji. (P01-K02-E06) |
| Teksty licencji | `licencje.txt` | Plik w paczce dodatku z notami o prawach autorskich i pełnymi tekstami licencji wszystkiego, co w niej jest. (P01-K02-E06) |

## Eksport, kopie i dane

| Nazwa w interfejsie / w dokumentach | Nazwa w kodzie | Znaczenie |
|---|---|---|
| Eksport | `export` | Plik TXT, MD albo JSON do czytania; nigdy niczego nie przywraca. |
| Układ eksportu | `exportLayout` (`bySite`, `byDay`, `chronological`) | Sposób grupowania wycinków w pliku eksportu. |
| Przypis | `footnote` | Cyfra w indeksie górnym w TXT, z adresem linku pod wycinkiem. |
| Kopia magazynu | `libraryBackup` | Kompletny plik z wycinkami, służący do odtworzenia. |
| Kopia ustawień i statystyk | `settingsBackup` | Kompletny plik z ustawieniami, dziennikiem i stanem widoków, służący do odtworzenia. |
| Import | `restore` | Wczytanie kopii w trybie Połącz albo Zastąp. |
| Połącz, Zastąp | `restoreMode` (`merge`, `replace`) | Dołączenie kopii bez duplikatów albo zastąpienie bieżącego stanu. |
| Automatyczna kopia | `autoBackup` | Kopia zapisywana co kilka dni do `Pobrane/Yoink`, z rotacją. |
| Dziennik | `journal` | Zapis faktów (zgarnięć i usunięć), do którego się wyłącznie dopisuje, bez treści wycinków. |
| Wpis dziennika | `JournalEntry` | Jeden fakt w dzienniku: rodzaj (`capture`, `delete` albo `restore`, czyli przywrócenie przez „Cofnij”), czas, strona, długość, rodzaj wycinka i język. |
| Przybliżone statystyki | `reconstructedStats` | Statystyki odtworzone z dat wycinków po imporcie samego magazynu, oznaczone jako przybliżone. |
| Baza | `YoinkDatabase` (nazwa `yoink`) | Baza IndexedDB dodatku z wycinkami, dziennikiem, podsumowaniami, stanem widoków i danymi wewnętrznymi. (P01-K02-E03) |
| Wersja bazy | `SCHEMA_VERSION` | Numer schematu bazy, równy liczbie kroków migracji. (P01-K02-E03) |
| Migracja bazy | `MigrationStep` | Krok, który przenosi bazę z jednej wersji do następnej w transakcji zmiany wersji. (P01-K02-E03) |
| Problem z danymi | `DataProblem` | Błąd bazy zamieniony na rodzaj z opisem dla wskaźnika stanu i diagnostyki. (P01-K02-E03) |
| Podsumowanie dnia | `DailySummaryRecord` (magazyn `dailySummaries`) | Liczby zgarnięć, usunięć i przywróceń jednego dnia z sumą znaków, w grupach według strony, rodzaju i języka. (P01-K02-E04) |
| Suma „Od początku” | `allTime` (w `meta`) | Liczby wszystkich faktów od początku, aktualizowane razem z podsumowaniem dnia. (P01-K02-E04) |
| Przebudowa podsumowań | `continueRebuild` | Policzenie podsumowań od nowa z dziennika, w paczkach, ze wznowieniem po przerwie. (P01-K02-E04) |
| Przeliczenie dni | `changeDayStartHour` | Ponowne wyliczenie dnia wycinków i wpisów dziennika po zmianie granicy dnia, zakończone przebudową podsumowań. (P01-K02-E04) |

## Odmiany i podświetlanie

| Nazwa w interfejsie / w dokumentach | Nazwa w kodzie | Znaczenie |
|---|---|---|
| Odmiany | `inflections` | Rozpoznawanie odmienionych form słów. |
| Tryb dopasowania | `matchMode` (`exact`, `dictionary`, `dictionaryGuess`) | Dokładne, Odmiany ze słownika albo Odmiany i zgadywanie nieznanych słów. |
| Formy | `wordForms` | Wszystkie odmienione postacie słów wycinka, rozwinięte przy zapisie. |
| Słownik odmian | `inflectionDictionary` | Słownik PoliMorf przerobiony przy budowaniu na zwarty automat. |
| Podświetlenie | `highlight` | Pas zakreślacza nałożony na zgarnięty fragment na stronie. |
| Strona-źródło | `sourceSite` | Strona, z której zgarnięto co najmniej jeden wycinek; tylko na niej działa podświetlanie. |
| Dymek | `HighlightTooltip` | Okienko nad podświetleniem z datą zgarnięcia i linkiem do magazynu. |

## Statystyki

| Nazwa w interfejsie / w dokumentach | Nazwa w kodzie | Znaczenie |
|---|---|---|
| Statystyki | `Stats` | Zakładka ustawień z rozbudowanymi statystykami z dziennika. |
| Pasek filtrów | `statsFilters` | Filtry okresu, strony, rodzaju i języka, działające na wszystkie działy. |
| Filtrowanie krzyżowe | `crossFilter` | Ustawianie filtra kliknięciem elementu dowolnego wykresu. |
| Dział | `statsSection` | Jedna z dziesięciu części statystyk. |
| Seria | `streak` | Liczba kolejnych dni z co najmniej jednym zgarnięciem. |
| Kamień milowy | `milestone` | Okrągłe zgarnięcie (1., 10., 100., 1000.) zapamiętane z datą. |
| Powracające słowo | `recurringWord` | Słówko zgarnięte z co najmniej dwóch różnych stron, z uwzględnieniem odmian. |
| Szybka poprawka | `quickUndo` | Usunięcie w ciągu minuty od zgarnięcia. |
| Strona znormalizowana | `NORMALIZED_PAGE_CHARS` | Jednostka objętości: 1800 znaków ze spacjami. |
| Arkusz wydawniczy | `PUBLISHING_SHEET_CHARS` | Jednostka objętości: 40 000 znaków. |

## Określenia robocze

Potoczne określenia i metafory z rozmów z właścicielem, które pojawiają się w dokumentacji. Pomagają zrozumieć intencję, ale nie trafiają do produktu (PL-13).

| Określenie robocze | Znaczenie | W produkcie |
|---|---|---|
| Śmietnisko | Widok, w którym wszystkie wycinki leżą razem, jeden pod drugim | Worek |
| Kropka diagnostyczna | Wskaźnik stanu dodatku w nazwie Yoink | wskaźnik stanu |
| All time | Licznik od początku używania | Od początku |
| Yoinknąć | Zgarnąć zaznaczony tekst | zgarnąć |
| Mazak od linijki | Pas podświetlenia o równych krawędziach | podświetlenie |
| Pyknięcia | Krótkie dźwięki interfejsu | dźwięki |
| Bajer | Element dla przyjemności, a nie dla działania | ozdoba |
| Wpis w glosariuszu po pokonaniu bestii | Znacznik, który świeci, dopóki się w coś nie wejdzie | znacznik nowości |
| Zaproszenie do ustawień i magazynu | Przyciski w okienku | Otwórz magazyn, Ustawienia |

## Stałe etykiety

Te napisy mają brzmieć dokładnie tak w każdym miejscu interfejsu.

| Etykieta | Gdzie |
|---|---|
| Zgarnij „{tekst}” | menu kontekstowe |
| Zgarnij słówko, Zgarnij fragment | menu kontekstowe przy opcji dwóch pozycji |
| Usuń „{tekst}” z Yoinka | menu kontekstowe (przełącznik Zgarnij/Usuń) |
| Wstrzymaj Yoinka, Wznów Yoinka | menu ikony, ustawienia |
| Zgarnięto | pasek po zgarnięciu |
| Usunięto | pasek po usunięciu |
| Cofnij | pasek po zgarnięciu, pasek po usunięciu |
| Dodaj notatkę | pasek po zgarnięciu, szczegóły wycinka |
| Otwórz magazyn | okienko |
| Ustawienia | okienko |
| Dziś, W {miesiącu}, Od początku | okienko |
| Magazyn | tytuł karty magazynu |
| Worek, Strony, Dni | przełącznik widoków magazynu |
| Od ostatniej wizyty | Worek |
| Do zgłębienia | flaga przy wycinku |
| W kontekście: | szczegóły słówka |
| Zgarnięte {data} · Otwórz w magazynie | dymek podświetlenia |
| Pliki na dysku | katalog |
| Co nowego | widok po aktualizacji, ustawienia |
| Przywróć domyślne | każda sekcja ustawień |
| Sprawdź teraz | diagnostyka |
| Zrób obie | kopie |
| Połącz, Zastąp | import kopii |
