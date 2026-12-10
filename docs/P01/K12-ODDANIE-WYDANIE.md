# P01-K12 · Oddanie i wydanie

**Cel kategorii:** pierwszy podpisany Yoink: droga podpisu i aktualizacji sprawdzona na wersji próbnej, workflow wydania, podręcznik 1.0.0 w PDF i wydanie 1.0.0 z plikiem `.xpi`, które Firefox właściciela zainstaluje raz i odtąd będzie aktualizował sam.
**Wejście:** K01–K11, spełnione twarde budżety (K11).
**Zasady ponad obowiązkowe:** ODDANIE, ROZSZERZENIE, REPO.

To jedyna kategoria pętli z instrukcją dla właściciela (PA-04): klucze do podpisu należą do jego konta Mozilli, więc nikt inny ich nie wygeneruje. Instrukcja przychodzi na początku kategorii, a do czasu, aż klucze będą w sekretach repo, pracujesz nad podręcznikiem, który ich nie potrzebuje.

---

### P01-K12-E01 · Klucze i workflow wydania

**Cel:** podpis i wydanie działają z jednego tagu, a klucze nigdy nie przechodzą przez nikogo poza właścicielem.
**Zakres:** instrukcja dla właściciela według PA-04, w sekcji „Sprawy właściciela” w STATUS: wygenerowanie kluczy API na jego koncie w panelu twórców addons.mozilla.org i włożenie ich do sekretów repo poleceniem `gh secret set AMO_JWT_ISSUER` oraz `gh secret set AMO_JWT_SECRET`, które pyta o wartość w ukrytym polu (klucze nie trafiają do czatu, plików ani logów, CI-08, GT-10); workflow `release.yml` (CI-08): na tagach `v*` budowanie, `web-ext lint`, podpis `web-ext sign --channel unlisted` z archiwum źródeł i instrukcją budowania (RZ-10), wydanie na GitHubie z plikiem `Yoink-X.Y.Z.xpi`, notatkami z `CHANGELOG.md` i podręcznikiem, jeśli istnieje, oraz nowy wpis w `updates.json` z adresem pliku i skrótem `sha256:` (RZ-11); uruchomienie ręczne w trybie próby, który podpisuje, ale nie tworzy wydania ani wpisu w `updates.json`.
**Pułapki:** CI pobiera repo bez tagów, a ST-21 dla `updates.json` z wpisami ich potrzebuje: workflow pobiera tagi (D-0045). Nazwy przycisków i pól w instrukcji sprawdzasz w aktualnej dokumentacji Mozilli (Extension Workshop), zanim ją napiszesz, i podajesz dokładnie tak, jak wyglądają na ekranie (PA-04). Akcje zewnętrzne przypięte do pełnego skrótu commita (CI-08). Instrukcja budowania dla Mozilli po angielsku, z wersją Node, `npm ci`, poleceniem budowania i krokiem pobrania słownika z sumą kontrolną (RZ-10). Każdy numer wersji da się podpisać tylko raz (GT-09).
**Gotowe, gdy:** instrukcja jest w STATUS, workflow przechodzi walidację składni, a jego test w trybie próby bez kluczy kończy się jasnym komunikatem o brakujących sekretach zamiast błędem bez opisu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K12-E02 · Podpis próbny

**Cel:** pierwszy podpis Mozilli na wersji, której nikt nie używa, żeby niespodzianki wyszły przed 1.0.0.
**Zakres:** po włożeniu kluczy przez właściciela: podpis bieżącej wersji 0.y.z w trybie próby; instalacja podpisanego pliku w świeżym profilu Firefoksa trzymanym w `.cache/` do zamknięcia pętli (profil próbny, poza repo i poza profilem właściciela); sprawdzenie w profilu próbnym, że dodatek działa, uprawnienia są nadane, a adres aktualizacji jest właściwy.
**Pułapki:** to pierwsze zgłoszenie dodatku do Mozilli, więc wychodzą tu sprawy, których lokalny walidator nie widzi: wymagana deklaracja zbierania danych (RZ-01), źródła i instrukcja budowania (RZ-10), ewentualna odmowa nazwy. Problem z nazwą wyświetlaną to sprawa właściciela; identyfikatora nie zmienia się nigdy (RZ-01). Każdy problem z podpisem trafia do WARSZTATU, bo powtórzy się przy każdym wydaniu. Profil próbny jest jedynym profilem, który przeżywa etap; usuwasz go w E06.
**Gotowe, gdy:** podpisany plik wersji próbnej instaluje się w profilu próbnym bez ostrzeżeń, a jego numer wersji jest zapisany w raporcie etapu, żeby nikt go nie użył drugi raz.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K12-E03 · Podręcznik: generator i instrukcja

**Cel:** podręcznik 1.0.0 budowany z jednego polecenia, z pierwszą częścią sprawdzoną krok po kroku.
**Zakres:** źródło w `docs/oddanie/`, `npm run oddanie` ze świeżymi zrzutami i PDF w formacie A4 przez Playwright i Edge z Windowsa (OD-04), strona tytułowa, spis treści z numerami stron, numeracja; część pierwsza, Instrukcja (OD-02): czym jest Yoink, wymagania z minimalną wersją Firefoksa z manifestu, pobranie, instalacja z wyjaśnieniem każdego uprawnienia, pierwsze uruchomienie i przypięcie ikony, aktualizacje, gdzie są wycinki z ramką o odinstalowaniu i „Odśwież Firefoksa”, kopie i przenoszenie, odinstalowanie, „Gdy coś nie działa” według kolorów i kształtów wskaźnika.
**Pułapki:** każdy krok Instrukcji wykonujesz na komputerze, na podpisanym pliku z E02 w świeżym profilu (OD-05); napisy Firefoksa w brzmieniu z polskiej wersji (PL-09), a jego okna, których narzędzia nie sfotografują, opisane słowami (OD-03). Zrzuty wyłącznie na stronach testowych i danych z generatora (SK-09). Edge jest tu drukarką dokumentu, a nie przeglądarką Yoinka (OD-04).
**Gotowe, gdy:** PDF z Instrukcją buduje się jednym poleceniem, a raport etapu wymienia każdy krok Instrukcji z wynikiem sprawdzenia.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K12-E04 · Podręcznik: poradnik i dziennik

**Cel:** podręcznik kompletny: jak używać Yoinka i jak powstał.
**Zakres:** część druga, Poradnik (OD-02): funkcje w kolejności poznawania, ze zrzutem i wskazówką przy każdej, wszystkie ustawienia sekcja po sekcji z wartościami domyślnymi, tabela skrótów z manifestu i kodu, słowniczek z polskiej kolumny SLOWNIKA; część trzecia, Dziennik: oś czasu pętli z kategoriami i wersjami, liczby ze STOPERA (etapy, łączny czas, średni, najdłuższy i najkrótszy, zdanie o etapach granicznych), kilka decyzji opowiedzianych zwykłym językiem, autorzy i licencje zasobów, w tym PoliMorf i lista końcówek domen; sprawdzenie gotowego PDF strona po stronie (OD-05).
**Pułapki:** język dla kogoś bez wiedzy technicznej, bez określeń roboczych i bez korpomowy (OD-03, PL-13). Wartości domyślne i skróty bierzesz z kodu i manifestu, nie z pamięci. Podręcznik nie zawiera próśb do właściciela (OD-05).
**Gotowe, gdy:** gotowy PDF przeszedł sprawdzenie strona po stronie: spis treści zgadza się z numerami stron, zrzuty pochodzą z bieżącej wersji, nic nie jest ucięte, polskie znaki są wszędzie.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K12-E05 · Wydanie 1.0.0

**Cel:** Yoink 1.0.0 jest wydany: podpisany plik, wpis w `updates.json`, podręcznik i odświeżona wizytówka.
**Zakres:** wpis 1.0.0 w `CHANGELOG.md` i treść „Co nowego” dla 1.0.0 (dla aktualizacji z wersji próbnej); README odświeżone (WG-14): status „rozbudowa”, odznaka „Pobierz” prowadząca do wydania, zrzuty z bieżącej wersji, link do podręcznika; strona dodatku na Pages z linkiem do wydania; wersja 1.0.0 w `package.json`, tag `v1.0.0` i przebieg `release.yml`; wydanie na GitHubie z `Yoink-1.0.0.xpi` i `podrecznik-1.0.0.pdf`; `updates.json` na Pages z wpisem 1.0.0.
**Pułapki:** notatki wydania w formie bezosobowej czasu przeszłego („Dodano…”), nigdy w trybie rozkazującym (GT-03). Wydanie poprawia się nowym numerem, a nie ponownym podpisem tego samego (GT-09). Skrót `sha256:` w `updates.json` liczony z pliku w wydaniu, nie z lokalnej kopii, która mogła się różnić (RZ-11). Zrzuty w README tylko z danych z generatora (WG-14). Instrukcja dla właściciela przy wydaniu obejmuje przełączniki sekcji na stronie repo (D-0035).
**Gotowe, gdy:** wydanie 1.0.0 na GitHubie ma oba pliki, `updates.json` na Pages ma wpis ze skrótem zgodnym z plikiem pobranym z wydania, a README pokazuje status, odznakę „Pobierz” i zrzuty 1.0.0.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K12-E06 · Zamknięcie pętli 1

**Rodzaj:** zamykający
**Cel:** dowód, że pętla 1 jest skończona: raport zgodności z każdym warunkiem odbioru.
**Zakres:** sprawdzenie aktualizacji: profil próbny z E02 prosi Firefoksa o sprawdzenie aktualizacji i dostaje 1.0.0 z `updates.json` (WO-19), z wpisem „Co nowego” i niebieskim rombem; instalacja `Yoink-1.0.0.xpi` z wydania w drugim, świeżym profilu (WO-19); dowody do WO-21 dla właściciela: zrzuty wszystkich widoków i wynik testu wierności dźwięków; raport pętli `docs/raporty/P01-RAPORT.md` (WPISY, sekcja 3), który sprawdza każdy z 21 warunków odbioru; STATUS wskazujący, że pętla 2 czeka na notatki właściciela (ZASADY-NOTATKI); usunięcie profilu próbnego.
**Pułapki:** procedura zamknięcia: PA-01, PA-02, TE-09, CI-11, WD-09. Warunek [O] (WO-21) orzeka właściciel: raport przedstawia dowody i zostawia go jako oczekujący na jego słowo, a nie odhacza go sam. Pętla nie dostaje wersji głównej z niespełnionym warunkiem odbioru (PA-02); gdyby któryś wyszedł niespełniony dopiero teraz, poprawka idzie jako 1.0.1, a raport to opisuje.
**Gotowe, gdy:** raport pętli sprawdza wszystkie warunki odbioru z dowodami, profil próbny zaktualizował się do 1.0.0 sam, a STATUS wskazuje na planowanie pętli 2.

<!-- Wynik (RRRR-MM-DD): … -->
