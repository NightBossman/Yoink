# Zasady: oddanie

Podręcznik oddania: dokument PDF, który człowiek (właściciel, a także każdy, kto trafi na publiczne repo) czyta od początku do końca i po nim sam instaluje Yoinka, używa go, wie, gdzie są jego wycinki i jak je zabezpieczyć, oraz wie, jak dodatek powstał. Pisany dla człowieka, a nie dla modelu językowego. **Powstaje po każdej pętli**: wydania 1.0.0 i 2.0.0. Identyfikatory `OD-NN` pozwalają wskazywać konkretne punkty.

## OD-01 Kiedy

- **Ostatnia kategoria każdej pętli, „Oddanie”**, po ścinaniu końcowym (WD-01). Podręcznik opisuje stan, z którym pętla się zamyka, i korzysta z gotowych zrzutów. Pętla nie dostaje wersji głównej bez swojego wydania podręcznika (PA-02).
- **Na polecenie właściciela w dowolnym momencie**, np. przed dłuższą przerwą w projekcie. Wtedy opisuje stan bieżący i mówi o tym na stronie tytułowej.
- **Wydania pośrednie pętli 2** (1.1.0, 1.2.0…) nie dostają nowego podręcznika: zmiany opisuje widok „Co nowego”, a podręcznik 2.0.0 opisuje całość. **Wydanie poprawkowe wersji głównej** (np. 2.0.1) aktualizuje podręcznik, jeśli zmienia coś, co w nim opisano.

## OD-02 Trzy części, w tej kolejności

**1. Instrukcja: jak zdobyć, zainstalować i utrzymać Yoinka.**

- Czym jest Yoink: jedno zdanie i zrzut okienka z licznikami.
- Wymagania: Firefox na komputerze, w wersji co najmniej takiej, jak minimalna wersja zapisana w manifeście (podana liczbą, a nie „aktualny”).
- Pobranie: z wydania na GitHubie albo ze strony dodatku na Pages (RP-06), plik `Yoink-X.Y.Z.xpi`, i dlaczego właśnie ten.
- Instalacja krok po kroku: otwarcie pliku w Firefoksie, okno z prośbą o uprawnienia i **co każde uprawnienie znaczy prostym językiem**, łącznie z tym, po co Yoink prosi o dostęp do wszystkich stron (przełącznik Zgarnij/Usuń i podświetlanie, KONCEPCJA) i że nic nie opuszcza przeglądarki.
- Pierwsze uruchomienie: gdzie jest ikona (od razu na pasku narzędzi, D-0034), jak przypiąć ją z powrotem, gdy trafiła do menu rozszerzeń (HAK-072), i co znaczy lampka w chwytaku; pierwsze zgarnięcie.
- Aktualizacje: Firefox pobiera je sam (domyślnie raz na dobę, RP-07), jak sprawdzić ręcznie i że po aktualizacji wskaźnik zmienia się na niebieski i prowadzi do „Co nowego”.
- **Gdzie są wycinki:** w bazie dodatku, w profilu Firefoksa. Wyraźnie, na osobnej stronie z ramką: **odinstalowanie Yoinka albo „Odśwież Firefoksa” kasuje bazę** (KONCEPCJA, „Kopie”), więc jedyną ochroną są kopie.
- Kopie: oba rodzaje, „Zrób obie”, automatyczne kopie do folderu `Pobrane/Yoink` z rotacją, import w trybie „Połącz” i „Zastąp”. Przeniesienie na inny komputer albo do nowego profilu przez kopię. Ręczne kopiowanie plików bazy z profilu nie jest opisywane jako sposób, bo łatwo nim uszkodzić dane.
- Odinstalowanie i to, co po nim zostaje (pliki kopii w `Pobrane/Yoink` zostają, baza znika).
- Gdy coś nie działa: najczęstsze problemy i ich rozwiązania, z kolorem i kształtem wskaźnika przy każdym. Na przykład: brak pozycji w menu (nic nie jest zaznaczone albo Yoink jest wstrzymany), zgarnięcie bez formatowania na stronach chronionych (tryb awaryjny), brak podświetleń (strona nie jest źródłem albo podświetlanie jest wyłączone), brak dźwięków (zestaw „Cisza” albo blokada Firefoksa, DZ-06), czerwona kropka (co pokaże Diagnostyka).

**2. Poradnik: jak używać i co gdzie jest.**

- Funkcje po kolei, w kolejności, w jakiej właściciel je poznaje, a nie w kolejności powstania: zgarnianie (menu, skrót, pasek, „Cofnij”, notatka), przełącznik Zgarnij/Usuń, okienko i wskaźnik stanu, magazyn i jego trzy widoki, szczegóły wpisu i link do fragmentu, wyszukiwanie i filtry, podświetlenia i odmiany, eksport, kopie, statystyki, diagnostyka. Przy każdej zrzut, czym jest, jak z niej korzystać i jedna wskazówka.
- Wszystkie ustawienia, sekcja po sekcji, każde ze skutkiem, jaki wywołuje, i z wartością domyślną.
- Skróty klawiszowe w tabeli, wzięte z manifestu dodatku (`commands`) i z kodu stronicowania, a nie z pamięci, oraz jak je zmienić w menedżerze skrótów Firefoksa.
- Słowniczek pojęć dodatku z polskiej kolumny SLOWNIKA.

**3. Dziennik: jak Yoink powstał.**

- Oś czasu: pętle i kategorie z nazwami, wersje i ich daty (z CHANGELOG i tagów).
- Liczby ze STOPERA: liczba etapów, łączny czas produkcji, średni etap, najdłuższy i najkrótszy, ze zdaniem o etapach granicznych.
- Kilka decyzji, które najbardziej ukształtowały dodatek, opowiedzianych zwykłym językiem (z DECYZJI).
- Autorzy i licencje zasobów z zewnątrz, łącznie ze słownikiem PoliMorf i listą końcówek domen (z AUTORÓW).

## OD-03 Język i forma

- **Po polsku, dla kogoś bez wiedzy technicznej**, bez skrótowców, żargonu, określeń roboczych i języka korporacyjnego (PL-13), tak jak instrukcje dla właściciela (PA-04). Nazwę techniczną, której nie da się uniknąć, objaśniasz przy pierwszym użyciu.
- **Konkrety zamiast ogólników:** nazwy przycisków i pozycji menu w cudzysłowie, dokładnie tak, jak wyglądają na ekranie (elementy Firefoksa w brzmieniu z polskiej wersji, PL-09), prawdziwe liczby.
- **Zrzuty z prawdziwego dodatku w bieżącej wersji**, w pełnej rozdzielczości (WG-15), każdy z podpisem, zawsze na stronach testowych z `tests/strony/` i na wygenerowanych wycinkach, nigdy na danych właściciela (SK-09). Na zrzutach w Instrukcji zaznaczone jest miejsce, na które trzeba patrzeć.
- **Elementy samego Firefoksa** (okno z prośbą o uprawnienia, menu kontekstowe, panel dodatków) nie są częścią strony, więc narzędzia automatyzacji ich nie sfotografują. Opisujesz je dokładnymi napisami z polskiego Firefoksa; zrzut dajesz tylko wtedy, gdy umiesz go zrobić zrzutem całego okna Firefoksa w tymczasowym profilu.
- **PDF w formacie A4:** strona tytułowa (nazwa, wersja, data), spis treści z numerami stron, numeracja stron, nagłówki części.
- **Wygląd z tokenów dodatku** (kolory, kroje pisma), ale według zasad ekranów do czytania z WG-16: najpierw czytelność. Polska typografia (PL-09).
- **PDF, nie DOCX:** wygląda tak samo na każdym komputerze i otwiera się w każdej przeglądarce. DOCX tylko na polecenie właściciela.

## OD-04 Wykonanie

- **Źródło w repo:** `docs/oddanie/` (tekst w HTML albo Markdown plus arkusz stylów do druku), śledzone jak każdy tekst. PDF jest wynikiem, a nie źródłem.
- **`npm run oddanie`** robi świeże zrzuty, a potem buduje PDF przez Playwright (`page.pdf()`). Ta funkcja działa tylko w silniku Chromium, więc do druku używasz Edge zainstalowanego w Windowsie (kanał `msedge`). To jedyny wyjątek od SR-08: Edge jest tu drukarką dokumentu, a nie przeglądarką, w której Yoink działa.
- **PDF nie trafia do repo**, bo to duży plik binarny (GT-11). Przy zamknięciu pętli dołączasz podręcznik do wydania wersji głównej na GitHubie (`gh release upload vX.0.0 dist/podrecznik-X.0.0.pdf` albo przy tworzeniu wydania, RP-07), obok pliku `.xpi`. Kopia zostaje lokalnie w `dist/`. W podsumowaniu w czacie podajesz, gdzie leży.
- **README i strona dodatku na Pages odsyłają do podręcznika** w wydaniu. Podręcznik nie powtarza README, a README podręcznika.

## OD-05 Sprawdzenie

- **Czytasz gotowy PDF strona po stronie**, a nie tylko jego źródło: spis treści zgadza się z numerami stron, zrzuty pochodzą z bieżącej wersji, nic nie jest ucięte na granicy strony, polskie znaki są wszędzie.
- **Każdy krok Instrukcji jest sprawdzony na komputerze:** instalacja podpisanego pliku `.xpi` z wydania w świeżym, tymczasowym profilu Firefoksa, okno uprawnień z napisami zgodnymi z podręcznikiem, pierwsze zgarnięcie, kopia trafia do folderu podanego w podręczniku, import w obu trybach, odinstalowanie kasuje bazę, a kopia ją przywraca.
- **Podręcznik nie jest zadaniem dla właściciela.** Nie zawiera próśb o sprawdzenie, testowanie ani zgłaszanie uwag.

## OD-06 Kolejne wydania

- **Pierwsze wydanie (1.0.0) powstaje od zera**, zwykle w trzech–czterech etapach: generator i układ, instrukcja, poradnik, dziennik ze sprawdzeniem gotowego PDF.
- **Wydanie 2.0.0 aktualizuje źródło** w `docs/oddanie/`, a nie pisze go od nowa: zwykle jeden–dwa etapy, z rozdziałami o nowościach pętli 2 (panel boczny, tagi, Gablota). Funkcja, która zniknęła z dodatku, znika też z poradnika.
- **Każde wydanie ma swoją wersję:** strona tytułowa z wersją i datą, plik `podrecznik-X.Y.Z.pdf`. Wcześniejsze wydania zostają przy swoich wydaniach na GitHubie; nic ich nie nadpisuje.
- **Nowości tego wydania:** dziennik zaczyna się rozdziałem o tym, co zmieniło się od poprzedniego wydania, napisanym tak jak widok „Co nowego” (dla właściciela, a nie lista zmian), a strona tytułowa odsyła do niego numerem strony. Dalej dziennik opisuje wszystkie dotychczasowe pętle, więc każde wydanie zawiera pełną historię dodatku.
