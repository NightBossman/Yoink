# P01-K06 · Eksport i kopie

**Cel kategorii:** wycinki da się wyjąć z Yoinka do czytania (TXT, MD, JSON) i zabezpieczyć dwiema kopiami, które wracają w całości, także do czystego profilu; automatyczne kopie pilnują tego same. Kopie powstają przed pierwszą poważną migracją bazy (K07).
**Wejście:** K02 (baza, dziennik, ustawienia), K05 (widoki i filtry jako zakresy eksportu).
**Zasady ponad obowiązkowe:** DANE, FORMATY.

Wzorce znak po znaku są w `docs/FORMATY.md` i w `tests/fixtures/wzorce/` od pierwszego dnia projektu. Test eksportu porównuje z nimi wynik; plików wzorcowych nie poprawia się pod kod (FM-07).

---

### P01-K06-E01 · Eksport TXT

**Cel:** wycinki w zwykłym tekście, czytelnym w każdym edytorze.
**Zakres:** moduł eksportu z zakresem (całość, strona, dzień, zakres dat, bieżący widok), układem (według stron, według dni, chronologicznie) i kolejnością (FM-01); format TXT według FM-03 z przypisami w indeksie górnym, opcją „bez linków” i opcją zawijania; ustawienia w nowej sekcji „Eksport i kopie” (przypisy włączone, zawijanie wyłączone, kolejność od najstarszego); przycisk eksportu w magazynie; zapis pliku przez `downloads` z nazwą z FM-01.
**Pułapki:** cyfry indeksu górnego wyłącznie z tablicy, bo w Unicode nie leżą obok siebie (FM-03). Podkreślenia nagłówków mają tyle znaków, ile grafemów ma nagłówek, a nie ile kodów (FM-01). Pusty zakres nie tworzy pliku (FM-01). Eksport 10 000 wycinków nie może zamrozić karty: generowanie w paczkach, z postępem (KONCEPCJA, „Budżety dodatku”). Daty nagłówków dnia z `Intl`, łączone z godziną przez kod (FM-01).
**Gotowe, gdy:** eksport danych wzorcowych daje plik identyczny bajt w bajt z `tests/fixtures/wzorce/eksport.txt`, przykład zawijania i „bez linków” zgadza się z FORMATAMI, a eksport 10 000 wycinków z generatora pokazuje postęp i nie daje długich zadań powyżej 50 ms (WD-03).

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K06-E02 · Eksport MD i JSON

**Cel:** dwa pozostałe formaty eksportu, każdy z formatowaniem właściwym dla siebie.
**Zakres:** MD według FM-04 (poziomy nagłówków zależne od układu, nagłówki z treści wycinka obniżone, linki w nawiasach ostrych, `---` z pustymi liniami, ucieczki w tytułach); JSON według FM-05 (płaska lista, stała kolejność pól, `null` zamiast braku, bez pól wewnętrznych, `scope`, `layout`, `order`); wszystkie trzy układy i obie kolejności dla każdego formatu.
**Pułapki:** brak pustej linii przed `---` robi z ostatniego akapitu wycinka nagłówek (FM-04). Dwie spacje na końcu linii w Markdownie to niewidoczne twarde złamanie (FM-04). `JSON.stringify(obiekt, null, 2)` i znak nowej linii na końcu: wynik musi zgadzać się ze wzorcem co do wcięcia (FM-05).
**Gotowe, gdy:** eksport danych wzorcowych daje pliki identyczne z `eksport.md` i `eksport.json`, a test pokrywa wszystkie kombinacje układu i kolejności dla wszystkich trzech formatów na danych skrajnych (TE-14) bez wyjątku i bez pustych grup.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K06-E03 · Kopie

**Cel:** obie kopie zapisują się kompletnie, z sumą kontrolną, jednym kliknięciem.
**Zakres:** kopia magazynu i kopia ustawień i statystyk według FM-06 (koperta, zapis w jednej linii, suma SHA-256 z `JSON.stringify(data)`, pola w stałej kolejności, bez pochodnych); przyciski obu kopii i „Zrób obie” w sekcji „Eksport i kopie”; nazwy plików z FM-01; moment ostatniej kopii magazynu w `meta` (DN-08).
**Pułapki:** sumę kontrolną liczysz poza transakcją: `crypto.subtle.digest` wewnątrz transakcji ją zamknie (DN-07). Żadnych obiektów z kluczami będącymi danymi, bo JavaScript przestawia klucze wyglądające jak liczby (FM-06). Kopia czyta bazę kursorem w paczkach, ale z jednego spójnego odczytu, żeby zgarnięcie w trakcie nie dało kopii pół na pół.
**Gotowe, gdy:** suma dla `{"snippets":[]}` zgadza się z przykładem z FORMATÓW, kopia trzech wycinków wzorcowych wstawionych do bazy przez warstwę danych ma tę samą sumę kontrolną co `tests/fixtures/wzorce/magazyn.json` (suma obejmuje tylko `data`, więc moment utworzenia jej nie zmienia), a kopia 50 000 wycinków z generatora powstaje bez zamrożenia karty.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K06-E04 · Import

**Cel:** kopie wracają w całości, w trybie „Połącz” bez duplikatów, a w trybie „Zastąp” zawsze z zabezpieczeniem.
**Zakres:** import w karcie ustawień (nigdy w tle, RZ-03) z siedmioma krokami sprawdzania z FM-06 i ich komunikatami; „Połącz” (domyślnie): wycinki po `id` z wygraną późniejszego `updatedAt`, dzienniki zlewane po `id` wpisów (DN-08); „Zastąp”: potwierdzenie w natywnym `<dialog>` (WG-05), najpierw obie kopie bieżącego stanu z `-przed-importem-` w nazwie, potem zastąpienie; import jako jedna transakcja z postępem liczonym z kolejnych zapisów; potem przebudowa podsumowań i form w paczkach; propozycja przybliżonych statystyk przy imporcie samego magazynu do pustego dziennika, z oznaczeniem „przybliżone”.
**Pułapki:** nic w bazie się nie zmienia, dopóki wszystkie kroki sprawdzania nie przejdą (FM-06). Eksport podany zamiast kopii dostaje własny komunikat, a nie „uszkodzony plik” (FM-06). Statystyki przybliżone odtwarzają zgarnięcia z dat zapisu, ale nie usunięcia, i mówią to wprost (KONCEPCJA). Ustawienia nieznane z kopii z nowszej wersji są pomijane z komunikatem (DN-10).
**Gotowe, gdy:** import `tests/fixtures/wzorce/magazyn.json` do czystego profilu daje trzy wycinki z danymi identycznymi z plikiem, dwukrotny „Połącz” tej samej kopii nie tworzy duplikatów, a „Zastąp” zostawia w folderze pobierania dwie kopie sprzed importu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K06-E05 · Odporność importu

**Cel:** zły plik, przerwanie i aktualizacja w trakcie nie mogą zostawić magazynu w połowie zmienionego.
**Zakres:** przykłady złych plików w `tests/fixtures/kopie/` (TE-08): niezgodna suma, plik ucięty, pusty, zły rodzaj, kopia z wersji formatu z przyszłości, eksport JSON, JSON z innego programu, każdy z oczekiwanym komunikatem; mechanizm migracji formatu kopii sprawdzony na sztucznej wersji 0 (DN-09, FM-07); rejestr długich operacji i odkładanie aktualizacji dodatku przez `runtime.onUpdateAvailable`, dopóki import trwa (RZ-11).
**Pułapki:** zamknięcie karty w trakcie importu cofa transakcję w całości; test zamyka kartę w połowie i sprawdza, że baza jest taka jak przed importem. Przykładów złych plików nie generuje się w teście w locie: leżą w repo na zawsze, jak wszystkie historyczne przykłady (TE-08, PO-06). Sztuczna wersja formatu 0 istnieje tylko w testach.
**Gotowe, gdy:** każdy zły plik daje właściwy komunikat i nie zmienia w bazie niczego, import przerwany zamknięciem karty niczego nie zmienia, a aktualizacja dodatku zgłoszona w trakcie importu czeka na jego koniec.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K06-E06 · Automatyczne kopie i przypomnienie

**Cel:** kopie robią się same, a gdy ich nie ma, właściciel się o tym dowie, ale bez dźwięku i bez natręctwa.
**Zakres:** automatyczne kopie (DN-08) z ustawieniami w sekcji „Eksport i kopie”: włączone (domyślnie nie), co ile dni (domyślnie 7), ile plików trzymać (domyślnie 5); budzik `alarms`, sprawdzenie po momencie ostatniej kopii, zapis przez `downloads` do podfolderu `Yoink` z `-auto-` w nazwie, bez okna zapisu; rotacja usuwająca wyłącznie pliki utworzone przez Yoinka, po zapamiętanych identyfikatorach pobrań; przypomnienie: stan ostrzeżenia po 30 dniach bez kopii magazynu (próg w ustawieniach), tylko gdy od ostatniej kopii przybyły wycinki, z opisem w okienku.
**Pułapki:** komputer mógł przespać termin: budzik nie gwarantuje godziny, więc decyduje znacznik ostatniej kopii (WD-06). Plik przeniesiony albo usunięty przez właściciela rotacja pomija bez błędu. Automatyczna kopia biegnie w tle, które Firefox usypia po około 30 sekundach bezczynności: czas kopii przy skali testowej mierzysz, a gdy zbliża się do kilku sekund, dzielisz ją na kroki albo odkładasz na najbliższe otwarcie karty Yoinka (RZ-03). Nieudana kopia automatyczna zmienia wskaźnik bez dźwięku (DZ-01).
**Gotowe, gdy:** test z podstawianym zegarem przesuwa czas o kolejne tygodnie i sprawdza siedem kopii, z których zostaje pięć najnowszych, przypomnienie pojawia się po 30 dniach tylko przy nowych wycinkach, a czas kopii 50 000 wycinków w tle jest w raporcie etapu.

<!-- Wynik (RRRR-MM-DD): … -->

---

### P01-K06-E07 · Zamknięcie: Eksport i kopie

**Rodzaj:** zamykający
**Cel:** drobne domknięcia, Wielkie Testy kategorii i jej zamknięcie.
**Zakres:** tylko drobne domknięcia; testy scenariuszowe:
- „zgarnięcia, usunięcie, obie kopie, import do czystego profilu w trybie »Zastąp«: wracają magazyn, ustawienia, dziennik, znaczniki nowości i liczniki, a usunięty wycinek nie wraca”,
- „eksport bieżącego widoku z filtrem strony w trzech formatach: tylko wycinki z filtra, układ zgodny z widokiem”,
- „automatyczne kopie przez kilka tygodni podstawionego czasu, potem import najnowszej: stan sprzed ostatniej kopii”.
**Pułapki:** procedura zamknięcia: PA-01, TE-09, CI-11, WD-09. Przegląd spójności: nazwy plików, komunikaty i etykiety w sekcji „Eksport i kopie” zgadzają się z FORMATAMI i SLOWNIKIEM.
**Gotowe, gdy:** bramka kategorii zielona, podsumowanie i „Co nowego” napisane.

<!-- Wynik (RRRR-MM-DD): … -->
