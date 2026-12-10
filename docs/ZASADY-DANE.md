# Zasady: dane

Baza wycinków, dziennik, podsumowania, ustawienia, kopie i migracje. To najbardziej newralgiczna część Yoinka: utrata wycinków to najgorszy błąd, jaki dodatek może mieć (TE-02). Identyfikatory `DN-NN` pozwalają opisom etapów wskazywać konkretne punkty. Formaty plików (eksport i obie kopie) opisuje znak po znaku `docs/FORMATY.md`; ten plik mówi, jak dane żyją w środku.

## DN-01 Warstwa danych

- **Tylko `src/data/` dotyka IndexedDB** (AGENTS, twarde reguły), przez bibliotekę `idb`. Reszta kodu woła funkcje warstwy danych o nazwach z SLOWNIKA (`capture`, `deleteSnippet`, `restore`…), a nie robi transakcji sama.
- **Tylko konteksty dodatku** (tło i strony dodatku) otwierają bazę. Skrypt na stronie prosi tło wiadomością, bo jego IndexedDB to baza strony (RZ-03).
- **Baza jest trwała** dzięki uprawnieniu `unlimitedStorage` (decyzja właściciela, KONCEPCJA): Firefox nie skasuje jej przy braku miejsca na dysku. Znika tylko przy odinstalowaniu dodatku albo „Odśwież Firefoksa”, dlatego kopie są w P1 od początku (DN-08).
- **Jedna nazwa bazy** (`yoink`) i numer wersji bazy równy wersji schematu (DN-09).
- **Zmiana wersji bazy w innej karcie:** każde połączenie obsługuje zdarzenie `versionchange` i zamyka się, a otwierana karta obsługuje `blocked` komunikatem, zamiast wisieć. Bez tego stara karta magazynu potrafi zablokować migrację po aktualizacji.

## DN-02 Magazyny w bazie

| Magazyn | Co trzyma | Uwagi |
|---|---|---|
| `snippets` | wycinki (DN-03) | indeksy: `savedAt`, `day`, `site`, `siteFamily`, `lang`, `kind`, `toExplore`, złożony `[pageUrl, toggleKey]` dla przełącznika, wielowartościowy (`multiEntry`) `wordForms` dla wyszukiwania i podświetleń |
| `journal` | wpisy dziennika (DN-04) | tylko dopisywanie; indeksy: `at`, `day`, `snippetId` |
| `dailySummaries` | podsumowania dzienne (DN-05) | klucz `day`; zawsze odtwarzalne z dziennika |
| `viewState` | stan widoków: ostatni widok magazynu, znaczniki nowości (moment ostatniego wejścia w każdą stronę), linia „Od ostatniej wizyty” | wchodzi do kopii ustawień |
| `meta` | wersja schematu danych, moment ostatniej kopii magazynu, stan przerwanych przebudów | wewnętrzne |

**Ustawienia nie leżą w IndexedDB**, tylko w `browser.storage.local` (DN-10), bo potrzebują ich wszystkie części dodatku, łącznie ze skryptem na stronie, a `storage` powiadamia każdą z nich o zmianie.

## DN-03 Wycinek

Pola mają nazwy z SLOWNIKA; nowe pole najpierw trafia do słownika.

- **Tożsamość:** `id` (UUID z `crypto.randomUUID()`, w testach podstawiany, TE-06), `kind` (`word` albo `fragment`).
- **Treść:** `markdown` (treść sformatowana) i `plainText` (czysty tekst, z obciętymi brzegami), `context` (dla słówek), `charCount`.
- **Klucz przełącznika (`toggleKey`):** zaznaczony tekst w postaci, w jakiej Firefox podaje go w danych menu, po obcięciu brzegów. Przełącznik porównuje go z tym, co Firefox poda przy następnym otwarciu menu, czyli porównuje tekst z tego samego źródła, co do znaku (KONCEPCJA). Nie porównujesz z `plainText` odczytanym ze struktury strony: ten sam fragment może tam mieć inne białe znaki między akapitami i przełącznik przestałby działać. Przy zgarnięciu skrótem klucz powstaje z zaznaczenia odczytanego tak samo, jak robi to Firefox dla menu, a test na stronach testowych sprawdza, że obie drogi dają ten sam klucz.
- **Miejsce:** `site`, `siteFamily`, `siteName`, `pageUrl`, `pageTitle`, `lang`, `textFragmentUrl`, ikona strony (jeśli zapisana bez nowego żądania sieciowego, WG-09), `fallbackCapture`.
- **Czas:** `savedAt` (DN-11), `day`, `updatedAt` (ostatnia zmiana notatki albo flagi, rozstrzyga przy łączeniu kopii).
- **Od właściciela:** `note`, `toExplore`, wyłączenie podświetlania tego wycinka („Nie podświetlaj tego”).
- **Pochodne:** `wordForms` (formy rozwinięte przy zapisie, WD-10) i znacznik, w jakim trybie dopasowania powstały. Pola pochodne nie wchodzą do kopii: po imporcie odbudowują się w tle (DN-08).

Treść wycinka po zapisie się nie zmienia. Zmieniają się tylko notatka, flaga i ustawienia podświetlania.

## DN-04 Dziennik

- **Tylko dopisywanie.** Wpisu dziennika nie zmienia się ani nie usuwa. Jedyny wyjątek to import w trybie „Zastąp”, który zastępuje cały stan, łącznie z dziennikiem.
- **Wpis:** `id` (UUID, żeby wpisy z różnych kopii dało się połączyć bez duplikatów), rodzaj (`capture`, `delete` albo `restore`, czyli przywrócenie przez „Cofnij” w magazynie), `at` (moment ze strefą), `day`, `snippetId`, `site`, `siteFamily`, `kind`, `lang`, `charCount`.
- **Bez treści.** Dziennik nie ma tekstu wycinka, kontekstu, notatki, tytułu ani adresu podstrony, więc usunięty wycinek naprawdę znika (KONCEPCJA). Zostaje fakt: kiedy, z której strony, jak długi, jakiego rodzaju i w jakim języku.
- **Jedna transakcja:** zapis wycinka, wpis dziennika i aktualizacja podsumowania dziennego idą w tej samej transakcji. Liczniki nie mogą się rozjechać z dziennikiem, bo albo zapisało się wszystko, albo nic.

## DN-05 Podsumowania dzienne i liczniki

- **Podsumowanie dnia** zawiera to, czego potrzebują liczniki i działy statystyk: liczbę zgarnięć, usunięć i przywróceń, z podziałem na rodzaj, język i stronę, oraz sumę znaków. Statystyki liczą się z podsumowań, a nie z przechodzenia po dzienniku (KONCEPCJA, „Statystyki”), więc zakładka otwiera się od razu także po latach.
- **Liczniki w okienku:** „Dziś” to podsumowanie dzisiejszego dnia, „W {miesiącu}” to suma najwyżej 31 podsumowań, „Od początku” to suma przechowywana w `meta` i aktualizowana w tej samej transakcji. Okienko nie czyta dziennika (WD-08).
- **Liczniki liczą zgarnięcia.** Usunięcie niczego z nich nie odejmuje, bo fakt zgarnięcia już się dokonał; ponowne zgarnięcie tego samego tekstu to kolejny fakt (KONCEPCJA, „Okienko”).
- **Zawsze odtwarzalne:** funkcja przebudowy liczy podsumowania od zera z dziennika. Test porównuje wynik przebudowy z wynikiem przyrostowym na tych samych danych (TE-02). Przebudowa idzie w paczkach, z postępem i możliwością wznowienia, bo jej wynik da się zawsze policzyć jeszcze raz.
- **Kiedy przebudowa jest konieczna:** zmiana granicy dnia („Dzień zaczyna się o…”, DN-11), import kopii ustawień i statystyk, wykryta niezgodność w samosprawdzeniu.

## DN-06 Zgarnięcie, usunięcie i „Cofnij”

- **Zgarnięcie, w kolejności:** odczyt ze strony (RZ-05), oczyszczenie i zamiana na Markdown, jedna transakcja z wycinkiem, wpisem dziennika i podsumowaniem (DN-04), dopiero potem pasek i dźwięk (DZ-01: dźwięk nie kłamie), a na końcu rozwinięcie form w workerze i osobny zapis `wordForms`. Gdy rozwinięcie się nie uda, wycinek i tak jest zapisany, a formy czekają na ponowienie (znacznik w `meta`).
- **Usunięcie:** wycinek znika razem z treścią, dziennik dostaje wpis `delete`, podsumowanie dnia usunięcia się zmienia. Bez pytania „Czy na pewno?”, z paskiem „Usunięto · Cofnij” (KONCEPCJA).
- **„Cofnij” po usunięciu w magazynie** przywraca wycinek z tym samym `id`, `savedAt` i wszystkimi polami (trzymanymi do końca odliczania paska), a dziennik dostaje wpis `restore`. Statystyka „Rozmyślenia” nie liczy cofniętego usunięcia jako usunięcia.
- **„Cofnij” na pasku po zgarnięciu** to zwykłe usunięcie: dziennik ma `capture` i `delete`, a statystyka liczy to jako szybką poprawkę (usunięcie w ciągu minuty).
- **Brak miejsca albo błąd zapisu** (`QuotaExceededError` i inne błędy bazy): transakcja cofa się w całości, nic nie zostaje zapisane w połowie, wskaźnik przechodzi w stan błędu z opisem, a dźwięk błędu gra (to był skutek działania właściciela).

## DN-07 Transakcje

Pułapki IndexedDB, które łatwo przeoczyć:

- **Transakcja zamyka się sama**, gdy w danym kroku pętli zdarzeń nie ma już na nią oczekujących żądań. Wewnątrz transakcji nie czekasz więc na nic poza samą bazą: `await fetch()`, `await crypto.subtle.digest()` albo czekanie na wiadomość z tła w środku transakcji kończy się błędem „transakcja nieaktywna”. Najpierw liczysz wszystko, co trzeba, a dopiero potem otwierasz transakcję i robisz same zapisy.
- **Transakcja jest atomowa:** błąd któregokolwiek żądania cofa całą transakcję. To podstawa gwarancji „wszystko albo nic” w DN-04 i DN-08.
- **Zakres transakcji:** tylko magazyny, których dotyczy. Transakcja na wszystkich magazynach niepotrzebnie wstrzymuje równoległe odczyty.

## DN-08 Kopie i import

- **Dwie niezależne kopie** (KONCEPCJA): kopia magazynu (`libraryBackup`: wycinki ze wszystkimi polami poza pochodnymi) i kopia ustawień i statystyk (`settingsBackup`: ustawienia, dziennik, stan widoków). Podsumowania i formy do kopii nie wchodzą, bo są odtwarzalne; plik jest wtedy mniejszy i nie ma w nim dwóch prawd.
- **Każdy plik kopii ma** rodzaj, wersję formatu, moment utworzenia, wersję Yoinka, liczbę rekordów i sumę kontrolną SHA-256 treści (dokładna postać: FORMATY). Sumę liczysz przed transakcją albo po niej (DN-07).
- **Import zaczyna się od sprawdzenia całości**, zanim cokolwiek zmieni się w bazie: rodzaj (kopia magazynu podana jako kopia ustawień daje jasny komunikat), wersja formatu (starsza przechodzi przez migrację formatu, nowsza niż znana jest odrzucana z komunikatem), suma kontrolna i poprawność każdego rekordu. Plik ucięty albo uszkodzony jest odrzucany w całości (KONCEPCJA, TE-08).
- **„Połącz”** (domyślnie): wycinki rozpoznawane po `id`, bez duplikatów; przy tym samym `id` wygrywa rekord z późniejszym `updatedAt`. Dzienniki zlewają się po `id` wpisów. Potem przebudowa podsumowań i form.
- **„Zastąp”:** najpierw Yoink sam robi obie kopie bieżącego stanu do `Pobrane/Yoink` (KONCEPCJA), dopiero potem zastępuje stan.
- **Import to jedna transakcja**, z postępem liczonym z kolejnych zapisów: IndexedDB cofnie ją w całości przy błędzie, przy zamknięciu karty i przy awarii, więc magazyn nigdy nie zostaje w połowie zaimportowany. Zgarnięcie w trakcie importu czeka na koniec transakcji; budżet zgarnięcia z KONCEPCJI w tym czasie nie obowiązuje. Przebudowy pochodnych (formy, podsumowania) idą potem w paczkach (WD-08).
- **Import samego magazynu do pustych statystyk:** Yoink proponuje odtworzenie przybliżonych statystyk z dat zapisu wycinków (`reconstructedStats`), wyraźnie oznaczonych jako przybliżone; zgarnięcia da się odtworzyć, usunięć nie (KONCEPCJA).
- **Automatyczne kopie** (opcja, domyślnie wyłączona, co 7 dni, 5 plików): budzik `alarms` budzi tło, a ono sprawdza po momencie ostatniej kopii, czy nowa się należy (WD-06). Plik trafia przez `downloads.download` do podfolderu `Yoink` w folderze pobierania, bez okna zapisu. Rotacja usuwa wyłącznie pliki, które Yoink sam utworzył (po zapamiętanych identyfikatorach pobrań); plik przeniesiony albo usunięty przez właściciela jest pomijany bez błędu. Nieudana automatyczna kopia zmienia wskaźnik bez dźwięku (DZ-01).
- **Przypomnienie o kopii:** żółty stan po 30 dniach bez kopii magazynu, tylko gdy od ostatniej kopii przybyły wycinki (KONCEPCJA). Moment ostatniej kopii leży w `meta`.
- **Eksport to nie kopia:** eksport (TXT, MD, JSON do czytania) nigdy niczego nie przywraca, a importer go nie przyjmuje i mówi dlaczego.

## DN-09 Migracje

- **Każda zmiana schematu bazy** to nowy numer wersji bazy i krok migracji w `onupgradeneeded`. Kroki idą po kolei od wersji zastanej do bieżącej, więc baza z dowolnej historycznej wersji dochodzi do bieżącej (TE-08).
- **Migracja bazy jest atomowa:** dzieje się w transakcji zmiany wersji, a błąd cofa całą migrację i baza zostaje w starej wersji, nietknięta. Diagnostyka pokazuje wtedy stan błędu z opisem, a nie pustą bazę.
- **Migracja nie gubi danych.** Krok, który zmienia kształt rekordów, przepisuje każdy rekord, a test sprawdza liczbę i treść rekordów przed i po na przykładach historycznych.
- **Formaty kopii mają własne wersje i własne migracje** (od starszego formatu pliku do bieżącego modelu), testowane na plikach w `tests/fixtures/kopie/` (TE-08).
- **Zmiana formatu bazy albo kopii bez migracji** to sprawa zastrzeżona dla właściciela (AGENTS).

## DN-10 Ustawienia

- **Jeden magazyn ustawień** w `browser.storage.local`, obsługiwany przez jeden moduł w `src/data/`, i **jeden plik wartości domyślnych** (KONCEPCJA, „Dane i skala”). Nigdzie indziej nie ma wpisanych wartości domyślnych.
- **Zmiana działa od razu wszędzie** (WG-11): moduł nasłuchuje zmian w `storage` i powiadamia otwarte strony, tło i skrypty na stronach.
- **Ustawienia mają wersję** i migracje jak baza. Ustawienie nieznane (np. z kopii zrobionej w nowszej wersji) jest pomijane z komunikatem po imporcie, a brakujące dostaje wartość domyślną.
- **„Przywróć domyślne”** w każdej sekcji ustawień zmienia tylko ustawienia tej sekcji.

## DN-11 Czas w danych

- **`savedAt` to pełny znacznik czasu z przesunięciem strefy** (np. `2026-12-07T01:30:00+01:00`) plus nazwa strefy (`Europe/Warsaw`), oba z modułu czasu (AGENTS). Dzięki zapisanemu przesunięciu dzień i godzinę lokalną z chwili zgarnięcia da się zawsze odtworzyć, także po wyjeździe w inną strefę.
- **`day` wylicza się z lokalnego czasu zgarnięcia i granicy dnia** (`dayStartHour`). Zgarnięcie o 1:30 przy granicy 4:00 należy do poprzedniego dnia.
- **Zmiana granicy dnia przelicza `day`** we wszystkich wycinkach i wpisach dziennika, a potem podsumowania (DN-05), w paczkach, z postępem i możliwością wznowienia. Do tego czasu liczniki pokazują stan sprzed zmiany z jasną informacją, że trwa przeliczanie.
- **Zmiana czasu letniego i zimowego** nie wymaga niczego specjalnego, bo dzień liczy się z czasu lokalnego zapisanego razem z przesunięciem; testy z TE-05 pilnują nocy zmiany czasu.

## DN-12 Prywatność danych

- **Nic nie opuszcza przeglądarki** (KONCEPCJA): warstwa danych nie ma żadnej drogi do sieci.
- **Logi i komunikaty błędów nie zawierają treści wycinków**, notatek, tytułów ani adresów podstron. Diagnostyka opisuje problem („zapis wycinka nie powiódł się: brak miejsca na dysku”), a nie dane.
- **Testy, zrzuty, pomiary i przykłady** używają wyłącznie danych z generatora (TE-06) albo sztucznych plików (SK-09). Prawdziwy magazyn właściciela nigdy nie trafia do repo.
