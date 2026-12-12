# Zasady: CI i zależności

Identyfikatory `CI-NN` pozwalają opisom etapów wskazywać konkretne punkty. Konfigurację CI utrzymujesz Ty: wraz z rozrostem dodatku optymalizujesz `.github/workflows/ci.yml`, profile w `Cargo.toml` strażnika i wszystko inne, co wpływa na czas przebiegu.

## CI-01 Podstawy

- GitHub Actions, plik `.github/workflows/ci.yml`.
- Uruchamia się przy każdym pushu na `main` i przy każdym pull requeście pomocnika.
- Instalacja zależności przez `npm ci`, które instaluje dokładnie to, co jest w lockfile'u, i robi to szybciej niż `npm install`.

## CI-02 Limity czasu

- **Żadne zadanie nie może trwać dłużej niż 10 minut.** Każde zadanie ma `timeout-minutes: 10`, więc GitHub sam przerwie zadanie, które przekroczy limit. Domyślny limit GitHuba to aż sześć godzin, dlatego ustawienie musi być jawne. Zadanie przerwane po 10 minutach to czerwone CI: naprawiasz od razu.
- **Cały przebieg trwa najwyżej 8 minut**, od startu pierwszego zadania do końca ostatniego. Przy zamknięciu kategorii sprawdzasz czasy przebiegów (`npm run ci:minutes`, CI-12). Przebieg dłuższy niż 8 minut to pozycja twarda w `docs/DLUG.md` (sekcja „Wydajność”, obszar CI), spłacana na najbliższym przystanku wydajności (WD-01), razem z innymi pozycjami twardymi.

## CI-03 Jedno zadanie zamiast kilku

GitHub zaokrągla **każde zadanie osobno** w górę do pełnej minuty, a każde zadanie od nowa pobiera repo i instaluje zależności. Pięć równoległych zadań po 40 sekund kosztuje pięć minut z puli, a jedno zadanie z tymi samymi krokami dwie albo trzy. Równoległość skraca czekanie, ale zawsze kosztuje minuty (CI-12). Dlatego:

- **Jedno zadanie `ci`**, kroki po kolei: strażnik repo, format, lint, typy, knip, testy, build, a na końcu `web-ext lint` na zbudowanym dodatku (to ten sam walidator, którym Mozilla sprawdza dodatki przy podpisie, więc problem z podpisem wychodzi w CI, a nie dopiero przy wydaniu). Tańsze kroki idą pierwsze, więc jeśli coś ma paść, pada po kilkunastu sekundach, a nie po kilku minutach, i nie zużywa minut na resztę.
- **Podział dopiero wtedy, gdy zadanie zbliża się do 7 minut:** najpierw testy na części (`--shard=1/N` itd.) w macierzy zadań, i tylko tyle części, ile trzeba, żeby przebieg zmieścił się w 8 minutach.

## CI-04 Cache

- **Co:** pakiety npm przez cache wbudowany w akcję instalującą Node, kompilacja Rusta (strażnik repo) przez cache folderów Cargo, przeglądarka do testów dodatku, źródło słownika odmian (PoliMorf) i słownik skompilowany z niego.
- **Klucze wyłącznie z plików zależności i wersji narzędzi** (skrót lockfile'a, wersja przeglądarki testowej, wersja Rusta, suma kontrolna źródła słownika). Nigdy ze skrótu commita, numeru przebiegu ani daty: taki cache zapisuje się w każdym przebiegu, nigdy nie trafia i wypycha użyteczne wpisy (WAR-018).
- **Limit repo to 10 GB.** Powyżej GitHub usuwa najstarsze wpisy, a wpis nieużywany przez 7 dni znika sam. Cache kompilacji Rusta potrafi zająć setki megabajtów, więc jeden wpis na lockfile strażnika.
- **Cache, który nie przyspiesza** (przywrócenie trwa tyle co odtworzenie), usuwasz z workflow.
- **W porządkach** przeglądasz `gh cache list --sort size_in_bytes --order desc` i usuwasz wpisy martwe: stare klucze, gałęzie, których już nie ma (`gh cache delete <klucz>`).

## CI-05 Anulowanie zdezaktualizowanych przebiegów

Ustawienie `concurrency` z `cancel-in-progress: true` dla tej samej gałęzi: gdy wypchniesz nowy commit, przebieg dla poprzedniego zostaje przerwany.

## CI-06 Filtry ścieżek

Push zmieniający wyłącznie dokumentację **w ogóle nie uruchamia CI**: filtr `paths` w `ci.yml` pomija `docs/`, pliki `.md` w katalogu głównym, `LICENSE`, szablony zgłoszeń i grafiki README. Dokumentację sprawdza strażnik w haku przed każdym commitem, więc przebieg z samym strażnikiem niczego by nie dodał. Wyjątki, które uruchamiają pełne CI: KONCEPCJA (lista uprawnień strażnika), ZDARZENIA (`check:events`) i CHANGELOG (wersje, ST-21) (D-0065).

## CI-07 Czekanie na wynik

- Po pushu: `gh run watch <id> --exit-status`. Polecenie czeka na zakończenie przebiegu i zwraca błąd, jeśli coś się nie udało.
- **Czas czekania wykorzystujesz na pisanie raportu etapu** i zwiastuna. Kilka minut przestaje być martwym czasem.
- Gdy coś padnie: `gh run view <id> --log-failed` pokazuje logi tylko z kroków, które padły. Naprawiasz, commitujesz z identyfikatorem etapu i pushujesz ponownie.
- Etap nie jest ukończony, dopóki CI nie jest zielone. Jedyny wyjątek to wyczerpana pula minut (CI-14).
- **Jeden push na sesję, na samym końcu** (GT-04), a nie kilka w trakcie: każdy push to przebieg i minuty z puli. Commity etapu, skrzynki, zadań „przy okazji” i wierszy stopera idą razem, jednym pushem.

## CI-08 Wydanie i podpis

- **Osobny plik workflow** (`.github/workflows/release.yml`), uruchamiany wyłącznie przy tagu wersji (`v*`), na runnerze Linux.
- **Kroki:** pełna bramka i build, podpis przez Mozillę jako dodatek niepubliczny (`web-ext sign` z kanałem `unlisted`, ze źródłami dołączonymi do zgłoszenia), wydanie na GitHubie z plikiem `Yoink-X.Y.Z.xpi`, nowy wpis w `updates.json` z sumą SHA-256 pliku i publikacja Pages (RP-06, RP-07).
- **Klucze do podpisu** są w sekretach repo na GitHubie (`AMO_JWT_ISSUER`, `AMO_JWT_SECRET`), wkładane tam raz przez właściciela według instrukcji PA-04 w P01-K12. Nigdy nie trafiają do logów ani do plików repo; lokalnie żyją wyłącznie w `.env`.
- **Podpis bywa wolny:** automatyczny przegląd Mozilli zwykle trwa minuty, ale czasem dłużej. Zadanie podpisu ma własny, dłuższy limit czasu zapisany w DECYZJACH i jasny komunikat, gdy przegląd się przedłuża; nieudany podpis nie publikuje niczego (ani wydania, ani wpisu w `updates.json`).
- **Ten sam numer wersji nie przejdzie dwa razy:** poprawka nieudanego wydania to nowy numer (GT-09).

## CI-09 Bez pomiarów wydajności w CI

Runnery CI są współdzielone, a ich czasy skaczą z przebiegu na przebieg. Pomiary wydajności w CI są bezwartościowe i nie są wykonywane. Wydajność mierzysz lokalnie (`docs/ZASADY-WYDAJNOSC.md`).

## CI-10 Bezpieczeństwo akcji

- Oficjalne akcje GitHuba (`actions/...`) przypinasz do wersji głównej.
- Akcje zewnętrzne przypinasz do pełnego skrótu commita (SHA), a nie do tagu. Tag można przestawić na inny kod. W marcu 2025 roku zrobiono to z popularną akcją `tj-actions/changed-files`, która w tysiącach repozytoriów zaczęła wypisywać sekrety do logów.
- Workflow ma minimalne uprawnienia (`permissions:` ustawione jawnie).

## CI-11 Audyt zależności

- **Kiedy:** przy zamknięciu każdej kategorii, na starcie każdej pętli, w porządkach oraz w pierwszym etapie po przerwie dłuższej niż 30 dni od ostatniego audytu.
- **Jak:** skrypt `npm run audit`, który uruchamia `npm audit --omit=dev` (zależności trafiające do dodatku), a alarmy w narzędziach deweloperskich ocenia osobno. W porządkach także audyt strażnika w Ruście (`cargo audit`).
- `npm audit` słynie z szumu: większość alarmów dotyczy narzędzi deweloperskich, a nie kodu, który trafia do dodatku. Dlatego oceniasz każdy alarm, a nie reagujesz odruchowo.
- `npm audit fix` jest dozwolone. **`npm audit fix --force` jest zabronione**, bo potrafi bez pytania przeskoczyć na nowe wersje główne i rozsypać projekt.
- Przy audycie uruchamiasz też `npm outdated`, żeby wiedzieć, co się zmieniło w ekosystemie.
- **Aktualizacje:** wersje poprawkowe i pomniejsze sam, po sprawdzeniu, że wszystko działa. Wersje główne decydujesz sam, z wyjątkiem Svelte i TypeScriptu, które są zastrzeżone dla właściciela. Nigdy „przy okazji” w zwykłym etapie.
- W pierwszej kategorii włączasz w repo alerty Dependabota (przez `gh api`). Między audytami pilnują one zależności bez zużywania Twojej pracy. Jeśli brakuje uprawnień, raz wspominasz o tym w podsumowaniu kategorii i wracasz do tematu tylko na prośbę właściciela: to nie blokuje pracy.
- Wynik audytu trafia do podsumowania kategorii.

## CI-12 Pula minut

- **Repo publiczne (domyślne, RP-01) nie zużywa puli:** zwykłe runnery są w nim bezpłatne. Limity czasu z CI-02 obowiązują dalej, bo chodzi w nich też o czekanie na wynik, a `npm run ci:minutes` podaje wtedy liczby tylko informacyjnie. Reszta tej zasady dotyczy repo prywatnego.
- **Repo prywatne korzysta z puli minut konta właściciela:** 2000 minut miesięcznie w planie GitHub Free, **wspólnej dla wszystkich jego prywatnych repozytoriów**, odnawianej na początku miesiąca. Repo publiczne zwykłych runnerów nie liczy.
- **Przeliczniki:** Linux 1, Windows około 2, macOS około 10 (cennik GitHuba bywa zmieniany: przy zmianie runnera sprawdzasz aktualny). Każde zadanie liczy się osobno, zaokrąglone w górę do pełnej minuty (WAR-017).
- **Budżet projektu: 1000 minut miesięcznie**, czyli połowa puli. Właściciel ma wiele prywatnych projektów, ale intensywnie pracuje naraz nad jednym, najwyżej dwoma. Budżet to bezpiecznik, a nie cel: oszczędzasz zawsze, także daleko poniżej niego (WD-11). Liczby w skrypcie `scripts/ci-minutes.mjs` muszą się zgadzać z tymi.
- **Pomiar:** `npm run ci:minutes` sumuje zadania z bieżącego miesiąca dokładnie tak, jak liczy GitHub, i podaje prognozę na cały miesiąc oraz przebiegi dłuższe niż 8 minut. Uruchamiasz go przy zamknięciu kategorii i na każdym przystanku wydajności.
- **Prognoza powyżej budżetu** to pozycja twarda w `docs/DLUG.md` (obszar CI), spłacana na najbliższym przystanku: mniej zadań, lepsze filtry ścieżek i cache, mniej pushy z poprawkami. Prognoza powyżej całej puli konta: naprawiasz od razu, w bieżącym etapie, i zostawiasz jedną linię informacji w „Sprawach właściciela”.
- **Na co dzień:** bramka lokalna przed pushem (żeby CI nie padało na rzeczach, które da się złapać lokalnie), jeden push na sesję (CI-07), push samej dokumentacji bez CI (CI-06). PR-y pomocników też zużywają pulę.

## CI-13 Artefakty

- **Tylko przy porażce** (`if: failure()`), np. raporty i zrzuty z testów w przeglądarce, zawsze z `retention-days: 3`. Wyjątek: plik `.xpi` z workflow wydania trafia do wydania na GitHubie, a nie do artefaktów.
- Artefakty zajmują miejsce w puli konta (500 MB w planie GitHub Free), wspólnej dla prywatnych repozytoriów. **Usunięcie artefaktu zwalnia miejsce, ale nie cofa zużycia już naliczonego**, bo GitHub liczy, ile czasu dane leżały. Dlatego krótki czas życia ustawiasz od razu przy wysyłaniu, a nie sprzątasz później.
- W porządkach usuwasz artefakty, które przetrwały (`gh api` na `repos/{owner}/{repo}/actions/artifacts`).

## CI-14 Gdy pula się skończy

- **Objaw:** zadania nie startują, a przebieg kończy się od razu z komunikatem o płatnościach albo limicie wydatków (WAR-019).
- **Nie stoisz:** to, co robi CI (strażnik i wszystkie kroki zadania `ci`), uruchamiasz lokalnie przez ogranicznik obciążenia. Etap kończysz z adnotacją „CI lokalnie: pula wyczerpana” w raporcie i jedną linią informacji w „Sprawach właściciela”. To nie jest zadanie dla właściciela: pula odnawia się z początkiem miesiąca, a pierwszy push po odnowieniu sprawdza w CI wszystko, co zostało zrobione lokalnie.
- **Ustawień płatności, limitów wydatków ani planu konta nie ruszasz.** To decyzje właściciela.
