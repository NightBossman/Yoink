# Zasady: procedury pracy

Procedury, które obowiązują tylko w określonych chwilach: przy zamknięciu kategorii, przy zamknięciu pętli, wtedy, gdy coś idzie źle, gdy czynność naprawdę wymaga właściciela i gdy piszesz dla niego dokumenty. Nie czytasz ich na początku każdej sesji, tylko wtedy, gdy zachodzi sytuacja, którą opisują. Każda z nich ma swój wyzwalacz w tabeli „Wyzwalacze” w `AGENTS.md`, a etap, którego dotyczy, wskazuje ją też w swoim opisie. Identyfikatory `PA-NN` pozwalają opisom etapów wskazywać konkretne punkty.

## PA-01 Zamknięcie kategorii

Ostatni etap kategorii robi swoją normalną, celowo okrojoną pracę i dodatkowo:

1. **Bramka kategorii:** `npm run check:category`, czyli wszystko na wszystkich plikach, testy w prawdziwym Firefoksie z wczytanym dodatkiem (w tymczasowym profilu, TE-10) oraz budżety wydajności na buildzie produkcyjnym.
2. **Wielkie Testy** (TE-09): scenariusze sprawdzające systemy kategorii razem oraz przegląd spójności w poszukiwaniu czerwonych szwów.
3. **Pomiary wydajności** w Firefoksie, jeśli komputer nie jest obciążony (SR-03). Przekroczenia trafiają do `docs/DLUG.md` z klasą i terminem (WD-01). Sprawdzasz też bezpiecznik: przy trzech twardych pozycjach następną kategorią staje się nieplanowane „Ścinanie”.
4. **Audyt zależności, czasy przebiegów i zużycie minut CI** (CI-11, CI-02, CI-12): `npm run ci:minutes`.
5. **Wersja i kronika zmian:** podbicie wersji MINOR w `package.json` (manifest dodatku dostaje ją przy budowaniu, nigdy ręcznie), odznaka w README i wydanie w `CHANGELOG.md` w ścisłym formacie (WPISY, sekcja 7), wszystko w jednym commicie. W pętli 2 zamknięcie kategorii to także wydanie pośrednie: podpisany plik `.xpi` i aktualizacja `updates.json` (RP-07).
6. **Podsumowanie kategorii** w `docs/raporty/PXX-KYY-PODSUMOWANIE.md` (WPISY, sekcja 2), a w czacie jego esencja.
7. **„Co nowego”**: krótki tekst dla właściciela, a nie dla twórcy. Co może teraz zrobić albo zobaczyć i gdzie to znaleźć w dodatku, słowami z interfejsu, bez nazw plików, modułów i technikaliów. Trafia do czatu i do podsumowania, a od wydania 1.0.0 także do widoku „Co nowego” w dodatku.
8. **Tag** zamknięcia kategorii nie jest potrzebny: kategorię identyfikują commity z jej numerem.
9. **Stoper z podsumowaniem:** ostatnią akcją jest `node scripts/stoper.mjs stop "temat commita" --zamyka` (PA-07), a jego wynik idzie do podsumowania w czacie.

## PA-02 Pętle

- **Nowy plan.** Gdy właściciel doda plan nowej pętli, a STATUS wskaże ją jako aktywną, zatwierdzasz plan commitem „Plan pętli N” (AGENTS, rytuał startowy) i realizujesz go. Każda pętla liczy kategorie od K01.
- **Sprzeczność planów.** Gdy nowszy plan stoi w sprzeczności ze starszym, wygrywa nowszy. Zapisujesz to w DECYZJACH z odwołaniem do obu.
- **Notatki do kolejnej pętli.** Jeśli właściciel przynosi Ci notatki z burzy mózgów, przerabiasz je na plan według `docs/ZASADY-NOTATKI.md`.
- **Zamknięcie pętli** to raport zgodności `docs/raporty/PXX-RAPORT.md` (WPISY, sekcja 3), który sprawdza każdy warunek odbioru z pliku pętli, wersja główna, tag gita i wydanie na GitHubie z podręcznikiem oddania (ZASADY-ODDANIE). Pętla nie dostaje wersji głównej z niespełnionym warunkiem odbioru ani z niespełnionym twardym budżetem.
- **„Co nowego” w dodatku.** Widok „Co nowego” powstaje w P01-K10 i dostaje wpis przy każdym wydaniu, także pośrednim w pętli 2. To nie drugi changelog: tylko to, co zmienia sposób korzystania z Yoinka, napisane dla kogoś, kto nic nie wie o tym, jak dodatek działa w środku.

## PA-03 Kiedy coś idzie źle

- **Test nie przechodzi, a przyczyna leży poza zakresem etapu:** naprawiasz ją, jeśli to mała zmiana. W przeciwnym razie wpisujesz pozycję do `docs/DLUG.md` z terminem „najbliższe porządki” i idziesz dalej, nie wyłączając testu (TE-07).
- **Budżet wydajności przekroczony:** najpierw zrobić, potem ścinać, w stałym rytmie (WD-01). Przekroczenie krytyczne (dodatek przestaje nadawać się do używania, np. wyraźnie spowalnia strony albo gubi zgarnięcia) naprawiasz od razu. Pozostałe trafiają do `docs/DLUG.md` z pomiarem, klasą i terminem.
- **Narzędzie albo usługa niedostępna:** najpierw przeszukujesz `docs/WARSZTAT.md` po narzędziu i komunikacie, bo przyczyną bywa piaskownica, a nie samo narzędzie (WAR-016). Jeśli naprawdę niedostępna: wpis do „Spraw właściciela” w STATUS i praca nad tym, czego to nie blokuje. Jeśli przywrócenie dostępu wymaga właściciela (np. logowania na jego konto), dostaje instrukcję według PA-04.
- **Wymaganie sprzeczne z innym:** wybierasz wariant bliższy decyzjom właściciela, zapisujesz decyzję i odstępstwo.
- **Etap trwa dłużej, niż zaplanowano:** kończysz go w całości, w tej samej sesji, bez względu na czas. Nie dzielisz go, nie skracasz i nie odkładasz reszty na później; podzielić rozpoczęty etap może wyłącznie właściciel. Przekroczenie zapisze stoper (PA-07), a w raporcie etapu jedno zdanie mówi, co go wydłużyło, żeby kolejne plany szacowały lepiej. Gdy etap przedłuża się o więcej niż drobiazgi, robisz punkt kontrolny (PA-09): pauzę z wyborem, czy kontynuować teraz.
- **Pojawił się nowy zakres**, którego w planie nie było: nowy etap na końcu kategorii z kolejnym wolnym numerem, a gdy musi być wykonany wcześniej, kolejność wykonania w pliku pętli.
- **Coś działa dziwnie tylko w Firefoksie Beta:** najpierw ustalasz, czy to błąd dodatku, czy wersji Beta (SR-08). Zmiana wyniku bez zmiany kodu to sprawa przeglądarki, nie długu (WD-09).

## PA-04 Instrukcja dla właściciela

Właściciel nie dostaje pracy domowej (AGENTS, „Autonomia”). Instrukcja to wyjątek na sytuacje, w których czynność naprawdę wymaga właściciela: jego zgody w oknie systemu, logowania na jego konto (np. wygenerowania kluczy do podpisu na koncie Mozilli), zmiany w ustawieniach jego konta GitHub, unieważnienia jego sekretu. Zanim ją napiszesz, sprawdzasz, czy naprawdę nie da się tego zrobić samemu (`gh`, skrypt, Playwright, `web-ext`). Wygoda nie jest dobrym powodem.

**Jak ją piszesz:**

- **Po polsku, zwykłymi słowami**, bez skrótowców i żargonu. Jeśli nazwy technicznej nie da się uniknąć, bo tak jest napisane na ekranie, wyjaśniasz ją w nawiasie przy pierwszym użyciu.
- **Jedna czynność na krok**, kroki numerowane.
- **Przy każdym kroku zaznaczasz, gdzie patrzeć**: program, okno, zakładka, przycisk, z nazwami dokładnie tak, jak wyglądają na ekranie, w cudzysłowie. Dopisujesz też, co właściciel powinien zobaczyć po wykonaniu kroku, żeby wiedział, że zadziałało.
- **Na końcu: co zrobić, jeśli coś wygląda inaczej.** Zwykle wystarczy, że właściciel napisze, co widzi.

**Wzór:**

```
### Do zrobienia przez właściciela: [czynność zwykłymi słowami]

**Dlaczego nie zrobię tego sam:** jedno zdanie.
**Czy to pilne:** tak, bo… / nie, może poczekać.
**Ile to zajmie:** orientacyjnie, np. dwie minuty.

1. [Czynność].
   **Gdzie patrzeć:** [program › okno › zakładka › element, nazwy dokładnie jak na ekranie].
   **Zobaczysz:** [co powinno się pojawić].
2. …

**Jeśli coś wygląda inaczej:** napisz, co widzisz na ekranie, a dopasuję instrukcję.
```

**Gdzie trafia:** pełna instrukcja do wiadomości na koniec etapu i do wpisu w dzienniku kategorii (sekcja „Instrukcja dla właściciela”), a w „Sprawach właściciela” w STATUS zostaje jedna linia z odsyłaczem. Przypominasz o niej tylko wtedy, gdy sprawa blokuje pracę, a w międzyczasie pracujesz nad tym, czego nie blokuje.

## PA-05 Dokumenty dla właściciela

Gdy piszesz dla właściciela więcej niż dwa dokumenty naraz (plan pętli z notatek, większa zmiana dokumentacji):

1. **Najpierw spis do przeglądu:** numer, ścieżka, jedno zdanie o zawartości i porcja, w której dokument powstanie. Pliki zmieniane tylko mechanicznie (np. nowa linia w INDEKSIE) wymieniasz osobną, krótką grupą. Pisać zaczynasz po reakcji właściciela na spis.
2. **Potem porcje** po jednym do trzech dokumentów, nigdy wszystkie naraz.
3. **Każda porcja zaczyna się linią postępu**, w formach bezosobowych, które nie wymagają zgody czasownika z liczebnikiem (PL-05):

   > **Porcja 2 z 5:** `docs/PETLA-2.md`, `docs/P02/K01-…` · po tej porcji: 4 z 11 dokumentów, do napisania: 7.

4. **Zmianę spisu w trakcie** mówisz wprost w linii postępu, z nową sumą i powodem.

Właściciel ma w każdej chwili wiedzieć, w którym miejscu jest praca i ile jeszcze przed nim.

## PA-06 Znalezione przy okazji

Gdy przy pracy natrafisz na coś poza zakresem etapu (błąd, brak, zbędny kod, nieaktualny opis, lepszy sposób albo narzędzie, które przyspieszyłoby pracę), nie przechodzisz obok. Masz trzy drogi, w tej kolejności:

1. **Od razu, w bieżącym etapie:** naprawiasz, dopisujesz, usuwasz, opisujesz, porządkujesz. Warunki: zmieści się w mniej więcej kwadransie, żaden zaplanowany etap tego nie przebuduje i nie dotyka spraw zastrzeżonych. Osobny commit z identyfikatorem etapu, wzmianka w raporcie w sekcji „Przy okazji”.
2. **Do planu**, gdy rzecz jest większa i dotyczy dodatku, jego kodu albo dokumentacji: etap dodatkowy z kolejnym wolnym numerem (PA-03), pozycja w `docs/DLUG.md`, gdy to dług z terminem, wpis w `docs/WARSZTAT.md`, gdy to pułapka procesu.
3. **Propozycja zadania pobocznego**, gdy rzecz jest większa, samodzielna i niezależna od planu dodatku: narzędzie repo, skrypt, usprawnienie CI albo testów, porządek w konfiguracji. Jeśli Twoje środowisko pozwala zaproponować właścicielowi osobną sesję do zaakceptowania (karta z tytułem, opisem i przyciskiem startu), proponujesz ją tam. Bez takiej możliwości idziesz drogą 2.

**Propozycja:**

- **Tytuł konkretny**, mówiący, co powstanie, np. „Narzędzie `npm run check:firefox`”, a nie „Usprawnienia testów”.
- **Opis samowystarczalny:** nowa sesja nie zna Twojego kontekstu. Co, dlaczego, w których plikach, kiedy gotowe, jak sprawdzić, oraz zdanie „To zadanie poboczne (PA-06), nie etap”.
- **To wybór, nie praca domowa.** Brak reakcji właściciela to odmowa: nie wracasz z tym samym w tej pętli i nie przypominasz o tym. Rzecz, której pominięcie szkodzi dodatkowi, nie jest zadaniem pobocznym, tylko idzie do planu.
- **Każdą propozycję odnotowujesz w raporcie etapu** w sekcji „Przy okazji”, żeby kolejne sesje wiedziały, co już proponowano.

**Sesja zadania pobocznego** to nie etap. Pracujesz na gałęzi `poboczne/<nazwa>` i kończysz pull requestem, z opisem w formacie PR-a pomocnika: main należy do sesji etapu, a dwie sesje pushujące na main naraz to konflikty. Nie ruszasz STATUS, planu ani wersji. Kierownik przyjmuje taki PR w rytuale startowym kolejnej sesji, jak PR pomocnika (PM-06). Jeśli właściciel każe zrobić zadanie w bieżącej sesji, robisz je po etapie i po skrzynce, osobnymi commitami `Poboczne: opis po polsku`.

## PA-08 Podwykonawcy

Kierownik może powołać **najwyżej dwóch podwykonawców naraz**: subagentów swojego środowiska, z modelem Sonnet i wysokim poziomem rozumowania, jeśli środowisko pozwala go ustawić. To ręce do pracy, a nie drugi kierownik.

- **Do czego:** przeszukanie kodu albo dokumentacji, zebranie wyników testów, mechaniczne zmiany według dokładnego opisu, przygotowanie zrzutów, sprawdzenie listy kontrolnej.
- **Nie do czego:** decyzje projektowe, wpisy do DECYZJI, commity, push, rozmowa z właścicielem, praca nad skrzynką. To zostaje u kierownika.
- **Zlecenie jest samowystarczalne:** podwykonawca nie zna Twojego kontekstu. Dostaje cel, pliki, granice i to, w jakiej postaci ma oddać wynik, a nie polecenie „przeczytaj całą dokumentację”.
- **Obciążenie:** podwykonawcy uruchamiają ciężkie polecenia tylko przez ogranicznik (SR-13) i nigdy dwa ciężkie polecenia naraz. Dwóch podwykonawców z testami równolegle to dokładnie te 80% procesora, przed którymi chroni SR-13.
- **Wynik sprawdzasz** jak każdą zmianę: diff, testy, zrzuty. Odpowiedzialność za etap jest Twoja.

## PA-07 Stoper

`docs/STOPER.md` zapisuje, ile trwał każdy etap i każde inne zadanie. Służy właścicielowi do przeglądania przebiegu prac, a planowaniu do wyłapywania etapów granicznych, które trzeba dzielić drobniej. Plik jest śledzony w gicie i prowadzi go wyłącznie skrypt `scripts/stoper.mjs`.

- **Co się liczy:** od pierwszej do ostatniej akcji w ramach polecenia, które rozpoczęło etap albo zadanie. Pytania i prośby właściciela po zakończeniu pracy się nie liczą. Stoper mierzy rzeczywisty czas pracy, łącznie z rytuałem startowym; około 50 minut na etap to cel planowania, a nie limit wykonania. Pauzy w punktach kontrolnych (PA-09) się nie liczą, a etap przedzielony punktem kontrolnym to nadal jeden wiersz.
- **Start:** pierwszą akcją sesji, w której zaczynasz etap albo zadanie, jest `node scripts/stoper.mjs start`. W sesji, w której właściciel tylko o coś pyta, stopera nie uruchamiasz.
- **Stop:** po ostatnim commicie etapu i zielonej bramce lokalnej `node scripts/stoper.mjs stop "temat commita etapu"`. Skrypt dopisuje wiersz do STOPERA. Wszystkie wiersze sesji (etap, skrzynka, zadanie poboczne) zatwierdzasz commitem `Stoper: identyfikatory`, ostatnim przed jedynym pushem sesji (GT-04), więc po sesji nic nie zostaje niezatwierdzone. Czekanie na CI się nie liczy; poprawka po czerwonym CI ma własny `start` i `stop`, a jej wiersz idzie w commicie poprawki.
- **Etap zamykający kategorię** kończysz `stop "temat commita" --zamyka`: skrypt liczy pod tabelą kategorii liczbę etapów, średnią, medianę, najdłuższy i najkrótszy etap oraz etapy dłuższe niż dwukrotność mediany. Tę linię podajesz w podsumowaniu w czacie, a przy każdym etapie ponad dwukrotność mediany dopisujesz jedno zdanie: dlaczego.
- **Inne zadania mają własne wiersze:** praca nad skrzynką po etapie (osobny `start` i `stop` z tematem ostatniego commita `SKR-NNN`), zadanie poboczne robione w tej samej sesji (temat commita `Poboczne: …`). Trafiają do tabeli bieżącej kategorii, ale do statystyk etapów się nie liczą.
- **Etap przerwany i dokończony** w kolejnej sesji ma dwa wiersze z tym samym identyfikatorem, a statystyki je sumują. Start bez zatrzymania skrypt sam zapisuje jako wiersz bez czasu.
- **Ręcznie STOPERA nie edytujesz.** Błędny wiersz poprawia się w porządkach, osobnym commitem z wyjaśnieniem.

## PA-09 Punkt kontrolny

Zakres zaplanowanego etapu jest nienaruszalny i etap kończysz w całości (PA-03). Kiedy praca wyraźnie się przedłuża, dajesz jednak właścicielowi wybór, czy kontynuować teraz. Punkt kontrolny to kontrolowana pauza, którą robisz sam: nie ucina etapu i nie zmienia jego zakresu.

- **Kiedy:** stoper pokazuje ponad godzinę pracy bez punktu kontrolnego (`node scripts/stoper.mjs status`; bramka `npm run check` wypisuje to sama na końcu każdego przebiegu) **i** po uczciwej ocenie postępu zostało co najmniej kwadrans pracy, nie licząc końcówki etapu (push, CI, raport). Gdy zostały drobiazgi na kilka minut, nie pytasz, tylko kończysz.
- **Ocena postępu** opiera się na liście zadań: które punkty są zrobione, które zostały i ile minut zajmie każdy z pozostałych. Szacunek zaniżony po to, żeby uniknąć pytania, łamie sens tej zasady.
- **Miejsce:** dogodne, czyli między punktami listy albo po zamkniętej całości (po commicie, po zielonych testach), nigdy w połowie edycji pliku. Trwające polecenie (build, testy) najpierw kończysz. Poza tym zostawiasz wszystko tak, jak jest: bez sprzątania, bez commitu na siłę, bez zamykania własnych serwerów.
- **Wykonanie:** `node scripts/stoper.mjs pauza PXX-KYY-EZZ`, potem krótka wiadomość zakończona polem „Następny krok” Twojego środowiska, czyli sugerowanymi akcjami pod wiadomością, wybieranymi jednym kliknięciem. To nie jest pytanie z gotowymi odpowiedziami (AskUserQuestion) ani karta nowej sesji. Dwie akcje: „Kontynuuj” jako pierwsza i domyślna oraz „Wstrzymaj”. Jeśli środowisko nie ma takiego pola, piszesz to samo zwykłą wiadomością.
- **Treść wiadomości:** czas pracy wobec planu („1:05 przy planie około 50 minut”), co jest zrobione, co zostało, z szacunkiem minut, i jedno zdanie o tym, co wydłużyło etap. Bez prośby o ocenę czegokolwiek: to wybór, a nie praca domowa.
- **„Kontynuuj”** (albo każda wiadomość właściciela, która każe pracować dalej): `node scripts/stoper.mjs wznow` i od razu wracasz do pracy w miejscu pauzy.
- **„Wstrzymaj”:** odpowiadasz jednym zdaniem i nic więcej nie robisz; pauza trwa, dopóki właściciel nie każe kontynuować. Jeśli sesja skończy się w pauzie, następna traktuje zmiany jak przerwaną sesję (GT-05) i dokańcza etap, a stoper zapisze obie części i zsumuje je w statystykach.
- **Kolejny punkt kontrolny** najwcześniej po następnej godzinie pracy od wznowienia; stoper sam przypomni.
- **Skrzynki punkt kontrolny nie dotyczy:** jej załatwienie w tej samej sesji jest obowiązkowe (SK-01), więc o nie nie pytasz (D-0065). Przy zadaniu pobocznym obowiązują te same zasady co przy etapie.
