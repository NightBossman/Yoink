# Zasady: git i GitHub

Identyfikatory `GT-NN` pozwalają opisom etapów wskazywać konkretne punkty.

## GT-01 Tożsamość

W konfiguracji repo (nie globalnej), **przed pierwszym commitem**:

```powershell
git config user.name "NightBosman"
git config user.email "277102675+NightBossman@users.noreply.github.com"
```

To prywatny adres zastępczy, który GitHub daje każdemu kontu: commity są przypisane do profilu właściciela, z jego awatarem, ale prawdziwy adres e-mail nie pojawia się w historii. W repo publicznym (RP-01) adres autora każdego commita widzi każdy, a roboty zbierające adresy do spamu przeszukują publiczne repozytoria.

- **Numer na początku adresu** to numer konta właściciela: jawna informacja, a nie sekret. W nazwie użytkownika są dwa „s” (`NightBossman`), a w podpisie commita jedno (`NightBosman`).
- **Prawdziwego adresu właściciela nie wpisujesz nigdzie:** ani do konfiguracji gita, ani do plików repo. Konto ma włączoną blokadę pushy z prawdziwym adresem, więc taki commit i tak nie przejdzie (WAR-021).
- **Commity pomocników** mają ten sam adres zastępczy; od kierownika różni je linia `Wykonawca:` w treści (GT-03).

## GT-02 Gałęzie

- **Kierownik pracuje bezpośrednio na `main`.**
- **Pomocnicy** pracują na gałęziach `pomoc/<rodzina>/<temat>`, np. `pomoc/gpt/optymalizacja-zapisu`, i zgłaszają pracę jako pull request. Szczegóły: `docs/ZASADY-POMOCNICY.md`.
- Nazwy gałęzi i tagów wyłącznie ASCII, z polskimi słowami bez ogonków albo angielskimi.

## GT-03 Commity

- **Format:** `PXX-KYY-EZZ: Opis po polsku`, np. `P01-K03-E02: Dodano odczyt zaznaczenia ze strony`. Identyfikator zawsze pełny, z zerami; opis po nim zaczyna się wielką literą.
- **Opis mówi, co zrobiono, w formie bezosobowej czasu przeszłego:** „Dodano…”, „Zmierzono…”, „Naprawiono…”, „Zamknięto kategorię Magazyn i wydano 0.5.0”. Nigdy w trybie rozkazującym („Dodaj…”, „Mierz…”), który brzmi jak polecenie wydawane komuś, i nigdy w pierwszej osobie („Dodałem…”). Angielska konwencja gita każe pisać w trybie rozkazującym („Add…”), ale po polsku taki zapis czyta się jak rozmowa z GitHubem. Czasownik zamiast rzeczownika: „Zmierzono czas zgarnięcia”, a nie „Wykonano pomiary czasu zgarnięcia”.
- **Temat do 72 znaków**, łącznie z identyfikatorem: dłuższy GitHub ucina na liście commitów. Szczegóły idą do treści commita, oddzielonej pustą linią.
- **Ta sama forma obowiązuje wszędzie, gdzie zapisujesz wykonaną pracę:** tytuły i opisy pull requestów, notatki wydań, linie „Wynik” w plikach kategorii, wpisy w dziennikach i historii skrzynki. Zasady i instrukcje dla agentów zostają w drugiej osobie, bo to polecenia.
- **Jeden etap może mieć kilka commitów**, gdy powstają kolejne spójne, działające całości. Wszystkie mają identyfikator etapu.
- **Plan nowej pętli** zatwierdzasz osobnym commitem `Plan pętli N`, przed pierwszym etapem tej pętli.
- **Praca nad skrzynką właściciela** ma własne commity, nigdy wspólne z etapem: `SKR-NNN: opis po polsku` dla każdej pozycji, a na końcu `Skrzynka: historia` (SK-05).
- **Uwagi właściciela załatwiane poza etapem** (UW-03, „poprawka teraz” bez etapu w toku) mają commity `U-NNN: opis po polsku`, a kilka uwag naraz `U-NNN–U-MMM: …`.
- **Zadanie poboczne** (PA-06) robione w bieżącej sesji ma commity `Poboczne: opis po polsku`; w osobnej sesji pracuje na gałęzi `poboczne/<nazwa>` i kończy pull requestem.
- **Commity pomocników** kończą się linią `Wykonawca: <rodzina>` (np. `Wykonawca: gpt`). Przy mergu przez squash kierownik przenosi tę linię do commita na `main`.
- **Przeniesienia plików osobnym commitem od ich edycji.** Git nie śledzi zmian nazw, tylko wykrywa je po podobieństwie zawartości (domyślnie co najmniej w połowie). Plik przeniesiony i mocno zmieniony w jednym commicie git może uznać za dwa różne pliki, a historia zmian urwie się w miejscu przeniesienia.
- **Podbicie wersji w `package.json` i wpis w `CHANGELOG.md` idą w tym samym commicie.** Wersja bez wpisu albo wpis bez wersji to rozjazd, który potem trudno odtworzyć. Wersję w manifeście dodatku wpisuje build z `package.json`; ręcznie nigdy.
- **Opis mówi, co i po co**, a nie jak. Szczegóły należą do treści commita albo raportu etapu.

## GT-04 Push

- Na `main` pushujesz **raz, na samym końcu sesji**: po commitach etapu, skrzynki i wierszy stopera, a potem czekasz na wynik CI (`docs/ZASADY-CI.md`, D-0065). Kolejny push tylko z poprawką po czerwonym CI.
- **Nigdy nie robisz wymuszonego pusha na `main`.** To sprawa zastrzeżona dla właściciela.
- Brak dostępu do GitHuba nie blokuje pracy lokalnej (SR-11).

## GT-05 Niezatwierdzone zmiany na starcie

Na początku sesji `git status`. Niezatwierdzone zmiany to jeden z trzech przypadków:

- **Nowy plan od właściciela:** zmiany wyłącznie w dokumentacji planu, a STATUS wskazuje nową pętlę. Zatwierdzasz je commitem „Plan pętli N”.
- **Wiersze stopera z przerwanej sesji:** zmiana wyłącznie w `docs/STOPER.md` (sesja skończyła się po zatrzymaniu stopera, a przed commitem). Zatwierdzasz ją commitem `Stoper: identyfikatory` i wypychasz w jedynym pushu tej sesji (PA-07).
- **Przerwana sesja:** zmiany należące do bieżącego etapu. Oceniasz je i kontynuujesz, a jeśli nie da się ich ocenić, odkładasz przez `git stash push -m "przerwana sesja"`.

## GT-06 `.gitignore` od pierwszego commita

Usunięcie pliku z repo nie usuwa go z historii. Jeśli w P1 ktoś zatwierdzi folder buildu, spakowany dodatek albo źródło słownika odmian, to usunięcie ich później nie zmniejszy repo, bo zostaną w historii na zawsze. Dlatego `.gitignore` istnieje od pierwszego commita i obejmuje co najmniej:

```
node_modules/
dist/
.cache/
coverage/
playwright-report/
test-results/
tools/*/target/
web-ext-artifacts/
.amo-upload-uuid
.web-extension-id
*.xpi
*.zip
_robocze/
_skrzynka/*
*.log
.env
.env.*
```

Folder `_robocze/` zawiera surowe rozmowy z właścicielem, brudnopisy agentów i zagajniki pomocników. Istnieje tylko lokalnie i nigdy nie trafia do repo. Zawartość `_skrzynki/` też nie (SK-01). Spakowane dodatki (`.xpi`) trafiają do wydań na GitHubie (RP-07), a nie do historii. Klucze do podpisu na koncie Mozilli żyją wyłącznie w `.env` i w sekretach repo na GitHubie.

## GT-07 Kodowanie i końce linii

`.gitattributes` ustala końce linii LF dla plików tekstowych i oznacza pliki binarne. `.editorconfig` ustala kodowanie UTF-8 i końce linii dla edytorów. Oba pliki istnieją od pierwszego commita. Zasady kodowania: SR-05.

## GT-08 Haki

- Haki gita z folderu `.git/hooks` nie są wersjonowane i nie przechodzą przez klonowanie. To celowa decyzja twórców gita: sklonowanie cudzego repo nie powinno móc samo uruchomić kodu. Dlatego haki projektu leżą w wersjonowanym folderze `.githooks/`, a podpina je skrypt `prepare` w `package.json` (`git config core.hooksPath .githooks`), który npm uruchamia sam przy każdej instalacji zależności. Nikt nie musi o tym pamiętać.
- **Hak przed commitem** uruchamia strażnika repo w trybie `--staged` (`docs/ZASADY-STRAZNIK.md`). Naruszenie nigdy nie trafi do historii, a Ty nie tracisz czasu na czekanie, aż CI powie to samo.
- **Nigdy nie omijasz haków** (`--no-verify`). Jeśli hak zgłasza naruszenie, naprawiasz przyczynę.

## GT-09 Tagi

- Koniec każdej pętli dostaje tag z numerem wersji: `v1.0.0`, `v2.0.0`.
- Każde wydanie z podpisanym plikiem `.xpi` też dostaje tag: wydania pośrednie w pętli 2 (`v1.1.0`, `v1.2.0`…) i poprawki (`v1.0.1`).
- Numer wersji pochodzi wyłącznie z `package.json`. Mozilla podpisuje każdy numer tylko raz, więc poprawka podpisanego wydania zawsze dostaje nowy numer (WARSZTAT, podpisywanie).

## GT-10 Historia i sekrety

- **Nie przepisujesz historii** (rebase opublikowanych commitów, filter-branch i podobne). To sprawa zastrzeżona dla właściciela.
- **Jeśli sekret trafi do repo** (token, hasło, klucz, w tym klucze do podpisu na koncie Mozilli), natychmiast wpisujesz to do „Spraw właściciela” z wyraźnym oznaczeniem pilności. Sekret uznaje się za skompromitowany i trzeba go unieważnić u źródła: to czynność na koncie właściciela, więc dostaje instrukcję według PA-04. Usunięcie go z historii to decyzja właściciela.

## GT-11 Rozmiar plików

- Plik większy niż 5 MB wymaga wpisu w DECYZJACH z uzasadnieniem. Strażnik repo zgłasza takie pliki (ST-16).
- Grafiki są kompresowane przed dodaniem: SVG zamiast map bitowych, gdzie się da. Dźwięki Yoinka są generowane w kodzie, więc plików dźwiękowych nie ma.
- **Źródło słownika odmian** (PoliMorf, kilkadziesiąt MB) nigdy nie trafia do repo: skrypt budowania pobiera je z ustalonego adresu, sprawdza sumę kontrolną i trzyma w `.cache/`. Skompilowany słownik większy niż 5 MB wymaga wpisu w DECYZJACH.

## GT-12 Widoczność repo

Repo jest publiczne od pierwszego commita (decyzja właściciela, RP-01). Zmiana widoczności to sprawa zastrzeżona dla właściciela.
