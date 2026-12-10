# P01-K07 · Odmiany i podświetlanie

**Cel kategorii:** Yoink rozpoznaje odmienione formy słów (polskie ze słownika, nieznane przez analogię, angielskie algorytmem Portera), a na stronach-źródłach zgarnięte miejsca świecą się pasem zakreślacza z dymkiem, bez spowalniania stron i bez dotykania ich struktury.
**Wejście:** K02 (warstwa danych, migracje), K03 (katalog, zapis, pasek), K05 (formy w trybie dokładnym, wyszukiwanie), K06 (kopie, bo ta kategoria pierwszy raz przebudowuje dane z prawdziwymi wycinkami).
**Zasady ponad obowiązkowe:** ROZSZERZENIE, WYDAJNOSC, DANE.

Technicznie najtrudniejsza kategoria pętli. Tuż po niej stoi Ścinanie II, które zmierzy jej koszt na stronach, więc w zwykłych etapach przekroczenia notujesz w DLUG, a nie gonisz ich w kółko (WD-01).

---

### P01-K07-E01 · Słownik odmian

**Cel:** słownik PoliMorf skompilowany przy budowaniu do zwartych części, które przechodzą walidator Mozilli.
**Zakres:** skrypt budowania w Node: pobranie źródła PoliMorf do `.cache/` z adresu i sumą kontrolną zapisanymi w repo, kompilacja do formatu binarnego podzielonego na części po kilka megabajtów (WD-10), z mapą form do lematów i lematów do form; format i sposób kompresji wybrane pomiarem (rozmiar, czas wczytania, czas odczytu) i zapisane w DECYZJACH; wpis w `AUTORZY.md` (BSD 2-clause, WG-10); cache źródła i wyniku w CI (CI-04); opis kroku pobierania w instrukcji budowania dla Mozilli (RZ-10); wyjątek od zakazu `fetch` w regule ESLinta z K01-E05, tylko dla modułu słownika i tylko dla adresów z `runtime.getURL`, z fragmentem negatywnym na adres spoza dodatku (TE-13).
**Pułapki:** źródło PoliMorf nigdy nie trafia do repo (GT-11). Walidator Mozilli ma limity rozmiaru pojedynczych plików i odrzuca duże pliki JavaScript i WebAssembly: słownik to dane binarne w częściach, a `web-ext lint` sprawdza paczkę z pełnym słownikiem w tym etapie, nie przy wydaniu (WD-10). Kompilacja jest deterministyczna: to samo źródło daje bajt w bajt ten sam wynik, bo Mozilla odtwarza paczkę ze źródeł.
**Gotowe, gdy:** `web-ext lint` przechodzi na paczce z pełnym słownikiem, dwie kolejne kompilacje dają identyczne pliki, a rozmiar słownika i czas kompilacji są w raporcie etapu jako nowe pozycje przekroju (WD-11).

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K07-E02 · Rozwijanie form

**Cel:** każde słowo wycinka rozwija się we wszystkie swoje formy w trzech trybach dopasowania.
**Zakres:** worker z leniwie wczytywanym słownikiem (WD-10): forma → lematy → wszystkie formy tych lematów; **zgadywanie dla słów spoza słownika** przez analogię do końcówki: nieznane słowo odmienia się tak jak znane słowo o najdłuższej wspólnej końcówce (tabela końcówek powstaje przy kompilacji słownika, sposób w DECYZJACH); **angielski** algorytmem Portera, wybierany po plakietce języka wycinka; trzy tryby (Dokładne, Odmiany ze słownika, Odmiany i zgadywanie nieznanych słów; domyślnie ostatni) w nowej sekcji ustawień „Podświetlanie i odmiany”; rozwinięcie po zapisie i pasku, w osobnym zapisie `wordForms`, z ponowieniem, gdy się nie uda (DN-06).
**Pułapki:**
- Forma może należeć do kilku lematów („mam” to forma „mieć” i „mama”): bierzesz formy wszystkich, bo podświetlenie za dużo jest lepsze niż za mało, a test utrwala tę decyzję.
- Algorytm Portera nie tworzy form, tylko obcina słowa do rdzenia („highlights” i „highlighted” dają ten sam rdzeń). Dla angielskiego w `wordForms` leżą rdzenie oznaczone jako rdzenie, a słowa strony i zapytania przechodzą przez ten sam algorytm.
- Słownik wczytuje się tylko w workerze i tylko przy potrzebie: nigdy przy budzeniu tła dla przełącznika ani w skrypcie na stronie (WD-06, WD-10).
- Przełącznik Zgarnij/Usuń zostaje dokładny (KONCEPCJA).
**Gotowe, gdy:** test pokazuje „jezioro” → jeziora, jezioru, jeziorem, jeziorze; zgarnięte „palimpsestu” ma wśród form „palimpsest”; „Retba” w trybie ze zgadywaniem daje Retby, Retbie, Retbę, Retbą (jak „ryba”); „highlights” i „highlighted” dają ten sam rdzeń; a czas pierwszego wczytania słownika i rozwinięcia fragmentu 50 000 znaków jest w raporcie etapu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K07-E03 · Wyszukiwanie z odmianami i przebudowa form

**Cel:** wyszukiwanie w magazynie korzysta z odmian, a zmiana trybu przebudowuje formy całego magazynu bez blokowania pracy.
**Zakres:** zapytanie przechodzi przez tę samą normalizację co formy (bez polskich znaków, rdzeń Portera dla słów angielskich) i trafia w indeks z K05; przebudowa form całego magazynu po zmianie trybu, w paczkach, z postępem, z możliwością przerwania i wznowienia (znacznik w `meta`, DN-05); przebudowa form istniejących wycinków z trybu dokładnego przy pierwszym uruchomieniu wersji z tym etapem, jako migracja danych (DN-09).
**Pułapki:** przebudowa biegnie w karcie dodatku, nie w tle, bo tło Firefox usypia w trakcie długiej pracy (RZ-03); jeśli karta się zamknie, przebudowa wznawia się przy następnym otwarciu. Do końca przebudowy wyszukiwanie działa na formach, które już są, i mówi o trwającej przebudowie. To pierwsza migracja na prawdziwych danych właściciela: kopie z K06 istnieją, a test migracji idzie na przykładach z `tests/fixtures/baza/` (TE-08).
**Gotowe, gdy:** wyszukanie „palimpsestu” znajduje wycinek „palimpsest”, przebudowa 50 000 wycinków z generatora przerwana w połowie kończy się po ponownym otwarciu karty z wynikiem identycznym jak bez przerwy, a czas przebudowy jest w raporcie etapu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K07-E04 · Skrypt podświetlania

**Cel:** zgarnięte miejsca świecą się na stronach-źródłach pasem zakreślacza, a strona tego nie odczuwa.
**Zakres:** wstrzykiwanie stałego skryptu tylko na strony-źródła, zgodnie z zasięgiem, tylko przy włączonym podświetlaniu i niewstrzymanym Yoinku; sposób (rejestracja skryptów z listą stron albo wstrzykiwanie po wczytaniu karty) wybrany pomiarem przy realnej liczbie stron i zapisany w DECYZJACH (WD-07); dane dla strony od tła, wiadomością (RZ-03); dopasowanie: słówka całymi słowami po podziale tekstu przez `Intl.Segmenter` i sprawdzeniu w formach, fragmenty po dokładnym tekście ze znormalizowanymi białymi znakami; struktura dopasowań raz na stronę, wybrana pomiarem (WD-10); podświetlenia przez CSS Custom Highlight API z dwiema nazwami (na jasne i na ciemne tło, kolor dobierany według tła pod tekstem, WG-08) i regułą `::highlight()` wstrzykniętą przez `scripting.insertCSS` (RZ-05); praca kawałkami po najwyżej 8 ms w wolnych chwilach, najpierw widoczna część strony, pauza w karcie w tle (WD-05, WD-07).
**Pułapki:**
- Słowo bywa pocięte przez znaczniki strony (`<b>pal</b>impsest`): dopasowanie idzie po tekście całego bloku, a zakres podświetlenia może obejmować kilka węzłów.
- Tekst w drzewach shadow DOM strony nie jest widoczny dla zwykłego przejścia po dokumencie; czy i jak podświetlać go przez Highlight API, sprawdzasz w praktyce i zapisujesz w HACZYKACH.
- Obiekty Highlight API tworzone w piaskownicy Xray mogą nie działać na stronie wprost; sprawdzenie i wynik w HACZYKACH (RZ-05).
- Na stronach, które nie są źródłami, nie ma żadnego kodu Yoinka (WD-02): test sprawdza to wprost.
**Gotowe, gdy:** na stronach testowych zgarnięte słówko świeci się na innej podstronie tej samej strony także w odmienionej formie, fragment świeci się dokładnie w swoim miejscu, na stronie, która nie jest źródłem, nie ma skryptu Yoinka, a żaden kawałek pracy nie przekracza 8 ms (pomiar w raporcie).

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K07-E05 · Dymek i ustawienia podświetlania

**Cel:** podświetlenie mówi, kiedy coś zgarnięto, i prowadzi do magazynu, a właściciel decyduje, co i gdzie się świeci.
**Zakres:** dymek po najechaniu „Zgarnięte {data} · Otwórz w magazynie” w drzewie shadow DOM (WG-08), otwierający szczegóły wycinka w karcie magazynu; ustawienia w sekcji „Podświetlanie i odmiany”: globalny przełącznik (domyślnie włączony), „Podświetlaj wycinki ze wszystkich źródeł” (domyślnie wyłączona), minimalna długość; „Nie podświetlaj tego” w szczegółach wycinka (`highlightDisabled`); nowe zgarnięcie świeci się od razu na stronie, na której je zrobiono, a usunięcie gasi je od razu; wstrzymanie i wyłączenie usuwają podświetlenia, obserwatory i słuchacze (WD-07).
**Pułapki:** podświetlenia z Highlight API nie dostają zdarzeń myszy: najechanie wykrywasz z położenia kursora (np. `caretPositionFromPoint` albo prostokąty zakresów), z ograniczeniem częstotliwości, żeby ruch myszy nie kosztował strony. Dymek jest skrótem, a nie jedynym źródłem informacji (WG-07). Dymek nie zabiera fokusu i znika przy przewijaniu.
**Gotowe, gdy:** test z wczytanym dodatkiem pokazuje dymek nad podświetleniem i otwiera z niego szczegóły właściwego wycinka, każde ustawienie zmienia podświetlenia na otwartej stronie bez przeładowania, a po wstrzymaniu na stronie nie zostaje żaden obserwator ani słuchacz Yoinka.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K07-E06 · Strony, które się zmieniają

**Cel:** podświetlanie działa na stronach-aplikacjach i stronach dopisujących treść, nie walcząc z nimi.
**Zakres:** obserwator zmian z grupowaniem, przeliczający tylko dopisane fragmenty (WD-07); treść rosnąca na oczach (odpowiedź czatbota) sprawdzana z opóźnieniem i w wolnych chwilach (KONCEPCJA); zmiana adresu bez przeładowania w aplikacjach jednostronicowych przelicza podświetlenia dla nowej podstrony; bezpiecznik liczby podświetleń na stronę z regułą wyboru i informacją w dymku, wartość z pomiarem w DECYZJACH (WD-07); strony testowe: dopisująca treść bez końca, aplikacja jednostronicowa, strona strumieniująca odpowiedź słowo po słowie.
**Pułapki:** obserwator reagujący na każdą zmianę potrafi zrobić z przewijania pokaz slajdów: grupowanie i przeliczanie w wolnych chwilach, nigdy w samym wywołaniu obserwatora. Własne zmiany Yoinka (pasek, dymek) nie mogą uruchamiać przeliczenia. Pamięć strony po godzinie z podświetleniami nie rośnie z winy dodatku (WD-03): zakresy usuniętych węzłów są zwalniane.
**Gotowe, gdy:** na stronie strumieniującej odpowiedź zgarnięte słowo świeci się po zakończeniu strumienia, na stronie bez końca podświetlenia pojawiają się w dopisywanych częściach, a godzinny przebieg na stronie dopisującej treść nie pokazuje przyrostu pamięci z winy dodatku.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K07-E07 · Zamknięcie: Odmiany i podświetlanie

**Rodzaj:** zamykający
**Cel:** drobne domknięcia, Wielkie Testy kategorii i jej zamknięcie.
**Zakres:** tylko drobne domknięcia; testy scenariuszowe:
- „zgarnięcie »palimpsest« na jednej podstronie: na innej podstronie tej samej strony świeci się »palimpsestu«, dymek prowadzi do wycinka, wyszukiwanie »palimpsestu« w magazynie go znajduje”,
- „zmiana trybu na dokładny i z powrotem: przebudowa form, podświetlenia i wyszukiwanie zmieniają się zgodnie z trybem”,
- „wstrzymanie Yoinka gasi podświetlenia, wznowienie je przywraca; strona, która nie jest źródłem, nie ma skryptu”,
- „kopia przed przebudową form i import do czystego profilu: formy odbudowane, wynik identyczny”.
**Pułapki:** procedura zamknięcia: PA-01, TE-09, CI-11, WD-09. Pomiar kosztu podświetlania na stronach testowych (praca w kawałkach, długie zadania strony, pamięć) idzie do podsumowania, a przekroczenia do DLUG na Ścinanie II.
**Gotowe, gdy:** bramka kategorii zielona, podsumowanie i „Co nowego” napisane.

<!-- Wynik (RRRR-MM-DD): … -->
