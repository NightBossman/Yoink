# Katalog zdarzeń

**Rola:** jawna lista wszystkich zdarzeń Yoinka, z odpowiedzią na pytanie, które z nich nie mają żadnej odpowiedzi wizualnej ani dźwiękowej. Pusta kolumna „Kto nasłuchuje” oznacza miejsce, w którym Yoink coś robi, a właściciel tego nie widzi ani nie słyszy. To mechaniczna lista kandydatów do pętli 2, która ma dodatek dopracować i ożywić.

**Utrzymanie:** etap, który dodaje, zmienia lub usuwa zdarzenie albo słuchacza, aktualizuje ten plik w tym samym commicie (AGENTS). Katalog trzeba prowadzić od pierwszego zdarzenia, bo później nikt go nie odtworzy. Typy wszystkich zdarzeń leżą w jednym pliku, `src/messages/events.ts`, razem z zasięgiem każdego z nich, a zgodność nazw, rodzaju (pole `at`) i pól ładunku z tabelami niżej sprawdza w bramce skrypt `npm run check:events` (P01-K03-E01, D-0063). Kolumny „Kiedy powstaje” i „Kto nasłuchuje” prowadzi się ręcznie.

Zasady pochodzą z Grimdark: M42, gdzie ten katalog powstał. Dla Yoinka doszły doręczanie między częściami dodatku i prywatność ładunku.

---

## Zasady

- **Zdarzenie to fakt o przeszłości, nie polecenie.** Nazwa po angielsku w lowerCamelCase: podmiot, a na końcu czasownik w czasie przeszłym, np. `snippetCaptured`, `backupImported`, `popupOpened`.
- **Zdarzenie dodatku** emituje warstwa danych albo tło, i to dopiero wtedy, gdy fakt naprawdę zaszedł: zapis wycinka po zatwierdzeniu transakcji, a nie po wysłaniu żądania (DZ-01, HAK-049). Ma pole `at`: moment z modułu czasu.
- **Zdarzenie interfejsu** publikuje ta część dodatku, w której właściciel coś zrobił (otwarcie okienka, skrót bez zaznaczenia, podgląd dźwięku). Nie ma pola `at`, bo zachodzi zawsze teraz.
- **Zdarzenie jest płaskie**: pola tylko do odczytu z wartościami prostymi (identyfikatory, liczby, klucze tekstowe, wartości logiczne). Bez obiektów i tablic. Szczegóły słuchacz czyta po identyfikatorze, więc zdarzenie nie dzieli żadnego obiektu ze stanem, a słuchacz nie ma przez nie czego zmienić.
- **Ładunek nie niesie treści.** Żadnego tekstu wycinka, kontekstu, notatki, tytułu ani adresu podstrony: wystarczy identyfikator (DN-12). Zdarzenie wysłane do skryptu na cudzej stronie niesie tylko to, czego ten skrypt potrzebuje, bo żyje w domu obcej strony (HAK-035).
- **Słuchacz dostaje samo zdarzenie i nie zmienia stanu w reakcji na nie.** Zmiany idą wyłącznie przez funkcje warstwy danych (DN-01).
- **Doręczanie.** W obrębie jednej części dodatku synchroniczne, w kolejności publikacji; wyjątek w jednym słuchaczu nie zatrzymuje pozostałych. Między częściami (tło, strony dodatku, skrypty na stronach) zdarzenie idzie jedną drogą rozsyłania, `publish` i `subscribe` z `src/messages/bus.ts`, jako typowana wiadomość (RZ-03, RZ-09), do skryptów na stronach tylko do kart, których dotyczy. Zasięg zdarzenia w `EVENT_REACH`: `local` zostaje w swojej części, `pages` idzie do innych stron dodatku bez budzenia tła, `addon` do tła i wszystkich otwartych stron. Kolejność od jednego nadawcy jest zachowana. Łańcuch reakcji dłuższy niż 8 ogniw jest przerywany jako cykl.
- **Zdarzenie nie jest źródłem prawdy.** Część dodatku zamknięta albo uśpiona nie dostaje zdarzeń z przeszłości: po starcie czyta stan z bazy i z ustawień, a zdarzenia służą tylko do odświeżania tego, co już jest otwarte.
- **Operacje zbiorcze emitują jedno zdarzenie.** Import, przebudowa form albo podsumowań i usunięcie wielu wycinków dają jedno zdarzenie na końcu (i ewentualnie zdarzenia postępu), a nie po jednym na rekord. Słuchacze prezentacji nie grają pasków ani dźwięków za każdy rekord (DZ-07).
- **Termin budzika to jeszcze nie zdarzenie.** Zdarzeniem jest dopiero skutek, gdy tło się obudzi i zrobi swoje (np. `backupCreated`).
- **Kolumna „Ładunek”** wymienia pola ponad wspólnymi (`kind`, a w zdarzeniu dodatku także `at`). Rodzaj wycinka ma więc w ładunku nazwę `snippetKind`, żeby nie zderzył się z `kind` zdarzenia. Znak „—” oznacza brak pól.

## Zdarzenia dodatku

<!-- Wiersz przenosi tu etap, który wprowadza zdarzenie do kodu, z ładunkiem dokładnie takim jak w kodzie. -->

| Zdarzenie | Kiedy powstaje | Ładunek | Kto nasłuchuje |
|---|---|---|---|
| `addonInstalled` | pierwsza instalacja (`runtime.onInstalled` z powodem `install`), publikuje tło; zasięg `addon` | `version` | — |
| `databaseMigrated` | baza otwarta nowszą wersją Yoinka przeszła migrację, po zatwierdzeniu transakcji zmiany wersji (DN-09); zwykle w tle, które otwiera bazę przy aktualizacji; zasięg `addon` | `fromVersion`, `toVersion` | — |
| `summariesRebuilt` | podsumowania dzienne policzone od nowa z dziennika, po zatwierdzeniu ostatniej paczki przebudowy (DN-05), publikuje `continueRebuild`; zasięg `addon` | `reason` (`dayBoundary`, `import`, `mismatch`) | — |
| `settingChanged` | potwierdzona wartość ustawienia zmieniła się w żywej kopii ustawień części dodatku, z jej nasłuchu `storage.local` (DN-10); każda część dostaje je od storage (D-0055), więc zasięg `local`; przed pierwszym odczytem każda zmiana ze storage jest zmianą (HAK-083) | `key` | menu w tle: `paused` chowa pozycje przy zaznaczeniu i zmienia tytuł w menu ikony, `menuItems` wymienia pozycje (karta ustawień i ruch stron dodatku idą za żywą kopią przez `onUpdate`, więc pokazują także zapis w toku; w planie: skrypt na stronie, czyli podświetlanie i czas paska; moduł dźwięku; plakietka) |

## Zdarzenia interfejsu

| Zdarzenie | Kiedy powstaje | Ładunek | Kto nasłuchuje |
|---|---|---|---|
| `addonPageOpened` | otworzyła się karta strony dodatku, która może mieć tylko jedną kartę (RZ-09); świeża karta z większym identyfikatorem ogłasza się ponownie, gdy usłyszy inną świeżą (D-0061); zasięg `pages` | `page` (`settings`), `instance` | starsza karta tej strony: przełącza na siebie (karta i okno) i odpowiada `addonPageFocused`; świeża z mniejszym identyfikatorem robi to samo |
| `addonPageFocused` | karta strony dodatku przełączyła na siebie w odpowiedzi na `addonPageOpened` (D-0061); zasięg `pages` | `page`, `instance` (karty, której dotyczy) | karta `instance`: zamyka się sama |

---

## Plan zdarzeń pętli 1

Zdarzenia, które wynikają z KONCEPCJI i z planu pętli 1, z etapem, który je wprowadza, i ze słuchaczami przewidzianymi w planie. Etap, który zdarzenie wprowadza do kodu, przenosi jego wiersz do tabeli wyżej i usuwa go stąd. `npm run check:events` sprawdza tylko tabele wyżej. Nazwy i ładunki są propozycją: zmiana w trakcie budowy jest w porządku, byle tabela wyżej zgadzała się z kodem. Zdarzenie, którego plan nie przewidział, dopisujesz od razu do tabeli wyżej.

| Zdarzenie | Rodzaj | Kiedy powstaje | Ładunek | Słuchacze w planie | Etap |
|---|---|---|---|---|---|
| `snippetCaptured` | dodatku | zgarnięcie z menu albo skrótu zapisane, transakcja zatwierdzona (DN-06) | `snippetId`, `snippetKind`, `site`, `trigger` (`menu`, `shortcut`), `fallback` | pasek po zgarnięciu; dźwięk zgarnięcia; liczniki w otwartym okienku; widoki magazynu i linia „Od ostatniej wizyty”; plakietka w trybie „dzisiejsza liczba”; wskaźnik przy `fallback`; podświetlanie na tej karcie | P01-K03-E04 |
| `captureFailed` | dodatku | zapis zgarnięcia się nie udał, transakcja cofnięta w całości (DN-06) | `reason` | wskaźnik; dźwięk błędu; komunikat na pasku, jeśli skrypt na stronie żyje | P01-K03-E04 |
| `snippetDeleted` | dodatku | usunięcie zapisane: z menu, z paska albo w magazynie | `snippetId`, `snippetKind`, `site`, `trigger` (`menu`, `bar`, `library`) | pasek „Usunięto · Cofnij” na stronie albo w magazynie; dźwięk usunięcia; widoki magazynu; podświetlanie | P01-K03-E04, P01-K05-E06 |
| `duplicateCaptureAttempted` | interfejsu | skrót na tekście już zgarniętym z tej podstrony (D-0025) | `snippetId` | pasek „Już w Yoinku” z przyciskiem „Usuń”, bez dźwięku | P01-K03-E04 |
| `emptyCaptureAttempted` | interfejsu | skrót bez zaznaczenia (RZ-07) | — | krótki komunikat na pasku, bez dźwięku | P01-K03-E04 |
| `snippetNoteChanged` | dodatku | notatka zapisana, z paska albo w szczegółach wpisu (HAK-008) | `snippetId` | szczegóły wpisu w otwartym magazynie | P01-K03-E05 |
| `popupOpened` | interfejsu | okienko otwarte spod ikony albo skrótem | — | animacja przyrostu liczników (ozdoba) | P01-K03-E07 |
| `problemDetected` | dodatku | pojawiła się przyczyna stanu wskaźnika z KONCEPCJI (np. `hostAccessRevoked`, `fallbackCapture`, `backupOverdue`, `databaseUnavailable`, `diskFull`) | `problem` | wskaźnik (kolor i kształt); plakietka w trybie „przy problemie”; Diagnostyka; dźwięk ostrzeżenia albo błędu tylko wtedy, gdy problem wynika z działania właściciela (DZ-01) | P01-K03-E07, P01-K09-E05 |
| `problemResolved` | dodatku | przyczyna stanu wskaźnika zniknęła | `problem` | wskaźnik; plakietka; Diagnostyka; bez dźwięku | P01-K03-E07, P01-K09-E05 |
| `siteGroupOpened` | interfejsu | wejście w stronę w widoku Strony | `site` | znacznik nowości gaśnie z przejściem | P01-K05-E02 |
| `snippetFlagChanged` | dodatku | flaga „Do zgłębienia” zmieniona | `snippetId`, `toExplore` | widoki magazynu | P01-K05-E04 |
| `snippetRestored` | dodatku | „Cofnij” w magazynie przywróciło wycinek (DN-06) | `snippetId` | widoki magazynu; podświetlanie; bez dźwięku, bo cztery dźwięki go nie obejmują | P01-K05-E06 |
| `exportCreated` | dodatku | plik eksportu zapisany | `format`, `snippetCount` | komunikat w magazynie; bez dźwięku (DZ-07) | P01-K06-E01, P01-K06-E02 |
| `backupCreated` | dodatku | plik kopii zapisany: ręczny, automatyczny albo przed „Zastąp” | `backupKind` (`library`, `settings`), `trigger` (`manual`, `auto`, `beforeReplace`) | Diagnostyka (moment ostatniej kopii); wskaźnik (koniec przypomnienia o kopii) | P01-K06-E03, P01-K06-E06 |
| `backupFailed` | dodatku | kopia się nie udała | `backupKind`, `trigger`, `reason` | wskaźnik; Diagnostyka; dźwięk błędu tylko przy kopii ręcznej (DZ-01) | P01-K06-E03, P01-K06-E06 |
| `backupImported` | dodatku | import zakończony, transakcja zatwierdzona (DN-08) | `backupKind`, `mode` (`merge`, `replace`), `added`, `updated` | widoki magazynu; liczniki; Statystyki; komunikat w ustawieniach; sukces bez dźwięku (DZ-07) | P01-K06-E04 |
| `backupImportRejected` | dodatku | plik odrzucony przy sprawdzaniu, baza nietknięta | `reason` | komunikat w ustawieniach; dźwięk ostrzeżenia (DZ-07) | P01-K06-E05 |
| `updatePostponed` | dodatku | aktualizacja dodatku odłożona, bo trwa długa operacja (RZ-11) | `version` | — | P01-K06-E05 |
| `formsExpanded` | dodatku | formy wycinka rozwinięte i zapisane (DN-06) | `snippetId` | podświetlanie na otwartych kartach tej strony | P01-K07-E02 |
| `formsExpansionPostponed` | dodatku | rozwinięcie form się nie udało, wycinek czeka na ponowienie (DN-06) | `snippetId` | — | P01-K07-E02 |
| `formsRebuildProgressed` | dodatku | kolejna paczka przebudowy form po zmianie trybu dopasowania | `done`, `total` | postęp w ustawieniach | P01-K07-E03 |
| `formsRebuildFinished` | dodatku | przebudowa form skończona | `mode` | ustawienia (koniec postępu); podświetlanie (nowe formy) | P01-K07-E03 |
| `highlightsApplied` | dodatku | skrypt podświetlania skończył przeliczać stronę | `count` | efekt widać wprost: to same podświetlenia; testy czekają na to zdarzenie (TE-05) | P01-K07-E04 |
| `snippetHighlightToggled` | dodatku | „Nie podświetlaj tego” przy wycinku zmienione | `snippetId`, `highlightDisabled` | podświetlanie | P01-K07-E05 |
| `highlightLimitReached` | dodatku | bezpiecznik: na stronie więcej trafień niż limit (WD-07) | `limit` | dymek, czyli dopiero po najechaniu na podświetlenie | P01-K07-E06 |
| `soundPreviewed` | interfejsu | przycisk podglądu charakteru w ustawieniach | `soundSet` | moduł dźwięku, tą samą drogą co prawdziwe dźwięki (DZ-06) | P01-K09-E03 |
| `selfCheckCompleted` | dodatku | samosprawdzenie skończone: przy starcie albo po „Sprawdź teraz” | `ok` | Diagnostyka (wynik „Sprawdź teraz”); przy starcie bez problemów nic | P01-K09-E06 |
| `milestoneReached` | dodatku | zgarnięcie osiągnęło kamień milowy: 1., 10., 100. albo 1000. | `count` | — | P01-K10-E03 |
| `addonUpdated` | dodatku | Yoink się zaktualizował (`runtime.onInstalled` z powodem `update`) | `fromVersion`, `toVersion` | wskaźnik (niebieski romb); „Co nowego” | P01-K10-E05 |
| `whatsNewOpened` | interfejsu | otwarcie widoku „Co nowego” | `version` | wskaźnik: niebieski romb gaśnie | P01-K10-E05 |

## Ciche miejsca widoczne już w planie

Tu Yoink po planie pętli 1 będzie coś robił bez żadnego znaku dla właściciela. W pętli 1 nie dopisujesz im słuchaczy na zapas: to materiał do planowania pętli 2 (ZASADY-NOTATKI), a o tym, czy i jak je pokazać, decyduje właściciel.

- **`milestoneReached`:** setne zgarnięcie mija bez śladu, a widać je dopiero po wejściu w dział „Kamienie milowe”. To naturalny zaczep dla Gabloty z odznakami z pętli 2.
- **`formsExpansionPostponed`:** wycinek chwilowo nie świeci w odmianach, a nic tego nie mówi.
- **`updatePostponed`:** aktualizacja czeka na koniec importu, a właściciel nie wie, że czeka.
- **`databaseMigrated`:** baza przeszła migrację po cichu. Tak ma być, ale przy dużej zmianie „Co nowego” mogłoby o niej wspomnieć.
- **`addonInstalled`:** pierwsze uruchomienie nie ma powitania; pierwszy krok tłumaczy tylko pusty magazyn.
- **`backupCreated` z `trigger: auto`:** automatyczna kopia powstaje bez śladu poza datą w Diagnostyce.
- **`summariesRebuilt` z `reason: mismatch`:** samosprawdzenie naprawiło liczniki i nikt się o tym nie dowie.
- **`highlightLimitReached`:** informacja istnieje, ale tylko w dymku, czyli dopiero po najechaniu na podświetlenie.
