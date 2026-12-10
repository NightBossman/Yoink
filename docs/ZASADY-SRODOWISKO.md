# Zasady: środowisko pracy

Identyfikatory `SR-NN` pozwalają opisom etapów wskazywać konkretne punkty. Czytasz wskazane punkty, a cały plik tylko wtedy, gdy etap dotyczy środowiska.

## Komputer właściciela

| Element | Wartość |
|---|---|
| System | Windows 10, Windows PowerShell 5.1 |
| Procesor | Intel i5-4670 (Haswell, 4 rdzenie, 4 wątki), słabsze ogniwo |
| Karta graficzna | Radeon RX 5700 XT 8 GB, mocne ogniwo |
| Pamięć | 16 GB RAM |
| Dyski | Samsung 860 EVO SATA SSD (repo i wszystko robocze) + 2 TB HDD |
| Monitor | 1920×1080, 60 Hz |

Właściciel rzadko zostawia komputer bezczynny. Kiedy pracujesz, on często gra, ogląda albo pisze. Twoja praca ma mu nie przeszkadzać.

## SR-01 Rozpoznanie terenu

Na początku każdej sesji sprawdź obciążenie komputera:

```powershell
Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 Name, CPU, @{n='RAM_MB';e={[int]($_.WorkingSet64/1MB)}}
(Get-Counter '\GPU Engine(*engtype_3D)\Utilization Percentage').CounterSamples | Measure-Object CookedValue -Sum
```

**Najpierw odróżniasz obciążenie właściciela od własnego.** Procesy Node, przeglądarki testowe (w tym Firefox z tymczasowym profilem) i kompilatory z poprzednich sesji, z linią poleceń wskazującą na folder projektu (`Get-CimInstance Win32_Process | Select-Object ProcessId, Name, CommandLine`), to Twoje osierocone procesy: zamykasz je (SR-07), a nie traktujesz jak pracy właściciela (WAR-020).

Jeśli działa gra, odtwarzacz wideo albo inny ciężki program, przestawiasz ogranicznik obciążenia na tryb oszczędny na całą sesję: `node scripts/load-limiter.mjs --mode gentle`. W przeciwnym razie ustawiasz `--mode auto`, bo tryb z poprzedniej sesji mógł zostać. W raporcie etapu odnotowujesz jednym zdaniem, w jakim trybie pracowałeś.

## SR-02 Obniżony priorytet

Obniżony priorytet powłoki ustawiony raz na starcie sesji nie wystarcza: w wielu środowiskach agentów każde polecenie uruchamia się w nowej powłoce, więc ustawienie znika razem z pierwszym poleceniem. Dlatego priorytet i limit rdzeni nadaje każdemu ciężkiemu poleceniu osobno ogranicznik obciążenia (SR-13). W Windowsie proces uruchomiony z procesu o priorytecie „poniżej normalnego” dziedziczy ten priorytet, więc obejmuje on też wszystko, co polecenie samo uruchomi: Vitest, kompilator Rusta, Firefoksa testowego.

## SR-03 Tryb oszczędny

Gdy komputer jest obciążony (SR-01), ogranicznik pracuje w trybie oszczędnym (SR-13), a dodatkowo:

- **żadnych pomiarów wydajności**: pomiar pod obciążeniem jest bezwartościowy, więc odkładasz go albo wyraźnie oznaczasz w raporcie jako do powtórzenia,
- ciężkie testy w przeglądarce z interfejsem graficznym ograniczasz do niezbędnych.

## SR-04 PowerShell 5.1

Windows PowerShell 5.1 nie jest bashem. Typowe pułapki:

- **Brak `&&` i `||`.** Pojawiły się dopiero w PowerShellu 7. Łączysz polecenia przez `;` albo sprawdzasz `$?`.
- **`rm -rf` nie działa.** `rm` to alias `Remove-Item` z innymi parametrami. Do tego usuwanie i tak podlega SR-09.
- **`curl` to alias `Invoke-WebRequest`** i zachowuje się zupełnie inaczej niż prawdziwy curl.
- **Zmienne środowiskowe** ustawiasz przez `$env:NAZWA = 'wartość'`, a nie przez `export`.

## SR-05 Kodowanie plików

Wszystkie pliki tekstowe w repo mają kodowanie **UTF-8 bez BOM** i końce linii **LF**. PowerShell 5.1 ma fatalne domyślne kodowania:

- `>`, `>>` i `Out-File` zapisują w UTF-16 z BOM,
- `Set-Content` i `Add-Content` zapisują w systemowej stronie kodowej (na polskim Windowsie to Windows-1250),
- `-Encoding UTF8` zapisuje UTF-8 **z** BOM,
- `Get-Content` bez podanego kodowania czyta pliki bez BOM jako Windows-1250, więc „ą” zamienia się w krzaki.

Dlatego:

- **nigdy nie zapisujesz plików z polskimi znakami przez powłokę**: ani przez `>`, `Out-File`, `Set-Content`, ani przez here-string. Używasz narzędzi edycji plików swojego środowiska albo skryptów Node,
- jeśli PowerShell naprawdę musi zapisać plik, robisz to jawnie: `[System.IO.File]::WriteAllText($sciezka, $tekst, (New-Object System.Text.UTF8Encoding $false))`,
- czytasz z jawnym kodowaniem: `Get-Content -Encoding UTF8`,
- **skrypty projektu piszesz w `.mjs` (Node), nigdy w `.ps1`**: PowerShell 5.1 czyta skrypt bez BOM w stronie kodowej systemu i rozsypuje w nim polskie znaki.

Plik z BOM potrafi zepsuć więcej, niż się wydaje. JSON z BOM wczytany w Node rzuca błąd parsowania na pierwszym znaku. `.editorconfig` i `.gitattributes` w repo ustalają kodowanie i końce linii, a strażnik repo (ST-17) wyłapuje każde naruszenie przed commitem.

## SR-06 Ścieżki

- Programom Windowsa przekazujesz ścieżki windowsowe albo względne wobec repo, **nigdy ścieżki w stylu uniksowym** (`/c/Users/...`). Program, który ich nie rozumie, potraktuje początkowy ukośnik jako katalog główny bieżącego dysku i utworzy folder `C:\c\...`.
- W repo nie ma ścieżek bezwzględnych z dysku właściciela, także w dokumentacji, zrzutach i wynikach testów (ST-22).

## SR-07 Porty

| Kto | Porty |
|---|---|
| Właściciel | **5173**, wyłącznie: jego serwer deweloperski. Nie używasz go, nie zamykasz procesu, który go zajmuje, i nie łączysz się z nim w testach. |
| Właściciel | **4173**: domyślny port podglądu buildu w Vite. Traktujesz go jak 5173. |
| Kierownik | od **5174** w górę: pierwszy serwer na 5174, następny na 5175 i tak dalej |
| Pomocnik GPT | 5190–5194 |
| Pomocnik Gemini | 5195–5199 |

- **Port wybierasz sam, po kolei w górę.** Zaczynasz od 5174; jeśli jest zajęty (Twój wcześniejszy serwer albo inny proces), bierzesz kolejny: 5175, 5176… Z tej kolejki dostaje port każdy Twój serwer, także podgląd builda (`vite preview`, który sam z siebie chce 4173), serwer deweloperski narzędzia budowania dodatku (które samo z siebie chce własnego, domyślnego portu) i serwer testów. Zajętość sprawdzasz np. `Get-NetTCPConnection -State Listen -LocalPort 5174 -ErrorAction SilentlyContinue`: pusty wynik oznacza wolny port.
- **Zawsze z flagą `--strictPort`.** Bez niej Vite przy zajętym porcie po cichu przeskakuje na następny, a wtedy nie wiesz, gdzie naprawdę stoi serwer. Kolejność w górę realizujesz Ty, wybierając port jawnie, a nie Vite na ślepo.
- **Wiesz, które serwery są Twoje.** Port i proces każdego serwera, który uruchomisz, zapisujesz w brudnopisie sesji, bo zamykasz wyłącznie to, co sam uruchomiłeś.
- **Pomocnicy mają osobne zakresy**, żeby po samym porcie było widać, czyj jest serwer, i żeby nigdy nie konkurowali z kierownikiem o ten sam port. W praktyce kierownik nigdy nie dojdzie do 5190: to szesnaście serwerów naraz.
- W konfiguracji testów port przekazujesz zmienną środowiskową, a nie wpisujesz na sztywno. Opcja ponownego użycia działającego serwera nie może nigdy trafić na 5173, bo testy odpaliłyby się na serwerze właściciela.
- Na koniec etapu zamykasz wszystkie swoje serwery. Osierocone procesy Node potrafią tygodniami blokować porty i pamięć.

## SR-08 Przeglądarki

- **Firefox Beta** (silnik Gecko) to główna przeglądarka właściciela i jedyny cel Yoinka. Inne przeglądarki nie są obsługiwane.
- **Firefox Beta bywa sam źródłem przejściowych błędów.** Gdy coś działa dziwnie tylko w nim, najpierw ustalasz, czy to błąd dodatku, czy wersji Beta: porównujesz z wydaniem stabilnym Firefoksa.
- **Profilu Firefoksa właściciela nie dotykasz nigdy:** jest w nim jego magazyn wycinków, czyli baza dodatku. Każdy Twój Firefox działa na osobnym, tymczasowym profilu, który po etapie znika (AGENTS, „Cudze terytorium”).
- **Dodatek w Firefoksie testujesz dwojako:** strony dodatku (magazyn, ustawienia, okienko) jako zwykłe strony z atrapą interfejsu `browser.*`, szybko i w dowolnej liczbie, a całość (menu kontekstowe, skrypt na stronie, podświetlanie) w prawdziwym Firefoksie z dodatkiem wczytanym tymczasowo. Narzędzie do tej drugiej części wybierasz w P01-K01 i zapisujesz w DECYZJACH; musi działać lokalnie na Windowsie i w CI na Linuksie (TE-10).
- **Do ręcznego podglądu** służy `web-ext run`, który uruchamia Firefoksa z tymczasowym profilem i przeładowuje dodatek przy zmianach.
- **Wbudowana przeglądarka Twojego środowiska** (jeśli ją masz) nadaje się do szybkich sprawdzeń stron dodatku jako zwykłych stron. Nie zastępuje Firefoksa.
- **Zanim cokolwiek pobierzesz, sprawdź, co już jest na dysku.** Przeglądarki testowe trzymasz w jednym miejscu i używasz tej samej wersji w kolejnych sesjach. Gdy pobranie nowej jest konieczne, starą usuwasz.

## SR-09 Dysk

- **Budżet 5 GB** na wszystko, co praca wytwarza poza wersjonowanym kodem: folder kompilacji strażnika, buildy, cache narzędzi, źródło słownika odmian i słownik skompilowany, pliki tymczasowe, przeglądarki testowe, tymczasowe profile Firefoksa. Na koniec każdego etapu sprawdzasz ślad na dysku i podajesz go w raporcie jedną linijką.
- **Folder kompilacji Rusta** (`tools/repo-guard/target`) potrafi urosnąć do setek megabajtów. Powyżej limitu uruchamiasz `cargo clean`, ale nigdy w trakcie pomiaru.
- **Tymczasowe profile Firefoksa** usuwasz po etapie; każdy potrafi zająć dziesiątki megabajtów.
- **Repo, `node_modules`, foldery kompilacji i cache zawsze na SSD.** Nigdy nie przenosisz ich na HDD, żeby zaoszczędzić miejsce. Od tego jest budżet i sprzątanie.
- **Cache projektu** trzymasz w repo, w folderze `.cache/` objętym `.gitignore`, łącznie ze źródłem słownika odmian. Poza repo trafia tylko to, co narzędzia trzymają tam domyślnie. Nigdy nie tworzysz własnych folderów w katalogu głównym dysku ani w profilu użytkownika.
- **Pliki tymczasowe**, które utworzysz w `%TEMP%`, usuwasz przed końcem sesji.
- **Usuwanie czegokolwiek spoza zawartości śledzonej przez gita idzie do Kosza**, a nie trwale. `Remove-Item` usuwa z pominięciem Kosza, więc używasz:

  ```powershell
  Add-Type -AssemblyName Microsoft.VisualBasic
  [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($plik, 'OnlyErrorDialogs', 'SendToRecycleBin')
  [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($folder, 'OnlyErrorDialogs', 'SendToRecycleBin')
  ```

  albo pakietu `trash` z npm. Wyjątek: foldery w pełni odtwarzalne jednym poleceniem (`node_modules`, `dist`, foldery kompilacji, cache narzędzi, tymczasowe profile testowe) możesz czyścić ich własnymi poleceniami.

## SR-10 Bezpieczeństwo systemu

Nigdy nie zmieniasz ustawień zabezpieczeń systemu: Windows Defendera, zapory, uprawnień, polityk. Jeśli coś takiego byłoby pomocne (np. wykluczenie folderu projektów ze skanowania przyspieszyłoby instalację pakietów), możesz raz zwrócić na to uwagę w podsumowaniu etapu, jako propozycję, a nie zadanie. Decyzja należy wyłącznie do właściciela; jeśli zechce to zrobić, dostaje instrukcję według PA-04. Nie wracasz do tematu.

## SR-11 GitHub CLI

Z GitHubem pracujesz wyłącznie przez `gh`. Na początku sesji sprawdzasz `gh auth status`. **Komunikat o braku zalogowania albo nieważnym tokenie nie dowodzi, że token jest zły**: zwykle to piaskownica agenta odcina sieć albo magazyn haseł. Zanim cokolwiek ogłosisz, przechodzisz rozróżnienie z WAR-016. Prawdziwy brak zalogowania nie blokuje pracy lokalnej, ale blokuje push i obsługę PR-ów: wpisujesz go do „Spraw właściciela” razem z instrukcją logowania według PA-04 (logowania na konto właściciela nie zrobisz za niego) i pracujesz dalej.

## SR-12 Telefon

Nie dotyczy: Yoink nie ma profilu mobilnego (KONCEPCJA, „Platformy”).

## SR-13 Ogranicznik obciążenia

Procesor właściciela ma cztery rdzenie i bywa, że polecenie agenta zajmuje je wszystkie, a wtedy właściciel nie może nic robić. Dlatego **każde ciężkie polecenie przechodzi przez `scripts/load-limiter.mjs`**: testy, buildy, bramki `check` i `check:category`, testy w Firefoksie, budowanie słownika odmian, kompilacja Rusta. W `package.json` te skrypty npm są zbudowane tak, żeby wywoływały ogranicznik same (np. `"test": "node scripts/load-limiter.mjs vitest run"`), więc limit nie zależy od tego, czy o nim pamiętasz.

**Co robi:** zanim uruchomi polecenie, nadaje sobie priorytet „poniżej normalnego” i przypisanie do części rdzeni. Windows przekazuje oba ustawienia każdemu procesowi potomnemu, więc obejmują całe drzewo procesów polecenia. Do tego ustawia zmienne `LIMIT_CORES` i `CARGO_BUILD_JOBS`: konfiguracja Vitest bierze z `LIMIT_CORES` liczbę procesów (`maxWorkers`), a testy w przeglądarce liczbę równoległych przeglądarek.

| Tryb | Kiedy | Rdzenie (z 4) | Obciążenie najwyżej |
|---|---|---|---|
| oszczędny | właściciel używał myszy lub klawiatury w ciągu ostatnich 10 minut, tryb wymuszony (`--mode gentle`) albo wynik sprawdzenia nieznany | 2 | ok. 50% |
| pełny | właściciel nie ruszał komputera od ponad 10 minut | 3 | ok. 75%, jeden rdzeń zawsze wolny |
| pomiar | tylko pomiary wydajności na nieobciążonym komputerze (WD-09), jawnie: `--measure` przed poleceniem | 4 | bez limitu, zwykły priorytet |

- **Tryb wybiera się sam** przy każdym poleceniu, na podstawie ostatniej aktywności właściciela (odczyt z systemu). Wymuszenie trybu oszczędnego na całą sesję: `node scripts/load-limiter.mjs --mode gentle`, powrót: `--mode auto` (SR-01).
- **Pomiar nigdy nie jest trybem trwałym**: `--measure` dotyczy jednego polecenia i nie zostaje zapamiętany.
- **W CI ogranicznik niczego nie ogranicza**: maszyna CI jest tylko dla projektu, a limit 10 minut na zadanie wymaga pełnej mocy.
- **Jedno ciężkie polecenie naraz.** Ogranicznik pilnuje kolejki: kolejne ciężkie polecenie czeka, aż poprzednie się skończy, i wypisuje, na co czeka. Nie uruchamiasz ciężkich poleceń w tle obok innych i nie dzielisz pracy tak, żeby testy, build i kompilacja szły równolegle; dotyczy to też podwykonawców (PA-08). Polecenie uruchomione wewnątrz innego ograniczonego polecenia (np. testy w bramce `npm run check`) nie czeka w kolejce, bo dziedziczy limity rodzica. Czekanie dłuższe niż 30 minut kończy się błędem: to znak zapomnianego procesu, a nie długiego polecenia.
- **Ciężkie polecenia z pominięciem ogranicznika są zakazane**, także bezpośrednie wywołania typu `npx vitest` albo `cargo build`. Zawsze przez skrypty npm.
- **Żadnych trybów obserwacji**: `vitest` bez `run` w terminalu startuje tryb obserwacji, który zostaje w tle i mieli procesor przy każdej zmianie pliku, tak samo `--watch` w innych narzędziach (WAR-015). Zawsze jednorazowe przebiegi: `vitest run`.
- **Na koniec etapu sprawdzasz własne procesy**: osierocone procesy Node, przeglądarki testowe, kompilatory. Zamykasz to, co uruchomiłeś i co zostało (SR-07).
- **Sprawdzenie w P01-K01:** polecenie uruchomione przez ogranicznik w trybie oszczędnym ma maskę rdzeni `3` i priorytet `BelowNormal`, a jego procesy potomne tak samo (`Get-Process … | Select-Object Name, PriorityClass, ProcessorAffinity`). Ogranicznik powstał poza Windowsem i ta część była sprawdzana dopiero na komputerze właściciela.
