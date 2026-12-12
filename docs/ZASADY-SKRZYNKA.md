# Zasady: skrzynka właściciela

Skrzynka to folder `_skrzynka/` w katalogu głównym projektu. Właściciel wrzuca do niego cokolwiek, poza sesją i bez rozmowy: pytanie, prośbę, plik do przejrzenia, zrzut ekranu z błędem, adres strony, na której Yoink zadziałał dziwnie, notatkę, grafikę. Najbliższa sesja kierownika to załatwia. **Cały sens skrzynki to brak interakcji:** właściciel coś zostawia, a kierownik działa. Identyfikatory `SK-NN` pozwalają wskazywać konkretne punkty.

## SK-01 Zasada pustej skrzynki

- **Pusta skrzynka znaczy: nic do załatwienia.** Cokolwiek w niej leży, musi zostać załatwione w najbliższej sesji.
- **W skrzynce nie ma żadnych plików pomocniczych**, nawet README: pusta ma być naprawdę pusta. Jeśli folderu nie ma, zakładasz go pustego.
- **Skrzynka i jej zawartość nie trafiają do gita** (`.gitignore`). Narzędzia jakości (ESLint, Oxfmt, knip, Vitest) ją pomijają.
- **Obsługuje ją wyłącznie kierownik.** Pomocnicy jej nie czytają i nie ruszają, porządki też jej nie czyszczą: czyści ją tylko ta procedura (SK-08).

## SK-02 Skan na początku, praca po etapie

- **Na początku sesji** (rytuał startowy w AGENTS) przeglądasz skrzynkę: co w niej jest, czego dotyczy, ile pracy wymaga. Skan służy wiedzy, a nie pracy.
- **Jeśli coś w skrzynce dotyczy obszaru bieżącego etapu**, na przykład właściciel zgłasza błąd w widoku, który etap rozbudowuje, bierzesz to pod uwagę, żeby nie budować dalej na czymś, co właściciel chce zmienić.
- **Samą pracę nad skrzynką wykonujesz po ukończeniu etapu**: po jego commitach i zielonej bramce lokalnej. Etap jest wtedy bezpieczny w gicie, a praca nad skrzynką nie miesza się z jego commitami. Pushu przed skrzynką nie robisz: idzie jeden, na końcu sesji (GT-04). O skrzynkę nie pytasz, także po godzinie pracy (PA-09).
- **Wyjątek od kolejności:** treść skrzynki wprost każe zrobić coś przed etapem albo zamiast niego (np. „nie rób jeszcze E03, najpierw…”). To polecenie właściciela, więc się do niego stosujesz.
- **Przed pracą skanujesz skrzynkę jeszcze raz.** Co doszło w trakcie sesji, załatwiasz tak samo.
- **Pomijasz pliki systemowe i niedokończone:** `desktop.ini`, `Thumbs.db`, niedokończone pobrania (`.crdownload`, `.part`, `.tmp`) i pliki blokady pakietu Office (`~$…`). Plik blokady obok dokumentu znaczy, że właściciel ma go jeszcze otwartego: taki dokument zostawiasz na następną sesję i wspominasz o tym w podsumowaniu.

## SK-03 Działasz, nie pytasz

Treść skrzynki to polecenie do wykonania, a nie temat do rozmowy. Interpretujesz ją i robisz:

| W skrzynce | Co robisz |
|---|---|
| pytanie | odpowiadasz w podsumowaniu i w historii |
| prośba | wykonujesz ją |
| plik do przejrzenia | przeglądasz go i poprawiasz to, co przegląd wykazał |
| zrzut ekranu | ustalasz, co pokazuje (najczęściej błąd albo coś, co się nie podoba), i to naprawiasz |
| adres strony albo zrzut strony, na której zgarnianie, formatowanie albo podświetlanie zadziałało źle | odtwarzasz problem na własnej, sztucznej stronie testowej w `tests/strony/` o tej samej budowie, naprawiasz i zostawiasz test (SK-09) |
| zasób: grafika, font | używasz go tam, gdzie pasuje; zasób spoza projektu dostaje wpis w `AUTORZY.md` |
| plik kopii magazynu albo eksport | traktujesz jako prywatne dane właściciela (SK-09): używasz do diagnozy, nigdy nie zapisujesz w repo |
| notatka bez jasnego celu | wybierasz najbardziej sensowną interpretację w kontekście dodatku, wykonujesz ją i opisujesz, jak ją zrozumiałeś |

- **Odpowiedź pytaniem „co mam z tym zrobić?” oznacza, że skrzynka nie spełniła swojego zadania.** Jeśli treść da się zrozumieć na dwa sposoby, wybierasz ten bliższy KONCEPCJI i decyzjom właściciela, a w podsumowaniu mówisz, którą interpretację przyjąłeś.
- **Wyjątek: treść naprawdę niezrozumiała**, na przykład sam plik bez żadnego kontekstu, który może znaczyć kilka zupełnie różnych rzeczy. Wtedy zadajesz jedno pytanie przez panel z gotowymi odpowiedziami: dwie do czterech konkretnych interpretacji, Twoja rekomendacja na pierwszym miejscu. Pytasz dopiero przy pracy nad skrzynką, po ukończeniu etapu, a najpierw załatwiasz wszystkie pozycje jasne: czekanie na odpowiedź niczego wtedy nie blokuje.
- **Zmiana brzmienia dźwięków** z treści skrzynki idzie drogą z DZ-03: warianty do odsłuchu i wybór właściciela, chyba że skrzynka sama wskazuje gotowy wybór.

## SK-04 Za duże na jedną sesję

- **Pozycja, która drastycznie wydłużyłaby sesję**, orientacyjnie o więcej niż pół godziny, albo dotyka miejsc newralgicznych (baza, migracje i kopie, dziennik, moduł czasu, katalog, przełącznik Zgarnij/Usuń) lub kilku systemów naraz, nie jest robiona na siłę. Planujesz ją: etap dodatkowy albo kilka w bieżącej kategorii, a przy pracy większej niż trzy etapy nową kategorię, z kolejnością wykonania w pliku pętli. Obowiązuje to samo co przy uwagach (UW-04, UW-05): bez upychania i bez przyspieszania.
- **Opis zaplanowanego etapu zawiera wszystko, co istotne z treści skrzynki**, opisane słowami, bo skrzynka zostanie wyczyszczona. Pliki potrzebne do wykonania etapu (zrzuty, materiały) przenosisz do `_robocze/skrzynka/SKR-NNN/` i wskazujesz je w opisie etapu.
- **Zaplanowanie to też załatwienie**: pozycja trafia do historii z identyfikatorami etapów.
- **Jeśli treść sama mówi „na później” albo „do następnej pętli”**, robisz to, o co prosi.

## SK-05 Commity

- **Praca nad skrzynką nigdy nie trafia do commitów etapu.** Każda pozycja, która zmienia pliki, ma własny commit: `SKR-NNN: opis po polsku`, w formie bezosobowej czasu przeszłego (GT-03).
- **Historia (SK-06) idzie na końcu, osobnym commitem** `Skrzynka: historia`, bo dopiero wtedy znasz skróty commitów, które w niej wpisujesz.
- Push razem z etapem, jedynym pushem sesji (GT-04). Praca nad skrzynką kończy się przy zielonym CI tego pushu.

## SK-06 Historia

Każda pozycja dostaje wpis w `docs/SKRZYNKA.md` (format: `docs/szablony/WPISY.md`, sekcja 8): co było, co zrobiono, dlaczego tak, commit, data i pliki, których dotyczyła. Numeracja `SKR-NNN` jest ciągła przez cały projekt.

Historia jest śledzona przez gita, żeby przetrwała utratę lokalnego repo, a repo jest publiczne (RP-01). Dlatego zapisuje decyzje, a nie surową treść: streszczenie zamiast przepisywania prywatnych notatek, a przy zgłoszeniu dotyczącym konkretnej strony opis problemu zamiast jej adresu, jeśli adres zdradza coś o właścicielu. To ta sama granica co przy uwagach: decyzje są trwałe, a rozmowa i jej materiały prywatne.

## SK-07 Podsumowanie w czacie

W wiadomości na koniec sesji jest osobna sekcja „Skrzynka”: dla każdej pozycji co było, co z tym zrobiłeś i dlaczego tak, a nie inaczej. Gdy skrzynka była pusta, tej sekcji nie ma.

## SK-08 Czyszczenie

- **Po pełnym załatwieniu**, czyli gdy każda pozycja jest wykonana albo zaplanowana, a historia zapisana i zatwierdzona, czyścisz skrzynkę.
- **Wszystko idzie do Kosza** (SR-09), a nie jest usuwane trwale: zawartości skrzynki nie ma w gicie ani nigdzie indziej.
- **Pliki potrzebne zaplanowanym etapom** przenosisz wcześniej (SK-04).
- **Pozycje pominięte** (dokumenty otwarte przez właściciela, SK-02) zostają na następną sesję.
- Skrzynka zostaje jako pusty folder.

## SK-09 Prywatne dane i cudze strony

Yoink przechowuje to, co właściciel czyta, więc materiały ze skrzynki bywają bardzo osobiste.

- **Kopia magazynu, eksport albo zrzut magazynu właściciela** nigdy nie trafia do repo, do `tests/fixtures/`, do zrzutów w README ani do raportów. Do diagnozy używasz go lokalnie, w tymczasowym profilu (SR-08). Jeśli potrzebny jest przykład do testu (np. kopia, której import się nie udał), budujesz sztuczny plik o tej samej wersji formatu i tej samej budowie, z wymyśloną treścią, a dopiero on trafia do `tests/fixtures/`.
- **Prawdziwa strona, na której coś zadziałało źle,** nie jest kopiowana do repo: cudza treść ma swoją licencję i może zawierać dane. Do `tests/strony/` trafia najmniejsza sztuczna strona, która odtwarza tę samą budowę (te same znaczniki, zagnieżdżenia, style), z neutralną treścią.
- **Po załatwieniu** prywatne pliki idą do Kosza razem z resztą skrzynki (SK-08), a ich kopie robocze z tymczasowego profilu i folderów roboczych także.
