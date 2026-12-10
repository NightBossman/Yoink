# Zasady: porządki

Koniec pracy to co innego niż jej początek. W repo i na dysku zbierają się pozostałości, duplikaty i rzeczy w złych miejscach. Porządki zapobiegają temu, żeby pętla 2 musiała sprzątać za całą pętlę 1. Identyfikatory `PO-NN` pozwalają opisom etapów wskazywać konkretne punkty.

## PO-01 Kiedy

- **Co około pięć kategorii**, jako etap albo mała kategoria, według planu pętli.
- **Na prośbę właściciela**, w dowolnym momencie (UW-07).
- **Na początku pętli 2**, jako pierwszy krok, zanim przyjdą poprawki i nowe funkcje: pętla 2 zaczyna od czystego stołu, a nie od tego, co zostało po wydaniu 1.0.0.
- Gdy porządki wypadają obok przystanku wydajności, najpierw ścinanie, potem porządki: ścinanie bywa refaktorem, a porządki sprzątają to, co po nim zostało.

## PO-02 Zakres

- **Repo lokalne:** zbędne pliki, pliki w złych miejscach, pozostałości prób i eksperymentów.
- **GitHub:** gałęzie pomocników i zadań pobocznych, które przetrwały merge, artefakty przebiegów CI (CI-13), rozrost i martwe wpisy cache CI (CI-04).
- **Tajemnicze foldery poza repo i w `.cache/`:** pliki tymczasowe, cache narzędzi, tymczasowe profile Firefoksa, które przetrwały etap, nieużywane wersje przeglądarki testowej, stare buildy i spakowane dodatki (`web-ext-artifacts/`), stare wersje skompilowanego słownika odmian i jego źródła, folder kompilacji strażnika. Kontrola budżetu 5 GB (SR-09).
- **Dług techniczny:** każda pozycja długu technicznego z `docs/DLUG.md` ma termin „najbliższe porządki” i jest spłacana tutaj.
- **Łączenie podobnych rzeczy:** zdublowane funkcje w kodzie, zdublowane wpisy w `docs/HACZYKI.md` i `docs/WARSZTAT.md`, powtórzenia w dokumentacji. W WARSZTACIE także stany: wpis „otwarte”, który ktoś już rozwiązał, i obejście, które nowa wersja narzędzia uczyniła zbędnym.
- **Atrapa `browser.*` w testach:** metody, których dodatek już nie używa, wylatują (TE-04).
- **Dokumentacja:** zgodność INDEKSU, aktualizacja README.

## PO-03 Najpierw diagnoza

Zanim coś usuniesz, ustal, co to jest, skąd się wzięło i czy coś tego używa. Pisarz G.K. Chesterton opisał płot stojący w poprzek drogi i reformatora, który chce go usunąć, bo nie widzi w nim sensu. Mądrzejszy odpowiada: skoro nie wiesz, po co go postawiono, nie wolno ci go usunąć; dowiedz się najpierw. Niepokojący folder bywa śmieciem, ale bywa też cache'em, bez którego następny build potrwa trzy razy dłużej. W Yoinku najlepszym przykładem jest źródło słownika odmian w `.cache/`: kilkadziesiąt megabajtów, które wyglądają na śmieć, a bez których build musi je pobrać od nowa.

Jeśli nie da się ustalić, czym coś jest, a nie jest to odtwarzalne jednym poleceniem, **nie usuwasz tego**, tylko opisujesz w raporcie.

## PO-04 Pełna przejrzystość

Porządki kończą się raportem w `docs/raporty/` (a w czacie jego esencją), który zawiera:

- **manifest usunięć:** dla każdej usuniętej rzeczy ścieżkę, rozmiar, powód i sposób przywrócenia („historia gita, commit X” albo „Kosz systemowy”),
- **połączenia:** co połączono z czym i dlaczego,
- **przeniesienia:** skąd, dokąd,
- **spłacony dług:** które pozycje z `docs/DLUG.md`,
- **zmiany w dokumentacji i README,**
- **odzyskane miejsce na dysku.**

Nic nie znika bez śladu w raporcie.

## PO-05 Kosz, a nie trwałe usuwanie

Wszystko spoza zawartości śledzonej przez gita trafia do Kosza systemowego, a nie jest usuwane trwale (SR-09). Wyjątek: foldery w pełni odtwarzalne jednym poleceniem (`node_modules`, `dist`, foldery kompilacji, cache narzędzi, tymczasowe profile testowe) czyścisz ich własnymi poleceniami.

## PO-06 Nietykalne

- **Surowe rozmowy z właścicielem** w `_robocze/rozmowy/`: nigdy nie są usuwane ani łączone. Najwyżej archiwizowane.
- **Zagajniki pomocników.**
- **Skrzynka właściciela** (`_skrzynka/`): czyści ją wyłącznie jej własna procedura (SK-08).
- **Profil Firefoksa właściciela**, w którym jest jego magazyn wycinków, i procesy na portach 5173 i 4173.
- **Wydania na GitHubie, tagi i wpisy w `updates.json`.** Zainstalowany Yoink szuka aktualizacji właśnie tam (RP-06), a wydanie to jedyne miejsce, z którego da się pobrać podpisaną wersję. Stare wydanie nie jest śmieciem.
- **Historyczne przykłady w `tests/fixtures/`** (stare kopie i stany bazy, pliki wzorcowe eksportu): zostają w repo na zawsze (TE-08, TE-14). Wyglądają na przestarzałe, bo takie są, i właśnie po to istnieją.
- **Wzorce w `docs/wzorce/`**: zaakceptowany wygląd i brzmienie.
- **Pliki innych programów** w folderach tymczasowych.
- **Historia gita.** Jej przepisywanie to sprawa zastrzeżona dla właściciela.

## PO-07 Przenoszenie

Przeniesienia plików robisz osobnym commitem od ich edycji, żeby git nie zgubił historii pliku (GT-03). Po przeniesieniu aktualizujesz wszystkie odwołania: importy, INDEKS, wpisy w HACZYKACH.

## PO-08 Łączenie

- **Łączenie w kodzie to refaktor**: z testami wszystkiego, czego dotyka. Po połączeniu zostaje jedno źródło prawdy, a stara implementacja znika w tym samym kroku.
- **Łączenie w dokumentacji** zachowuje identyfikatory: jeśli dwa wpisy w HACZYKACH albo w WARSZTACIE się dublują, zostaje jeden, a drugi zamienia się w odsyłacz do niego, żeby odwołania w kodzie nadal prowadziły we właściwe miejsce.
