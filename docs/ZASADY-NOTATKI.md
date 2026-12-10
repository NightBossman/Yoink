# Zasady: notatki właściciela → plan pętli

Ta procedura zamienia surowe notatki właściciela (najczęściej zebrane po kilku tygodniach codziennego używania wersji 1.0.0) w profesjonalny plan kolejnej pętli. Właściciel może przyjść z notatkami do kierownika w repo albo do modelu piszącego dokumentację w czacie. Obie strony stosują tę samą procedurę, żeby plan zawsze miał ten sam kształt.

## Zasada przewodnia

Notatki to surowiec, a nie specyfikacja. Zawierają po kilka spraw w jednym zdaniu, skróty myślowe, porównania i potoczne określenia, rzeczy oczywiste dla autora i nieoczywiste dla nikogo innego. Zadaniem procedury jest wydobyć z nich zamiar i ułożyć go w plan, a nie przepisać notatki w ładniejszej formie. Określenia, które zostają w dokumentacji, trafiają do SLOWNIKA jako określenia robocze (PL-13).

Nic z notatek nie trafia do kodu bezpośrednio. Najpierw powstaje plan, potem właściciel go widzi, dopiero potem zaczynają się etapy.

## Kształt pętli 2

Właściciel ustalił z góry, jak ma wyglądać pętla 2: **niewiele nowych funkcji, a reszta to poprawki, refaktory i kosmetyka.** Szkielet w `docs/PETLA-2.md` ma już nowe funkcje (panel boczny, tagi, Gablota z odznakami). Notatki, które dokładają kolejne duże funkcje, nie rozdmuchują pętli po cichu: zarys planu (krok 6) pokazuje je osobno, z propozycją, które wejdą teraz, a które przejdą na listę odłożonych na kolejną pętlę, i to właściciel wybiera.

Druga stała cecha pętli 2: **każda zamknięta kategoria to wydanie pośrednie** z podpisanym plikiem `.xpi` i wpisem w `updates.json` (RP-07). Zainstalowany Yoink pobierze je sam, więc kategoria musi kończyć się stanem, który nadaje się do codziennego używania, a nie półproduktem.

## Krok 1. Rozpoznanie stanu dodatku

Przed czytaniem notatek ustal, gdzie Yoink jest teraz. Przeczytaj:

- `docs/STATUS.md` i `docs/INDEKS.md`,
- `docs/KONCEPCJA.md`,
- podsumowania kategorii poprzedniej pętli (`docs/raporty/*-PODSUMOWANIE.md`), zwłaszcza sekcje o długu przekazanym dalej i kandydatach na czerwone szwy,
- katalog uwag właściciela (`docs/UWAGI.md`), zwłaszcza uwagi zaklasyfikowane jako materiał na kolejną pętlę,
- historię skrzynki (`docs/SKRZYNKA.md`): pozycje zaplanowane „na później”,
- katalog zdarzeń (`docs/ZDARZENIA.md`), zwłaszcza zdarzenia z pustą kolumną „Kto nasłuchuje”: to miejsca, w których Yoink coś robi, a właściciel tego nie widzi ani nie słyszy,
- szkielet pliku pętli (`docs/PETLA-2.md`),
- `docs/DECYZJE.md`, `docs/HACZYKI.md` i `docs/DLUG.md`,
- podsumowania kategorii w `docs/STOPER.md`: jakie etapy wychodziły ponad godzinę albo ponad dwukrotność mediany, żeby nowa pętla dzieliła je drobniej.

Bez tego plan może zaproponować rzeczy już zrobione albo sprzeczne z decyzjami, które ktoś kiedyś świadomie podjął.

## Krok 2. Rozbicie na pojedyncze pozycje

Przeczytaj notatki w całości, a potem rozbij je na pojedyncze, niezależne pozycje. Każda pozycja dostaje numer (`N-01`, `N-02` itd.) i dwie wersje:

- **oryginał:** słowa właściciela dosłownie,
- **interpretacja:** co ta pozycja oznacza w kontekście istniejącego dodatku, jednym albo dwoma zdaniami.

Jeśli jedno zdanie notatek zawiera trzy sprawy, to trzy pozycje. Jeśli trzy zdania w różnych miejscach mówią o tym samym, to jedna pozycja z trzema oryginałami.

**Notatki o szybkości i skali** („magazyn muli przy kilku tysiącach wycinków”) sprawdzasz pomiarem na danych z generatora (TE-06, WD-09), a nie na prawdziwym magazynie właściciela, którego nie masz i mieć nie powinieneś (SK-09).

## Krok 3. Klasyfikacja

Każdej pozycji przypisz rodzaj:

- **funkcja:** nowa możliwość, której Yoink dziś nie ma,
- **zachowanie:** zmiana działania istniejącej funkcji (zgarnianie, przełącznik, katalog, podświetlanie, liczniki),
- **dane i formaty:** baza, dziennik, eksport, kopie, import; zawsze z pytaniem o migrację (TE-08),
- **interfejs i wygląd:** widoki, układ, ozdoby, czytelność,
- **dźwięk** (zmiana brzmienia tylko przez wybór właściciela, DZ-03),
- **wydajność,**
- **refaktor:** zmiana struktury kodu bez zmiany działania dodatku,
- **poprawka:** coś działa inaczej, niż powinno.

Sprawdź przy tym trzy rzeczy:

1. **Duplikaty.** Czy pozycja nie powtarza uwagi z katalogu, długu z podsumowań albo pozycji ze szkieletu pętli? Jeśli tak, połącz je i odnotuj wszystkie źródła.
2. **Sprzeczności z dodatkiem i dokumentacją.** Czy pozycja nie kłóci się z KONCEPCJĄ, z DECYZJAMI albo z inną pozycją notatek? Sprzeczność techniczną rozstrzygasz sam. Sprzeczność dotyczącą tego, jak dodatek ma działać dla właściciela, zbierasz do pytań. Pozycja, która wymaga nowego uprawnienia albo zmiany identyfikatora czy formatu bez migracji, to zawsze pytanie: to sprawy zastrzeżone (AGENTS).
3. **Niejasności.** Czy da się zrozumieć zamiar? Jeśli pozycja dopuszcza kilka sensownych interpretacji, które prowadzą do różnego działania, to pytanie. Jeśli interpretacje różnią się tylko technicznie, wybierz rozsądną i zapisz ją. Jeśli różnią się tak, że oba warianty mogłyby współistnieć, zasada właściciela „wszystkie opcje” (KONCEPCJA) mówi: oba jako ustawienie z wartością domyślną.

## Krok 4. Pytania do właściciela

Zbierz wszystkie sprzeczności i niejasności dotyczące działania dodatku w jedną, uporządkowaną listę. Przy każdym pytaniu podaj swoją propozycję, żeby właściciel mógł odpowiedzieć krótko. Nie pytaj o kwestie techniczne ani o estetykę opisową: jeśli coś da się pokazać (np. dwa warianty wyglądu albo dwa brzmienia), pokaż zamiast pytać.

## Krok 5. Kategorie

Pogrupuj pozycje w kategorie według tematu, a nie według kolejności w notatkach. Ustal kolejność kategorii według zależności:

1. porządki na start pętli (PO-01) i refaktory, na których stoją inne zmiany,
2. zmiany danych i formatów (z migracjami) oraz nowe systemy,
3. funkcje korzystające z nowych systemów,
4. interfejs, wygląd, dźwięk i dopracowanie.

Pamiętaj o przystankach wydajności „Ścinanie” po każdych trzech kategoriach i na końcu pętli (WD-01), o porządkach co około pięć kategorii i o tym, że każda kategoria pętli 2 kończy się wydaniem. Pozycje drobne i niepasujące nigdzie indziej możesz zebrać w kategorię „Poprawki i dopracowanie”, ale nie wrzucaj tam niczego, co zasługuje na własną kategorię tylko dlatego, że tak jest szybciej.

## Krok 6. Zarys planu do akceptacji

Zanim napiszesz pliki, pokaż właścicielowi zarys:

- listę kategorii z nazwami, krótkim celem i przybliżoną liczbą etapów, z zaznaczeniem, które kategorie dodają nowe funkcje, a które poprawiają istniejące,
- przyporządkowanie pozycji notatek do kategorii (żeby było widać, że nic nie zginęło),
- listę pozycji świadomie odłożonych na kolejną pętlę albo odrzuconych, z uzasadnieniem,
- spis plików, które powstaną albo zostaną zmienione, z porcją dla każdego (PA-05).

Każda pozycja notatek musi gdzieś trafić: do kategorii, na listę odłożonych albo na listę odrzuconych. Pozycja, która po prostu zniknęła, to najgorszy możliwy wynik tej procedury.

## Krok 7. Pliki planu

Po akceptacji zarysu i spisu napisz pliki porcjami, po jednym do trzech, nigdy wszystkie naraz. Każda porcja zaczyna się linią postępu: ile napisano i ile zostało (PA-05). Kolejność:

1. plik pętli (`docs/PETLA-2.md`), uzupełniający szkielet,
2. pliki kategorii (`docs/P02/K01-NAZWA.md` itd.), po jednym do trzech w porcji,
3. aktualizację `docs/KONCEPCJA.md`, jeśli notatki zmieniają założenia dodatku (z wyraźnym oznaczeniem, co się zmieniło i od której pętli, w sekcji „Zmiany w kolejnych pętlach”),
4. aktualizację `docs/SLOWNIK.md` o nowe pojęcia (np. tag, panel boczny, odznaka),
5. aktualizację katalogu uwag: każda uwaga przeniesiona do planu dostaje identyfikator etapu albo kategorii, w której zostanie zrealizowana,
6. aktualizację `docs/INDEKS.md` i `docs/STATUS.md`,
7. plik z radą co do effortu dla właściciela (`docs/EFFORT-P02.md`, z adnotacją, że kierownik go pomija).

Etapy podlegają tym samym zasadom co w każdej pętli: plan na około 50 minut, wykonanie w całości, stan działający na koniec, podział wzdłuż naturalnych granic, zamknięcie każdej kategorii z Wielkimi Testami i rozszerzonym podsumowaniem. Numeracja kategorii zaczyna się od K01, bo każda pętla liczy kategorie od nowa. Wersje w trakcie pętli 2 to 1.y.z (każda zamknięta kategoria to kolejne 1.y.0), a koniec pętli to 2.0.0.

## Nadgorliwość

Plan z notatek ma tendencję do puchnięcia, bo każda pozycja wydaje się mała, gdy czyta się ją osobno. Pilnuj dwóch rzeczy:

- **Nie upychaj.** Pozycja nie trafia do kategorii, z którą tematycznie nie ma nic wspólnego, tylko dlatego, że tam jest wolne miejsce.
- **Nie przyspieszaj.** Pozycja dotykająca miejsc newralgicznych (baza, migracje i kopie, dziennik, moduł czasu, katalog, przełącznik, manifest) albo kilku systemów naraz nie jest drobiazgiem, nawet jeśli w notatkach zajmuje pół linijki. Tagi wyglądają na „etykietkę przy wycinku”, a oznaczają nowe pole w bazie, migrację, nowy indeks, zmianę formatów eksportu i kopii, filtr w magazynie i nowe przykłady w testach. W razie wątpliwości planuj pozycję jako większą.
