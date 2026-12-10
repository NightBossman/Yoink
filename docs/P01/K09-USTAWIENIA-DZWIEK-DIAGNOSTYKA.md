# P01-K09 · Ustawienia, dźwięk i diagnostyka

**Cel kategorii:** po porządkach Yoink dostaje pełną warstwę charakteru i zaufania: presety charakteru, dźwięki brzmiące dokładnie jak zaakceptowany wzorzec, wskaźnik stanu ze wszystkimi przyczynami i Diagnostykę, która mówi prostym językiem, co się stało i co zrobić.
**Wejście:** K02 (karta ustawień, komponenty), K03 (wskaźnik, plakietka, tryb awaryjny), K06 (kopie i przypomnienie), K07 (słownik i przebudowy jako nowe źródła problemów), K08 (spłacony dług wydajności).
**Zasady ponad obowiązkowe:** PORZADKI, WYGLAD, DZWIEK.

---

### P01-K09-E01 · Porządki I

**Cel:** czysty stół po sześciu kategoriach, zanim przyjdzie szlif wyglądu i dźwięku.
**Zakres:** pełny zakres z PO-02: repo, GitHub (gałęzie, artefakty, cache CI), foldery poza repo i `.cache/` (stare profile testowe, stare wersje słownika i jego źródła, buildy), spłata długu technicznego z `docs/DLUG.md`, łączenie duplikatów w kodzie i w HACZYKACH oraz WARSZTACIE, metody atrapy `browser.*`, których dodatek już nie używa, zgodność INDEKSU, aktualizacja README; raport z manifestem usunięć w `docs/raporty/` (PO-04).
**Pułapki:** procedura: ZASADY-PORZADKI. Najpierw diagnoza, potem usuwanie (PO-03): źródło słownika w `.cache/` wygląda na śmieć, a bez niego build pobiera je od nowa. Nietykalne z PO-06, szczególnie historyczne przykłady w `tests/fixtures/` i wzorce w `docs/wzorce/`. Przeniesienia osobnym commitem (PO-07). Wszystko spoza gita do Kosza (PO-05).
**Gotowe, gdy:** raport porządków z manifestem usunięć, przeniesień i spłaconego długu jest w `docs/raporty/`, ślad projektu na dysku mieści się w 5 GB (SR-09), a w DLUG nie ma pozycji długu technicznego z terminem „najbliższe porządki”.
**Rodzaj:** infrastrukturalny.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K09-E02 · Presety charakteru

**Cel:** właściciel wybiera charakter Yoinka jednym kliknięciem, a zmianę widać od razu wszędzie.
**Zakres:** w sekcji „Wygląd i dźwięk”: lista „Rozmycie szkła i kolorowe plamy tła” (pełne / uproszczone, WG-04); presety „Minimalizm”, „Wizja autora”, „Balans” z KONCEPCJI w części wizualnej, z przełączeniem na „Własne” po ręcznej zmianie i podglądem na żywo (WG-11).
**Pułapki:** Yoink ma jeden wygląd, jasną Matówkę, i żadnego trybu ciemnego (D-0003); presety zmieniają ozdoby, nigdy paletę. Szarość tylko w rolach z WG-03, a #1E1E1E wyłącznie jako ciemne tło pod tekstem (D-0004). Część dźwiękowa presetów dochodzi w E03 i nie może zmienić tego, co ustawia część wizualna.
**Gotowe, gdy:** każdy widok ma zrzuty w obu wariantach rozmycia, obejrzane według WG-15, przełączenie presetu zmienia otwarte strony bez przeładowania, a test kontrastu axe przechodzi w obu wariantach.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K09-E03 · Dźwięki

**Cel:** zgarnięcie, usunięcie, ostrzeżenie i błąd brzmią dokładnie tak jak zaakceptowany wzorzec, w trzech charakterach do wyboru.
**Zakres:** jeden moduł dźwięku na czystym Web Audio API, z parametrami przeniesionymi dosłownie z `docs/wzorce/pokaz-brzmien.html` do jednego pliku danych, z jawną mapą nazw (DZ-02, DZ-03); odtwarzanie wyłącznie w tle dodatku, z leniwie tworzonym kontekstem (DZ-06); sprawdzenie na prawdziwej ścieżce, czy Firefox pozwala tłu grać przez Web Audio, a jeśli nie, plan B z nagraniami renderowanymi przez `OfflineAudioContext` (DZ-06, DZ-10), wynik w HACZYKACH; podpięcie dźwięków do zgarnięcia, usunięcia, „Cofnij”, trybu awaryjnego i błędów zapisu wyłącznie w odpowiedzi na działanie właściciela (DZ-01, DZ-07, DZ-09); ustawienia: zestaw (Cisza, Tylko problemy, Pełne), charakter (Szkło, Bąbel, Drewno; domyślnie Bąbel) z przyciskiem podglądu odtwarzającym cztery dźwięki po kolei, głośność (domyślnie cicho) z dźwiękiem po puszczeniu suwaka (DZ-14); część dźwiękowa presetów charakteru.
**Pułapki:** zmiana choćby jednego herca to sprawa właściciela (DZ-03). Dźwięk nie kłamie: zgarnięcie gra dopiero po zapisie, a nie przed nim (DZ-01). Dźwięk nie wyprzedza paska o więcej niż kilkadziesiąt milisekund (DZ-06). Testy z domyślną blokadą odtwarzania Firefoksa, bo narzędzia testowe ją zwykle wyłączają (DZ-10, HAK-011). Wyciszenie karty nie dotyczy dźwięków tła, a opis zestawu „Cisza” mówi to jednym zdaniem (DZ-11). Kliknięcia na początku i końcu dźwięku (HAK-012) wykluczają rampy wzorca: nie skracasz ich.
**Gotowe, gdy:** w teście z wczytanym dodatkiem i domyślną blokadą odtwarzania zgarnięcie przez menu i przez skrót zgłasza odtworzenie dźwięku zgarnięcia w wybranym charakterze, „Cisza” nie tworzy kontekstu dźwięku, a nieudany dźwięk nie przeszkadza w zgarnięciu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K09-E04 · Wierność dźwięków i pracownia

**Cel:** dowód pomiarem, że dodatek gra to samo co wzorzec, i miejsce, w którym da się wszystkiego posłuchać.
**Zakres:** test wierności w Firefoksie: każdy z dwunastu dźwięków renderowany przez `OfflineAudioContext` kodem wzorca i kodem modułu, porównanie obwiedni głośności, czasu trwania i dominującej częstotliwości, z tolerancją tylko dla szumu (DZ-04); test higieny: szczyt poniżej pełnej skali przy maksymalnej głośności, cisza na końcu, brak skoku na początku i końcu (DZ-08); pracownia dźwięku jako strona deweloperska z dwunastoma dźwiękami w układzie wzorca, grającymi przez prawdziwą drogę, z wynikami pomiarów (DZ-15).
**Pułapki:** kod wzorca do testu bierzesz z pliku wzorca, a nie z kopii przepisanej do testu, bo wtedy porównywałbyś moduł sam ze sobą. Pracownia istnieje tylko w trybie deweloperskim i nie trafia do zbudowanego dodatku. Właściciel nie jest testerem: nie prosisz go o odsłuch (DZ-04).
**Gotowe, gdy:** test wierności przechodzi dla wszystkich dwunastu dźwięków, a celowa zmiana jednego parametru w module (sprawdzona i cofnięta) sprawia, że test pada.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K09-E05 · Wskaźnik stanu

**Cel:** kropka nad „i” mówi prawdę o stanie Yoinka w każdej chwili, kolorem i kształtem.
**Zakres:** pięć stanów z KONCEPCJI z kształtami (pusty pierścień, pełne kółko, trójkąt, krzyżyk, romb) i kolejnością ważności; zbieranie przyczyn ze wszystkich systemów w jednym module stanu: wstrzymanie, tryb awaryjny, cofnięty dostęp do stron, brak kopii, nieudana kopia automatyczna, błędy bazy i zapisu, brak miejsca, nieudane wczytanie słownika, trwająca przebudowa form (informacja w opisie, bez zmiany koloru); płynne przejścia bez migania (WG-05); podpowiedź i opis dla czytników ekranu; kliknięcie otwiera ustawienia na zakładce Diagnostyka; ikona i plakietka zmieniają się także bez otwartych stron dodatku (RZ-08). Stan niebieski dostaje przyczynę w K10.
**Pułapki:** trójkąt wyśrodkowany optycznie, w tym samym miejscu co pozostałe kształty, niezależnie od kroju i powiększenia (WG-09, WG-16). Stan to wynik przyczyn, a nie ostatnie zdarzenie: usunięcie przyczyny przywraca kolor, który wynika z pozostałych. Problem, który pojawił się sam, zmienia stan po cichu (DZ-01).
**Gotowe, gdy:** test wywołuje każdą przyczynę i sprawdza kolor, kształt, opis i powrót po jej usunięciu, także przy kilku przyczynach naraz, a zrzuty każdego stanu w okienku przy 100% i 150% pisma oraz przy skalowaniu 125% zostały obejrzane (TE-11, HAK-022).

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K09-E06 · Diagnostyka i komplet ustawień

**Cel:** każdy problem ma opis prostym językiem i, gdzie się da, przycisk naprawy, a karta ustawień jest kompletna.
**Zakres:** zakładka Diagnostyka (KONCEPCJA): samosprawdzenie (baza otwiera się i przyjmuje zapis, menu jest zarejestrowane, uprawnienia są nadane), lista bieżących problemów z opisem „co się stało, dlaczego, co zrobić” i przyciskiem naprawy („Zrób kopię teraz”, „Spróbuj ponownie”, „Przywróć dostęp”), przycisk „Sprawdź teraz”; wpis o zablokowanych dźwiękach bez zmiany koloru wskaźnika (DZ-06); przegląd kompletności ustawień: wszystkie sekcje z KONCEPCJI poza Statystykami (te w K10), każda opcja z etykietą, wartością, jednym zdaniem opisu i „Przywróć domyślne” w sekcji.
**Pułapki:** samosprawdzenie zapisu nie może zostawić śladu w dzienniku ani w liczbach: zapis próbny idzie do `meta` i jest usuwany w tej samej transakcji. „Przywróć dostęp” wywołuje `permissions.request` z kliknięcia na stronie ustawień, bo Firefox inaczej odmówi (RZ-02). Komunikaty bez treści wycinków, tytułów i adresów (DN-12) i bez żargonu (PL-13). Diagnostyka to ekran do czytania (WG-16).
**Gotowe, gdy:** dla każdej przyczyny z E05 Diagnostyka pokazuje opis, a gdzie przewidziano, przycisk naprawy, który usuwa problem w teście z wczytanym dodatkiem; test porównuje listę sekcji i opcji z KONCEPCJĄ.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K09-E07 · Zamknięcie: Ustawienia, dźwięk i diagnostyka

**Rodzaj:** zamykający
**Cel:** drobne domknięcia, Wielkie Testy kategorii i jej zamknięcie.
**Zakres:** tylko drobne domknięcia; testy scenariuszowe:
- „preset »Minimalizm«: panele bez rozmycia, bez animacji przyrostu, dźwięki »Tylko problemy«; zgarnięcie jest ciche, tryb awaryjny gra ostrzeżenie”,
- „cofnięcie dostępu do stron: zgarnięcie działa, wskaźnik żółty, Diagnostyka opisuje problem, »Przywróć dostęp« go usuwa”,
- „baza odmawia zapisu: zgarnięcie kończy się czerwonym stanem i dźwiękiem błędu, bez częściowego zapisu”.
**Pułapki:** procedura zamknięcia: PA-01, TE-09, CI-11, WD-09. Przegląd spójności obejmuje wszystkie widoki w obu wariantach rozmycia: to dowody do warunku WO-21 przy zamknięciu pętli.
**Gotowe, gdy:** bramka kategorii zielona, podsumowanie i „Co nowego” napisane.

<!-- Wynik (RRRR-MM-DD): … -->
