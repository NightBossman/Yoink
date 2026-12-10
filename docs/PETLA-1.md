# Pętla 1: Yoink 1.0.0

> **Zakres:** kompletny Yoink według KONCEPCJI: zgarnianie z formatowaniem i przełącznikiem Zgarnij/Usuń, magazyn z trzema widokami, eksport, obie kopie, odmiany i podświetlanie, ustawienia z dźwiękami i presetami charakteru, wskaźnik stanu z diagnostyką, statystyki i „Co nowego”, zakończony podpisanym plikiem `.xpi`, który aktualizuje się sam.
> **Rozmiar:** 12 kategorii, 67 etapów. Zmiany rozmiaru w trakcie pętli: sekcja „Zmiany planu”.
> **Wersje:** w trakcie 0.y.z (MINOR za kategorię, PATCH za etap czysto naprawczy), na koniec 1.0.0. Wersje 0.y.z nie są wydawane: do K12 Yoink działa wczytany tymczasowo przez `web-ext run`, a pierwszym wydaniem jest podpisany plik 1.0.0 (decyzja właściciela, KONCEPCJA).

Definicja ukończenia etapu z `AGENTS.md` obowiązuje przy każdym etapie i nie jest powtarzana w opisach. Wyjątek: w pierwszej kategorii narzędzia dopiero powstają, więc bramka obowiązuje stopniowo, w miarę jak powstają jej części.

## Uzasadnienie kolejności

- **K01 Fundament** stawia repo, w którym reguły są egzekwowane maszynowo od pierwszego commita, oraz oba poziomy testów w Firefoksie (TE-10). Narzędzie do testów z wczytanym dodatkiem musi istnieć od początku, bo każda następna kategoria dotyka menu, tła albo skryptów na stronach, których nie da się sprawdzić inaczej.
- **K02 Dane, czas i teksty** buduje wszystko, co newralgiczne, zanim cokolwiek zostanie zgarnięte: warstwę danych z migracjami, dziennik z podsumowaniami, moduł czasu z granicą dnia, moduł liczb i odmian oraz kartę ustawień. Karta ustawień powstaje tak wcześnie, bo każda ozdoba dostaje swoje ustawienie w tym samym etapie co ona (WG-11), więc ustawienia muszą istnieć, zanim pojawi się pierwsza ozdoba.
- **K03 Zgarnianie** to najcieńsza pełna pętla użycia: zaznaczam tekst, wybieram „Zgarnij”, widzę pasek, okienko pokazuje +1, a wycinek leży w Worku z formatowaniem. Każde ogniwo jest prawdziwe. Po K03 Yoink jest używalny, a każdy następny etap ma gdzie się wpiąć i na czym sprawdzić swoją pracę. To najważniejsza decyzja kolejności: agent bez działającej pętli sprawdza tylko, czy liczby się zgadzają.
- **K05 Magazyn przed K06 Eksportem i kopiami**, bo eksport korzysta z widoków i zakresów magazynu („bieżący widok”, „jedna strona”, „jeden dzień”).
- **K06 Eksport i kopie wcześnie**, przed odmianami. Utrata wycinków to najgorszy błąd dodatku (KONCEPCJA, „Granice”), a K07 pierwszy raz zmienia schemat bazy z prawdziwymi danymi (formy słów). Kopie mają istnieć, zanim przyjdzie pierwsza poważna migracja.
- **K07 Odmiany i podświetlanie** to technicznie najtrudniejsza kategoria (słownik, skrypt na cudzych stronach). Stoi tuż przed Ścinaniem II, które od razu zmierzy jej koszt na stronach.
- **K09 Ustawienia, dźwięk i diagnostyka** po porządkach: pełna diagnostyka potrzebuje wszystkich źródeł problemów (zapis, kopie, uprawnienia, słownik, tryb awaryjny), a wygląd i dźwięk dostają szlif, gdy wszystkie widoki już istnieją.
- **K10 Statystyki i „Co nowego”** jako ostatnia kategoria funkcji: statystyki czytają dziennik istniejący od K02, ale mają sens dopiero na pełnym zestawie danych, a „Co nowego” potrzebuje gotowej drogi aktualizacji. Kategoria kończy się zebraniem materiału wejściowego do pętli 2.
- **K11 Ścinanie końcowe i K12 Oddanie i wydanie**: najpierw spełnione budżety, potem pierwszy podpis, `updates.json` i podręcznik.

## Kategorie

| Kategoria | Nazwa | Etapy | Zasady ponad obowiązkowe | Rodzaj |
|---|---|---|---|---|
| K01 | Fundament | 7 | SRODOWISKO, GIT, REPO, CI, STRAZNIK, TESTY, ROZSZERZENIE | zwykła |
| K02 | Dane, czas i teksty | 7 | DANE, POLONIZACJA, WYGLAD | zwykła |
| K03 | Zgarnianie | 9 | ROZSZERZENIE, DANE, WYGLAD | zwykła |
| K04 | Ścinanie I | 1 | WYDAJNOSC | przystanek |
| K05 | Magazyn | 7 | WYGLAD, POLONIZACJA, DANE | zwykła |
| K06 | Eksport i kopie | 7 | DANE, FORMATY | zwykła |
| K07 | Odmiany i podświetlanie | 7 | ROZSZERZENIE, WYDAJNOSC, DANE | zwykła |
| K08 | Ścinanie II | 1 | WYDAJNOSC | przystanek |
| K09 | Ustawienia, dźwięk i diagnostyka | 7 | PORZADKI, WYGLAD, DZWIEK | zwykła, z porządkami |
| K10 | Statystyki i Co nowego | 7 | DANE, WYGLAD, POLONIZACJA | zwykła |
| K11 | Ścinanie końcowe | 1+ | WYDAJNOSC | przystanek |
| K12 | Oddanie i wydanie | 6 | ODDANIE, ROZSZERZENIE, REPO | oddanie |

**Rytm:** przystanek „Ścinanie” po każdych trzech kategoriach (K04 po K01–K03, K08 po K05–K07), ścinanie końcowe jako przedostatnia kategoria (WD-01) i oddanie jako ostatnia (OD-01). Porządki są pierwszym etapem K09, czyli po sześciu kategoriach zwykłych i zaraz po przystanku (PO-01: najpierw ścinanie, potem porządki).

**Kolejność wykonania:** zgodna z numeracją.

## Warunki odbioru

Pętla jest skończona, gdy wszystkie warunki są spełnione. Warunki opisują to, co właściciel może zrobić albo zobaczyć, a nie moduły. Rodzaj warunku mówi, czym się go sprawdza: **[M]** pomiarem, **[P]** ścieżką w dodatku (ekran i sekwencja kliknięć), **[O]** oceną właściciela (kierownik przedstawia dowody, właściciel orzeka).

| Warunek | Rodzaj | Opis | Kategorie |
|---|---|---|---|
| WO-01 | [P] | Zaznaczam słowo na dowolnej stronie i wybieram z menu „Zgarnij „…””: przy zaznaczeniu pojawia się pasek „Zgarnięto”, słychać krótkie pyknięcie, a okienko pokazuje +1 w „Dziś” i „W {miesiącu}”. To samo daje skrót klawiszowy. | K03, K09 |
| WO-02 | [P] | Gdy zaznaczę ten sam tekst na tej samej podstronie, menu proponuje „Usuń „…” z Yoinka”; na innej podstronie znów „Zgarnij”. | K03 |
| WO-03 | [P] | Zgarnięty fragment zachowuje pogrubienia, kursywę, listy, tabele i linki, bez obrazków i bez odnośników przypisów w rodzaju [12]; nic wykonywalnego ze strony nie trafia do Yoinka. | K03 |
| WO-04 | [P] | Na stronie chronionej (np. w widoku PDF) zgarnięcie zapisuje sam tekst w trybie awaryjnym, z wyjaśnieniem na pasku i żółtą kropką. | K03, K09 |
| WO-05 | [P] | Magazyn ma trzy widoki: Worek z linią „Od ostatniej wizyty”, Strony (wersje językowe jednej witryny stoją obok siebie, ze znacznikami nowości) i Dni („Dziś”, „Wczoraj”, dalej pełne daty), ze stronicowaniem w rodzaju „21–40 z 734”. | K03, K05 |
| WO-06 | [P] | Szczegóły wycinka pokazują podstronę, godzinę i kontekst słówka; link prowadzi do miejsca fragmentu na stronie; mogę dodać notatkę i flagę „Do zgłębienia”. | K05 |
| WO-07 | [P] | Wyszukiwanie z filtrami (strona, rodzaj, język, flaga, daty) znajduje „źródło” po wpisaniu „zrodlo” i „palimpsestu” po zgarnięciu „palimpsest”. | K05, K07 |
| WO-08 | [P] | Usunięcie wycinka nie zmniejsza liczników, a „Cofnij” przywraca go w całości. | K02, K05 |
| WO-09 | [P] | Na stronie, z której coś zgarnąłem, zgarnięte miejsca świecą się pasem zakreślacza, także w odmienionych formach polskich słów, a dymek pokazuje datę zgarnięcia i prowadzi do magazynu. Wstrzymanie Yoinka gasi podświetlenia. | K07 |
| WO-10 | [P] | Eksport do TXT, MD i JSON w każdym układzie i zakresie daje pliki zgodne ze wzorcami z `docs/FORMATY.md`. | K06 |
| WO-11 | [P] | „Zrób obie” zapisuje dwie kopie, a import do czystego profilu w trybie „Zastąp” odtwarza magazyn, ustawienia, dziennik i liczniki; „Połącz” nie tworzy duplikatów; uszkodzona kopia jest odrzucana z jasnym komunikatem. | K06 |
| WO-12 | [P] | Włączone automatyczne kopie zapisują się co 7 dni do `Pobrane/Yoink` i zostawiają 5 ostatnich plików; po 30 dniach bez kopii kropka robi się żółta. | K06 |
| WO-13 | [P] | Kropka nad „i” pokazuje pięć stanów kolorem i kształtem; kliknięcie prowadzi do Diagnostyki, która mówi prostym językiem, co się stało i co zrobić. | K03, K09 |
| WO-14 | [P] | Ustawienia mają nazwane sekcje, opis każdej opcji i „Przywróć domyślne”; trzy presety charakteru, trzy charaktery dźwięku z podglądem i trzy zestawy. | K02, K09 |
| WO-15 | [P] | Statystyki mają dziesięć działów z filtrami i filtrowaniem krzyżowym i otwierają się od razu przy skali testowej. | K10 |
| WO-16 | [P] | Po aktualizacji kropka robi się niebieska i prowadzi do „Co nowego”. | K10, K12 |
| WO-17 | [M] | Twarde budżety z KONCEPCJI i z WD-03 są spełnione przy skali testowej (50 000 wycinków, 250 000 wpisów dziennika). | K04, K08, K11 |
| WO-18 | [M] | Kwoty z tabeli „Zakres wersji 1.0.0” są spełnione (TE-14). | K10, K11 |
| WO-19 | [P] | Podpisany plik `Yoink-1.0.0.xpi` z wydania instaluje się w świeżym profilu Firefoksa, a podpisana wersja próbna 0.y.z, zainstalowana wcześniej w innym świeżym profilu, sama aktualizuje się do 1.0.0 z `updates.json` na Pages. | K12 |
| WO-20 | [P] | Podręcznik 1.0.0 w PDF jest dołączony do wydania i każdy jego krok sprawdzono na komputerze (OD-05). | K12 |
| WO-21 | [O] | Yoink wygląda jak wybrany styl C · jasna Matówka, bez trybu ciemnego, a dźwięki brzmią jak wzorzec. Kierownik przedstawia zrzuty wszystkich widoków i wynik testu wierności dźwięków. | K09, K12 |

Kolumna „Kategorie” to jedyne źródło pokrycia: warunek bez kategorii oznacza brak w planie.

## Haczyki powrotu

Każda skala czasu ma coś, co ciągnie właściciela z powrotem (KONCEPCJA, „Pętla użycia”). Pusta skala to skala, w której dodatek jest obojętny.

| Skala | Haczyk | Kategorie |
|---|---|---|
| Minuty, w trakcie czytania | Pasek przy zaznaczeniu i pyknięcie; podświetlenie pokazujące, co już kiedyś zgarnął | K03, K07, K09 |
| Sesja | Znaczniki nowości przy stronach, linia „Od ostatniej wizyty”, wycinki „Do zgłębienia” | K05 |
| Doba | Liczniki „Dziś” i „W {miesiącu}” w okienku | K03 |
| Tydzień i dłużej | Statystyki z seriami, kamieniami milowymi i powracającymi słowami; przypomnienie o kopii | K06, K10 |

## Czego w tej pętli nie ma

Zapisane wprost, żeby nie było wątpliwości ani pokusy.

- **Panel boczny, tagi i Gablota z odznakami:** pętla 2 (`docs/PETLA-2.md`).
- **Podpisane wydania w trakcie pętli:** pierwszym wydaniem jest 1.0.0 (K12); wersje 0.y.z działają tylko wczytane tymczasowo. Jedyny wyjątek to wersja próbna w K12, podpisana tylko po to, żeby przed 1.0.0 sprawdzić podpis i drogę aktualizacji; nie trafia do wydań ani do `updates.json`.
- **Synchronizacja między urządzeniami, zapis obrazków, wersja na telefon, eksport statystyk:** poza zakresem Yoinka (KONCEPCJA, „Granice”).
- **Inne przeglądarki niż Firefox:** nie są celem (SR-08).

## Przygotowania pod pętlę 2

Zasada: wiedz z góry, buduj w swoim czasie.

**Robimy zawczasu:** komponenty magazynu (wpis, lista, stronicowanie, wyszukiwanie) działają w dowolnym pojemniku, a nie tylko w karcie magazynu, bo panel boczny je użyje (WG-07, zapytania kontenerowe); migracje bazy i formatów kopii działają od K02 i K06, więc tagi w pętli 2 będą zwykłą migracją; dziennik zapisuje wszystkie fakty od pierwszego zgarnięcia, więc odznaki Gabloty będzie można policzyć także wstecz.

**Celowo nie robimy przed pętlą 2:** klucza `sidebar_action` w manifeście, pola tagów w bazie i w formatach, widoku odznak ani żadnego „miejsca na przyszłość” w interfejsie.

## Zmiany planu

<!-- Dopisywane w trakcie pętli: podzielone etapy (przyrostek literowy), nowe etapy i kategorie (kolejny numer), zmiany kolejności, z odwołaniem do DECYZJI albo UWAG. -->
