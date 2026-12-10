# Pętla 2: Rozbudowa

> **Stan:** szkielet. Pełny plan powstanie z notatek właściciela po kilku tygodniach codziennego używania wersji 1.0.0, według `docs/ZASADY-NOTATKI.md`. Do tego czasu ten plik zbiera materiał i nie jest planem do wykonania.
> **Zakres:** niewiele nowych funkcji (panel boczny, tagi, Gablota z odznakami) i dużo poprawek, refaktorów i kosmetyki wynikających z używania 1.0.0.
> **Rozmiar:** do ustalenia przy planowaniu.
> **Wersje:** w trakcie 1.y.z. **Każda zamknięta kategoria to wydanie pośrednie:** podpisany plik `.xpi`, tag, wydanie na GitHubie i nowy wpis w `updates.json` (RP-07), więc zainstalowany Yoink dostaje je sam. Etap czysto naprawczy podbija PATCH i jest wydawany osobno tylko wtedy, gdy naprawia coś, co przeszkadza w codziennym używaniu. Na koniec 2.0.0.

Definicja ukończenia etapu z `AGENTS.md` obowiązuje przy każdym etapie i nie jest powtarzana w opisach. Kategorie są numerowane od K01, jak w każdej pętli.

## Kształt pętli

Właściciel ustalił go z góry: **jedna, może dwie nowe funkcje na raz, a reszta to poprawki, refaktory i kosmetyka.** Trzy funkcje są już zapisane jako materiał tej pętli. Kolejne duże funkcje z notatek nie trafiają do niej po cichu: zarys planu pokazuje je osobno, a właściciel wybiera, co wchodzi teraz, a co czeka (ZASADY-NOTATKI, krok 6).

Ponieważ każda kategoria kończy się wydaniem, które trafia do codziennie używanego dodatku, **żadna kategoria nie zostawia Yoinka rozgrzebanego**. Funkcja, która nie mieści się w jednej kategorii, dzieli się tak, żeby każda część była używalna sama w sobie.

## Przewidywalne pozycje

| Pozycja | Co wiadomo dziś | Na co uważać |
|---|---|---|
| Porządki na start i aktualizacje zależności | Pierwsza kategoria pętli (PO-01): czysty stół po wydaniu 1.0.0, świeże wersje pakietów według reguł wersji | Nowa wersja główna Svelte i przejście na TypeScript 7 to sprawy zastrzeżone dla właściciela (PM-08) |
| Panel boczny | Yoink w panelu bocznym Firefoksa, obok czytanej strony, na komponentach magazynu przygotowanych w pętli 1 | Nowy klucz w manifeście (`sidebar_action`); sprawdzenie, czy nie wymaga nowego uprawnienia, bo to sprawa zastrzeżona (RZ-02) |
| Tagi | Własne etykiety przy wycinkach i filtr w magazynie | Nowe pole i indeks w bazie, migracja bazy, nowa wersja formatu kopii z migracją i przykładem (TE-08), zmiana trzech formatów eksportu i plików wzorcowych (FM-07), nowe pojęcia w SLOWNIKU |
| Gablota z odznakami | Odznaki za kamienie milowe, serie i inne osiągnięcia, liczone z dziennika, także wstecz | Każda ozdoba z ustawieniem (WG-11); odznaki z dziennika, a nie z osobnego licznika, który mógłby się z nim rozjechać |
| Poprawki i dopracowanie | Z notatek właściciela, z katalogu uwag i z miejsc cienkich zapisanych w pętli 1 | Pozycje dotykające miejsc newralgicznych planowane jako większe, niż wyglądają (ZASADY-NOTATKI, „Nadgorliwość”) |
| „Co nowego” dla 2.0.0 | Widok istnieje od pętli 1; w końcówce pętli dostaje treść dla wersji 2.0.0, pisaną dla właściciela, a nie jako lista zmian | Niski priorytet, pod koniec pętli |
| Ścinanie | Przystanki po każdych trzech kategoriach i ścinanie końcowe (WD-01) | Każdy przystanek też kończy się wydaniem |
| Oddanie | Podręcznik 2.0.0: aktualizacja źródła z pętli 1, z rozdziałami o nowościach (OD-06) | Ostatnia kategoria pętli |

## Materiał wejściowy

Zbierany w trakcie pętli 1, czytany przy planowaniu (ZASADY-NOTATKI, krok 1):

- notatki właściciela z używania wersji 1.0.0,
- miejsca cienkie z dzienników i podsumowań kategorii pętli 1,
- zdarzenia bez słuchaczy z `docs/ZDARZENIA.md`: miejsca, w których Yoink coś robi, a właściciel tego nie widzi ani nie słyszy,
- etapy infrastrukturalne, które nic nie dały właścicielowi,
- kandydaci na czerwone szwy z podsumowań kategorii,
- dług przekazany dalej i pozycje z terminem „pętla 2” w `docs/DLUG.md`,
- uwagi sklasyfikowane jako materiał na tę pętlę (`docs/UWAGI.md`) i pozycje „na później” z historii skrzynki (`docs/SKRZYNKA.md`),
- etapy, które w `docs/STOPER.md` wyszły ponad godzinę albo ponad dwukrotność mediany: ich rodzaj planuje się w tej pętli drobniej.

## Warunki odbioru

Powstaną razem z planem. Wstępne, do potwierdzenia przy planowaniu:

| Warunek | Rodzaj | Opis | Kategorie |
|---|---|---|---|
| WO-01 | [P] | Panel boczny pokazuje wycinki obok czytanej strony i pozwala na nich pracować tak jak w magazynie | do ustalenia |
| WO-02 | [P] | Wycinki mają tagi, magazyn filtruje po nich, a eksport i kopie je zawierają; kopie z wersji 1.x importują się bez strat | do ustalenia |
| WO-03 | [P] | Gablota pokazuje zdobyte odznaki, także te zdobyte przed jej powstaniem | do ustalenia |
| WO-04 | [M] | Twarde budżety spełnione przy skali testowej | przystanki |
| WO-05 | [P] | Każda kategoria pętli dotarła do zainstalowanego Yoinka jako wydanie | wszystkie |
| WO-06 | [P] | Podręcznik 2.0.0 w PDF dołączony do wydania | Oddanie |

## Zmiany planu

<!-- Dopisywane w trakcie pętli. -->
