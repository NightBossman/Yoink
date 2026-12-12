# DECYZJE

Dziennik decyzji projektu. **Decyzja jest zapisem, a nie prośbą o zgodę**: podejmujesz ją sam, zapisujesz i pracujesz dalej. Zapis istnieje po to, żeby następna sesja nie rozstrzygała tego samego od nowa.

## Kiedy powstaje wpis

- zmiana czegokolwiek przypiętego: stacku, wersji, budżetu, reguły z plików zasad,
- wybór między alternatywami, który byłby kosztowny do odwrócenia, albo który ktoś inny mógłby rozstrzygnąć inaczej,
- nowa zależność (biblioteka, narzędzie),
- wartość domyślna nowej opcji (KONCEPCJA, „Zasada produktu: wszystkie opcje”),
- odstępstwo wpisane do STATUS,
- wybór wariantu tymczasowego przy pokazie wariantów (WG-12).

Szczegółów implementacji wynikających wprost z dokumentacji nie zapisujesz.

## Zasady

1. **Decyzji się nie usuwa i nie edytuje wstecz.** Zmiana zdania to nowa decyzja, a stara dostaje status „zastąpiona przez D-NNNN”.
2. **„Konsekwencje” muszą wymieniać koszt.** Jeśli nie potrafisz napisać, co się przez tę decyzję pogarsza, nie rozważyłeś alternatyw.
3. **„Warunki rewizji” są cenniejsze, niż się wydaje.** Zapis „wrócić, gdy…” sprawia, że za pół roku nikt nie odkrywa tego od nowa.
4. **Wpis ma najwyżej jedną stronę.** Decyzja, która wymaga trzech stron, to w istocie dwie decyzje.
5. Odwołania do reguł identyfikatorem. Nowe wpisy dopisujesz na końcu pliku. Plik powyżej 1500 linii kontynuujesz w `DECYZJE-2.md` (wpis w INDEKSIE).

## Format

```
## D-NNNN · Tytuł decyzji

**Data:** RRRR-MM-DD · **Status:** przyjęta | zastąpiona przez D-NNNN | wycofana
**Etap:** PXX-KYY-EZZ · **Dotknięte reguły:** XX-NN

**Kontekst.** Co wymusiło decyzję, dwa–cztery zdania, bez historii prób (od tego jest dziennik).

**Decyzja.** Jedno zdanie w trybie oznajmującym, w czasie teraźniejszym.

**Rozważane alternatywy.**
- Alternatywa: odrzucona, bo…

**Konsekwencje.** Co staje się łatwiejsze, a co trudniejsze. Koszt jest obowiązkowy.

**Warunki rewizji.** Co musiałoby się wydarzyć, żeby wrócić do tematu. Jeśli nic: „brak”.
```

## Wpisy z planowania

Wpisy D-0001 do D-0032 powstały w rozmowie planującej, przed pierwszym etapem. Mają etap „planowanie” i datę spisania (9 grudnia 2026 roku), bo same rozstrzygnięcia zapadały w ciągu kilku dni rozmowy. Tam, gdzie rozstrzygnął właściciel, wpis mówi to wprost: takie decyzje są wiążące i zmienia je tylko on (AGENTS). Pozostałe przyjęto w planowaniu według sprawdzonych wzorców i zdrowego rozsądku; zmieniasz je nowym wpisem, jak każdą decyzję.

---

## D-0001 · TypeScript przypięty na wersji 6

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** —

**Kontekst.** TypeScript 7 z natywnym kompilatorem jest wyraźnie szybszy, ale nie udostępnia stabilnego API programistycznego, z którego korzystają typescript-eslint i narzędzia Svelte. Bramka etapu opiera się na svelte-check i na lintingu z informacją o typach, więc obie te rzeczy są krytyczne.

**Decyzja.** Projekt używa TypeScriptu 6 z wersją przypiętą w `package.json`.

**Rozważane alternatywy.**
- TypeScript 7 do kompilacji, 6 do narzędzi: odrzucone, bo dwie wersje w jednym projekcie to podwójne źródło rozbieżności typów.
- Rezygnacja z lintingu opartego na typach: odrzucone, bo to on wyłapuje zgubione `await` przy zapisie, czyli błąd, którego nie widać. W Yoinku zgubione `await` przy transakcji oznacza pasek „Zgarnięto” i dźwięk przed zapisem, który może się jeszcze nie udać (DZ-01).

**Konsekwencje.** Kompilacja jest wolniejsza, niż mogłaby być. W zamian cała bramka działa, a narzędzia rozumieją komponenty. Przejście na TypeScript 7 jest sprawą zastrzeżoną dla właściciela.

**Warunki rewizji.** Wrócić, gdy typescript-eslint i narzędzia Svelte ogłoszą obsługę TypeScriptu 7. Sprawdza się zgodność narzędzi, a nie szybkość kompilatora.

---

## D-0002 · Stos stron dodatku: Svelte 5, Vite i idb

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-01, WD-07

**Kontekst.** Magazyn z trzema widokami, filtrami i stronicowaniem, ustawienia z dziewięcioma sekcjami, okienko i „Co nowego” to małe aplikacje webowe. Wycinków będą dziesiątki tysięcy, a widoki potrzebują zapytań po stronie, dniu i formach słów. Właściciel buduje w tym stosie swoje gry, więc zasady i narzędzia jakości projektu są pod niego przygotowane.

**Decyzja.** Strony dodatku powstają w Svelte 5 bez SvelteKit, z TypeScriptem 6 i Vite, a wycinki leżą w IndexedDB obsługiwanej przez bibliotekę `idb`; narzędzie, które składa z tego dodatek, wybiera kierownik w P01-K01 (KONCEPCJA, „Opcje warte świeczki”).

**Rozważane alternatywy.**
- Strony bez frameworka: odrzucone, bo przy tylu widokach ręczne pilnowanie stanu i odświeżania to najczęstsze źródło błędów w rodzaju „liczba w nagłówku nie zgadza się z listą”.
- React albo Preact: odrzucone, bo to inny stos niż w pozostałych projektach właściciela, bez zysku dla dodatku.
- SvelteKit: odrzucone, bo routing i renderowanie po stronie serwera nie mają w dodatku zastosowania.
- Wycinki w `browser.storage.local`: odrzucone, bo nie ma tam indeksów, więc każde wyszukiwanie byłoby przejściem po całym magazynie.

**Konsekwencje.** Strony dodatku dzielą komponenty i tokeny, a `idb` dokłada do paczki około kilobajta. Koszt: skrypt na cudzych stronach nie może ciągnąć za sobą Svelte (WD-07), więc pasek po zgarnięciu i dymek są napisane bez frameworka. W projekcie żyją dwa sposoby budowania interfejsu, a wygląd obu pochodzi z tych samych tokenów (WG-01).

**Warunki rewizji.** Nowa wersja główna Svelte (sprawa zastrzeżona dla właściciela). Poza tym brak.

---

## D-0003 · Wygląd: wariant C, Matówka

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WG-01, WG-04, WG-16

**Kontekst.** Przed planem właściciel obejrzał pokaz stylów: warianty zbudowane z prawdziwych elementów Yoinka, z polskimi tekstami, wielkimi liczbami i paskiem po zgarnięciu. Wybrał wariant C.

**Decyzja.** Yoink ma jeden wygląd, jasną Matówkę z pokazu: jasne, matowe szkło na kolorowym rozmyciu, turkus jako kolor przewodni, koral jako akcent, fioletowy atrament w tekście, kroje Manrope (tytuły i liczby) i Inter (tekst), duże zaokrąglenia, bez trybu ciemnego i bez przełącznika motywu.

**Rozważane alternatywy.**
- Pozostałe warianty pokazu: odrzucone wyborem właściciela.
- Dodatkowy tryb ciemny („Matówka nocą”), dorobiony w planowaniu bez prośby właściciela: usunięty, bo właściciel wybrał wariant C, a tryb ciemny z domyślnym „Jak system” pokazywałby mu przy ciemnym motywie systemu wygląd, którego nie wybierał.

**Konsekwencje.** Paleta, kroje i promienie są gotowe w `src/styles/tokens.css`, a wzorzec w `docs/wzorce/matowka.dc.html`, więc kierownik nie zgaduje wyglądu z opisu. Jeden wygląd to też połowa zrzutów i testów kontrastu. Koszt: rozmycie szkła kosztuje czas malowania, stąd ozdoba z wyborem „pełne / uproszczone” (KONCEPCJA, „Ozdoby”). Na cudzych stronach szkło paska jest mniej przezroczyste niż w stronach dodatku, bo kontrast liczy się względem najgorszego tła (WG-08). Dwa kroje to dwa zestawy plików fontów w paczce.

**Warunki rewizji.** Tylko uwaga właściciela. Agent nie zamienia wybranego stylu na inny ani go nie „poprawia” na własną rękę (WG-16).

---

## D-0004 · #1E1E1E na ciemnych tłach pod tekstem

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WG-03

**Kontekst.** Właściciel chce, żeby każde ciemne tło, na którym czyta się tekst, miało jeden neutralny, ciemnoszary kolor #1E1E1E. Reguły wyglądu zakazują szarych powierzchni (AGENTS, WG-03), więc bez zapisu ta wartość wyglądałaby jak błąd do poprawienia.

**Decyzja.** Każde ciemne tło, na którym czyta się tekst, ma kolor `--color-reading-dark` (#1E1E1E), a przyciski, paski i dymki zostają w barwach Matówki.

**Rozważane alternatywy.**
- Inny odcień ciemnej powierzchni, dobrany do palety: odrzucone wyborem właściciela.
- #1E1E1E na wszystkich ciemnych elementach: odrzucone, bo interfejs straciłby charakter Matówki, a wyjątek stałby się nową regułą.

**Konsekwencje.** Ciemne elementy z tekstem mają spokojne, neutralne tło bez barwnego zabarwienia. Koszt: obok jasnych powierzchni Matówki stoi druga rodzina tła, więc kontrast tekstu i granice między nimi sprawdzasz dla obu (WG-03), a automat pilnujący tokenów zna ten jeden wyjątek, i to wyłącznie pod nazwą tokenu, nigdy jako wartość wpisaną na sztywno.

**Warunki rewizji.** Tylko uwaga właściciela.

---

## D-0005 · Brzmienie: trzy charaktery, domyślnie Bąbel

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DZ-03, DZ-05, DZ-14

**Kontekst.** Yoink ma cztery dźwięki: zgarnięcie, usunięcie, ostrzeżenie i błąd. Właściciel odsłuchał pokaz brzmień (`docs/wzorce/pokaz-brzmien.html`) i chciał mieć wybór zamiast jednego brzmienia ustalonego na zawsze.

**Decyzja.** Dźwięki występują w trzech charakterach do wyboru (Szkło, Bąbel, Drewno; domyślnie Bąbel) i w trzech zestawach (Cisza, Tylko problemy, Pełne; domyślnie Pełne), z suwakiem głośności ustawionym domyślnie cicho i bez dźwięków tła.

**Rozważane alternatywy.**
- Jeden charakter: odrzucone wyborem właściciela, zgodnie z zasadą „wszystkie opcje” (D-0007).
- Dźwięki tła: odrzucone, bo Yoink pracuje w trakcie czytania, często przy muzyce albo filmie.

**Konsekwencje.** Koszt: dwanaście wariantów (4 sygnały × 3 charaktery) w teście wierności wzorcowi (DZ-04) i przycisk podglądu przy każdym charakterze. Brzmienie zatwierdził właściciel co do herca, więc agent go nie zmienia; zmiana idzie przez warianty do odsłuchu (DZ-03).

**Warunki rewizji.** Tylko uwaga właściciela.

---

## D-0006 · Dźwięk w czystym Web Audio, bez bibliotek

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DZ-02, DZ-06

**Kontekst.** Wzorzec brzmień jest napisany wprost na Web Audio API, a test wierności porównuje dodatek z nim niemal co do próbki (DZ-04). Biblioteki dźwiękowe, na czele z Tone.js, mają własny zapis instrumentów i efektów.

**Decyzja.** Moduł dźwięku korzysta wyłącznie z Web Audio API, a parametry wzorca przenosi dosłownie (DZ-02, DZ-03).

**Rozważane alternatywy.**
- Tone.js albo podobna biblioteka: odrzucone, bo przepisanie wzorca na inny zapis grozi innym brzmieniem, a biblioteka dokłada kilkaset kilobajtów dla czterech krótkich dźwięków.
- Nagrane pliki dźwiękowe: odrzucone, bo wzorzec to synteza; nagrania oznaczałyby dwanaście plików, licencje i rozjazd z wzorcem po każdej zmianie.

**Konsekwencje.** Moduł ma kilkadziesiąt linii i zero zależności. Koszt: tor sygnału (głośność, filtr, kompresor) jest zbudowany ręcznie, a blokada autoodtwarzania w tle dodatku może traktować Web Audio inaczej niż element audio, dlatego istnieje plan B z renderem przez `OfflineAudioContext` (DZ-06, HAK-011).

**Warunki rewizji.** Gdyby w Firefoksie zawiodły obie drogi odtwarzania w tle: nowa decyzja z wynikiem sprawdzenia na prawdziwej ścieżce (DZ-10).

---

## D-0007 · Zasada produktu: wszystkie opcje

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WG-11, DN-10

**Kontekst.** Właściciel jest fanem wyboru. Przy wielu funkcjach Yoinka nie ma jednego oczywistego wariantu (menu z jedną albo dwiema pozycjami, zasięg podświetlania, układ eksportu), a różnica między nimi to sprawa gustu i nawyku, nie techniki.

**Decyzja.** Gdy żaden wariant nie wygrywa wyraźnie, budowane są wszystkie, jako opcja w ustawieniach z wartością domyślną, etykietą, aktualną wartością i jednym zdaniem opisu, a kierownik postępuje tak samo przy wyborach, które napotka w trakcie budowy.

**Rozważane alternatywy.**
- Jeden wariant wybrany przez kierownika: odrzucone, bo właściciel woli wybrać sam, a wybór agenta byłby zgadywaniem jego gustu.
- Pytanie właściciela przy każdym takim wyborze: odrzucone, bo zatrzymuje pracę i daje mu pracę domową (AGENTS).

**Konsekwencje.** Właściciel dopasowuje Yoinka do siebie bez czekania na nowe wersje. Koszt: więcej kodu, więcej testów (każda wartość opcji ma test, a opcje, które na siebie wpływają, mają test połączenia) i ryzyko przeładowanych ustawień, dlatego ustawienia mają nazwane sekcje, opis jednym zdaniem i „Przywróć domyślne” w każdej sekcji. Każda nowa opcja ma wpis z wartością domyślną w tym pliku (D-0008, D-0009). Zasada nie obejmuje spraw, w których jeden wariant jest po prostu lepszy: tam obowiązuje sprawdzony wzorzec (AGENTS, „Nie wynajdujesz koła na nowo”).

**Warunki rewizji.** Uwaga właściciela, że ustawienia stały się nieczytelne.

---

## D-0008 · Wartości domyślne: zgarnianie, magazyn i podświetlanie

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-10

**Kontekst.** Zasada „wszystkie opcje” (D-0007) wymaga zapisu wartości domyślnej każdej opcji razem z powodem. Same wartości są w KONCEPCJI, a w kodzie w jednym pliku wartości domyślnych (DN-10); tutaj są powody.

**Decyzja.** Opcje startują z wartościami z tabeli.

| Opcja | Domyślnie | Dlaczego |
|---|---|---|
| Pozycje w menu kontekstowym | jedna, z rozpoznaniem rodzaju | Menu pod prawym przyciskiem jest zatłoczone, a rodzaj i tak rozpoznaje próg słówka |
| Próg słówka | 3 słowa | Mieści wyrażenia w rodzaju „ad hoc” i „rara avis” oraz nazwy dwuczłonowe; dłuższe to już fragment |
| Kontekst przy słówku | samo zdanie | Wystarcza, żeby przypomnieć znaczenie, i nie rozdyma magazynu |
| Czas paska po zgarnięciu | 5 s | Zdąży się kliknąć „Cofnij” albo „Dodaj notatkę”, a pasek nie wisi nad czytanym tekstem |
| Wycinanie odnośników przypisów `[12]` | włączone | Numer przypisu bez samego przypisu to szum w wycinku |
| Wpisów na stronę magazynu | 20 | Koniec listy jest blisko, a dalej nie klika się co chwilę; pierwsza strona mieści się w budżecie |
| Sortowanie stron | według ostatniej aktywności | To, nad czym trwa praca, jest na górze |
| „Przeglądanie Worka oznacza jako widziane” | wyłączone | Znacznik nowości gaśnie po świadomym wejściu w stronę, jak nowy wpis w bestiariuszu |
| „Szukaj bez polskich znaków” | włączone | Szybkie wyszukiwanie wpisuje się zwykle bez ogonków („zrodlo”); rozróżnienie „kat” i „kąt” jest rzadsze i ma swoje wyłączenie |
| Tryb dopasowania | Odmiany i zgadywanie nieznanych słów | Najwięcej trafień, łącznie z nazwami własnymi spoza słownika („Retba”) |
| Podświetlanie | włączone | To funkcja podstawowa; globalny przełącznik służy do wyłączenia na chwilę |
| Zasięg podświetlania | wycinki z tej samej strony | Mniej szumu i mniej pracy na cudzej stronie; wszystkie źródła jako opcja |

**Rozważane alternatywy.**
- Dla każdej opcji: pozostałe jej wartości, dostępne w ustawieniach.

**Konsekwencje.** Koszt: wartość domyślna rozstrzyga, jak Yoink zachowuje się przez pierwsze tygodnie, a chybioną wyłapuje dopiero używanie, nie testy. Zmiana to nowy wpis i jedna linia w pliku wartości domyślnych.

**Warunki rewizji.** Uwaga właściciela albo pozycja w jego notatkach przed pętlą 2.

---

## D-0009 · Wartości domyślne: eksport, kopie, czas, wygląd i dźwięk

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-10

**Kontekst.** Druga część wartości domyślnych z KONCEPCJI, z powodami (D-0007, D-0008). Motywu w tabeli nie ma, bo Yoink ma jeden wygląd (D-0003).

**Decyzja.** Opcje startują z wartościami z tabeli.

| Opcja | Domyślnie | Dlaczego |
|---|---|---|
| Kolejność w eksporcie | od najstarszego | Plik czyta się jak kronikę, w kolejności dziennika |
| Układ eksportu | zgodny z widokiem, z którego robiony jest eksport | Plik zawiera to, co widać na ekranie |
| Linki jako przypisy w TXT | włączone | Adresy nie giną, a tekst zostaje czytelny |
| Zawijanie wierszy w TXT | wyłączone | Zawinięte wiersze utrudniają kopiowanie |
| Tryb importu | Połącz | Nic nie ginie; „Zastąp” jest do świadomego użycia i zawsze najpierw robi kopię |
| Automatyczne kopie | wyłączone; po włączeniu co 7 dni, 5 plików | Pliki pojawiające się same w folderze pobierania nie mogą zaskoczyć; przypomnienie o kopii działa i bez nich |
| Przypomnienie o kopii | po 30 dniach, tylko gdy przybyły wycinki | Miesiąc pracy to dość, żeby strata bolała; częstsze przypomnienie byłoby natrętne |
| Granica dnia | północ | Zgodna z kalendarzem; przesunięcie jest dla czytających po północy |
| Zestaw, charakter i głośność dźwięków | Pełne, Bąbel, cicho | Wybór właściciela (D-0005) |
| Plakietka na ikonie | przy problemie | Ikona odzywa się tylko wtedy, gdy jest o czym mówić |

**Rozważane alternatywy.**
- Dla każdej opcji: pozostałe jej wartości, dostępne w ustawieniach.

**Konsekwencje.** Koszt jak w D-0008. Wartości domyślnych ozdób, których KONCEPCJA nie ustala (rozmycie szkła, animacja przyrostu liczników, „Ogranicz ruch”), w tej tabeli nie ma: wybiera je kierownik w pierwszym etapie z daną ozdobą i dopisuje nowym wpisem. Systemowe ustawienie ograniczonego ruchu działa zawsze, niezależnie od opcji.

**Warunki rewizji.** Jak w D-0008.

---

## D-0010 · Dwie pętle zamiast trzech

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** —

**Kontekst.** Metoda planowania przewiduje trzy pętle, z których trzecia to wersja na Windows i szlif całości. Yoink jest dodatkiem do Firefoksa, bez wersji desktopowej i bez wersji na telefon (D-0014), więc trzecia pętla nie miałaby głównego tematu. Kształt planu ustalił właściciel.

**Decyzja.** Yoink ma dwie pętle: pierwsza kończy się podpisanym wydaniem 1.0.0 ze wszystkim, co zaplanowano, a druga dodaje panel boczny, tagi i Gablotę z odznakami oraz poprawki z używania, z wydaniem po każdej zamkniętej kategorii i wersją 2.0.0 na końcu.

**Rozważane alternatywy.**
- Trzy pętle, z trzecią na szlif: odrzucone, bo szlif (wizytówka, porządki, czerwone szwy) dzieje się przy każdym zamknięciu kategorii i w porządkach, a osobna pętla bez nowej platformy byłaby rozciąganiem pracy.
- Jedna pętla ze wszystkim: odrzucone, bo funkcje drugiej pętli najlepiej planować po kilku tygodniach używania 1.0.0 (ZASADY-NOTATKI).

**Konsekwencje.** Właściciel dostaje używalny dodatek po pierwszej pętli, a druga rośnie z jego notatek. Koszt: każda kategoria drugiej pętli kończy się podpisanym wydaniem, więc żadna nie może zostawić Yoinka rozgrzebanego, a większe funkcje dzielą się na części używalne same w sobie (PETLA-2, „Kształt pętli”). Wydania pośrednie to też więcej podpisów, a każdy numer wersji podpisuje się tylko raz (WAR-023).

**Warunki rewizji.** Dalsza rozbudowa po pętli 2 to nowy plan kolejnej pętli, a nie zmiana tej decyzji.

---

## D-0011 · Dystrybucja: podpis niepubliczny i aktualizacje z GitHub Pages

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** RZ-10, RZ-11, RP-06, RP-07, CI-08

**Kontekst.** Firefox Beta i wydanie stabilne instalują na stałe wyłącznie dodatki podpisane przez Mozillę, a dodatek wczytany tymczasowo znika przy zamknięciu przeglądarki. Ustawienie wyłączające wymóg podpisu działa tylko w Nightly, Developer Edition, ESR i nieoznakowanych kompilacjach. Yoink jest narzędziem dla właściciela, bez strony w katalogu dodatków.

**Decyzja.** Każde wydanie jest podpisywane przez Mozillę jako dodatek niepubliczny (`web-ext sign --channel unlisted`) i publikowane na GitHubie, a zainstalowany Yoink aktualizuje się sam z `updates.json` na GitHub Pages, wskazanego w `update_url` manifestu.

**Rozważane alternatywy.**
- Publikacja w katalogu Mozilli: odrzucone, bo to publiczna strona z opisem i zrzutami, aktualizacje szłyby przez katalog, a nie przez repo, i dodatek byłby dla wszystkich.
- Firefox Developer Edition z wyłączonym wymogiem podpisu: odrzucone, bo przeglądarką właściciela jest Firefox Beta.
- Ręczna instalacja każdej wersji: odrzucone, bo zainstalowany dodatek ma się aktualizować sam.

**Konsekwencje.** Wydanie to jeden workflow w CI, a Firefox właściciela sprawdza aktualizacje sam, domyślnie raz na dobę. Koszt: podpis wymaga kluczy z konta Mozilli właściciela (sekrety repo, P01-K12); każdy numer wersji podpisuje się tylko raz (WAR-023); Mozilla wymaga źródeł do kodu przetworzonego przez narzędzie budowania (WAR-027) i może ręcznie przejrzeć także dodatek niepubliczny; `update_url` jest wpisany w każdy podpisany plik na zawsze, więc adres Pages, a z nim nazwa konta i repo, nie może się zmienić.

**Warunki rewizji.** Chęć udostępnienia Yoinka innym ludziom: nowa decyzja właściciela, z publikacją w katalogu.

---

## D-0012 · Identyfikator dodatku `yoink@nightbossman`

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** RZ-01

**Kontekst.** Mozilla wymaga identyfikatora przy podpisie dodatków MV3. Firefox rozpoznaje po nim, że nowa wersja to aktualizacja tego samego dodatku, i do niego przypisuje dane dodatku, w tym bazę wycinków.

**Decyzja.** Identyfikator to `yoink@nightbossman`, ustalony raz i nigdy niezmieniany.

**Rozważane alternatywy.**
- Identyfikator w postaci UUID: odrzucone, bo jest nieczytelny w logach, w panelu dodatków i w `updates.json`.
- Identyfikator z prawdziwym adresem e-mail: odrzucone, bo identyfikator jest publiczny, a prawdziwy adres właściciela nie może się ujawnić (GT-01).

**Konsekwencje.** Koszt: zmiana identyfikatora oznaczałaby dla Firefoksa nowy dodatek z pustą bazą obok starego, który przestałby dostawać aktualizacje. Dlatego to sprawa zastrzeżona dla właściciela (AGENTS), pilnowana przez strażnika (ST-28).

**Warunki rewizji.** Brak.

---

## D-0013 · Repo publiczne `NightBossman/Yoink` z licencją MIT

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** RP-01, GT-10, GT-12, WG-10

**Kontekst.** Projekty właściciela są domyślnie publiczne, z licencją MIT. Yoink ma do tego powód praktyczny: `updates.json` i pliki `.xpi` muszą być dostępne dla Firefoksa bez logowania, a GitHub Pages na darmowym koncie działa tylko dla repo publicznych.

**Decyzja.** Repo `NightBossman/Yoink` jest publiczne, z licencją MIT.

**Rozważane alternatywy.**
- Repo prywatne z plikiem aktualizacji i wydaniami gdzie indziej: odrzucone, bo rozdziela jedno źródło na dwa i komplikuje drogę aktualizacji.

**Konsekwencje.** Wszystko, co trafia do repo, jest publiczne: kod, dokumentacja, plany i historia. Koszt: prywatne dane właściciela, kopie i pliki ze skrzynki nigdy nie trafiają do repo (SK-09), klucze żyją wyłącznie w sekretach (GT-10), a raz wypchniętej historii nie da się w pełni cofnąć. Licencje zasobów muszą być zgodne z MIT (WG-10); PoliMorf na licencji BSD 2-clause jest.

**Warunki rewizji.** Zmiana widoczności to sprawa zastrzeżona dla właściciela (AGENTS).

---

## D-0014 · Bez wersji na telefon

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** SR-12

**Kontekst.** Firefox na Androidzie obsługuje dodatki, ale nie daje im menu kontekstowego, na którym stoi zgarnianie. Strony, z których właściciel zgarnia najczęściej, mają na telefonie własne aplikacje. Rozstrzygnął właściciel.

**Decyzja.** Yoink działa wyłącznie w Firefoksie na komputerze.

**Rozważane alternatywy.**
- Wersja na Androida z innym sposobem zgarniania: odrzucone, bo zgarnianie bez menu to inny produkt, a wycinki z telefonu i tak nie trafiłyby do bazy na komputerze bez synchronizacji, której Yoink nie robi.

**Konsekwencje.** Testy i budżety dotyczą tylko komputera (SR-12). Koszt: wycinków z telefonu nie ma.

**Warunki rewizji.** Menu kontekstowe dla dodatków w Firefoksie na Androidzie albo synchronizacja w planach właściciela.

---

## D-0015 · Odmiany w pętli 1

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WD-10

**Kontekst.** Podświetlanie i wyszukiwanie bez odmian działają po polsku słabo: „jezioro” nie znajdzie „jeziorze”. Właściciel chciał odmian od pierwszego wydania, choć to najcięższa część dodatku.

**Decyzja.** Odmiany (słownik PoliMorf dla polskiego, algorytm Portera dla angielskiego i zgadywanie nieznanych słów przez analogię do końcówki) są w pętli 1, w kategorii P01-K07, razem z podświetlaniem.

**Rozważane alternatywy.**
- Odmiany w pętli 2, a w 1.0.0 dopasowanie dokładne: odrzucone wyborem właściciela.
- Samo obcinanie końcówek także dla polskiego: odrzucone, bo polska odmiana z obocznościami („ręka” – „ręce”, „pies” – „psa”) daje przy samym obcinaniu dużo pudeł.

**Konsekwencje.** Wyszukiwanie i podświetlanie od 1.0.0 rozumieją polszczyznę. Koszt: największy składnik paczki, skrypt kompilacji słownika, limity walidatora Mozilli (WD-10, WAR-025), przebudowa form przy zmianie trybu dopasowania i dłuższa pętla 1.

**Warunki rewizji.** Brak.

---

## D-0016 · Słownik PoliMorf kompilowany przy budowaniu

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WD-10, GT-11, RZ-10

**Kontekst.** PoliMorf to wolny słownik form polskich (licencja BSD 2-clause) liczący kilkadziesiąt megabajtów tekstu. Repo nie przyjmuje takich plików (GT-11), a walidator Mozilli nie analizuje plików tekstowych większych niż 4 MB i zgłasza je jako błąd.

**Decyzja.** Skrypt budowania pobiera źródło PoliMorf do `.cache/` z adresu i z sumą kontrolną zapisanymi w repo i kompiluje je do danych binarnych w częściach po kilka megabajtów, a do paczki dodatku trafia tylko wynik kompilacji.

**Rozważane alternatywy.**
- Źródło w repo: odrzucone (GT-11).
- Słownik jako plik JavaScriptu albo jeden wielki plik: odrzucone, bo nie przejdzie walidatora (WAR-025).
- Słownik pobierany z internetu przy pierwszym użyciu: odrzucone, bo Yoink nie łączy się z internetem (KONCEPCJA, „Prywatność i uprawnienia”), a pierwsze użycie bez sieci zostawiłoby odmiany martwe.

**Konsekwencje.** Koszt: pierwsze budowanie wymaga sieci, a zgłoszenie do podpisu zawiera instrukcję, skąd wziąć źródło (RZ-10). Licencja BSD wymaga, żeby słownikowi rozpowszechnianemu w postaci przetworzonej towarzyszyła nota o prawach autorskich i tekst licencji: nota jest w `AUTORZY.md` i w sekcji „O dodatku” (WG-13), a pełny tekst licencji leży w paczce dodatku, w pliku `licencje.txt` (WG-13). Skompilowany słownik większy niż 5 MB w repo wymaga osobnego wpisu (GT-11).

**Warunki rewizji.** Format i kompresja wybrane pomiarem w P01-K07 dostają własny wpis.

---

## D-0017 · Minimalna wersja Firefoksa: 140

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** RZ-01

**Kontekst.** Podświetlanie stoi na CSS Custom Highlight API, które Firefox ma od wersji 140; linki do fragmentów (`#:~:text=`) działają od 131. Deklarację zbierania danych w manifeście Firefox w pełni rozumie od wersji 140, a wersje 127 i starsze zgłaszają przy niej błąd.

**Decyzja.** `strict_min_version` w manifeście to `140.0`.

**Rozważane alternatywy.**
- Niższa wersja z zastępczym podświetlaniem przez opakowywanie tekstu: odrzucone, bo właściciel używa Firefoksa Beta, a druga technika podświetlania to podwójny kod i psucie cudzych stron (D-0018).

**Konsekwencje.** Koszt: Yoink nie zainstaluje się w Firefoksie starszym niż 140, np. w ESR 128.

**Warunki rewizji.** Podniesienie wersji minimalnej, gdy Yoink zacznie korzystać z nowszej funkcji: nowy wpis (RZ-01).

---

## D-0018 · Podświetlanie przez CSS Custom Highlight API

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WD-07, WG-08, RZ-05

**Kontekst.** Podświetlanie działa na cudzych stronach, w tym na stronach-aplikacjach, które same przebudowują swoją strukturę (czatboty). Klasyczne zakreślacze opakowują trafienia w elementy `<mark>`, co zmienia stronę pod jej własnymi skryptami.

**Decyzja.** Yoink podświetla przez CSS Custom Highlight API: zakresy tekstu są oznaczone bez wstawiania elementów, a kolor daje reguła `::highlight()` wstrzyknięta przez `scripting.insertCSS`.

**Rozważane alternatywy.**
- Opakowywanie w `<mark>`: odrzucone, bo psuje skrypty stron, przesuwa układ i walczy ze stronami, które przebudowują swoją strukturę.
- Nakładka rysowana nad tekstem: odrzucone, bo przy przewijaniu i każdej zmianie układu trzeba by ją przeliczać.

**Konsekwencje.** Struktura strony zostaje nietknięta, a rysowanie bierze na siebie przeglądarka. Koszt: reguła `::highlight()` przyjmuje tylko kilka właściwości, więc zakreślacz ma proste krawędzie, zgodnie z KONCEPCJĄ (HAK-038); podświetlenie nie jest elementem, więc dymek wykrywa najechanie z pozycji kursora (HAK-034); rejestr podświetleń należy do dokumentu i skrypty strony mogą go odczytać (HAK-035); wymagany jest Firefox 140 (D-0017).

**Warunki rewizji.** Gdyby sprawdzenie z RZ-05 pokazało, że API nie da się użyć ze skryptu dodatku żadną drogą (HAK-033): nowa decyzja.

---

## D-0019 · Dostęp do wszystkich stron dla przełącznika i podświetlania

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** RZ-02, RZ-04

**Kontekst.** Przełącznik Zgarnij/Usuń musi znać zaznaczony tekst w chwili otwarcia menu, żeby zmienić etykietę, a Firefox podaje go w `menus.onShown` tylko dodatkom z dostępem do danej strony. Podświetlanie potrzebuje skryptu na stronach-źródłach bez żadnego kliknięcia. Właściciel przyjął tę prośbę przy instalacji jako cenę wygody.

**Decyzja.** Yoink ma w manifeście dostęp do wszystkich stron (`<all_urls>`), a `activeTab` zostaje jako zapas, gdy właściciel ten dostęp cofnie.

**Rozważane alternatywy.**
- Samo `activeTab`: odrzucone, bo bez dostępu do strony nie ma przełącznika ani podświetlania, zostaje samo zgarnianie.
- Prośba o dostęp do każdej strony przy pierwszym zgarnięciu: odrzucone, bo każda nowa strona zaczynałaby się od okna z pytaniem, a przełącznik działałby dopiero od drugiego razu.

**Konsekwencje.** Koszt: okno instalacji mówi o dostępie do danych na wszystkich stronach, co brzmi groźniej niż praktyka: skrypt trafia na stronę tylko w chwili zgarnięcia i na strony-źródła (WD-02), a nic nie opuszcza przeglądarki. Właściciel może dostęp cofnąć w panelu dodatków, więc kod nigdy nie zakłada, że go ma (RZ-02, HAK-030): wskaźnik ostrzega, a Diagnostyka ma „Przywróć dostęp”.

**Warunki rewizji.** Gdyby Firefox zaczął podawać zaznaczony tekst w `onShown` bez dostępu do strony.

---

## D-0020 · Uprawnienie `unlimitedStorage`

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-01, RZ-02

**Kontekst.** Bez tego uprawnienia baza dodatku podlega tym samym zasadom co dane stron: przy braku miejsca na dysku Firefox może ją usunąć bez pytania. Utrata wycinków to najgorszy błąd, jaki Yoink może mieć (TE-02). Właściciel wybrał to uprawnienie 9 grudnia 2026 roku.

**Decyzja.** Manifest ma uprawnienie `unlimitedStorage`, a baza wycinków jest trwała.

**Rozważane alternatywy.**
- Bez uprawnienia, z poleganiem na kopiach: odrzucone, bo kopia chroni przed odinstalowaniem, ale nie przed cichym usunięciem bazy, o którym właściciel dowiedziałby się za późno.

**Konsekwencje.** Uprawnienie nie pojawia się w oknie instalacji. Koszt: baza może rosnąć bez limitu, więc rozmiar bazy przy skali testowej jest pozycją przekroju (WD-11), a brak miejsca na dysku Diagnostyka nazywa wprost (DN-06). Baza dalej znika przy odinstalowaniu dodatku i przy „Odśwież Firefoksa”, dlatego kopie są w pętli 1 od początku (DN-08, HAK-009).

**Warunki rewizji.** Brak.

---

## D-0021 · Ustawienia w `browser.storage.local`

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-02, DN-10

**Kontekst.** Ustawień potrzebują wszystkie części dodatku: tło, strony dodatku i skrypty na cudzych stronach. Skrypt na stronie nie otworzy bazy dodatku, bo jego IndexedDB to baza strony (RZ-03, HAK-047).

**Decyzja.** Ustawienia leżą w `browser.storage.local`, obsługiwane przez jeden moduł w `src/data/`, z jednym plikiem wartości domyślnych.

**Rozważane alternatywy.**
- Ustawienia w IndexedDB obok wycinków: odrzucone, bo skrypt na stronie musiałby prosić tło o każdą wartość, a zmiana nie docierałaby sama do wszystkich części.
- `storage.sync`: odrzucone, bo synchronizacja przez konto Mozilli to wysyłanie danych poza przeglądarkę, czego Yoink nie robi.

**Konsekwencje.** Zdarzenie zmiany w `storage` dociera do wszystkich części, więc ustawienie działa od razu wszędzie (DN-10). Koszt: dane żyją w dwóch miejscach, więc kopia ustawień i statystyk zbiera je z obu (FM-06), a migracje ustawień są osobne od migracji bazy.

**Warunki rewizji.** Brak.

---

## D-0022 · Dziennik faktów bez treści

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-04, DN-12

**Kontekst.** Statystyki potrzebują historii zgarnięć i usunięć, także wycinków, których już nie ma. Gdyby dziennik trzymał treść, usunięcie wycinka nie usuwałoby jego tekstu z Yoinka.

**Decyzja.** Dziennik jest tylko dopisywany i trzyma fakty (kiedy, skąd, jakiego rodzaju, w jakim języku, ile znaków), bez treści, kontekstu, notatki, tytułu i adresu podstrony.

**Rozważane alternatywy.**
- Dziennik z treścią: odrzucone, bo usunięty wycinek ma naprawdę zniknąć (KONCEPCJA, „Prywatność i uprawnienia”).
- Statystyki liczone z samego magazynu: odrzucone, bo usunięcia znikałyby ze statystyk razem z wycinkami, a liczniki by się cofały.

**Konsekwencje.** Statystyki przeżywają usuwanie i zawsze dają się odtworzyć z dziennika (DN-05). Koszt: dziennik rośnie bez końca (budżet danych, WD-03), a żadna statystyka nie pokaże, co dokładnie zostało usunięte.

**Warunki rewizji.** Brak.

---

## D-0023 · Liczniki liczą zgarnięcia, nie stan magazynu

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-05

**Kontekst.** Okienko pokazuje trzy liczniki: „Dziś”, „W {miesiącu}” i „Od początku”. Można liczyć zgarnięcia albo bieżącą liczbę wycinków.

**Decyzja.** Liczniki liczą zgarnięcia z dziennika: usunięcie niczego nie odejmuje, a ponowne zgarnięcie tego samego tekstu to kolejny fakt.

**Rozważane alternatywy.**
- Liczba wycinków w magazynie: odrzucone, bo liczniki cofałyby się przy porządkach, a okienko pokazuje wykonaną pracę, nie zawartość szuflady.

**Konsekwencje.** Koszt: „Od początku” nie równa się liczbie wycinków w magazynie i to nie jest błąd; magazyn pokazuje własną liczbę („z 734”). Zgarnięcie cofnięte na pasku też zostaje policzone (DN-06).

**Warunki rewizji.** Uwaga właściciela.

---

## D-0024 · Usuwanie bez pytania, z „Cofnij”

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-06

**Kontekst.** Wycinki usuwa się z menu kontekstowego, z paska i w magazynie. Okno „Czy na pewno?” chroni przed pomyłką, ale przy częstym usuwaniu uczy klikania „Tak” bez czytania.

**Decyzja.** Usunięcie działa od razu, a pasek „Usunięto · Cofnij” daje kilka sekund na odwrócenie; w magazynie „Cofnij” przywraca wycinek z tym samym identyfikatorem i wszystkimi polami.

**Rozważane alternatywy.**
- Okno potwierdzenia: odrzucone (powód w kontekście).
- Kosz z odzyskiwaniem po dniach: odrzucone, bo usunięty wycinek ma naprawdę zniknąć (D-0022).

**Konsekwencje.** Koszt: po zniknięciu paska usunięcia nie da się już cofnąć, a wycinek wraca tylko z kopii. Odliczanie paska staje, gdy jest na nim kursor albo fokus (WG-08). Przywrócenie ma w dzienniku własny rodzaj wpisu (`restore`, DN-04).

**Warunki rewizji.** Uwaga właściciela po przypadkowym usunięciu.

---

## D-0025 · Skrót na zgarniętym tekście: „Już w Yoinku”

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** RZ-07

**Kontekst.** Menu kontekstowe pokazuje „Usuń”, gdy tekst jest już zgarnięty z tej podstrony. Skrót klawiszowy działa bez menu, więc przed naciśnięciem nie widać, co się stanie.

**Decyzja.** Skrót na tekście już zgarniętym z tej podstrony niczego nie dubluje ani nie usuwa: pasek mówi „Już w Yoinku” i daje przycisk „Usuń”.

**Rozważane alternatywy.**
- Skrót jako przełącznik, w którym drugie naciśnięcie usuwa: odrzucone, bo usuwanie bez widocznej zapowiedzi to pomyłka czekająca na swoją kolej.
- Skrót zawsze dopisujący: odrzucone, bo dublowałby wycinki z tej samej podstrony.

**Konsekwencje.** Usunięcie zawsze wymaga wyraźnego wyboru „Usuń”, w menu albo na pasku. Koszt: usunięcie od skrótu to dwa kroki zamiast jednego, a sprawdzenie „czy już jest” musi się zmieścić w budżecie zgarnięcia (jedno zapytanie do indeksu, RZ-04) i dać ten sam klucz co menu (HAK-031).

**Warunki rewizji.** Brak.

---

## D-0026 · Przedrostek `www.` usuwany z nazwy strony

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** —

**Kontekst.** Wycinki grupują się według strony, czyli hostu. Ta sama witryna bywa dostępna pod `www.example.com` i `example.com`, a linki z różnych miejsc prowadzą raz tu, raz tam.

**Decyzja.** Przedrostek `www.` jest usuwany z nazwy strony przy zapisie, a adres podstrony zostaje taki, jaki był.

**Rozważane alternatywy.**
- Strona dokładnie równa hostowi: odrzucone, bo jedna witryna rozpadałaby się na dwie grupy.
- Łączenie wszystkich subdomen w jedną stronę: odrzucone, bo `pl.wikipedia.org` i `en.wikipedia.org` to dla właściciela różne strony, a łączy je dopiero rodzina (KONCEPCJA, „Magazyn”).

**Konsekwencje.** Koszt: rzadkie witryny, w których `www.` i domena bez niego to różne serwisy, zlewają się w jedną stronę; adres podstrony zachowuje pełny host, więc nic nie ginie. Usuwany jest tylko dokładnie przedrostek `www.`, a nie `www2.` ani `m.`.

**Warunki rewizji.** Uwaga właściciela o stronie, którą ta zasada łączy niesłusznie.

---

## D-0027 · Liczniki w okienku są klikalne

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WG-06

**Kontekst.** Okienko pokazuje trzy wielkie liczby. Liczba, która po kliknięciu nic nie robi, jest ślepą uliczką, a panele i wiersze bez akcji to błąd (AGENTS, WG-06).

**Decyzja.** „Dziś” otwiera magazyn w widoku Dni na dzisiejszym dniu, „W {miesiącu}” na bieżącym miesiącu, a „Od początku” zakładkę Statystyki.

**Rozważane alternatywy.**
- Liczniki tylko do oglądania: odrzucone (WG-06).

**Konsekwencje.** Koszt: magazyn musi umieć otworzyć się na konkretnym dniu i miesiącu, a jedna karta magazynu (RZ-09) przełącza widok zamiast otwierać drugą.

**Warunki rewizji.** Brak.

---

## D-0028 · Stronicowanie zamiast przewijania w magazynie

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WD-08

**Kontekst.** Magazyn ma mieścić dziesiątki tysięcy wycinków, a pierwsza strona przy 50 000 musi się pokazać w 500 ms (KONCEPCJA, „Budżety dodatku”).

**Decyzja.** Magazyn stronicuje: zakres w postaci „21–40 z 734”, domyślnie 20 wpisów, przejścia także klawiaturą, a samo stronicowanie nie używa słowa „strona”, zarezerwowanego dla hostu (SLOWNIK).

**Rozważane alternatywy.**
- Nieskończone przewijanie: odrzucone, bo miejsca w liście nie da się zapamiętać ani nazwać liczbą, pamięć rośnie z przewijaniem, a koniec listy jest nieosiągalny.
- Jedna długa lista z wirtualizacją: odrzucone, bo przy wpisach różnej wysokości (słówko obok fragmentu z tabelą) lista skacze i trudno ją udostępnić czytnikom ekranu.

**Konsekwencje.** Każda strona listy to jedno zapytanie kursorem po indeksie (WD-08). Koszt: więcej klikania niż przy przewijaniu, a wyszukiwanie i filtry liczą trafienia z indeksu, bez wczytywania wszystkiego.

**Warunki rewizji.** Brak.

---

## D-0029 · Dwie niezależne kopie, a eksport to nie kopia

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** DN-08, FM-06

**Kontekst.** Kopia chroni przed utratą bazy, a eksport służy do czytania i przenoszenia tekstu gdzie indziej. Właściciel może chcieć przenieść same wycinki do czystego Yoinka albo odtworzyć same ustawienia i historię.

**Decyzja.** Są dwie niezależne kopie, magazynu oraz ustawień i statystyk, każda z wersją formatu i sumą kontrolną, a eksport (TXT, MD, JSON) nigdy nie służy do przywracania.

**Rozważane alternatywy.**
- Jedna kopia wszystkiego: odrzucone, bo nie dałoby się przenieść samych wycinków ani przywrócić ustawień bez nadpisania magazynu.
- Import z eksportu JSON: odrzucone, bo eksport jest pisany dla ludzi i nie ma wszystkich pól, więc przywracanie z niego dawałoby po cichu niepełne dane.

**Konsekwencje.** Koszt: dwa formaty kopii z własnymi migracjami (DN-09, FM-06) i dwa pliki przy ręcznej kopii. Importer rozpoznaje rodzaj pliku i mówi jasno, gdy dostanie nie ten (DN-08).

**Warunki rewizji.** Brak.

---

## D-0030 · Pliki wzorcowe formatów wygenerowane skryptem

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** FM-02, FM-07, TE-14

**Kontekst.** `docs/FORMATY.md` opisuje eksport i kopie znak po znaku, a testy porównują wynik dodatku z plikami wzorcowymi bajt w bajt. Wzorce przepisywane ręcznie rozjeżdżają się z dokumentem przy pierwszej poprawce: spacja nierozdzielająca, długość podkreślenia, suma kontrolna.

**Decyzja.** Pliki w `tests/fixtures/wzorce/` (`magazyn.json`, `eksport.txt`, `eksport.md`, `eksport.json`) powstały w planowaniu skryptem, który składał je z tych samych danych przykładowych co przykłady w FORMATACH (FM-02); od tej chwili źródłem prawdy są te pliki razem z dokumentem, a `.gitattributes` chroni je przed zmianą końców linii.

**Rozważane alternatywy.**
- Wzorce przepisane ręcznie z dokumentu: odrzucone (powód w kontekście).
- Wzorce tworzone przez sam dodatek przy pierwszym przebiegu testów: odrzucone, bo utrwaliłyby błędy dodatku zamiast je łapać.

**Konsekwencje.** Koszt: zmiana formatu to zmiana dokumentu, wzorca i kodu w jednym commicie (FM-07), a wzorca nie wolno „poprawić” tak, żeby test przeszedł. Na Windowsie wzorzec przechodzi tylko wtedy, gdy git nie zamienił w nim końców linii (WAR-034).

**Warunki rewizji.** Brak.

---

## D-0031 · Podpis próbny przed wydaniem 1.0.0

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** RZ-10, RZ-11, RP-07

**Kontekst.** Pierwsze zgłoszenie dodatku do Mozilli ujawnia sprawy, których lokalny walidator nie widzi, a każdy numer wersji podpisuje się tylko raz. Droga aktualizacji (`update_url`, `updates.json`, suma pliku) działa dopiero na podpisanym pliku.

**Decyzja.** Przed wydaniem 1.0.0 jedna wersja 0.y.z jest podpisana próbnie i zainstalowana w osobnym, świeżym profilu, który potem sam aktualizuje się do 1.0.0 z prawdziwego `updates.json` (P01-K12, WO-19).

**Rozważane alternatywy.**
- Pierwszy podpis od razu na 1.0.0: odrzucone, bo problem z podpisem spaliłby numer 1.0.0, a drogi aktualizacji nic nie sprawdziłoby przed wydaniem.

**Konsekwencje.** Koszt: jeden numer wersji zużyty na próbę (zapisany w raporcie etapu, żeby nikt go nie użył ponownie) i profil próbny trzymany w `.cache/` do końca pętli.

**Warunki rewizji.** Brak.

---

## D-0032 · Edge jako drukarka podręcznika

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** OD-04, SR-08

**Kontekst.** Podręcznik oddania powstaje jako PDF przez Playwright, a jego funkcja `page.pdf()` działa tylko w silniku Chromium. Yoink jest dodatkiem wyłącznie do Firefoksa (SR-08).

**Decyzja.** PDF podręcznika drukuje Edge zainstalowany w Windowsie (kanał `msedge` w Playwrighcie), co jest jedynym wyjątkiem od SR-08 (OD-04).

**Rozważane alternatywy.**
- Chromium pobrany przez Playwright: odrzucone, bo to kolejna przeglądarka do pobrania i trzymania na dysku (SR-09), a Edge jest w Windowsie od zawsze.
- Ręczny druk z Firefoksa: odrzucone, bo to praca dla właściciela, a podręcznik ma powstawać jednym poleceniem.

**Konsekwencje.** Koszt: podręcznik buduje się tylko na Windowsie z Edge'em, a nie w CI na Linuksie (WAR-035). PDF jest wynikiem, a nie źródłem, i trafia do wydania (OD-04).

**Warunki rewizji.** Wrócić, gdy narzędzie testów drugiego poziomu (TE-10) będzie w projekcie: jeśli to WebDriver BiDi, jego polecenie drukowania w Firefoksie (`browsingContext.print`) może zastąpić Edge'a, o ile PDF wyjdzie równie dobry (fonty, podział stron, odnośniki).

---

## D-0033 · Ikona dodatku: chwytak z lampką

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** WG-09, RZ-08

**Kontekst.** WG-09 wymaga własnej ikony na siatce Lucide, a RZ-08 każe ikonie na pasku pokazywać stan wskaźnika tymi samymi kształtami co kropka nad „i”. Przy 16 px na kształt stanu zostaje kilka pikseli, więc znak musi mu oddać jak najwięcej miejsca i nie może się mylić z innymi ikonami paska.

**Decyzja.** Znak to chwytak z automatu (linka i dwa zaokrąglone ramiona), który trzyma lampkę wskaźnika: zielone kółko, szary pierścień, żółty trójkąt, czerwony krzyżyk albo niebieski romb. Ikona dodatku to ten sam znak na kaflu jasnej Matówki. Pliki są w `src/icons/` z paczki startowej, obejrzane w 16, 32 i 96 px na jasnym i ciemnym pasku (RZ-08).

**Rozważane alternatywy.**
- Litera Y z lampką w rozwidleniu: odrzucona, bo w każdym rozmiarze czytała się jak ludzik z rękami w górze, a w stanie „nie działa” jak ludzik z krzyżykiem zamiast głowy.
- Samo „ı” z lampką, jak w nazwie: odrzucone, bo na pasku wygląda jak ikona informacji, a niebieski romb stanu „informacja” pogłębiałby pomyłkę.
- Cała nazwa „Yoink”: odrzucona, bo w 16 px jest nieczytelna.

**Konsekwencje.** Koszt: znak nie zawiera litery Y, więc ikona sama nie podaje nazwy dodatku; nazwę niesie podpowiedź przycisku i okienko. W 16 px kształty stanów rozróżnia się słabiej niż kolory, dlatego problem pokazuje też plakietka (domyślnie „przy problemie”, RZ-08).

**Warunki rewizji.** Wrócić, gdy zrzuty paska (TE-11) pokażą stan nieczytelny w którymś motywie.

---

## D-0034 · Przycisk Yoinka od razu na pasku narzędzi

**Data:** 2026-12-09 · **Status:** przyjęta
**Etap:** planowanie · **Dotknięte reguły:** RZ-01, ST-28, OD-02

**Kontekst.** Firefox chowa przycisk nowego dodatku w menu rozszerzeń i zapamiętuje to miejsce na zawsze dla identyfikatora dodatku (HAK-072). Wskaźnik stanu i plakietka mają sens tylko na widoku, a KONCEPCJA umieszcza okienko pod ikoną na pasku narzędzi.

**Decyzja.** Manifest ma `action.default_area` ustawione na `navbar` od pierwszej wersji, a strażnik pilnuje tej wartości (ST-28).

**Rozważane alternatywy.**
- Domyślne menu rozszerzeń: odrzucone, bo wskaźnik byłby niewidoczny, a naprawa wymagałaby ręcznego przypięcia.
- Pasek kart albo pasek zakładek: odrzucone, bo bywają ukryte albo przewijane.

**Konsekwencje.** Koszt: przycisk zajmuje miejsce na pasku od pierwszej chwili. Właściciel może go przenieść ręcznie, a Firefox zapamięta jego wybór zamiast wartości z manifestu.

**Warunki rewizji.** Brak.

---

## D-0035 · Sekcje strony repo ustawiane razem z obrazem podglądu

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E01 · **Dotknięte reguły:** RP-03, RP-08, PA-04

**Kontekst.** RP-03 każe pokazać na stronie repo wydania i środowiska, a ukryć pakiety. GitHub nie udostępnia tych przełączników ani w REST, ani w GraphQL; są tylko w przeglądarce, na koncie właściciela. Sekcja środowisk pojawia się dopiero po pierwszej publikacji na Pages (P01-K01-E07), a obraz podglądu (RP-08) i tak wymaga jednej wizyty właściciela w ustawieniach repo przy wydaniu 1.0.0.

**Decyzja.** Przełączniki sekcji ustawia właściciel w tej samej instrukcji co obraz podglądu, przy wydaniu 1.0.0; do tego czasu strona repo ma ustawienia domyślne GitHuba.

**Rozważane alternatywy.**
- Osobna instrukcja dla właściciela od razu: odrzucona, bo to praca domowa dla rzeczy czysto kosmetycznej, a sekcji środowisk jeszcze nie ma.
- Logowanie na konto właściciela w przeglądarce agenta: odrzucone, bo logowanie na jego konto należy do niego (PA-04).

**Konsekwencje.** Koszt: do wydania 1.0.0 strona repo pokazuje pustą sekcję pakietów. Instrukcja przy 1.0.0 ma o jeden krok więcej.

**Warunki rewizji.** GitHub udostępni te przełączniki przez API: wtedy ustawia je kierownik sam, przez `gh`.

---

## D-0036 · Node 24 LTS

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E02 · **Dotknięte reguły:** RZ-10, SR-10

**Kontekst.** Etap każe przypiąć wersję LTS Node w `.nvmrc` i `engines`. W grudniu 2026 roku aktywnym LTS jest Node 26 (Lithium), a Node 24 (Krypton) jest w utrzymaniu do 30 kwietnia 2028 roku. Na komputerze właściciela jest Node 24.14 bez menedżera wersji, a inne jego projekty korzystają z tego samego, systemowego Node.

**Decyzja.** Projekt używa Node 24: `.nvmrc` zawiera `24`, a `engines.node` to `^24.14.0`.

**Rozważane alternatywy.**
- Node 26: odrzucone, bo wymaga zmiany systemowego Node albo instalacji menedżera wersji na komputerze właściciela, co dotyka jego pozostałych projektów, bez żadnej korzyści dla Yoinka.
- Dokładna wersja w `.nvmrc` (np. `24.14.1`): odrzucone, bo wynik budowania nie zależy od wersji poprawkowej Node (dwa buildy porównane sumami), a dokładny numer wymuszałby ręczne podbijanie przy każdej poprawce bezpieczeństwa.

**Konsekwencje.** Łatwiej: lokalnie, w CI i u recenzenta Mozilli działa ta sama linia Node bez instalowania czegokolwiek u właściciela. Koszt: projekt nie korzysta z nowości Node 26, a w kwietniu 2028 roku linia 24 traci wsparcie.

**Warunki rewizji.** Wrócić przed końcem wsparcia Node 24 albo gdy narzędzie projektu przestanie go obsługiwać.

---

## D-0037 · Narzędzie budowania: Vite z `web-ext`

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E02 · **Dotknięte reguły:** RZ-01, RZ-03, RZ-05, RZ-10, ST-21, ST-28, PL-01

**Kontekst.** KONCEPCJA zostawiła wybór między gotową platformą do budowania rozszerzeń (WXT 0.21.5) a Vite 8 z narzędziem Mozilli `web-ext` 10.9. Oba warianty zbudowano na próbę z tym samym tłem, kartą ustawień w Svelte 5 i skryptem do wstrzykiwania. Oba dały tło jako stronę zdarzeń (`background.scripts`), przeszły `web-ext lint` bez błędów (z tymi samymi dwoma ostrzeżeniami, WAR-039), wczytały się do Firefoksa Beta 163 bez błędów i dały identyczny wynik w dwóch kolejnych buildach. Różnice: WXT dokłada 105 własnych pakietów (170 wobec 65, nie licząc `web-ext`, którego potrzebują oba), ma wersję 0.x z przełomowymi zmianami między wydaniami, w trybie deweloperskim zmienia politykę bezpieczeństwa stron dodatku i owija kod własnym środowiskiem; w zamian daje przeładowywanie stron w locie i gotowe budowanie skryptów na strony jako samodzielnych plików.

**Decyzja.** Dodatek buduje Vite z wtyczką `@sveltejs/vite-plugin-svelte`, a lint, podgląd i podpis robi `web-ext`; manifest składa własna wtyczka w `vite.config.ts` ze źródłowego `src/manifest.json`, wersji z `package.json` i tekstów z `src/i18n/`.

**Rozważane alternatywy.**
- WXT: odrzucone, bo jego wygody (przeładowanie stron w locie, skrypty na strony) Yoink ma taniej inaczej: strony dodatku działają na serwerze deweloperskim Vite jako zwykłe strony (TE-10), a skrypty na strony to jedno dodatkowe budowanie w formacie IIFE (WAR-033), sprawdzone w próbie. Za to ponad sto pakietów więcej, manifest składany przez cudzy kod i kod owinięty cudzym środowiskiem utrudniają kontrolę manifestu (ST-28) i odtwarzanie dodatku ze źródeł przez Mozillę (RZ-10).
- Źródłowy manifest w TypeScripcie: odrzucone, bo strażnik w Ruście (ST-28) czyta JSON pewnie, a kod TypeScriptu tylko wyrażeniami regularnymi.

**Konsekwencje.** Łatwiej: manifest jest w jednym pliku JSON bez wersji i bez tekstów (wpisuje je build, który przerywa pracę, gdy źródło je ma albo wskazuje plik, którego nie wytworzył); tło jest modułem (`background.type: module`), więc dzieli kod ze stronami bez kopiowania. Koszt: wtyczkę budowania i budowanie skryptów na strony (K03) utrzymuje projekt; `web-ext run` przeładowuje cały dodatek, a jego otwarte karty nie wczytały się w próbie same od nowa, więc przeładowanie stron w locie jest tylko na serwerze deweloperskim, bez prawdziwego `browser.*`.

**Warunki rewizji.** Wrócić, gdy wtyczka budowania urośnie ponad około 150 linii albo gdy WXT wyda wersję 1.0 z manifestem i środowiskiem pod pełną kontrolą projektu.

---

## D-0038 · Narzędzia jakości i ich ustawienia

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E03 · **Dotknięte reguły:** WG-01, FM-07, TE-01, TE-05, TE-07, TE-13, SR-13

**Kontekst.** Etap wymaga automatu na każdą klasę błędów: typy w komponentach Svelte (WAR-012), lint z regułami opartymi na typach, tokeny w stylach, format, martwy kod i testy jednorazowe. Najnowszy Stylelint 18 i jego zestawy reguł wymagają Node 24.15, a projekt stoi na systemowym Node 24.14 (D-0036). Wszystkie narzędzia idą przez ogranicznik obciążenia, którego argumentów knip nie czyta.

**Decyzja.** Bramkę jakości tworzą svelte-check 4, ESLint 10 z `typescript-eslint` w zestawie `strictTypeChecked`, `eslint-plugin-svelte` i `@vitest/eslint-plugin` (z błędem dla `.only` i `.skip`), Stylelint 17 z `stylelint-config-recommended`, `postcss-html` i `stylelint-declaration-strict-value`, Oxfmt (szerokość 120, apostrofy, Svelte), knip 6 i Vitest 5, a do tego `globals` i `@types/node` 24 zgodne z wersją Node.

**Rozważane alternatywy.**
- Stylelint 18: odrzucony, bo wymaga Node 24.15 (D-0036 nie zmienia systemowego Node); linia 17 dostaje poprawki i ma te same reguły, których Yoink używa.
- `stylelint-config-standard`: odrzucony, bo jego reguły konwencji (zapis `rgb()` zamiast `rgba()`, skrócone kolory) przepisywałyby tokeny z paczki, a nie łapią błędów; błędy łapie zestaw `recommended`.
- `recommendedTypeChecked` zamiast `strictTypeChecked`: odrzucony, bo projekt zaczyna od zera, a łagodniejszy zestaw przepuszcza zbędne warunki i niebezpieczne rzutowania, które później trudno wyplenić.
- Druga lista punktów wejścia w konfiguracji knipa: odrzucona, bo knip sam czyta `build.rolldownOptions.input` z `vite.config.ts`, czyli `ENTRIES`.

**Konsekwencje.** Łatwiej: błąd typu w komponencie, wartość spoza tokenów, zawężony test, martwy plik i nieużywana zależność wychodzą przed commitem. Koszt: piętnaście bezpośrednich zależności więcej (około 270 pakietów w `node_modules`); `strictTypeChecked` wymusza jawne rzutowania tam, gdzie wcześniej wystarczał parametr typu; Oxfmt w wersji 0.x może zmieniać formatowanie między wydaniami; Oxfmt pomija `tokens.css` (zamieniłby `#1E1E1E` na małe litery, niezgodne z dokumentacją) i tablicę nazw liczb z paczki; `oxfmt` i `svelte-check` są w `ignoreDependencies` knipa, więc ich zbędność nie wyjdzie sama.

**Warunki rewizji.** Wrócić przy zmianie Node na 24.15 lub nowszy (Stylelint 18), przy wersji 1.0 Oxfmt albo gdy któryś pakiet przestanie wspierać TypeScript 6.

---

## D-0039 · Testy z wczytanym dodatkiem: własny klient WebDriver BiDi

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E04 · **Dotknięte reguły:** TE-05, TE-10, SR-07, SR-08, SR-09, RZ-12

**Kontekst.** Drugi poziom testów (TE-10) potrzebuje prawdziwego Firefoksa z dodatkiem wczytanym tymczasowo, lokalnie na Windowsie i w CI na Linuksie, bez okna. W grudniu 2026 roku Firefox 163 sam obsługuje WebDriver BiDi: `webExtension.install` instaluje dodatek z katalogu tymczasowo, `webExtension.moz:listExtensions` podaje jego identyfikator `moz-extension://`, a przy dostępie systemowym (WAR-048) BiDi otwiera karty dodatku i wykonuje kod w oknie przeglądarki, skąd widać stan tła i konsolę błędów. Próba na Firefoksie Beta 163 bez okna potwierdziła wszystko naraz. Node 24 ma wbudowany WebSocket. Puppeteer 26 ma `installExtension` przez BiDi, ale tła i zakresu chrome Firefoksa nie wystawia; Playwright wczytuje rozszerzenia tylko w Chromium.

**Decyzja.** Drugi poziom uruchamia Firefoksa sam (`tests/support/firefox.ts`): świeży profil w `.cache/firefox-testy/` z `user.js` z jednego pliku ustawień (`tests/support/firefoxPrefs.ts`), dodatek z `dist/` przez `webExtension.install`, polecenia przez własnego, cienkiego klienta BiDi na wbudowanym WebSockecie. Testy pisze się w Vitest, w projekcie `firefox` (`npm run test:firefox`), plik po pliku. Port BiDi z `YOINK_BIDI_PORT`, domyślnie 5175, a stron testowych z `YOINK_TEST_PORT`, domyślnie 5174 (SR-07).

**Rozważane alternatywy.**
- geckodriver z Selenium albo WebdriverIO: odrzucone, bo dokłada sterownik pobierany osobno na każdy system i kilkadziesiąt do kilkuset pakietów, a robi to samo co BiDi wprost; instalacja dodatku z katalogu i ustawienia profilu działają bez niego.
- Puppeteer 26: odrzucony, bo z jego interfejsu odpadają polecenia `moz:` i zakres chrome, czyli stan tła, konsola błędów dodatku i w przyszłości prawdziwe menu kontekstowe; zostałby z nich tylko surowy klient BiDi, który tu jest własny i ma około 250 linii.
- Playwright: odrzucony, bo w Firefoksie nie wczytuje rozszerzeń (TE-10).

**Konsekwencje.** Łatwiej: zero nowych zależności dla drugiego poziomu; stały identyfikator `moz-extension://` z preferencji zapisanej w `user.js` (WAR-042 rozwiązany); dostęp do wnętrza Firefoksa pozwoli w K03 otwierać prawdziwe menu kontekstowe i wywoływać skróty. Koszt: klienta utrzymuje projekt; stan tła i błędy dodatku czyta kod uprzywilejowany (`ExtensionParent`, `Services.console`), który Mozilla może zmienić bez ostrzeżenia, a `console.error` z procesu dodatków przychodzi z wyjścia Firefoksa bez adresu źródła (WAR-049); Linux sprawdza dopiero CI w E07.

**Warunki rewizji.** Wrócić, gdy Puppeteer albo Playwright wystawią tło dodatku i polecenia `moz:` w Firefoksie, gdy klient urośnie ponad około 400 linii albo gdy Firefox zmieni sposób włączania dostępu systemowego.

---

## D-0040 · Testy stron dodatku: Playwright z Firefoksem i axe-core

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E04 · **Dotknięte reguły:** TE-04, TE-10, TE-11, WG-15, WG-16, SR-07, SR-08, SR-09

**Kontekst.** Pierwszy poziom testów (TE-10) otwiera strony dodatku jak zwykłe strony, z atrapą `browser.*`, mierzy kontrast przez axe-core i robi zrzuty (WG-15). Vite z `web-ext` (D-0037) nie ma gotowej atrapy. Na dysku właściciela leży kompilacja Firefoksa Playwrighta 1.63 z innego projektu; najnowszy Playwright 1.65.2 ma kompilację Firefoksa 159.

**Decyzja.** `@playwright/test` 1.65 z jego kompilacją Firefoksa w domyślnym cache Playwrighta (`%LOCALAPPDATA%\ms-playwright`) i `@axe-core/playwright` 4.14. Testy otwierają zbudowane strony z `dist/` na serwerze testowym (`tests/support/testServer.ts`), tym samym, który serwuje strony testowe pod ich hostami, z atrapą z `tests/support/browserMock.ts` wstawianą przed skryptami strony. Projekt `strony` to testy (`npm run test:pages`), a `zrzuty` to `npm run shots`, który pomniejsza i filtruje zrzuty tym samym Firefoksem, bez biblioteki obrazów.

**Rozważane alternatywy.**
- Playwright 1.63, żeby użyć kompilacji Firefoksa, która już jest na dysku: odrzucone, bo to cudza kopia innego projektu (może zniknąć razem z nim), a nowa zależność zaczyna od bieżącej wersji; koszt to około 100 MB w cache.
- Strony z serwera deweloperskiego Vite: odrzucone jako domyślne, bo testy przy zamknięciu kategorii idą na buildzie (TE-10), a build trwa ułamek sekundy; serwer deweloperski zostaje do pracy nad wyglądem.
- Atrapa z gotowego pakietu (np. do `webextension-polyfill`): odrzucona, bo dodatek używa jeszcze garstki interfejsów, a atrapa ma rosnąć razem z nim (TE-04).

**Konsekwencje.** Łatwiej: oba poziomy dzielą serwer, hosty stron testowych i ustawienia Firefoksa; zrzuty w trzech wersjach jednym poleceniem. Koszt: dwie zależności (pięć pakietów w `node_modules`), kompilacja Firefoksa Playwrighta różna od Firefoksa Beta właściciela; każdy przebieg pierwszego poziomu zaczyna się od buildu.

**Warunki rewizji.** Wrócić, gdy Playwright zacznie wczytywać rozszerzenia w Firefoksie (oba poziomy w jednym narzędziu) albo gdy atrapa urośnie na tyle, że opłaci się gotowa.

## D-0041 · Reguły projektowe w ESLincie i miejsca modułów z wyjątkami

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E05 · **Dotknięte reguły:** TE-13, TE-06, DN-10, DN-12, WD-05, WD-09, PL-01, AGENTS („Twarde reguły”)

**Kontekst.** Twarde reguły z AGENTS mają być blokadami maszynowymi, a wyjątki dla modułów mają leżeć w konfiguracji ESLinta, a nie w komentarzach wyłączających. Płaska konfiguracja ESLinta nie łączy opcji tej samej reguły z kilku bloków, tylko bierze je z ostatniego pasującego (WAR-055), więc ręcznie pisany blok wyjątku łatwo kasuje inne zakazy. Moduły, którym reguły dają wyjątek (czas, animacje, ustawienia, eksport, kopie, Markdown, identyfikatory, generator danych), jeszcze nie istnieją, a reguła musi znać ich ścieżki.

**Decyzja.**
- Zakazy API to tabela `BANS` w `eslint.config.js`: komunikat z odwołaniem do zasady, zmienne globalne, właściwości, selektory składni, zakres i wyjątki. Funkcja `restrictionBlocks` z `tools/eslint-rules/restrictions.js` zamienia ją na bloki wbudowanych reguł `no-restricted-globals`, `no-restricted-properties`, `no-restricted-syntax` i `svelte/no-at-html-tags`; każdy blok wymienia komplet zakazów obowiązujących pod swoją ścieżką. Zmienna globalna jest zakazana także jako `window.`, `self.` i `globalThis.`.
- Reguły, których nie da się złożyć z wbudowanych, są we własnej wtyczce `tools/eslint-rules/` (bez nowej zależności): `yoink/comment-limits` (ST-10, D-0042) i `yoink/no-hardcoded-text` (PL-01). Druga poza szablonami komponentów zgłasza w `src/` napisy z polskimi znakami i napisy przypisywane do pól widocznych na ekranie (`title`, `label`, `textContent`…), bo pozycje menu w tle łamią PL-01 tak samo jak komponent.
- Miejsca modułów: moduł czasu `src/time/`, harmonogram animacji `src/animation/`, moduł ustawień `src/data/settings/`, eksport `src/export/`, kopie `src/backup/`, bezpieczne wyświetlanie Markdowna `src/markdown/`, generator identyfikatorów `src/data/ids.ts`, generator danych testowych `tests/support/generator/`.
- Ostrzej niż w opisie etapu: `eval` i `new Function` są zakazane wszędzie, także w module Markdowna, bo renderer ich nie potrzebuje, a RZ-01 i CSP dodatku i tak je wykluczają. Komentarze sterujące ESLintem nie działają nigdzie (`noInlineConfig`).
- Łagodniej: typ `Date` w sygnaturach jest dozwolony poza modułem czasu, bo nie czyta zegara (`no-restricted-globals` pomija odwołania do typów); `performance.mark` i `performance.measure` wolno stawiać wszędzie (WD-09). Zakazy czasu, sieci, HTML, `indexedDB` i `browser.*` obowiązują w `src/`, a `Math.random` w `src/` i `tests/`.
- Fragment negatywny leży pod ścieżką, którą udaje (`tests/lint-fixtures/src/data/storage.ts` jest lintowany jako `src/data/storage.ts`), bez informacji o typach, a oczekiwane błędy są tabelą w `tests/eslint.config.test.ts`.

**Rozważane alternatywy.**
- Jedna własna reguła zakazów sprawdzająca ścieżkę pliku: odrzucona, bo powtarza logikę wbudowanych reguł (zakres zmiennych, destrukturyzacja), którą trzeba by samemu testować.
- Ręczne bloki wyjątków w konfiguracji: odrzucone, bo przy zagnieżdżonych modułach (`src/data/settings/` w `src/data/`) każdy blok musi powtarzać cudze zakazy i rozjeżdża się przy pierwszej zmianie.
- Gotowe wtyczki (np. `eslint-plugin-sonarjs` do zakomentowanego kodu): odrzucone, bo to duża zależność dla jednej reguły, a parser TypeScriptu już jest.

**Konsekwencje.** Łatwiej: nowy zakaz albo wyjątek to jeden wpis w tabeli; test łapie regułę, która przestała działać, co sprawdzono celową literówką. Koszt: dwie reguły własne z heurystykami do utrzymania (proza wzięta za kod, tekst bez polskich znaków w kodzie TS przechodzi), a moduły muszą powstać pod ustalonymi ścieżkami albo zmienić tabelę.

**Warunki rewizji.** Wrócić, gdy heurystyka zakomentowanego kodu albo tekstów zacznie zgłaszać prozę lub dane w codziennej pracy, albo gdy moduł z wyjątkiem będzie musiał leżeć gdzie indziej.

## D-0042 · Komentarze w plikach skryptów pilnuje ESLint, a strażnik resztę

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E05 · **Dotknięte reguły:** ST-01, ST-03, ST-10, ST-27

**Kontekst.** Opis etapu E05 kazał zamienić limit komentarzy i zakaz zakomentowanego kodu w regułę ESLinta, a ST-10 przypisywał ten sam limit strażnikowi dla `.ts`, `.js`, `.mjs`, `.svelte`, `.css` i `.rs`. Strażnik nie dubluje ESLinta (ST-03), a zakomentowanego kodu bez parsera nie rozpozna.

**Decyzja.** W plikach, które lintuje ESLint (`.ts`, `.js`, `.mjs` i `.svelte` poza stylami, razem z komentarzami `<!-- -->` w znacznikach), ST-10 egzekwuje reguła `yoink/comment-limits`. Strażnik sprawdza ST-10 w `.css`, w stylach plików `.svelte` i w `.rs`. ST-27 (obecność i położenie opisu pliku, identyfikatory etapów i `§` w komentarzach) zostaje w całości w strażniku. Hak przed commitem z E06 uruchamia więc ESLinta na plikach w indeksie, bo bez tego komentarz i tekst na sztywno w `.ts` przeszłyby przez commit.

**Rozważane alternatywy.**
- ST-10 w obu narzędziach: odrzucone, bo to samo naruszenie zgłaszane dwa razy i dwie implementacje do zgrania (ST-03).
- ST-10 wyłącznie w strażniku, a w ESLincie tylko zakomentowany kod: odrzucone, bo podział jednej zasady na dwa narzędzia według rodzaju naruszenia jest mniej czytelny niż według rodzaju pliku, a ESLint daje podpowiedź w edytorze.

**Konsekwencje.** Łatwiej: komentarze w kodzie rozpoznaje prawdziwy parser, a strażnik liczy linie tylko w CSS i Ruście. Koszt: zasada ST-10 ma dwóch wykonawców, a hak musi uruchamiać ESLinta, co wydłuża commit.

**Warunki rewizji.** Wrócić, gdy ESLint w haku zacznie wyraźnie spowalniać commit albo gdy strażnik dostanie parser z rodziny Oxc, który rozumie te pliki równie dobrze.

---

## D-0043 · Strażnik repo: własny tokenizer, jedna zależność i konfiguracja w JSON-ie

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E06 · **Dotknięte reguły:** ST-01, ST-02, ST-10, ST-22, ST-23, ST-27, ST-28

**Kontekst.** ST-01 każe wybrać sposób rozpoznawania komentarzy (parser z rodziny Oxc albo własny tokenizer) i mieści pełny przebieg w sekundzie. Po D-0042 strażnik potrzebuje komentarzy w CSS, stylach Svelte i Ruście do ST-10 oraz wszystkich komentarzy do ST-27 (opis pliku, identyfikatory etapów, znak paragrafu). Kontrole czytają też JSON (manifest, `package.json`, `updates.json`), a ST-22 wymienia nazwy sieci, których z samego repo nie widać. Komputer właściciela kompiluje Rusta na dwóch rdzeniach.

**Decyzja.**
- Własny tokenizer w `tools/repo-guard/src/comments.rs`: napisy, szablony tekstowe z zagnieżdżonymi `${}`, wyrażenia regularne rozpoznawane po poprzednim słowie albo znaku, napisy surowe Rusta, znaki i czasy życia, zagnieżdżone komentarze blokowe; Svelte dzielony na znaczniki, skrypt i style. W CSS kolejne jednoliniowe komentarze w sąsiednich liniach tworzą jeden blok, bo CSS nie ma komentarzy liniowych.
- Jedyna zależność to `serde_json`. Wzorce (identyfikatory, adresy IP, ścieżki profilu, pola szablonów) są krótkimi funkcjami bez biblioteki wyrażeń regularnych.
- Konfiguracja w `tools/repo-guard/config.json`, czytana przy każdym przebiegu z tego samego źródła co pliki (w `--staged` z indeksu): rozszerzenia plików tekstowych, wyjątki jako przedrostki ścieżek przy identyfikatorze kontroli (także zasoby zrobione w projekcie dla ST-23), wartości manifestu dla ST-28. Test w `tools/repo-guard/tests/permissions.rs` porównuje listę uprawnień z tabelą w KONCEPCJI.
- Pełny przebieg sprawdza pliki śledzone i nowe, nieignorowane, żeby bramka widziała plik, zanim trafi do indeksu.
- ST-22: skrypt `scripts/repo-guard.mjs` podaje strażnikowi nazwę komputera i nazwy sieci Wi-Fi (`netsh`, zapamiętane na dobę w `.cache/`), ale tylko nazwy o kształcie identyfikatora: z cyfrą, `-`, `_` albo wielką literą w środku. Nazwa tego komputera to zwykłe słowo „Komputer”, które trafiało w prozę w dwudziestu plikach, a samo niczego nie zdradza.

**Rozważane alternatywy.**
- `oxc_parser`: odrzucony, bo kompilacja dziesiątek pakietów na dwóch rdzeniach trwa minuty przy każdej zmianie wersji, a strażnikowi wystarczy wiedza, gdzie są komentarze; Svelte i tak trzeba by dzielić samemu.
- Biblioteka `regex`: odrzucona dla pięciu prostych wzorców, które jako funkcje mają po kilkanaście linii i własne testy.
- Konfiguracja wkompilowana w program (`include_str!`): odrzucona, bo zmiana minimalnej wersji Firefoksa razem z manifestem w jednym commicie (ST-28) wymagałaby przebudowy strażnika w haku.
- Dowolna nazwa komputera jako słowo prywatne: odrzucona z powodu fałszywych alarmów opisanych wyżej.

**Konsekwencje.** Łatwiej: pełny przebieg trwa około 0,3 s, a `--staged` około 0,25 s; pierwsza kompilacja kilkanaście sekund. Koszt: tokenizer to heurystyka do utrzymania (ukośnik po `}` albo po `a++` może zostać wzięty za początek wyrażenia regularnego); słowo prywatne w zwykłej postaci (sieć „Dom”) nie jest pilnowane; nazwy sieci z polskimi znakami mogą dojść z `netsh` przekłamane.

**Warunki rewizji.** Wrócić, gdy tokenizer pomyli się w prawdziwym pliku projektu, gdy strażnik będzie potrzebował drzewa składni (np. do sprawdzania importów) albo gdy pełny przebieg przekroczy pół sekundy.

---

## D-0044 · Bramki: zmiany od origin/main w bramce etapu, całość w bramce kategorii

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E06 · **Dotknięte reguły:** TE-03, TE-10, PA-09, SR-13, ST-02, GT-08

**Kontekst.** `npm run check` ma przechodzić w każdym etapie i wznawiać się od kroku, który zawiódł, a TE-03 zabrania pełnego zestawu testów w zwykłym etapie. Kroki to już istniejące skrypty npm, każdy przez ogranicznik. Hak z paczki startowej wywołuje `node scripts/repo-guard.mjs --staged`, a D-0042 wymaga w nim ESLinta na plikach z indeksu.

**Decyzja.**
- `scripts/check.mjs` czyta polecenia kroków z `package.json` i uruchamia je sam, z `node_modules/.bin` w ścieżce, zamiast `npm run` dla każdego kroku. Kolejność: `guard`, `format`, `typecheck`, `lint`, `lint:css`, `knip`, `rust` (rustfmt, clippy, testy strażnika), `test`, `build`, `lint:addon`, `test:pages`, `test:firefox`. Staje na pierwszym błędzie, na ekran daje 30 ostatnich linii, pełne logi zapisuje w `.cache/bramka/`, na końcu woła `stoper.mjs status`.
- Bramka etapu: testy logiki tylko zależne od zmian od `origin/main` (`vitest --changed`), krok `rust` tylko po zmianie w `tools/repo-guard/` albo w KONCEPCJI, bez obu poziomów testów w Firefoksie, które etap uruchamia sam dla tego, co zmienił. Bramka kategorii (`--kategoria`): wszystkie kroki w całości. Bez `origin/main` bramka etapu też idzie w całości.
- Hak: strażnik w trybie `--staged`, a potem ESLint przez jego API (`lintText`) na treści plików z indeksu, nie z dysku, żeby niedodana poprawka nie przepuściła commita. Ostrzeżenia też odrzucają commit, jak `--max-warnings 0` w `npm run lint`.

**Rozważane alternatywy.**
- `npm run <krok>` w bramce: odrzucone, bo npm na Windowsie dokłada około sekundy na każde wywołanie, a bramka idzie wiele razy w etapie.
- Testy w Firefoksie w bramce etapu: odrzucone, bo każdy przebieg sam buduje dodatek i trwa dziesiątki sekund, a pełny zestaw idzie w CI przy każdym pushu.
- ESLint na plikach z dysku w haku: odrzucone, bo sprawdza co innego, niż trafia do commita.

**Konsekwencje.** Łatwiej: bramka etapu na czystym repo trwa około pół minuty, wznowienie po poprawce zaczyna od zepsutego kroku. Koszt: bramka etapu nie widzi zepsutego widoku, dopóki nikt nie uruchomi testów w Firefoksie; zmiana `package.json` albo konfiguracji Vitest uruchamia wszystkie testy logiki; hak z ESLintem z typami trwa kilka sekund przy commicie z kodem.

**Warunki rewizji.** Wrócić, gdy bramka etapu przekroczy dwie minuty, gdy CI zacznie łapać błędy widoków, których nie łapie bramka etapu, albo gdy commit z kodem będzie trwał ponad 15 sekund.

---

## D-0045 · CI: jedno zadanie z bramką kategorii

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E07 · **Dotknięte reguły:** CI-01–CI-07, CI-10, CI-13, SR-08, TE-10, D-0044

**Kontekst.** CI-03 każe mieć jedno zadanie z krokami od najtańszych, a D-0044 obiecuje pełny zestaw testów w CI przy każdym pushu. Te same kroki, w tej samej kolejności, ma już bramka kategorii (`scripts/check.mjs --kategoria`). Drugi poziom testów potrzebuje Firefoksa Beta (SR-08), a pierwszy kompilacji Firefoksa z Playwrighta.

**Decyzja.**
- `.github/workflows/ci.yml` ma jedno zadanie `ci` (Ubuntu 24.04, 10 minut), które po przygotowaniu narzędzi uruchamia `npm run check:category`. W GitHub Actions bramka wypisuje pełny log każdego kroku w zwijanej grupie; przy porażce logi bramki i Playwrighta idą do artefaktu na 3 dni.
- `web-ext lint` stoi po buildzie, a przed testami w Firefoksie, jak w bramce: CI-03 każe tańsze kroki dawać pierwsze, a testy w przeglądarce są najdroższe.
- Filtr ścieżek (CI-06): zmiana wyłącznie w dokumentacji uruchamia samego strażnika. Za kod uznaje się też KONCEPCJĘ (lista uprawnień w testach strażnika) i CHANGELOG (wersje, ST-21).
- Firefox Beta dla drugiego poziomu: najnowsza wydana wersja Beta z danych Mozilli (`product-details.mozilla.org`), pobierana z serwera wydań Mozilli i trzymana w cache z kluczem z numeru wersji; ścieżkę podaje `FIREFOX_BIN`. Firefox Playwrighta w cache z kluczem z wersji Playwrighta, Rust strażnika z kluczem z wersji kompilatora i `Cargo.lock`. Rust z `rustup` obrazu, bez akcji zewnętrznej.
- Akcje oficjalne przypięte do wersji głównej (checkout 7, setup-node 7, cache 6, upload-artifact 7), uprawnienia jawne: `contents: read`, a do odczytu publikacji Pages `deployments: read`.

**Rozważane alternatywy.**
- Osobny krok workflow na każdy skrypt npm: odrzucone, bo powtarza listę i kolejność kroków z `check.mjs` w drugim miejscu; grupy w logu dają ten sam podgląd.
- Firefox z obrazu runnera (wydanie stabilne): odrzucone, bo celem Yoinka jest Beta (SR-08); stabilny zostaje do porównań przy dziwnym zachowaniu.
- `dtolnay/rust-toolchain`: odrzucone, bo `rustup` jest w obrazie, a akcja zewnętrzna wymaga przypinania do skrótu commita (CI-10).

**Konsekwencje.** Łatwiej: CI i lokalna bramka kategorii nie mogą się rozjechać; zmiana kroku w `check.mjs` od razu zmienia CI. Koszt: jeden krok w widoku GitHuba zamiast kilkunastu; nowa Beta to pierwsze pobranie bez cache; checkout bez tagów, więc ST-21 dla `updates.json` z wpisami (P01-K12) będzie wymagać pobrania tagów w CI.

**Warunki rewizji.** Wrócić, gdy przebieg zbliży się do 7 minut (CI-03, podział testów), gdy Mozilla zmieni format danych o wersjach albo adres pobierania Bety, albo gdy w P01-K12 dojdą tagi wydań.

---

## D-0046 · Strona na Pages: publikacja po zielonym CI, gdy zmieniło się jej źródło

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E07 · **Dotknięte reguły:** RP-06, RZ-11, CI-03, WG-01

**Kontekst.** Opis etapu każe publikować stronę po zielonym CI, a RP-06 przy każdym wydaniu, a nie przy każdym commicie, bo `updates.json` ma wymieniać tylko wydane wersje. Strona ma brać kolory z tokenów dodatku (WG-01), a Stylelint odrzucał dwa poprawne użycia tokenów: rozmycie szkła `blur(var(--glass-blur))` i koło `border-radius: 50%`.

**Decyzja.**
- Źródło strony leży w `site/` (`index.html`, `style.css`, `updates.json`), a `scripts/site.mjs` składa ją razem z `src/styles/tokens.css` i ikoną dodatku. `.github/workflows/pages.yml` publikuje złożoną stronę; wywołuje go zadanie `pages` w `ci.yml` po zielonym zadaniu `ci` na main, tylko gdy od ostatniej udanej publikacji zmieniło się źródło strony (porównanie z commitem tej publikacji). Ręcznie: `gh workflow run pages.yml`, a w P01-K12 workflow wydania.
- `updates.json` z pustą listą wersji; format sprawdza `tests/site/updates.test.ts`: tylko identyfikator dodatku z manifestu, każda wersja X.Y.Z rośnie, `update_link` prowadzi przez https do `Yoink-X.Y.Z.xpi` z wydania `vX.Y.Z`, `update_hash` to `sha256:`.
- Strona jest widokiem w testach stron i w zrzutach (`strona-pages`), z kontrolą axe i symetrii; Stylelint sprawdza też `site/`. Stylelint dopuszcza `50%` w zaokrągleniach i `blur(var(--glass-blur))` w `backdrop-filter`.

**Rozważane alternatywy.**
- Workflow `pages.yml` uruchamiany przez `workflow_run` po CI: odrzucone, bo zdarzenie nie zna commita sprzed pushu, a anulowany przebieg mógłby zgubić zmianę strony.
- Publikacja przy każdym zielonym pushu: odrzucone, bo RP-06 i zbędne przebiegi.
- Wyjątek dla pliku strony w Stylelincie: odrzucone, bo to samo szkło i te same kropki stanu czekają strony dodatku.

**Konsekwencje.** Łatwiej: strona i plik aktualizacji nie publikują się bez zielonego CI, a zmiana samej treści dodatku nie odświeża Pages. Koszt: drugie zadanie w przebiegu, gdy zmienia się strona (osobno zaokrąglona minuta, w repo publicznym bez kosztu, CI-12); porównanie opiera się na API wdrożeń GitHuba.

**Warunki rewizji.** Wrócić przy workflow wydania w P01-K12 (wpis do `updates.json` i publikacja w jednym kroku) albo gdy GitHub zmieni sposób zapisu wdrożeń Pages.

---

## D-0047 · Sprzęt referencyjny

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E07 · **Dotknięte reguły:** WD-09, WD-11, SR-01, SR-13, KONCEPCJA („Przeglądarka”)

**Kontekst.** Budżety wydajności z KONCEPCJI i WD-03 mają sens tylko względem konkretnego komputera, a runnery CI się do pomiarów nie nadają (CI-09).

**Decyzja.** Sprzętem referencyjnym jest komputer właściciela: procesor Intel Core i5-4670 (4 rdzenie, 4 wątki, 3,4 GHz, rok 2013), 16 GB pamięci, karta AMD Radeon RX 5700 XT, system i projekt na dysku SSD SATA (Samsung 860 EVO), ekran 1920×1080 przy 60 Hz, Windows 10 Pro 22H2, Firefox Beta (dziś 163), Node 24.14. Pomiary dodatku idą na tym komputerze przez ogranicznik z `--measure` (WD-09), a czasy pętli pracy (WD-11) w zwykłym trybie ogranicznika, bo tak działa się na co dzień.

**Rozważane alternatywy.**
- Runner CI jako sprzęt odniesienia: odrzucone, bo jego czasy skaczą między przebiegami (CI-09).
- Szybszy, typowy komputer: odrzucone, bo Yoink ma działać u właściciela; budżet spełniony na czterech starych rdzeniach wystarczy na nowszych.

**Konsekwencje.** Łatwiej: każdy pomiar ma jedno odniesienie. Koszt: słaby procesor wydłuża pętlę pracy i wymusza ogranicznik; karta graficzna jest znacznie mocniejsza niż procesor, więc animacje i rozmycie mogą wypaść lepiej niż obliczenia i trzeba je mierzyć osobno.

**Warunki rewizji.** Wrócić, gdy właściciel zmieni komputer albo ekran; pomiary sprzed zmiany nie są wtedy porównywalne z nowymi.

---

## D-0048 · Lista modułów dodatku

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E07 · **Dotknięte reguły:** AGENTS („Jedno źródło prawdy”), D-0041, TE-01

**Kontekst.** Największe ryzyko pracy wielu sesji to dwie implementacje tej samej rzeczy. D-0041 ustaliło miejsca modułów z wyjątkami od zakazów, ale nie resztę. Etap, który zakłada moduł, ma wiedzieć, gdzie go położyć, a etap, który go używa, gdzie go szukać.

**Decyzja.** Moduły dodatku i ich miejsca (w nawiasie etap, który je zakłada; testy lustrzanie w `tests/`, TE-01):

| Moduł | Miejsce | Odpowiada za |
|---|---|---|
| Tło | `src/background/` | strona zdarzeń: menu, skróty, budziki, rozsyłanie zdarzeń (K01-E02, K03-E01) |
| Wiadomości | `src/messages/` | typowane wiadomości i zdarzenia między częściami dodatku (K03-E01) |
| Skrypty na stronach | `src/content/` | zgarnięcie, pasek po zgarnięciu, podświetlanie, dymek (K03, K07) |
| Strony dodatku | `src/pages/<widok>/` | ustawienia, okienko, magazyn, „Co nowego” (K01-E02, K03, K05, K10) |
| Wspólne komponenty | `src/components/` | przycisk, pole, przełącznik, licznik, wpis magazynu i inne z WG-01 (K02-E06) |
| Dane | `src/data/` | baza, migracje, transakcje, dziennik, podsumowania; identyfikatory w `src/data/ids.ts` (K02-E03, K02-E04) |
| Ustawienia | `src/data/settings/` | jeden magazyn ustawień z jednym plikiem wartości domyślnych (K02-E05) |
| Czas | `src/time/` | jedyny zegar, granica dnia, strefa czasowa (K02-E01) |
| Animacje | `src/animation/` | harmonogram klatek, jedyne miejsce `requestAnimationFrame` (pierwsza animacja) |
| Teksty | `src/i18n/` | teksty interfejsu, formy odmiany, nazwy liczb, `APP_NAME` (K02-E02) |
| Markdown | `src/markdown/` | zamiana zaznaczenia na Markdown i bezpieczne wyświetlanie (K03-E02) |
| Katalog | `src/catalog/` | strona, rodzina, podstrona i metadane wycinka (K03-E03) |
| Eksport | `src/export/` | jeden moduł na format: TXT, MD, JSON (K06-E01, K06-E02) |
| Kopie | `src/backup/` | kopie, import, automatyczne kopie (K06-E03–E06) |
| Odmiany | `src/inflections/` | słownik odmian w workerze, rozwijanie form, dopasowania (K07-E01–E03) |
| Dźwięk | `src/sound/` | jeden moduł na Web Audio (K09-E03) |
| Stan | `src/status/` | wskaźnik stanu, problemy, samosprawdzenie, diagnostyka (K03-E07, K09-E05) |
| Statystyki | `src/stats/` | model statystyk z dziennika i filtry (K10-E01) |
| Wygląd | `src/styles/`, `src/icons/` | tokeny i ikony (paczka startowa) |

**Rozważane alternatywy.**
- Miejsca ustalane przez etap, który moduł zakłada: odrzucone, bo dwa etapy w różnych kategoriach mogą sięgnąć po tę samą rzecz zanim któryś ją założy.
- Podział według części dodatku (tło, strony, skrypty) zamiast według dziedzin: odrzucone, bo czas, dane, teksty i katalog są wspólne dla wszystkich części.

**Konsekwencje.** Łatwiej: przed napisaniem czegoś wiadomo, gdzie sprawdzić, czy już istnieje. Koszt: tabela to plan, a nie kod; etap, który musi położyć moduł gdzie indziej albo podzielić go inaczej, robi to nową decyzją, a wyjątki ESLinta zmieniają się razem z nią (D-0041).

**Warunki rewizji.** Wrócić przy pierwszym module, który nie pasuje do żadnego wiersza, albo gdy jeden moduł zacznie odpowiadać za dwie rzeczy z tej tabeli.

---

## D-0049 · Wersja zamkniętej kategorii: MINOR równy jej numerowi

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K01-E07 · **Dotknięte reguły:** PA-01, GT-03, ST-21, PETLA-1 („Wersje”)

**Kontekst.** PA-01 każe podbić MINOR przy zamknięciu kategorii, a opis P01-K01-E02 nadał już wersję 0.1.0 razem z wpisem w CHANGELOG. Podbicie do 0.2.0 przy zamknięciu K01 dałoby wydanie bez niczego nowego dla właściciela i rozjechało numer wersji z numerem kategorii.

**Decyzja.** Kategoria KNN zamyka się wersją 0.NN.0: K01 to 0.1.0 z P01-K01-E02, K02 dostanie 0.2.0 i tak dalej, aż K12 wyda 1.0.0. Zamknięcie K01 nie zmienia numeru, tylko uzupełnia wpis 0.1.0 w CHANGELOG o to, co doszło w kategorii.

**Rozważane alternatywy.**
- 0.2.0 przy zamknięciu K01: odrzucone z powodów z kontekstu; dawałoby też 0.12.0 po K11.

**Konsekwencje.** Łatwiej: z numeru wersji wiadomo, po której kategorii jest projekt. Koszt: nieplanowana kategoria (np. Ścinanie z bezpiecznika, PA-01) wstawiona przed inną rozsunie numer wersji i numer kategorii; wtedy MINOR liczy zamknięte kategorie.

**Warunki rewizji.** Wrócić, gdy w pętli 1 pojawi się kategoria dodatkowa spoza planu.

---

## D-0050 · Moduł czasu: dzień z zapisanego czasu lokalnego i podstawiany zegar

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K02-E01 · **Dotknięte reguły:** DN-11, TE-05, FM-01, D-0041, D-0048

**Kontekst.** Moduł czasu jest jedynym miejscem z `Date` (D-0041) i ma dawać ten sam dzień na Windowsie właściciela i w CI, także w nocach zmiany czasu i po wyjeździe w inną strefę. `Temporal` jest w Firefoksie, ale nie w Node 24, na którym idą testy logiki. Testy potrzebują zegara, któremu ustawia się chwilę i strefę bez czekania.

**Decyzja.**
- API to `src/time/index.ts`: `now()` daje moment `{ at, timeZone }`, do tego `epochMs`, `dayOf(at, dayStartHour)`, `addDays`, `monthOf` i `calendarNow(dayStartHour)` z dniem dzisiejszym, wczorajszym i miesiącem. Zegar (milisekundy i strefa IANA) jest w `src/time/clock.ts`, a podstawia go wyłącznie `tests/support/clock.ts`.
- Przesunięcie strefy to różnica zegara ściennego z `Intl.DateTimeFormat(…).formatToParts` i UTC, więc moduł liczy w strefie podanej przez zegar, niezależnie od strefy procesu; strefę systemu czyta się przy każdym momencie.
- `dayOf` bierze datę i godzinę wprost z zapisu znacznika, bez przeliczania na obecną strefę; godzina przed granicą dnia to dzień poprzedni. Kalendarz liczy się na dacie UTC, nigdy z milisekund doby (HAK-063).
- Znacznik w UTC kończy się `+00:00`, a nie `Z`, żeby wszystkie zapisy miały jeden kształt; przy odczycie `Z` jest przyjmowane. Ułamek sekundy jest ucinany w dół. Granica dnia w module to liczba całkowita 0–23; zakres w ustawieniach wybiera P01-K02-E05.
- Miesiąc w `calendarNow` idzie za dniem: 1 grudnia o 2:00 przy granicy 4:00 „W miesiącu” to jeszcze listopad, bo granica dnia jest ta sama w magazynie i w licznikach (KONCEPCJA).
- Testy idą dwa razy, przy strefie procesu `Europe/Warsaw` i `UTC`, przez przypisanie `process.env.TZ` w trakcie testu, które Node 24 przyjmuje od razu także na Windowsie; osobny projekt Vitest dla UTC nie jest potrzebny.

**Rozważane alternatywy.**
- `Temporal`: odrzucony, bo Node 24 go nie ma, a polyfill to duża nowa zależność.
- `getTimezoneOffset` i lokalne metody `Date`: odrzucone, bo znają tylko strefę procesu, a zegar testów i wyjazd właściciela potrzebują dowolnej.
- `timeZoneName: 'longOffset'` w `Intl`: odrzucone, bo zapis przesunięcia („GMT+01:00”, samo „GMT” dla zera) zależy od wersji bazy CLDR (HAK-062).
- Sam fałszywy zegar Vitest (`vi.useFakeTimers`): odrzucony, bo nie zmienia strefy.

**Konsekwencje.** Łatwiej: dzień wycinka nie zależy od tego, gdzie i kiedy się go liczy, a przeliczenie dni po zmianie granicy (P01-K02-E04) to praca na napisach, bez `Intl`. Koszt: formatter `Intl` na każdą użytą strefę w pamięci i `formatToParts` przy każdym momencie; znacznik z czasem innym niż lokalny z chwili zapisu daje zły dzień bez błędu, więc import kopii sprawdza znaczniki, a nie tylko ich kształt.

**Warunki rewizji.** Wrócić, gdy Node w projekcie dostanie `Temporal` (zamiana wnętrza bez zmiany API) albo gdy pomiar przy skali testowej pokaże `formatToParts` w gorącej ścieżce.

---

## D-0051 · Teksty i odmiana: formy w tablicach, wybór przez `Intl.PluralRules`, polecenia manifestu bez klawiszy

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K02-E02 · **Dotknięte reguły:** PL-01–PL-07, RZ-01, RZ-07, FM-01, D-0048, D-0050

**Kontekst.** Etap zakłada `src/i18n/` (D-0048): teksty, formy rzeczowników, wybór formy, nazwy liczb, miesiące i dni z przyimkiem, formatowanie liczb i dat oraz teksty manifestu z opisami skrótów. Kolejne kategorie mają tu znaleźć gotowe funkcje, a nie składać napisy same. Formatowanie dat nie może zależeć od strefy procesu, a `Date` jest zakazane poza `src/time/` (D-0041).

**Decyzja.**
- Pliki: `appName.ts` (`APP_NAME`, `APP_NAME_FORMS`), `texts.ts` (`TEXTS`), `nouns.ts` (`NOUNS`, typ `Noun`, przypadki `M D C B N Ms` z typu `CaseForms` paczki), `numbers.ts` (`formatNumber`, `countParts`, `formatCount`), `calendar.ts` (`inMonth`, `onWeekday`, `formatDay`, `formatClock`, `formatClockWithNight`, `upperFirst`) i `number-names.ts` z paczki bez zmian. Bez pliku zbiorczego: importuje się wprost z pliku.
- Klucze `NOUNS` to nazwy w kodzie ze SLOWNIKA (`snippet`, `word` dla słówka, `site`, `siteFamily`…); „słowo” jako jednostka długości to `wordUnit` (nowy wiersz SLOWNIKA), bo `word` znaczy słówko. Dochodzi „autor”, męskoosobowy, do sekcji „O dodatku”.
- Forma: kategoria z `Intl.PluralRules('pl')` z tym samym `maximumFractionDigits` co zapis liczby (HAK-074) i tabela z PL-04; męskoosobowy w mianowniku przy `few` bierze dopełniacz liczby mnogiej. Między liczbą a rzeczownikiem stoi spacja nierozdzielająca.
- Rząd wielkości (PL-03) tylko na żądanie wywołującego (`scale: 'abbreviation' | 'name'`), od tysiąca, wyłącznie tysiąc, milion i miliard z `number-names.ts`, domyślnie z jedną cyfrą po przecinku. Nazwa rzędu odmienia się jak rzeczownik, a liczony rzeczownik stoi wtedy zawsze w dopełniaczu liczby mnogiej („2 miliony znaków”, „z 1,2 mln wycinków”).
- Daty: `Intl.DateTimeFormat('pl-PL')` ze strefą `UTC` na chwili z `wallClockMs` (nowa funkcja `src/time/`), która zamienia zegar ścienny zapisu na chwilę UTC; dzień i godzina są więc te z zapisu, niezależnie od strefy procesu (D-0050). Datę i godzinę formatuje się osobno (HAK-062), a wielką literę na początku daje `upperFirst`, bo to nie odmiana. Dzień tygodnia z przyimkiem bierze numer ISO 1–7. Godzina przed granicą dnia dostaje noc, do której należy, a przełom miesiąca i roku ma obie daty pełne („w nocy z 31 grudnia na 1 stycznia”).
- Manifest: źródło ma `commands` z `capture` (zgarnięcie, nazwa ze SLOWNIKA) i `_execute_action`, bez opisów i na razie bez klawiszy; build wpisuje opisy z `TEXTS.commands` i przerywa się na opisie w źródle, poleceniu bez tekstu albo tekście bez polecenia. Domyślne klawisze dochodzą razem z obsługą poleceń w P01-K03-E04 i P01-K03-E06, po sprawdzeniu konfliktów (RZ-07).
- Pliki `src/i18n/` czytane przez `vite.config.ts` importują z rozszerzeniem `.ts` (WAR-060).

**Rozważane alternatywy.**
- Biblioteka odmiany albo komunikatów (np. ICU MessageFormat): odrzucona, bo PL-02 zakazuje form tworzonych regułami, a wybór z czterech kategorii to kilkanaście linii.
- `notation: 'compact'` w `Intl.NumberFormat`: odrzucone, bo PL-03 każe brać nazwy z `number-names.ts`, a skróty z CLDR mogą się różnić między wersjami bazy.
- Formatowanie dat w strefie z momentu (`timeZone`): odrzucone, bo przesunięcie zapisane w znaczniku jest pewniejsze niż reguły strefy w bazie przeglądarki, a dzień i tak liczy się z niego (D-0050).
- Polecenia w manifeście dopiero razem z ich obsługą w K03: odrzucone, bo opis etapu wymaga opisów skrótów po budowaniu; polecenie bez klawisza i bez słuchacza niczego nie robi.

**Konsekwencje.** Łatwiej: każdy licznik, nagłówek i statystyka biorą gotową funkcję, a nowy rzeczownik to jeden wpis w `NOUNS` z dwunastoma formami. Koszt: formy zapisane ręcznie sprawdza tylko test z jawnymi napisami, więc każdy nowy rzeczownik dostaje w nim swój wiersz; do K03 menedżer skrótów Firefoksa pokazuje dwa polecenia bez działania.

**Warunki rewizji.** Wrócić, gdy Yoink zacznie pokazywać teksty zależne od rodzaju (PL-08) albo gdy pojawi się rzeczownik, którego forma zależy od czegoś więcej niż liczba i przypadek.

---

## D-0052 · Warstwa danych: połączenie z migracjami krokami, pomocnik transakcji i flaga z indeksem jako 0/1

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K02-E03 · **Dotknięte reguły:** DN-01, DN-02, DN-07, DN-09, TE-04, TE-08, D-0002, D-0048

**Kontekst.** Etap zakłada `src/data/`: bazę `yoink` ze schematem z DN-02, migracje od dowolnej wersji, obsługę `versionchange` i `blocked`, pomocnika transakcji i błędy bazy jako stany. `idb` (D-0002) nie czeka na obietnicę z `upgrade` (HAK-076), a IndexedDB nie indeksuje wartości logicznych (HAK-075). Kolejne etapy (dziennik, zgarnięcie, magazyn, kopie) mają tu znaleźć gotowe połączenie i transakcje.

**Decyzja.**
- Pliki: `schema.ts` (nazwa bazy, typy rekordów, `YoinkSchema`), `migrations.ts` (`MIGRATIONS`, `SCHEMA_VERSION`), `connection.ts` (`createConnection`), `transaction.ts` (`inTransaction`), `problems.ts` (`DataError`, `DataProblem`, `describeDataProblem`). `idb` jest zależnością dodatku (`dependencies`), `fake-indexeddb` zależnością testów; świeża baza w pamięci przed każdym testem daje `tests/support/database.ts`.
- Wersja bazy to liczba kroków w `MIGRATIONS`, więc nie da się dopisać kroku bez podbicia wersji. Krok n przenosi bazę z wersji n do n+1, działa na bazie bez typów dzisiejszego schematu i nigdy się go nie zmienia. Wszystkie kroki jednej migracji idą w jednej transakcji zmiany wersji, a wyjątek kroku ją przerywa.
- `meta` nie przechowuje wersji schematu, bo jedyną prawdą o niej jest numer wersji bazy (DN-01). Rekordy `viewState` i `meta` mają klucze podawane przy zapisie, więc ich kształt ustalają etapy, które ich używają, bez migracji.
- Każda część dodatku trzyma jedno połączenie z `createConnection`, otwierane przy pierwszym użyciu; funkcje warstwy danych dostają otwartą bazę w argumencie, więc nie ma połączenia wspólnego dla modułu. `versionchange` zamyka połączenie od razu, w obsłudze zdarzenia; kolejne `open` w tej karcie daje `databaseNewer`. `blocked` woła `onBlocked` ze stanem `databaseBlocked`, a otwieranie czeka dalej, bo żądania otwarcia nie da się wycofać.
- Pomocnik `inTransaction` dostaje jawną listę magazynów (DN-07), oddaje pracy transakcję bez `done` i zwraca wynik dopiero po zatwierdzeniu (HAK-049). Transakcja zatwierdzona, zanim praca się skończyła, kończy się problemem `transactionInactive`, tak jak w otwarciu z migracją: to wykrycie, a nie zapobieganie, bo zapisów sprzed czekania nie da się już cofnąć (wzorzec `PrematureCommitError` z Dexie).
- Każda funkcja warstwy danych rzuca wyłącznie `DataError` z problemem: rodzaj (`diskFull`, `databaseUnavailable`, `databaseBlocked`, `databaseNewer`, `migrationFailed`, `transactionInactive`, `operationFailed`, nazwy zgodne z przyczynami stanu z ZDARZEŃ) i nazwa błędu przeglądarki, bez jego komunikatu (DN-12). Opis dla właściciela leży w `TEXTS.dataProblems`; wskaźnik stanu i diagnostyka (K03-E07, K09-E05) biorą go przez `describeDataProblem`.
- Flaga z indeksem (`toExplore`) leży w bazie jako `1` albo `0`; kopie i interfejs mówią prawda/fałsz, a zamianę robi warstwa danych przy zapisie i odczycie (HAK-075). Indeks `savedAt` porządkuje wycinki według zapisanego czasu lokalnego, tak jak `day` i godziny na ekranie (D-0050), więc w powtórzonej godzinie nocy zmiany czasu i po zmianie strefy kolejność idzie za zegarem ściennym, a nie za chwilą UTC.
- ESLint dostaje dwa zakazy (D-0041): import `idb` poza `src/data/`, bo biblioteka sięga po `indexedDB` sama i zakaz zmiennej globalnej jej nie widzi, oraz import wartości z `src/data/` poza `src/data/settings/` w `src/content/` (RZ-03, HAK-047); importy typów są dozwolone.
- `databaseMigrated` powstaje w `createConnection` po zatwierdzeniu migracji z istniejącej bazy (od wersji 0 to założenie bazy, nie migracja) i trafia do `onMigrated`; do jednej drogi rozsyłania zdarzeń podłącza je P01-K03-E01.

**Rozważane alternatywy.**
- Dexie zamiast `idb`: odrzucone, bo D-0002 wybrało `idb`, a z Dexie potrzebny byłby jeden pomysł (wykrywanie przedwczesnego zatwierdzenia), wzięty tu jako wzorzec.
- Pole pochodne z momentem UTC jako klucz porządku Worka: odrzucone, bo lista z godzinami nie po kolei wyglądałaby na błąd, a dzień i tak idzie za zegarem ściennym.
- Pomocnik, który trzyma transakcję przy życiu pustymi żądaniami, gdy praca czeka na coś spoza bazy: odrzucone, bo mieli procesor i zachęca do łamania DN-07.
- `onBlocked` z limitem czasu i błędem: odrzucone, bo przerwane czekanie nie wycofuje żądania otwarcia, które i tak zrobi migrację po zamknięciu starej karty.
- Przykład bazy w wersji 1 w `tests/fixtures/baza/` już teraz: odrzucone, bo TE-08 każe dodać przykład poprzedniej wersji dopiero przy zmianie formatu; test sztucznej migracji zapisuje wersję 1 przez warstwę danych.

**Konsekwencje.** Łatwiej: kolejna funkcja zapisu to praca podana do `inTransaction`, a nowa wersja schematu to jeden krok na końcu `MIGRATIONS` i test na przykładzie poprzedniej wersji. Koszt: rekord wycinka w bazie różni się od rekordu w kopii jednym polem, więc kopia i import muszą tę flagę zamieniać; wykrycie czekania poza bazą działa dopiero przy uruchomieniu, więc chroni tylko kod objęty testem; rekordy bez `lang` (`null`) nie trafiają do indeksu języka, więc filtr „bez języka” przejdzie po całym magazynie.

**Warunki rewizji.** Wrócić, gdy magazyn będzie potrzebował stronicowania stron albo dni w kolejności zapisu (indeksy złożone w rodzaju `[site, savedAt]`), gdy pojawi się druga flaga z indeksem albo gdy wykrycie przedwczesnego zatwierdzenia zgłosi błąd poza testami.

---

## D-0053 · Dziennik i podsumowania: fakty w warstwie danych, grupy w podsumowaniu, przebudowa całymi dniami

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K02-E04 · **Dotknięte reguły:** DN-01, DN-04, DN-05, DN-06, DN-07, DN-11, WD-08, D-0048, D-0052

**Kontekst.** Etap zakłada dziennik z wpisami `capture`, `delete` i `restore`, podsumowania dzienne i sumę „Od początku” w transakcji wpisu, przebudowę od zera w paczkach ze wznowieniem, przeliczenie dni po zmianie granicy i odczyt trzech liczników. Wpis dziennika powstaje zawsze razem ze zmianą wycinka, więc sam dziennik bez funkcji faktów nie dałby się sprawdzić, a scenariusz zamknięcia kategorii zapisuje fakty „przez warstwę danych”. Przebudowa w paczkach trwa sekundy, a w tym czasie właściciel może dalej zgarniać.

**Decyzja.**
- Fakty to funkcje warstwy danych w `src/data/snippets.ts`: `capture`, `deleteSnippet` i `restoreSnippet`, każda w jednej transakcji na `snippets`, `journal`, `dailySummaries` i `meta`. Identyfikator (`src/data/ids.ts`), dzień i `updatedAt` nadaje warstwa danych; na zewnątrz wycinek to `Snippet` z `toExplore` jako prawdą albo fałszem (D-0052). Przywrócenie przez „Cofnij” nazywa się w kodzie `restoreSnippet`, bo `restore` to w SLOWNIKU import kopii; rodzaj wpisu zostaje `restore`, jak w FORMATACH. Usunięcie zwraca usunięty wycinek do „Cofnij”, a nieistniejący daje `null` bez wpisu. P01-K03 dokłada odczyt ze strony, przełącznik i pasek, a nie drugi zapis.
- Wpis dopisuje się przez `add`, więc identyfikator już obecny cofa cały fakt. Jedyna zmiana wpisu to jego `day` przy przeliczeniu dni (DN-11).
- Podsumowanie dnia ma liczby całego dnia (`captures`, `deletes`, `restores`, `chars` jako suma znaków zgarnięć) i grupy po jednej na stronę, rodzinę, rodzaj i język, w stałej kolejności. Z grup da się złożyć każdy filtr i każde przecięcie filtrów statystyk, a dzień ma ich zwykle kilka. Suma „Od początku” leży w `meta` pod kluczem `allTime` z tymi samymi liczbami. Ta sama funkcja dolicza wpis przy fakcie i przy przebudowie, a stała kolejność grup sprawia, że przebudowa daje rekord identyczny co do pola.
- Przebudowa ma stan w `meta` pod kluczem `rebuild` (powód, etap, ostatni klucz, postęp, zmiana granicy) i trzy etapy: dni wycinków i dni wpisów po kluczach głównych, potem podsumowania po indeksie `day`. Każda paczka czyta stan, robi swoje i zapisuje nowy stan w jednej transakcji, więc przerwanie, zamknięcie karty albo dwie części dodatku naraz nie przerabiają paczki dwa razy. Paczka podsumowań bierze zawsze całe dni i zastępuje wszystkie podsumowania w swoim zakresie dni, więc fakt zapisany w trakcie trafia do wyniku dokładnie raz: przed miejscem przebudowy dolicza się do gotowego podsumowania, za nim zostaje policzony przez paczkę. Ostatnia paczka liczy sumę „Od początku” z podsumowań i usuwa stan.
- `changeDayStartHour(db, from, to)` dostaje obie granice od wołającego (moduł ustawień zna starą wartość). Do końca przebudowy liczniki liczą „dziś” i miesiąc według granicy sprzed pierwszej niedokończonej zmiany i mówią `rebuilding: true` (DN-11), a fakty dostają dzień według nowej granicy, nawet gdy wołający podał jeszcze starą. Zlecenie przebudowy podsumowań w trakcie przeliczania dni nic nie zmienia, bo dni i tak kończą się podsumowaniami.
- `continueRebuild` prowadzi przebudowę do końca albo do przerwania sygnałem, woła `onProgress` po każdej paczce i zwraca zdarzenie `summariesRebuilt`; do jednej drogi rozsyłania zdarzeń podłącza je P01-K03-E01, jak `databaseMigrated`. Postęp to rekordy przerobione ze wszystkich etapów, więc jeden pasek obejmuje całą przebudowę. Paczka ma domyślnie 500 rekordów (WD-08: „po kilkaset”).
- Podsumowania i suma „Od początku” są pochodne, więc ich kształt może rosnąć bez migracji bazy: wystarczy przebudowa. Magazyn `dailySummaries` był w każdej istniejącej bazie pusty, więc nowy kształt rekordu nie wymaga kroku migracji (D-0052).
- `charCount` powstaje już teraz w `src/catalog/charCount.ts` (D-0048: katalog to metadane wycinka), bo potrzebuje go generator; tekst z samych liter łacińskich, w tym polskich w postaci złożonej, liczy się bez dzielenia na grafemy, a reszta przez `Intl.Segmenter`.

**Rozważane alternatywy.**
- Podsumowanie z osobnymi rozkładami według strony, rodzaju i języka: odrzucone, bo filtr „słówka z jednej strony” wymaga przecięcia, którego z osobnych rozkładów nie da się odtworzyć.
- Przebudowa do osobnego miejsca i podmiana na końcu: odrzucone, bo fakty zapisane w trakcie trzeba by doliczać drugi raz, a paczka całych dni w jednej transakcji daje poprawny wynik bez tego.
- Granica dnia danych zapisana w `meta` i czytana przez fakty zamiast argumentu: odrzucone, bo świeża baza nie miałaby jej skąd wziąć bez drugiej wartości domyślnej obok magazynu ustawień.
- `capture` przyjmujące dzień od wołającego: odrzucone, bo dzień to pochodna momentu i granicy, a tylko warstwa danych wie, czy trwa zmiana granicy.

**Konsekwencje.** Łatwiej: K03 zapisuje zgarnięcie jednym wywołaniem, okienko czyta liczniki jedną krótką transakcją, statystyki (K10) mają gotowe przecięcia filtrów, a import (K06) i samosprawdzenie (K09) zlecają przebudowę jednym wywołaniem. Koszt: zmiana granicy dnia, której tło nie zdążyło zlecić (np. tło zamknięte między zapisem ustawienia a zleceniem), zostaje niewykryta do samosprawdzenia; przebudowa po imporcie trzyma przez chwilę wszystkie podsumowania dnia w pamięci, co przy jednym dniu z tysiącami wpisów oznacza dłuższą paczkę.

**Warunki rewizji.** Wrócić, gdy statystyki będą potrzebowały liczb, których nie ma w grupach (godziny, długości), gdy pomiar w Ścinaniu I pokaże paczkę dłuższą niż budżet albo gdy samosprawdzenie zacznie wykrywać niezgodność granicy dnia z danymi.

---

## D-0054 · Generator danych testowych: SFC32 z ziarnem, przypadki po nazwie, odtworzenie przez warstwę danych

**Data:** 2026-12-10 · **Status:** przyjęta
**Etap:** P01-K02-E04 · **Dotknięte reguły:** TE-01, TE-06, TE-14, DN-12, D-0041

**Kontekst.** TE-06 wymaga generatora z ziarnem, który daje skalę testową z KONCEPCJI (50 000 wycinków, 250 000 wpisów) zawsze tak samo, a TE-14 danych skrajnych w każdym przebiegu. ESLint dopuszcza losowanie tylko w `tests/support/generator/` (D-0041). Generator ma służyć testom i pomiarom, nie dodatkowi.

**Decyzja.**
- `tests/support/generator/`: `random.ts` (SFC32, ziarno 32-bitowe, identyfikatory w kształcie UUID w wersji 4), `sources.ts` (prawdziwe strony z rodzinami i językami, słowa polskie, angielskie i niemieckie), `cases.ts` (przypadki szczególne), `index.ts` (`generateLibrary`, `TEST_SCALE`) i `replay.ts` (`replayFacts`).
- Nadwyżka wpisów ponad wycinki to pary: zgarnięcie usunięte później (co czwarte w ciągu minuty, jako szybka poprawka) albo usunięcie cofnięte przywróceniem; przy skali testowej daje to 130 000 zgarnięć, 100 000 usunięć i 20 000 przywróceń. Nieparzysta nadwyżka jest błędem, bo żadnego faktu nie da się dołożyć pojedynczo bez zmiany liczby wycinków.
- Przypadki szczególne mają nazwy i zostają w magazynie: dane skrajne z TE-14 (najdłuższa nazwa strony i tytuł, wycinek na 50 000 znaków, słowo zaznaczone ze spacją z zachowanym zaznaczeniem Firefoksa, polskie litery w obu postaciach Unicode, emoji, pismo od prawej do lewej, twarde spacje, strona bez tytułu i języka) oraz chwile z TE-05 (obie noce zmiany czasu, 1:30, sylwester, 29 lutego, przełom miesiąca, wyjazd). Do tego trzy wyjazdy w innych strefach w losowych miejscach.
- `replayFacts` zapisuje fakty funkcjami warstwy danych, z zegarem testów ustawionym na chwilę i strefę faktu i z identyfikatorami z generatora, więc baza po odtworzeniu jest równa danym generatora, a podsumowania są policzone przyrostowo. Momenty powstają przez `momentAt` z `tests/support/clock.ts`, czyli przez moduł czasu, bez drugiego formatowania znaczników.
- Test generatora sprawdza pełną skalę co do rekordu, spójność faktów z magazynem, dni z granicą i przypadki; równość przebudowy z zapisem przyrostowym sprawdza test przebudowy na mniejszej skali, bo `fake-indexeddb` przy 250 000 wpisów liczy minutami.

**Rozważane alternatywy.**
- `Math.random` z zapisanym ziarnem przez bibliotekę: odrzucone, bo wymagałoby nowej zależności, a SFC32 to kilkanaście linii.
- Ładowanie danych z generatora prosto do magazynów: odrzucone dla testów poprawności, bo pomijałoby sprawdzany kod; zostaje do rozważenia przy pomiarach w Ścinaniu I.

**Konsekwencje.** Łatwiej: każdy etap ma powtarzalne dane w dowolnej skali i przypadki szczególne po nazwie. Koszt: pełna skala to kilka sekund generowania w teście; nowy przypadek szczególny zmienia dane dla tego samego ziarna, więc testy nie mogą zakładać konkretnych wartości poza przypadkami po nazwie.

**Warunki rewizji.** Wrócić, gdy pomiar będzie potrzebował danych w Firefoksie (generator w paczce testowej dodatku) albo gdy generowanie pełnej skali przekroczy kilkanaście sekund.

---

## D-0055 · Ustawienia: opisy z wartościami domyślnymi, klucze ustawień w storage i żywa kopia na kontekst

**Data:** 2026-12-11 · **Status:** przyjęta
**Etap:** P01-K02-E05 · **Dotknięte reguły:** DN-09, DN-10, RZ-03, RZ-09, DZ-05, D-0008, D-0009, D-0048, D-0052

**Kontekst.** Etap zakłada jeden magazyn ustawień w `storage.local` z jednym plikiem wartości domyślnych z KONCEPCJI, wersją i migracjami, powiadamianiem wszystkich części dodatku i „Przywróć domyślne” sekcji. Zapis jest asynchroniczny, a interfejs ma pokazać nową wartość od razu, nie zakładając sukcesu. Tło zasypia, a skrypty na stronach (K03) będą osobnymi paczkami w jednym kontekście strony (WAR-033).

**Decyzja.**
- `src/data/settings/`: `defaults.ts` (`SETTING_DEFINITIONS`: sekcja, rodzaj, dozwolone wartości i wartość domyślna; z nich `DEFAULT_SETTINGS`), `parse.ts` (nieznane pominięte, brakujące i niedozwolone z wartością domyślną), `migrations.ts`, `storage.ts` (jedyne miejsce z `browser.storage`) i `live.ts`.
- 25 ustawień w sześciu sekcjach: każde, którego wartość domyślną podaje KONCEPCJA w „Założeniach” albo w opisach funkcji; test porównuje plik z tą listą pozycja w pozycję i wymaga źródła dla każdego ustawienia. Ozdoby bez wartości w KONCEPCJI, presety i minimalna długość podświetlenia dochodzą z etapami, które je wprowadzają (D-0009). „Cicho” to 30 na suwaku (DZ-05), zapisane w pliku wartości domyślnych, a nie w danych modułu dźwięku. Tryb importu i układ eksportu to wybór przy każdym imporcie i eksporcie, nie ustawienie.
- W storage klucze to nazwy ustawień (te same co w kopii, FORMATY), obok `settingsVersion`; brak klucza znaczy wartość domyślną, brak wersji znaczy 1. Każda zmiana i reset sekcji to jeden `set`, więc są atomowe. Krok migracji n przenosi z wersji n+1 do n+2.
- Odczyt migruje w pamięci, bez zapisu; zapis utrwala migrację w tym samym `set` co zmianę, a klucze dawnych nazw usuwa potem. Ustawienia z nowszej wersji czyta, jak się da, i nie obniża ich wersji. Niedozwolona wartość w zapisie to błąd programu (`RangeError`), nieudany odczyt i zapis to `DataError` (D-0052).
- `LiveSettings` nasłuchuje `storage.local.onChanged` od konstrukcji (RZ-03); zmiana z nasłuchu przed końcem pierwszego odczytu wygrywa z odczytem. Zapis pokazuje wartość od razu w `values`, a `confirmed` zmienia się dopiero z nasłuchu albo z odpowiedzi, gdy wartość już była w storage. Oczekująca wartość znika, gdy storage potwierdzi dokładnie ją; nieudany zapis cofa ją i odrzuca obietnicę.
- `settingChanged` (`key`) powstaje w każdej części dodatku z jej nasłuchu, raz na zmianę potwierdzonej wartości, bez drogi wiadomości z P01-K03-E01: storage sam dociera do tła, stron i skryptów na stronach. Wyjątek słuchacza idzie do `reportError`.
- `liveSettings()` trzyma jedną kopię na kontekst pod `Symbol.for('yoink.liveSettings')`, bo paczki skryptów na jednej stronie dzielą kontekst; przez ten klucz test w Firefoksie zagląda do kopii kart i tła bez kodu tylko dla testów. Tło i karta ustawień tworzą kopię przy starcie. Atrapa `browser.*` dostaje `storage.local` i służy też testom logiki; Vite dostaje alias `@` jak Vitest, bo warstwa danych trafia teraz do builda.

**Rozważane alternatywy.**
- Wszystko pod jednym kluczem `settings`: odrzucone, bo zapis całego obiektu z dwóch kart naraz gubi jedną zmianę, a zdarzenie nie mówi, co się zmieniło.
- Zapis tylko wartości różnych od domyślnych: odrzucone, bo zmiana mieszana to `set` i `remove`, dwa zdarzenia zamiast jednego zapisu.
- Migracja utrwalana przez tło przy aktualizacji: odrzucone, bo strona otwarta przed tłem widziałaby stary kształt.
- Potwierdzenie samą odpowiedzią `set`: odrzucone, bo zdarzenie starszego zapisu przychodzące później cofnęłoby wartość na chwilę.
- `settingChanged` rozsyłane przez tło: odrzucone, bo tło budziłoby się tylko po to, żeby przekazać to, co storage i tak doręcza.

**Konsekwencje.** Łatwiej: K03 czyta `liveSettings().confirmed` w tle i na stronach, a E06 wiąże kartę z `values`, `isPending`, `set` i `resetSection`. Koszt: przywrócona wartość domyślna zostaje zapisana, więc zmiana wartości domyślnej w nowszej wersji nie dotknie ustawień raz zmienionych; wartość, której storage nigdy nie potwierdzi, wisi na ekranie do zamknięcia karty; test w Firefoksie otwiera dwie karty ustawień, czego E06 zabroni (RZ-09), więc E06 przenosi drugą stronę testu gdzie indziej.

**Warunki rewizji.** Wrócić, gdy ustawienie będzie potrzebowało wartości złożonej, gdy zmiana wartości domyślnej ma dotknąć ustawień już zapisanych albo gdy odczyt ustawień po przebudzeniu tła zacznie się liczyć w budżecie zgarnięcia.

---

## D-0056 · Typy API dodatków z `@types/firefox-webext-browser`

**Data:** 2026-12-11 · **Status:** przyjęta
**Etap:** P01-K02-E05 · **Dotknięte reguły:** D-0038, AGENTS („Zależności”)

**Kontekst.** Kod dodatku zaczyna wołać `browser.*`: storage w tym etapie, a w K03 menu, skrypty, wiadomości i ikonę. TypeScript nie zna globalnego `browser` bez deklaracji; dotąd pojawiał się tylko w napisach wykonywanych w Firefoksie.

**Decyzja.** `@types/firefox-webext-browser` (^143.0.1, MIT, DefinitelyTyped, typy generowane ze schematów API Firefoksa) w `devDependencies`, włączone w `tsconfig.json` w `types`. Do zbudowanego dodatku nic z pakietu nie trafia.

**Rozważane alternatywy.**
- Własne deklaracje używanych części API: odrzucone, bo K03 sięga po kilkanaście przestrzeni API, a ręczne typy rozjadą się z Firefoksem.
- `webextension-polyfill` z typami: odrzucone, bo Yoink działa tylko w Firefoksie, który ma `browser` z obietnicami bez nakładki.

**Konsekwencje.** Łatwiej: każde wywołanie `browser.*` jest sprawdzane przez kompilator, także w testach z atrapą. Koszt: typy idą za wydaniem stabilnym Firefoksa z opóźnieniem, więc API dostępne tylko w Becie wymaga lokalnego uzupełnienia deklaracji z wpisem tutaj.

**Warunki rewizji.** Wrócić, gdy pakiet przestanie nadążać za Firefoksem o więcej niż kilka wersji albo zabraknie w nim API, którego dodatek potrzebuje.

---

## D-0057 · „Ogranicz ruch”: domyślnie wyłączone, ruch strony w atrybucie korzenia

**Data:** 2026-12-11 · **Status:** przyjęta
**Etap:** P01-K02-E06 · **Dotknięte reguły:** WG-05, WG-11, WD-04, DN-10, D-0009

**Kontekst.** Pierwsze przejścia interfejsu przychodzą razem z ozdobą „Przejścia i animacje interfejsu” i jej przełącznikiem (KONCEPCJA, „Ozdoby”). D-0009 zostawiło wartość domyślną kierownikowi i ustaliło, że systemowa prośba o ograniczony ruch działa zawsze. Przejścia żyją w CSS komponentów, a ustawienie w żywej kopii ustawień.

**Decyzja.** „Ogranicz ruch” startuje wyłączone (`reduceMotion: false` w sekcji `appearanceSound`), a `src/animation/motion.ts` ustawia na korzeniu każdej strony dodatku `data-motion="reduced"`, gdy włączone jest ustawienie albo system prosi o ograniczony ruch, i `"full"` w przeciwnym razie, według wartości pokazywanej (`values`), więc zmiana działa od razu.

- Komponenty animują tylko `transform` i `opacity` z czasami z tokenów; przy `reduced` przesunięcie i powiększenie zamieniają się w przenikanie (gałka przełącznika przenika z końca na koniec, wciśnięty przycisk się nie zmniejsza, wejście treści traci przesunięcie przez `--enter-shift`).
- Kolor tła, nakładki najechania i pierścień fokusu to warstwy, którym zmienia się przezroczystość, bo kolor nie jest `transform` ani `opacity` (WD-04).
- Przejścia Svelte biorą czasy z tokenów przez `durationMs`; nowe ustawienie nie zmienia wersji ustawień, bo brak klucza znaczy wartość domyślną (D-0055).

**Rozważane alternatywy.**
- Domyślnie włączone: odrzucone, bo „Wizja autora” to wszystkie przejścia, a kto ich nie chce, ma prośbę systemu, która działa i bez opcji.
- `@media (prefers-reduced-motion)` w każdym komponencie: odrzucone, bo ustawienie właściciela i system to jedna decyzja; dwa źródła w CSS rozjechałyby się.
- Wyłączanie przejść przy ograniczonym ruchu: odrzucone przez WG-05 („wciąż nie 0/1”).

**Konsekwencje.** Łatwiej: każdy nowy komponent ma jedną regułę `:global([data-motion='reduced'])`, a pasek na stronach (K03) dostanie ten sam atrybut na swoim korzeniu w shadow DOM. Koszt: animacje stanów wymagają dodatkowych warstw (pseudoelementów), a test wartości domyślnych bierze źródło także z DECYZJI, nie tylko z KONCEPCJI.

**Warunki rewizji.** Wrócić, gdy presety charakteru (P01-K09-E02) zaczną ustawiać „Ogranicz ruch” albo gdy Firefox da stronom dodatku własną preferencję ruchu.

---

## D-0058 · Kroje, ikony i tokeny kontrolek: Fontsource, Lucide, skala pisma

**Data:** 2026-12-11 · **Status:** przyjęta
**Etap:** P01-K02-E06 · **Dotknięte reguły:** WG-01, WG-02, WG-09, WG-15, PL-11, HAK-023, AGENTS („Zależności”)

**Kontekst.** Karta ustawień i wspólne komponenty potrzebują krojów z paczki (WG-02), ikon Lucide (WG-09) i stałych wymiarów pisma i stanów kontrolek. Pakiety Fontsource mają jeden plik CSS ze wszystkimi zestawami znaków, a tokeny z paczki startowej nie miały skali pisma.

**Decyzja.** Zależności dodatku: `@fontsource-variable/manrope` (^5.3.2) i `@fontsource-variable/inter` (^5.3.1), oba SIL OFL 1.1, oraz `@lucide/svelte` (^1.89.0, ISC), ikony importowane pojedynczo.

- `src/styles/fonts.css` deklaruje `@font-face` tylko dla zestawów łacińskiego i łacińskiego rozszerzonego, z plikami wskazanymi w pakietach i `font-display: block`; jest jawnym wyjątkiem kontroli tokenów, bo nadaje krojom nazwy, a knip ignoruje oba pakiety, bo widzi je tylko w `url()`.
- Tokeny dostają skalę pisma z pokazu stylów (`--text-fine` 12,5 px do `--text-logo` 46 px, tekst podstawowy 15 px), stany kontrolek (nakładki najechania i wciśnięcia, `--color-control` z kontrastem 3:1 do bieli), pierścień fokusu i `--delay-busy`; Stylelint pilnuje `font-size` w `src/`, a strona na Pages zostaje przy swoich rozmiarach.
- `src/styles/base.css` (na każdej stronie dodatku przez `src/pages/startPage.ts`): `color-scheme: light` (HAK-069), krój i rozmiar tekstu, `hyphens: auto` (PL-09), cienki suwak z tokenu, wspólny pierścień fokusu i wejście treści.

**Rozważane alternatywy.**
- `wght.css` z pakietów: odrzucone, bo do paczki trafiłyby zestawy cyrylicy, greki i wietnamski, których Yoink nie wyświetla.
- Kroje statyczne (`@fontsource/…`): odrzucone, bo tokeny nazywają kroje zmienne, a jeden plik zmienny na zestaw zastępuje kilka grubości.
- Własna strzałka listy wyboru i ikony przycisków w SVG: odrzucone przez WG-09.

**Konsekwencje.** Łatwiej: każdy komponent bierze rozmiar pisma i stany z tokenów, a kroje ładują się z paczki bez mignięcia. Koszt: około 170 KB krojów w paczce; zakresy `unicode-range` są przepisane z pakietu, więc nowa wersja pakietu ze zmienionymi plikami wymaga sprawdzenia `fonts.css`.

**Warunki rewizji.** Wrócić, gdy Fontsource wyda pliki CSS na pojedynczy zestaw znaków albo gdy Yoink zacznie wyświetlać pismo spoza łacinki w interfejsie.

---

## D-0059 · Karta ustawień: sekcja na ekran, wspólne komponenty i galeria w testach

**Data:** 2026-12-11 · **Status:** przyjęta
**Etap:** P01-K02-E06 · **Dotknięte reguły:** WG-01, WG-06, WG-15, WG-16, RZ-09, TE-10, D-0048

**Kontekst.** Karta ustawień dostaje sekcje z KONCEPCJI, ale sekcja pojawia się dopiero z funkcją, którą ustawia, a widoki mają mieścić się w oknie (WG-16). Już dwie sekcje („Wygląd i dźwięk” i „O dodatku”) przewijały się przy 1080p. Komponenty z WG-01 powstają w tym etapie, a część z nich (lista wyboru, suwak, pole tekstowe) nie ma jeszcze ustawienia, w którym by wystąpiła.

**Decyzja.** Karta pokazuje jedną sekcję naraz, wybieraną przełącznikiem widoków na osi strony (jak „Worek, Strony, Dni” we wzorcu), z przenikaniem między sekcjami i identyfikatorem sekcji w adresie po `#`.

- Wspólne komponenty w `src/components/`: `Button` (główny, drugorzędny, cichy; dwie wielkości; `href` daje odnośnik), `Switch`, `Select`, `Slider`, `TextField` i `ViewSwitcher`. Pokazują wartość, którą dostają, i zgłaszają zmianę, więc wartością rządzi żywa kopia ustawień.
- Wiersz opcji (`SettingRow`) ma etykietę, jedno zdanie opisu, wartość słowami i kontrolkę; „Zapisywanie…” pojawia się po `--delay-busy`, a nieudany zapis zastępuje opis komunikatem, oba przez przenikanie w tym samym miejscu. W E06 widać tylko „Ogranicz ruch” i „O dodatku”; pozostałe ustawienia z D-0055 dochodzą z funkcjami.
- Każda strona dodatku startuje przez `startPage` (tokeny, styl bazowy, żywa kopia, ruch, jedna karta). Galeria komponentów w `tests/galeria/` budowana przez przygotowanie testów stron do `.cache/galeria/`, poza paczką, jest widokiem testów dostępności, symetrii i zrzutów.

**Rozważane alternatywy.**
- Jedna kolumna przewijana: odrzucone przez WG-16, a przy dziewięciu sekcjach byłaby długim zwojem.
- Boczna lista sekcji jak w ustawieniach Firefoksa: odłożone do chwili, gdy sekcji będzie tyle, że przełącznik przestanie się mieścić.
- Komponenty bez użycia, sprawdzane dopiero przy pierwszej funkcji: odrzucone, bo WG-15 każe obejrzeć to, co powstało, a knip zgłosiłby martwe pliki.

**Konsekwencje.** Łatwiej: każda funkcja dopisuje wiersz do swojej sekcji, a wskaźnik stanu (K09) otworzy kartę na sekcji przez `#`. Koszt: zawartości dwóch sekcji nie widać naraz; galeria to druga budowa w przygotowaniu testów (około 2 s), a typy właściwości komponentów `.svelte` zna svelte-check, ale nie ESLint, więc parametry wywołań w szablonach mają typy wpisane jawnie.

**Warunki rewizji.** Wrócić, gdy przełącznik sekcji przestanie mieścić się w połowie ekranu 1080p (wtedy boczna lista) albo gdy sekcja z opcjami przestanie mieścić się w oknie 720p. „O dodatku” jest tekstem do czytania, więc przy 720p może się przewijać, jak „Co nowego” (WG-16).

---

## D-0060 · „O dodatku” i `licencje.txt` z jednego źródła przy budowaniu

**Data:** 2026-12-11 · **Status:** przyjęta
**Etap:** P01-K02-E06 · **Dotknięte reguły:** WG-13, WG-10, RZ-10, ST-23, AGENTS („Jedno źródło prawdy”)

**Kontekst.** „O dodatku” pokazuje wersję i autorów zasobów z zewnątrz, generowanych z tego samego źródła co `AUTORZY.md`, a paczka ma mieć `licencje.txt` z tekstami licencji wszystkiego, co w niej jest. Tabele `AUTORZY.md` miały różne kolumny, a tabela bibliotek nie miała autora ani źródła.

**Decyzja.** Build czyta `AUTORZY.md` i `package.json` i wpisuje je do stron przez `define` jako `__YOINK_ABOUT__` (typ w `src/build.d.ts`), a `licencje.txt` składa z bundla: licencja Yoinka z `LICENSE` i każdy pakiet npm, z którego kod (moduł z niezerową długością w wyniku) albo plik zasobu trafił do paczki.

- Pomocnicy budowania w `tools/build/` (`credits.ts`, `licenses.ts`), testy w `tests/tools/build/`. Każda tabela `AUTORZY.md` ma kolumny „Autor”, „Źródło” z adresem i „Licencja”; tabela bez nich, wiersz bez adresu albo pakiet bez pliku licencji przerywa budowanie.
- „O dodatku” pokazuje wszystkie wiersze `AUTORZY.md`, każdy z odnośnikiem do źródła w nowej karcie, i odnośnik do `licencje.txt`. Plik zaczyna się znakiem BOM, żeby Firefox czytał go jako UTF-8.
- Zamiennik `modulepreload` od Vite jest wyłączony, bo Firefox 140 go nie potrzebuje, a byłby w paczce cudzym kodem bez pakietu.

**Rozważane alternatywy.**
- Wtyczka licencji z npm (np. `rollup-plugin-license`): odrzucone, bo potrzebny jest kilkunastoliniowy odczyt modułów, który już daje bundler, a wtyczka nie zna zasobów z CSS.
- Wiersze „O dodatku” tylko dla zasobów już w paczce: odrzucone na razie, bo trzeba by drugiej listy powiązań wierszy z plikami; dlatego słownik PoliMorf, opisany w `AUTORZY.md` od planowania, ma wpis w „O dodatku” przed P01-K07.

**Konsekwencje.** Łatwiej: nowy zasób to wiersz w `AUTORZY.md`, a nowa biblioteka trafia do `licencje.txt` sama. Koszt: zasób spoza npm (słownik w P01-K07, grafika) nie trafi do `licencje.txt` sam, więc etap, który go dodaje, dopisuje jego licencję do budowania; „O dodatku” wymienia PoliMorf kilka wersji wcześniej, niż słownik jest w paczce.

**Warunki rewizji.** Wrócić przy pierwszym zasobie spoza npm w paczce (P01-K07-E01) albo gdy lista autorów urośnie tak, że „O dodatku” przestanie mieścić się w oknie.

---

## D-0061 · Jedna karta strony dodatku przez BroadcastChannel

**Data:** 2026-12-11 · **Status:** przyjęta
**Etap:** P01-K02-E06 · **Dotknięte reguły:** RZ-09, RZ-02, ZDARZENIA

**Kontekst.** RZ-09 wymaga jednej karty ustawień bez uprawnienia `tabs`. Firefox sam przełącza na kartę o identycznym adresie, gdy „Ustawienia” otwiera się z panelu dodatków (`switchToTabHavingURI`), ale nie wtedy, gdy adres różni się sekcją po `#` albo kartę otworzy coś innego.

**Decyzja.** `src/pages/singleTab.ts` (`keepSingleTab`, wołane przez `startPage`) ogłasza nową kartę zdarzeniem interfejsu `addonPageOpened` na kanale `yoink-pages`; karta zadomowiona (po 400 ms) przełącza na siebie (`tabs.update`, `windows.update`) i odpowiada `addonPageFocused`, a nowa zamyka się przez `tabs.remove` na własnej karcie. Dwie świeże karty rozstrzyga mniejszy identyfikator, a świeża z większym ogłasza się ponownie, bo druga mogła jej ogłoszenia nie słyszeć.

**Rozważane alternatywy.**
- Uprawnienie `tabs` i szukanie karty po adresie: odrzucone, bo to uprawnienie spoza KONCEPCJI (sprawa właściciela).
- Tło jako pośrednik: odrzucone, bo budziłoby tło dla sprawy dwóch kart, a BroadcastChannel łączy strony dodatku bez niego.
- Kolejność według czasu otwarcia: odrzucone, bo zegar poza modułem czasu jest zakazany, a identyfikator jednorazowy wystarcza.

**Konsekwencje.** Łatwiej: magazyn i „Co nowego” dostaną jedną kartę jednym parametrem `startPage`. Koszt: druga karta pokazuje się na ułamek sekundy, zanim się zamknie; ogłoszenie idzie kanałem stron, a nie drogą wiadomości z P01-K03-E01, więc ten etap decyduje, czy je tam przenieść.

**Warunki rewizji.** Wrócić przy P01-K03-E01 (jedna droga wiadomości) albo gdy Firefox zacznie przełączać na kartę dodatku niezależnie od `#`.

---

## D-0062 · Pomiary w Firefoksie przez paczkę pomiarową, grafiki README z przeglądarki testowej i kroje witryny

**Data:** 2026-12-11 · **Status:** przyjęta
**Etap:** P01-K02-E07 · **Dotknięte reguły:** WD-09, TE-06, TE-09, WG-02, WG-14, SR-13, D-0046; rewizja D-0054

**Kontekst.** Zamknięcie K02 wymaga pierwszego pomiaru odczytu liczników przy skali testowej (WD-09) na zbudowanym dodatku w Firefoksie Beta, a okienka z liczbami i znacznikami `performance.mark` jeszcze nie ma (P01-K03-E06). Generator żyje w testach (D-0054), a zapis 250 000 faktów po jednym przez warstwę danych trwałby w przeglądarce wiele minut. Do tego WG-14 każe renderować grafiki README z krojami dodatku przeglądarką testową, a jej Firefox nie robi zrzutów z przezroczystym tłem.

**Decyzja.**
- `npm run measure` (ogranicznik z `--measure`, projekt Vitest `pomiar`, poza bramkami i CI): test w `tests/pomiary/` buduje Vite'em paczkę `browserLoad.ts` z generatorem i warstwą danych i wykonuje ją w karcie ustawień dodatku wczytanego do Firefoksa Beta, więc pracuje na bazie dodatku.
- Paczka zapisuje wycinki i dziennik z generatora wprost do magazynów, paczkami po 5000, a podsumowania liczy przebudowa z warstwy danych, jak po imporcie; liczniki czyta `readCounters`. Wynik idzie na ekran i do `.cache/pomiary/liczniki.json`.
- Długie kroki paczki idą w tle strony z odpytywaniem o wynik, bo jedno polecenie BiDi ma limit 30 s; odczyty liczników idą jednym poleceniem, żeby odpytywanie nie zaburzało czasów.
- `npm run media` (`scripts/media.mjs`): Firefox Playwrighta otwiera źródła z `.github/media/zrodla/` z `file://`, dokleja reguły z `src/styles/fonts.css` z krojami jako `data:` i przerywa, gdy krój się nie wczyta. Zrzut `.plotno` w naturalnym rozmiarze; przezroczyste narożniki emblematu wycina płótno według jego `border-radius`, a ikony sekcji płótno rysuje z SVG w podwójnej gęstości (96 px, w README po 48 px).
- Witryna na Pages bierze kroje tak samo jak dodatek: `scripts/site.mjs` kopiuje pliki z pakietów Fontsource do `fonts/` i pisze `fonts.css` z reguł `src/styles/fonts.css`, a workflow `pages` instaluje przed tym same zależności dodatku (`npm ci --omit=dev`).

**Rozważane alternatywy.**
- Zapis faktów przez `capture` i `deleteSnippet`, jak w `replayFacts`: odrzucone dla pomiaru, bo trwałby wielokrotnie dłużej, a pomiar sprawdza odczyt, nie zapis; poprawność zapisu sprawdzają testy logiki.
- Generator w osobnej, testowej paczce dodatku: odrzucone, bo mierzony byłby inny build niż ten, który przechodzi `web-ext lint`.
- Ikony 48 px w zwykłej gęstości: odrzucone, bo na ekranach o podwójnej gęstości GitHub pokazałby je rozmyte, a kosztują po 10 KB.
- Grafiki w WebP: odrzucone na razie, bo obraz podglądu GitHub przyjmuje tylko jako PNG, JPG albo GIF, a baner w PNG ma 200 KB.

**Konsekwencje.** Łatwiej: Ścinanie I dostaje gotową drogę danych w skali testowej do Firefoksa i punkt odniesienia; `npm run media` po każdej zmianie źródeł grafik. Koszt: wypełnienie bazy trwa około 2,5 minuty, a `performance.now()` na stronie dodatku ma dokładność 1 ms, więc odczyt na otwartym połączeniu wychodzi na granicy tej dokładności.

**Warunki rewizji.** Wrócić, gdy okienko dostanie znaczniki `performance.mark` (pomiar od kliknięcia ikony), gdy pomiar będzie potrzebował zapisu przez warstwę danych w skali testowej albo gdy Firefox Playwrighta zacznie robić zrzuty z przezroczystym tłem.

---

## D-0063 · Jedna droga zdarzeń: `src/messages/` z zasięgiem każdego zdarzenia

**Data:** 2026-12-12 · **Status:** przyjęta
**Etap:** P01-K03-E01 · **Dotknięte reguły:** RZ-03, RZ-09, ZDARZENIA, DN-10; rewizja D-0061, domknięcie D-0052 i D-0053

**Kontekst.** ZDARZENIA wymagają jednego modułu typowanych wiadomości i jednej drogi rozsyłania zdarzeń, ze sprawdzeniem katalogu w bramce. Do tego etapu `databaseMigrated` szło przez wywołanie zwrotne połączenia, `summariesRebuilt` było wynikiem funkcji, `settingChanged` miało własnych słuchaczy w żywej kopii ustawień, a jedna karta ustawień ogłaszała się surowym BroadcastChannel (D-0061). Części dodatku różnią się tym, co je łączy: BroadcastChannel łączy strony dodatku, ale nie budzi tła, a `runtime.sendMessage` budzi tło i dociera do stron, ale nie do skryptów na stronach.

**Decyzja.**
- `src/messages/events.ts` to jedyna lista zdarzeń w kodzie: typ każdego zdarzenia, suma `YoinkEvent` i zasięg w `EVENT_REACH`. `local` zostaje w części, która je opublikowała (`settingChanged`, bo każda część dostaje je od storage, D-0055), `pages` idzie do innych stron dodatku kanałem `yoink-pages` bez budzenia tła (ogłoszenia jednej karty), `addon` idzie przez `runtime.sendMessage` do tła i otwartych stron (`addonInstalled`, `databaseMigrated`, `summariesRebuilt`). Zasięg do kart ze skryptami (`tabs.sendMessage`) dojdzie z pierwszym słuchaczem w skrypcie na stronie.
- `src/messages/bus.ts`: `publish` doręcza od razu słuchaczom tej części, po kolei i z wyjątkiem słuchacza w `reportError`, a potem wysyła wiadomość `{ type: 'event', chain, event }` według zasięgu; `subscribe` dodaje słuchacza jednego rodzaju; `listenForEvents` rejestruje `runtime.onMessage` (tło na najwyższym poziomie skryptu, strony w `startPage`). `chain` liczy ogniwa reakcji także między częściami, a dziewiąte ogniwo jest przerywane jako cykl. Jedna kopia na kontekst pod `Symbol.for('yoink.eventBus')`, jak żywa kopia ustawień.
- Warstwa danych publikuje sama: `createConnection` po zatwierdzonej migracji, a `continueRebuild` po ostatniej paczce (dalej też zwraca zdarzenie). Wywołanie zwrotne `onMigrated` zniknęło.
- Rewizja D-0061: protokół jednej karty zostaje, ale ogłoszenia idą przez `publish` i `subscribe` z zasięgiem `pages`, więc pod spodem nadal BroadcastChannel. Ponieważ droga doręcza zdarzenie także słuchaczom nadawcy, karta pomija zdarzenia z własnym identyfikatorem (HAK-085).
- `npm run check:events` (`scripts/check-events.mjs`, krok `events` bramki tuż po strażniku) czyta typy kompilatorem TypeScriptu i porównuje z tabelami „Zdarzenia dodatku” i „Zdarzenia interfejsu”: nazwę, rodzaj (pole `at` tylko w zdarzeniach dodatku), pola ładunku, pola tylko do odczytu i bez tablic oraz obiektów, przynależność do `YoinkEvent`. Zmiana samego `docs/ZDARZENIA.md` uruchamia w CI pełną bramkę, jak KONCEPCJA.

**Rozważane alternatywy.**
- Wszystko przez `runtime.sendMessage`, także ogłoszenia kart: odrzucone, bo każde otwarcie ustawień budziłoby tło, o czym D-0061 już raz zdecydowało.
- Tło jako pośrednik, który rozsyła dalej: odrzucone, bo strony dodatku słyszą się bez niego, a pośrednik dokłada przebudzenie i opóźnienie.
- Parsowanie typów wyrażeniami regularnymi zamiast kompilatora: odrzucone, bo kompilator już jest w zależnościach, a typy złożone i sumy łatwo przeoczyć.
- Lista zdarzeń w każdym module osobno (stan do K02): odrzucona, bo `check:events` musiałby szukać typów po całym `src/`, a dwie definicje tego samego zdarzenia byłyby możliwe.

**Konsekwencje.** Łatwiej: kolejne zdarzenie to typ i zasięg w jednym pliku i wiersz w katalogu, a bramka pilnuje zgodności. Koszt: słuchacz, który odpowiada zdarzeniem tego samego rodzaju, musi pomijać własne; testy logiki z warstwą danych potrzebują atrapy `browser.*`, bo publikacja wysyła wiadomość; komunikat o cyklu trafia tylko do konsoli.

**Warunki rewizji.** Wrócić przy pierwszym słuchaczu w skrypcie na stronie (zasięg do kart), gdy pojawi się wiadomość z odpowiedzią (prośba, a nie zdarzenie) albo gdy cykl zostanie przerwany poza testami.

---

## D-0064 · Menu Yoinka: rejestracja w kolejce, stan z ustawień i baza otwierana przy instalacji

**Data:** 2026-12-12 · **Status:** przyjęta
**Etap:** P01-K03-E01 · **Dotknięte reguły:** RZ-03, RZ-04, PL-09, DN-09, DN-10, WG-15, WG-16

**Kontekst.** Etap dodaje menu przy zaznaczeniu, wybór jednej albo dwóch pozycji, wstrzymanie z menu ikony i z ustawień oraz nową sekcję ustawień. W Firefoksie 163 pozycje strony zdarzeń są utrwalane na dysku razem z wersją dodatku i odtwarzane przy każdym starcie, a po aktualizacji odrzucane (HAK-028); więcej niż jedna pozycja dodatku trafia do podmenu z jego nazwą (HAK-084); zmiana w `storage.local` budzi uśpione tło.

**Decyzja.**
- `src/background/menus.ts`: `registerMenus` zmienia potrzebne pozycje na miejscu albo je tworzy i usuwa tylko zbędne, więc nie ma ani duplikatów, ani chwili bez pozycji (HAK-028); woła go `onInstalled` (każdy powód) i `onStartup`. Zmiany menu idą w jednej kolejce, więc rejestracje i aktualizacje się nie przeplatają. Stan menu wynika wyłącznie z ustawień `paused` i `menuItems`; tło idzie za nimi przez `settingChanged` z żywej kopii: `paused` zmienia `visible` pozycji przy zaznaczeniu i tytuł pozycji w menu ikony, `menuItems` rejestruje menu od nowa.
- `menus.onShown` przy otwarciu menu z zaznaczeniem porównuje pokazane pozycje z `paused` i poprawia otwarte menu, bo zmiana ustawienia w chwili usypiania tła do niego nie dociera (HAK-086); ten sam słuchacz dostanie w E04 przełącznik Zgarnij/Usuń.
- W menu ikony jest jedna pozycja `pause`, której tytuł przełącza się między „Wstrzymaj Yoinka” a „Wznów Yoinka”; kliknięcie zmienia ustawienie `paused`, a resztę robi zdarzenie. Pozycje zgarnięcia są już klikalne, ale zgarnięcie dochodzi w kolejnych etapach kategorii.
- Każdy tytuł z `src/i18n/` przechodzi przez `menuTitle`, który podwaja „&” (PL-09); zaznaczenie w `%s` Firefox pokazuje dosłownie (HAK-032).
- Tło otwiera bazę w `onInstalled`: przy instalacji powstaje schemat, a przy aktualizacji migracja idzie od razu w tle, zamiast w budżecie pierwszego zgarnięcia; `addonInstalled` publikuje tło przy powodzie `install`.
- Sekcja „Zgarnianie” jest pierwsza na karcie ustawień (kolejność KONCEPCJI) i pokazuje tylko opcje działających funkcji: „Wstrzymanie” z wartością „Działa” albo „Wstrzymany” i przyciskiem z etykietami z menu ikony oraz „Pozycje w menu” jako lista wyboru. Przycisk trzyma oba napisy w jednym miejscu, więc nie zmienia szerokości pod kursorem; wiersz z listą wyboru nie powtarza wartości słowami, bo lista ją pokazuje (`value` w `SettingRow` jest opcjonalne).
- Żywa kopia ustawień przed pierwszym odczytem uznaje każdą zmianę ze storage za zmianę i daje zdarzenie, bo obudzone tło nie zna jeszcze poprzedniej wartości (HAK-083).

**Rozważane alternatywy.**
- Usunięcie wszystkich pozycji i tworzenie od nowa (wzorzec z HAK-028): odrzucone, bo zostawia chwilę bez pozycji, a dodatek wyłączony w tej chwili zapisuje puste menu.
- Rejestracja na każdym starcie tła zamiast w `onInstalled` i `onStartup`: odrzucone, bo tło budzone przez otwarcie menu przebudowywałoby menu, które właśnie się pokazuje.
- Znacznik „menu zarejestrowane” w `storage.session`: odrzucone, bo Firefox sam odtwarza pozycje po wyłączeniu i włączeniu dodatku, a znacznik dokładałby odczyt do każdego przebudzenia.
- Dwie pozycje w menu ikony z przełączaną widocznością: odrzucone, bo jedna pozycja ze zmienianym tytułem to mniej stanu do pilnowania.
- Przełącznik zamiast przycisku w wierszu „Wstrzymanie”: odrzucone, bo stałe etykiety „Wstrzymaj Yoinka” i „Wznów Yoinka” mają brzmieć tak samo w menu ikony i w ustawieniach (SLOWNIK).

**Konsekwencje.** Łatwiej: E04 dokłada tytuł „Usuń” do tego samego `onShown`, tej samej kolejki i tych samych identyfikatorów. Koszt: każde otwarcie menu kontekstowego budzi tło już teraz; prawdziwego restartu przeglądarki nie da się sprawdzić z dodatkiem tymczasowym (WAR-029), więc test sprawdza przeładowanie, wyłączenie i włączenie oraz aktualizację; dwie pozycje zawsze są w podmenu; „Przywróć domyślne” sekcji „Zgarnianie” wznawia też wstrzymanego Yoinka.

**Warunki rewizji.** Wrócić, gdy Firefox przestanie utrwalać pozycje stron zdarzeń albo zacznie je odtwarzać po aktualizacji, gdy pojawi się sposób na test z prawdziwym restartem albo gdy otwarcie bazy przy aktualizacji zacznie trwać dłużej niż kilka sekund (RZ-03).

---

## D-0065 · Koniec sesji: jeden push, stoper zatwierdzony, skrzynka bez pytania i bez CI dla dokumentacji

**Data:** 2026-12-12 · **Status:** przyjęta
**Etap:** poza etapem, uwagi U-001–U-005 · **Dotknięte reguły:** AGENTS („Sesja pracy”, „Etap ukończony”), PA-07, PA-09, GT-03, GT-04, GT-05, SK-02, SK-05, SK-08, CI-06, CI-07, CI-12; rewizja D-0045

**Kontekst.** Po sesji P01-K03-E01 właściciel zakwestionował jej przebieg (U-001–U-005): zapytanie, czy robić skrzynkę, niezatwierdzony wiersz stopera po każdej sesji, trzy pushe na main zamiast jednego na końcu i przebiegi CI dla samej dokumentacji. Reguły były ze sobą sprzeczne: SK-02 kazało robić skrzynkę po pushu i zielonym CI etapu, CI-07 kazało wypychać skrzynkę razem z etapem; PA-07 zostawiało wiersz stopera do następnej sesji, żeby nie płacić za osobny push; PA-09 obejmowało skrzynkę, którą SK-01 nakazuje załatwić w tej samej sesji. To decyzje właściciela, więc wiążą (AGENTS).

**Decyzja.**
- Jeden push na main na sesję, na samym końcu: po commitach etapu, skrzynki, zadań „przy okazji” i wierszy stopera. Kolejny push tylko z poprawką po czerwonym CI.
- Skrzynkę robisz po commitach etapu i jego zielonej bramce lokalnej, bez pushu w środku i bez pytania; punkt kontrolny PA-09 jej nie dotyczy.
- Stoper zatrzymujesz po ostatnim commicie etapu (i osobno po skrzynce), a wszystkie wiersze sesji zatwierdzasz commitem `Stoper: identyfikatory`, ostatnim przed pushem. Czekanie na CI się nie liczy; poprawka po czerwonym CI ma własny wiersz.
- Push samej dokumentacji nie uruchamia CI wcale: filtr `paths` w `ci.yml` (dla pushu i pull requestów) pomija `docs/`, pliki `.md` w katalogu głównym, `LICENSE`, szablony zgłoszeń i grafiki README, poza KONCEPCJĄ, ZDARZENIAMI i CHANGELOG. Krok „Strażnik (zmiana samej dokumentacji)” i liczenie zakresu zmian zniknęły z `ci.yml`, bo strażnik sprawdza każdy commit w haku.
- Uwagi właściciela załatwiane poza etapem mają commity `U-NNN: …` (kilka naraz: `U-NNN–U-MMM: …`).

**Rozważane alternatywy.**
- `[skip ci]` w treści commitów samej dokumentacji: odrzucone, bo zależy od pamięci przy każdym commicie, a GitHub patrzy tylko na ostatni commit pushu.
- Commit wiersza stopera bez pushu, wypychany w następnej sesji: odrzucone, bo zostawia drzewo czyste, ale gałąź przed `origin/main`, czyli ten sam problem w innym miejscu.
- Skrzynka w osobnej sesji: odrzucone, bo SK-01 każe ją załatwić w najbliższej sesji, a osobna sesja to drugi rytuał startowy.

**Konsekwencje.** Łatwiej: jedna sesja to jeden przebieg CI i czyste drzewo po sesji. Koszt: CI sprawdza etap dopiero po skrzynce, więc czerwone CI wykryte na końcu wymaga poprawki i drugiego pushu; zmiana `ci.yml`, która dotknie tylko dokumentacji, nie przejdzie przez CI, dopóki nie zmieni się kod; czas od pushu do zielonego CI nie trafia do stopera.

**Warunki rewizji.** Wrócić, gdy czerwone CI na końcu sesji zacznie się powtarzać (bramka lokalna nie łapie tego, co CI), gdy filtr ścieżek przepuści zmianę, która wymagała CI, albo gdy GitHub zmieni działanie filtrów `paths`.
