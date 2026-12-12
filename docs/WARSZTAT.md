# WARSZTAT

Pułapki procesu produkcji: narzędzia, środowisko, piaskownica agenta, git, GitHub, CI, podpis Mozilli, testy jako narzędzie. Wszystko, co nie zależy od tego, co robi dodatek, i powtarza się niezależnie od projektu i od modelu, który pracuje. Pułapki kodu dodatku są w `HACZYKI.md`. Ten plik piszą agenci dla agentów: ma się szybko przeszukiwać, nie musi być ładny.

**Kiedy czytasz:** zanim postawisz diagnozę dziwnego zachowania narzędzia, polecenia albo usługi. Przeszukujesz plik po nazwie narzędzia i po charakterystycznym fragmencie komunikatu (`Select-String`, `rg`); całości nie czytasz.

**Kiedy piszesz:** od razu, gdy pułapkę rozpoznasz, a nie na koniec etapu: w trakcie pamiętasz szczegóły, które godzinę później się zacierają. Także wtedy, gdy problemu nie rozwiązałeś: wpis „otwarte” z tym, co już sprawdziłeś, oszczędza następnej sesji tej samej drogi. Kto rozwiąże pułapkę otwartą, aktualizuje jej wpis. Pomocnicy zgłaszają swoje odkrycia w `DO-KIEROWNIKA.md` pod nagłówkiem „Do warsztatu”, a kierownik przenosi je tutaj (PM-06).

**Format.** Nowy wpis na końcu, z kolejnym numerem `WAR-NNN`; pola, których nie ma czym wypełnić, pomijasz:

```
## WAR-NNN [narzędzie albo obszar] Objaw w kilku słowach
- **Komunikat:** dosłowny, charakterystyczny fragment błędu, po którym da się wyszukać wpis.
- **Mylący trop:** co komunikat sugeruje, a co nie jest prawdą.
- **Przyczyna:** prawdziwa przyczyna, jeśli jest znana.
- **Rozwiązanie:** co zadziałało, z poleceniem. Albo **Obejście:**, gdy przyczyna zostaje.
- **Nie działa:** próby, które zawiodły, żeby nikt ich nie powtarzał.
- **Stan:** rozwiązane | obejście | otwarte · **Dotyczy:** wszystkich agentów | Claude Code | Codex | Gemini CLI · **Ogólne:** tak | nie · **Odkryto:** PXX-KYY-EZZ albo data, kto
```

„Ogólne: tak” znaczy, że pułapka nie zależy od tego projektu (PowerShell, `gh`, GitHub Actions, piaskownica, dodatki do Firefoksa). Takie wpisy przydają się w każdym następnym projekcie właściciela. Numery się nie zmieniają; zdublowany wpis zamienia się w odsyłacz do drugiego. Porządki scalają duplikaty i aktualizują stany (PO-02).

Wpisy WAR-001 do WAR-037 są znane z góry. Wpisy do WAR-021 to pułapki z poprzednich projektów właściciela; od WAR-022 to pułapki dodatków do Firefoksa i podpisu Mozilli, ogólne dla każdego jego dodatku. Wszystkie dotyczą wszystkich agentów i są rozwiązane, chyba że wpis mówi inaczej. Wpisy z „Odkryto: planowanie Yoinka” pochodzą z dokumentacji narzędzi i ze zgłoszeń błędów, a nie z własnej porażki, więc pierwszy etap, który ich dotknie, potwierdza je albo poprawia. Kolejne dopisujesz Ty.

---

## WAR-001 [środowisko] Polskie znaki zamieniają się w krzaki
- **Objaw:** „ą” w pliku wygląda jak „Ä…”, JSON nie parsuje się na pierwszym znaku, plik ma dwa razy większy rozmiar niż powinien.
- **Przyczyna:** zapis przez PowerShell 5.1 (`>`, `Out-File`, `Set-Content`, here-string) w UTF-16, Windows-1250 albo UTF-8 z BOM.
- **Rozwiązanie:** pliki zapisujesz narzędziem edycji albo skryptem Node, nigdy przez powłokę. Zasada: SR-05. Strażnik: ST-17.


## WAR-002 [środowisko] Polecenie z bash nie działa w PowerShellu
- **Objaw:** błąd składni przy `&&`, dziwne działanie `rm -rf` albo `curl`.
- **Przyczyna:** Windows PowerShell 5.1 nie zna `&&` i `||`; `rm` i `curl` to aliasy innych poleceń.
- **Rozwiązanie:** łączenie przez `;` albo `$?`. Zasada: SR-04.


## WAR-003 [środowisko] W katalogu głównym dysku pojawił się folder `c`
- **Objaw:** folder `C:\c\...` z kopią części ścieżki.
- **Przyczyna:** ścieżka w stylu uniksowym (`/c/Users/...`) przekazana programowi Windowsa.
- **Rozwiązanie:** tylko ścieżki windowsowe albo względne wobec repo. Zasada: SR-06.


## WAR-004 [środowisko] Na porcie 5173 widać nie ten projekt, co trzeba
- **Objaw:** właściciel otwiera swój serwer i widzi eksperymenty agenta albo testy trafiają w stan właściciela.
- **Przyczyna:** Vite bez `--strictPort` po cichu przechodzi na następny wolny port; Playwright ponownie używa działającego serwera.
- **Rozwiązanie:** 5173 tylko dla właściciela; Ty zaczynasz od 5174 i bierzesz kolejne w górę, zawsze jawnie i z `--strictPort`, a Playwright wskazuje Twój port. Zasada: SR-07.


## WAR-005 [wydajność] Pomiar malowania w testach nie zgadza się z dodatkiem
- **Objaw:** czas klatki w teście bez okna wygląda fatalnie albo podejrzanie dobrze.
- **Przyczyna:** Firefox bez okna maluje programowo, bez karty graficznej; to samo dotyczy runnerów CI.
- **Rozwiązanie:** w bramce etapu mierzysz tylko skrypt, style i układ; malowanie i pełny czas klatki w przeglądarce z oknem, przy zamknięciu kategorii. Zasady: WD-09, CI-09.


## WAR-006 [testy] Playwright nie wczytuje dodatku do Firefoksa
- **Objaw:** test z dodatkiem w Playwrighcie z Firefoksem nie widzi menu, tła ani skryptów dodatku; opcje wczytywania rozszerzeń z poradników nic nie robią albo zgłaszają błąd.
- **Mylący trop:** „trzeba dobrać opcje uruchomienia”: poradniki z wczytywaniem rozszerzeń dotyczą Chromium.
- **Przyczyna:** Playwright wczytuje rozszerzenia wyłącznie w Chromium. Jego Firefox to w dodatku osobna, łatana kompilacja, a nie Firefox Beta: ma własny numer wersji i bywa w tyle.
- **Rozwiązanie:** dwa poziomy z TE-10: strony dodatku jako zwykłe strony w Playwrighcie, całość z dodatkiem w prawdziwym Firefoksie narzędziem wybranym w P01-K01. To, czego Firefox Playwrighta może jeszcze nie mieć, sprawdzasz na drugim poziomie; jego wersję podaje `browser.version()`.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka


## WAR-007 [Svelte] Po `git stash` style przestały działać
- **Objaw:** po odłożeniu zmian przy działającym serwerze Vite brakuje stylów komponentów.
- **Przyczyna:** Vite gubi wirtualne moduły CSS Svelte, gdy pliki zmieniają się pod działającym serwerem.
- **Rozwiązanie:** porównanie z kodem sprzed zmian tylko na świeżo uruchomionym serwerze.


## WAR-008 [GitHub] Napis w banerze innym krojem niż w dodatku
- **Objaw:** baner albo grafika SVG w README pokazuje tekst zwykłym, systemowym krojem.
- **Przyczyna:** GitHub wyświetla SVG jako obraz, w którym nie ładują się zewnętrzne fonty.
- **Rozwiązanie:** do README trafiają grafiki wyrenderowane z fontami dodatku (PNG albo WebP), a SVG zostaje jako źródło. Zasada: WG-14.


## WAR-009 [przeglądarki] Pod adresem localhost widać inny projekt albo starą wersję
- **Objaw:** serwer deweloperski działa, a przeglądarka pokazuje inny projekt albo wersję sprzed zmian, nawet po odświeżeniu.
- **Przyczyna:** service worker jest przypisany do adresu, a nie do projektu. Ten zarejestrowany kiedyś przez inny projekt właściciela z trybem offline (jego gry go mają) na tym samym porcie przechwytuje każdy projekt uruchomiony pod tym adresem, a porty powtarzają się we wszystkich projektach: 5173 u właściciela, 5174 i kolejne u agentów. Yoink nie ma service workera, ale porty dzieli z resztą.
- **Rozwiązanie:** wyrejestrowanie service workera w przeglądarce (Firefox: `about:serviceworkers`). Przeglądarka testowa zawsze w świeżym kontekście. Przeglądarki właściciela nie dotykasz: jeśli ten objaw trafi jego, dostaje instrukcję według PA-04.


## WAR-010 [git] Pliki w repo mają końce linii CRLF mimo `.gitattributes`
- **Objaw:** `git ls-files --eol` pokazuje `i/crlf` dla plików z pierwszego commita.
- **Przyczyna:** `.gitattributes` działa na pliki dodawane po nim; pliki dodane wcześniej zostały zapisane w repo tak, jak były.
- **Rozwiązanie:** w nowym repo najpierw `.gitattributes` i `.editorconfig`, dopiero potem pierwsze `git add`. Odkryto w Grimdark: M42.


## WAR-011 [lint] Zakaz `Math.random` w ESLincie nie działa
- **Objaw:** reguła zakazująca `Math.random` przepuszcza jego wywołania.
- **Przyczyna:** `no-restricted-globals` zakazuje zmiennych globalnych, a `random` to właściwość obiektu `Math`.
- **Rozwiązanie:** `no-restricted-properties` z obiektem `Math` i właściwością `random`. Każdy zakaz ma fragment negatywny w `tests/lint-fixtures/` (TE-13), więc taki błąd wychodzi od razu. Ta sama pułapka czyha na każdy zakaz właściwości, np. `indexedDB` poza warstwą danych (HAK-047) czy `fetch` poza wczytywaniem słownika.


## WAR-012 [narzędzia] Sprawdzenie typów przechodzi, a komponenty mają błędy
- **Objaw:** `tsc` nie zgłasza błędów, a w plikach `.svelte` są błędy typów.
- **Przyczyna:** `tsc` nie rozumie plików `.svelte`.
- **Rozwiązanie:** sprawdzeniem typów w projekcie jest `svelte-check`, nie samo `tsc`.


## WAR-013 [git] Hak przed commitem nie działa na Linuksie albo w WSL
- **Objaw:** w Windowsie strażnik uruchamia się przy commicie, a w WSL, na Linuksie albo w świeżym klonie commit przechodzi bez niego.
- **Przyczyna:** plik haka nie ma w repo bitu wykonywalności. Git for Windows uznaje hak za wykonywalny po samym shebangu, inne systemy nie.
- **Rozwiązanie:** `git update-index --chmod=+x .githooks/pre-commit` i commit; bit zostaje wtedy zapisany w repo i trafia do każdego klonu.


## WAR-014 [środowisko] Komputer przestaje odpowiadać, gdy agent pracuje
- **Objaw:** w trakcie testów, buildu albo kompilacji obciążenie procesora skacze do 80–100%, a właściciel nie może nic robić.
- **Przyczyna:** narzędzia domyślnie biorą wszystkie rdzenie (Vitest, Playwright, Cargo), a priorytet powłoki ustawiony raz na starcie sesji nie przenosi się na kolejne polecenia.
- **Rozwiązanie:** każde ciężkie polecenie przez ogranicznik obciążenia, który nadaje priorytet i limit rdzeni całemu drzewu procesów. Zasada: SR-13. Kompilacja słownika odmian (P01-K07) to też ciężkie polecenie.


## WAR-015 [testy] Po zakończeniu pracy coś dalej mieli procesor
- **Objaw:** etap skończony, a w tle wciąż pracują procesy Node albo przeglądarki testowe.
- **Przyczyna:** `vitest` bez `run` w terminalu startuje tryb obserwacji i czeka na zmiany plików; podobnie każde narzędzie z `--watch`, zapomniane serwery deweloperskie i `web-ext run`, który trzyma Firefoksa i czeka na zmiany.
- **Rozwiązanie:** zawsze jednorazowe przebiegi (`vitest run`), zamykanie własnych procesów na koniec etapu. Zasady: SR-07, SR-13.

## WAR-016 [gh] „Niezalogowany” albo „token nieważny”, choć token jest w porządku
- **Komunikat:** np. `You are not logged into any GitHub hosts`, `The token in keyring is invalid`, `HTTP 401`, `error connecting to api.github.com`.
- **Mylący trop:** wygasły albo cofnięty token, czyli sprawa dla właściciela. Zdarza się to Claude, GPT i Gemini, więc to nie cecha modelu, tylko mechanika pracy w piaskownicy.
- **Przyczyna:** zwykle środowisko, nie token: piaskownica agenta blokuje sieć, przepuszcza ją przez pośrednika albo nie daje dostępu do systemowego magazynu haseł, w którym `gh` trzyma token. `gh` zgłasza nieudane sprawdzenie jako problem z logowaniem.
- **Rozwiązanie:** zanim cokolwiek ogłosisz, rozróżniasz trzy przypadki:
  1. sieć: `node -e "fetch('https://api.github.com/zen').then(r => console.log(r.status)).catch(e => console.log('brak sieci:', e.cause?.code ?? e.message))"`; brak sieci albo kod 403 lub 407 od pośrednika znaczy piaskownicę,
  2. magazyn haseł: `gh auth token` nie wypisuje tokenu, a sieć działa: też piaskownica,
  3. sieć działa, token jest odczytywany, a `gh api user` zwraca 401: dopiero wtedy token jest naprawdę zły i trafia do „Spraw właściciela” z instrukcją logowania (SR-11, PA-04).
  W przypadkach 1 i 2 uruchamiasz polecenie poza piaskownicą albo z dostępem do sieci, tak jak przewiduje Twoje środowisko.
- **Nie działa:** ponawianie tego samego polecenia w piaskownicy. **Nigdy** `gh auth logout`: wylogowuje właściciela naprawdę.
- **Stan:** obejście.

## WAR-017 [CI] Minuty z puli topnieją szybciej, niż wynika z czasu przebiegów
- **Objaw:** przebieg trwa trzy minuty, a z puli konta schodzi pięć albo więcej.
- **Przyczyna:** GitHub zaokrągla każde zadanie osobno w górę do pełnej minuty, a każde zadanie od nowa pobiera repo i instaluje zależności. Runnery Windows zużywają pulę mniej więcej dwa razy szybciej, macOS mniej więcej dziesięć razy.
- **Rozwiązanie:** jedno zadanie zamiast kilku (CI-03), Windows tylko tam, gdzie konieczny (CI-08), pomiar przez `npm run ci:minutes` (CI-12). Repo Yoinka jest publiczne, więc zwykłe runnery puli nie zużywają (CI-12); wpis znów ma znaczenie przy repo prywatnym.

## WAR-018 [CI] Cache nie przyspiesza albo wypycha inne wpisy
- **Komunikat:** `Cache not found for input keys` w każdym przebiegu; w `gh cache list` dziesiątki niemal identycznych wpisów.
- **Przyczyna:** klucz zawiera skrót commita, numer przebiegu albo datę, więc każdy przebieg zapisuje nowy wpis i żaden nie trafia. Repo ma 10 GB na cache, a GitHub utrzymuje limit, usuwając najstarsze wpisy, także te użyteczne.
- **Rozwiązanie:** klucze wyłącznie z plików zależności i wersji narzędzi (CI-04); zbędne wpisy usuwasz przez `gh cache delete <klucz>`. Źródło słownika PoliMorf w cache ma klucz z jego sumy kontrolnej zapisanej w repo.

## WAR-019 [CI] Zadania nie startują, przebieg kończy się od razu
- **Komunikat:** `The job was not started because…` z wzmianką o płatnościach albo limicie wydatków (spending limit).
- **Przyczyna:** wyczerpana miesięczna pula minut konta, wspólna dla wszystkich prywatnych repozytoriów właściciela. Repo publiczne trafia to tylko przy płatnych runnerach albo po zmianie widoczności.
- **Rozwiązanie:** CI-14: to, co robi CI, uruchamiasz lokalnie i pracujesz dalej. Ustawień płatności nie ruszasz.

## WAR-020 [obciążenie] Agent skarży się na obciążenie, które sam wywołał
- **Objaw:** w trakcie pracy agent stwierdza, że komputer jest mocno obciążony, przechodzi w tryb oszczędny albo zgłasza właścicielowi, że coś zajmuje procesor.
- **Mylący trop:** „właściciel czegoś używa” albo „komputer jest za słaby”.
- **Przyczyna:** obciążenie pochodzi od agenta: kilka ciężkich poleceń naraz (testy obok buildu, polecenie w tle, równolegli podwykonawcy) albo procesy osierocone po wcześniejszych sesjach.
- **Rozwiązanie:** jedno ciężkie polecenie naraz, czego pilnuje kolejka ogranicznika (SR-13); przy sprawdzaniu obciążenia najpierw rozpoznanie własnych procesów po linii poleceń wskazującej na folder projektu i zamknięcie osieroconych (SR-01, SR-07).

## WAR-021 [git] Push odrzucony z powodu prywatnego adresu e-mail
- **Komunikat:** `GH007: Your push would publish a private email address`.
- **Mylący trop:** brak uprawnień do repo, zły token albo ochrona gałęzi.
- **Przyczyna:** ostatni commit ma jako autora prawdziwy adres właściciela, a konto ma włączoną blokadę pushy, które go ujawniają. Zdarza się w repo, w którym tożsamość gita ustawiono przed przejściem na adres zastępczy, albo gdy brakuje konfiguracji w repo i git bierze globalną.
- **Rozwiązanie:** `git config user.email "277102675+NightBossman@users.noreply.github.com"` (GT-01), potem `git commit --amend --reset-author --no-edit` dla ostatniego commita i ponowny push. GitHub sprawdza tylko ostatni commit, więc wcześniejsze z tej samej serii przejdą, ale jeśli są jeszcze niewypchnięte, zmieniasz autora i w nich (`git rebase` z `--exec "git commit --amend --reset-author --no-edit"` od ostatniego wypchniętego commita), żeby adres nie wyciekł.
- **Nie działa:** zmiana tokenu, ponowne logowanie, wyłączanie blokady w ustawieniach konta (to decyzja właściciela i osłabienie zabezpieczenia).

## WAR-022 [web-ext] `web-ext lint` zgłasza błąd przy `update_url`
- **Komunikat:** `MANIFEST_UPDATE_URL`, `update_url not allowed in manifest.json`.
- **Mylący trop:** dodatek MV3 nie może mieć własnego adresu aktualizacji, więc trzeba go usunąć.
- **Przyczyna:** walidator domyślnie zakłada dodatek publikowany w katalogu Mozilli, gdzie aktualizacje idą przez katalog. Dodatek dystrybuowany samodzielnie, jak Yoink (D-0011), `update_url` mieć musi.
- **Rozwiązanie:** `web-ext lint --self-hosted` w skrypcie i w CI; przełącznik wyłącza tylko komunikaty dotyczące katalogu Mozilli. `update_url` zostaje (RZ-01, ST-28). W Yoinku przełącznik siedzi w `web-ext-config.mjs` jako `lint.selfHosted: true`, więc `npm run lint:addon` i CI dostają go same.
- **Nie działa:** usunięcie `update_url`, żeby lint przeszedł: podpisany plik bez adresu nigdy się nie zaktualizuje.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka, potwierdzone w P01-K01-E02 (web-ext 10.9.0)

## WAR-023 [AMO] Podpis odrzucony: wersja już istnieje
- **Komunikat:** `Version already exists. Latest version is: …` (status 409).
- **Mylący trop:** wystarczy podpisać jeszcze raz albo usunąć wersję w panelu Mozilli.
- **Przyczyna:** każdy numer wersji da się wysłać do Mozilli tylko raz, także gdy poprzednia próba się nie udała albo wersję usunięto. Numer zużywa też podpis próbny (D-0031).
- **Rozwiązanie:** nowy numer wersji (GT-09), w wydaniu poprawkowym PATCH o jeden w górę. Workflow wydania przed wysłaniem sprawdza, że tag i numer w `package.json` są zgodne, a numer jest wyższy niż w ostatnim wydaniu.
- **Nie działa:** usuwanie wersji w panelu Mozilli (numer zostaje zajęty); ponowne uruchomienie workflow na tym samym tagu.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-024 [AMO] Walidator nie widzi deklaracji zbierania danych
- **Komunikat:** `The "data_collection_permissions" property is missing` albo ostrzeżenie, że `/browser_specific_settings/gecko/data_collection_permissions` będzie wymagane.
- **Mylący trop:** klucz jest w manifeście, więc walidator się myli.
- **Przyczyna:** klucz stoi w złym miejscu (najczęściej na najwyższym poziomie manifestu) albo ma złą postać; jego miejsce to `browser_specific_settings.gecko`. Od 3 listopada 2025 roku Mozilla wymaga go od nowych dodatków.
- **Rozwiązanie:** `"browser_specific_settings": { "gecko": { "data_collection_permissions": { "required": ["none"] } } }` (RZ-01); dokładnej wartości pilnuje strażnik (ST-28).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-025 [AMO] Plik za duży dla walidatora
- **Komunikat:** `FILE_TOO_LARGE`, `This file is not binary and is too large to parse. Files larger than 4MB will not be parsed.`
- **Mylący trop:** trzeba zmniejszyć cały dodatek; tymczasem limit całej paczki jest rzędu 200 MB, a chodzi o pojedynczy plik tekstowy.
- **Przyczyna:** walidator Mozilli nie analizuje plików tekstowych (JavaScript, JSON) większych niż 4 MB i zgłasza je jako błąd; duże pliki WebAssembly też bywają odrzucane.
- **Rozwiązanie:** słownik odmian jako dane binarne w częściach po kilka megabajtów (WD-10, D-0016), a `web-ext lint` na paczce z pełnym słownikiem już w etapie, który go buduje (P01-K07). Za duży plik JavaScriptu dzielony na mniejsze.
- **Nie działa:** dane słownika jako tablica w pliku JavaScriptu; jeden wielki plik JSON.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-026 [AMO] Podpis trwa za długo albo kończy się przekroczeniem czasu
- **Komunikat:** przekroczenie czasu w `web-ext sign` w trakcie walidacji albo oczekiwania na zatwierdzenie; `WebExtError: The extension could not be signed`.
- **Mylący trop:** podpis się nie udał, więc wysyłam jeszcze raz; drugie wysłanie tej samej wersji kończy się WAR-023, bo wersja mogła już powstać po stronie Mozilli.
- **Przyczyna:** automatyczny przegląd Mozilli zwykle trwa minuty, ale bywa dłuższy, a `web-ext sign` ma osobne limity czasu na walidację i na zatwierdzenie (`--timeout`, `--approval-timeout`).
- **Obejście:** oba limity ustawione jawnie, z wartościami z wpisu w DECYZJACH (CI-08); po przekroczeniu workflow nie publikuje niczego i kończy się jasnym komunikatem. Ponowienie najpierw sprawdza stan wersji przez API Mozilli i pobiera podpisany plik, jeśli już jest, zamiast wysyłać go drugi raz (punkt końcowy wersji sprawdzasz w aktualnej dokumentacji API). `web-ext` zapisuje identyfikator wysłanego pliku w `.amo-upload-uuid` w katalogu roboczym; plik jest w `.gitignore` (GT-06), a w CI znika między przebiegami.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-027 [AMO] Mozilla nie może odtworzyć dodatku ze źródeł
- **Komunikat:** wiadomość od Mozilli o brakujących źródłach albo o tym, że dodatek zbudowany z nich różni się od wysłanego; nieudane wysłanie źródeł potrafi przerwać cały `web-ext sign`.
- **Przyczyna:** dodatek jest połączony i przetworzony przez narzędzie budowania, a Mozilla wymaga wtedy źródeł i instrukcji, z których powstaje identyczny wynik. Różnice robią: inna wersja Node, `npm install` zamiast `npm ci`, data budowania wpisana w kod, ścieżki bezwzględne w mapach źródeł, inne źródło słownika.
- **Rozwiązanie:** archiwum źródeł z tagu (`git archive`) wysyłane przez `web-ext sign --upload-source-code`, z instrukcją po angielsku w środku: wersja Node z `.nvmrc`, `npm ci`, polecenie budowania, adres i suma kontrolna źródła PoliMorf (RZ-10). Build bez dat i bez ścieżek bezwzględnych, mapy źródeł poza paczką. Przed pierwszym podpisem próba: budowanie z archiwum w czystym katalogu i porównanie sum plików z paczką.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-028 [aktualizacje] Zainstalowany dodatek nie widzi nowej wersji
- **Objaw:** wydanie jest na GitHubie, `updates.json` ma nowy wpis, a Firefox twierdzi, że aktualizacji nie ma.
- **Mylący trop:** zły format `updates.json` (bywa, ale rzadziej niż reszta).
- **Przyczyna**, od najczęstszej: Firefox sam sprawdza aktualizacje raz na dobę (`extensions.update.interval`); GitHub Pages podaje pliki z pamięci podręcznej ważnej do 10 minut, więc świeży wpis może jeszcze nie być widoczny; `update_link` nie jest `https`; `update_hash` nie zgadza się z plikiem, bo plik przebudowano po policzeniu sumy; nowy numer nie jest wyższy według zasad porównywania wersji Firefoksa; podpisany plik ma inny identyfikator.
- **Rozwiązanie:** w profilu próbnym ręczne sprawdzenie aktualizacji w `about:addons` (menu z kołem zębatym) co najmniej 10 minut po publikacji; suma liczona z dokładnie tego pliku, który trafia do wydania, już po podpisie; test zgodności `updates.json` z formatem w CI (RZ-11).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-029 [Firefox] Nie da się zainstalować niepodpisanego dodatku na stałe
- **Komunikat:** przy instalacji pliku `.xpi` Firefox mówi, że dodatku nie da się zweryfikować albo że jest uszkodzony; w WebDriver BiDi `ERROR_CORRUPT_FILE` przy `webExtension.install`.
- **Mylący trop:** wystarczy `xpinstall.signatures.required = false` w `about:config`.
- **Przyczyna:** Firefox Beta i wydanie stabilne wymagają podpisu i ignorują to ustawienie (działa tylko w Nightly, Developer Edition, ESR i kompilacjach nieoznakowanych). Instalacja na stałe dodatku niespakowanego albo niepodpisanego się nie uda; tymczasowa działa do zamknięcia przeglądarki.
- **Rozwiązanie:** w testach i podglądzie wyłącznie instalacja tymczasowa: `web-ext run` albo `webExtension.install`, które w nowszych wersjach instaluje tymczasowo domyślnie, a na stałe dopiero z parametrem `moz:permanent`. Na stałe instalujesz tylko podpisany plik, w profilu próbnym (D-0031).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-030 [testy] Tło dodatku nie zasypia, a błąd uśpienia się nie powtarza
- **Komunikat:** w konsoli `Background event page was not terminated on idle because a DevTools toolbox is attached to the extension.`
- **Mylący trop:** błąd po uśpieniu tła zniknął sam albo ta wersja Firefoksa tła nie usypia.
- **Przyczyna:** Firefox nie usypia tła, do którego podłączone są narzędzia deweloperskie, a według MDN także tła z otwartym portem wiadomości albo otwartą stroną dodatku. Test z otwartymi DevTools mierzy sytuację, której u właściciela nie ma.
- **Rozwiązanie:** pomiar przebudzenia i test po uśpieniu bez DevTools, bez otwartych stron dodatku i portów; czas bezczynności skrócony w profilu testowym ustawieniem `extensions.background.idle.timeout` (w milisekundach) (RZ-12). Stan tła pokazuje `about:debugging`, który ma też przycisk jego zakończenia.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-031 [testy] Lokalne strony testowe pod fałszywymi nazwami się nie otwierają albo ładują się wolno
- **Objaw:** `http://pl.wikipedia.test:5174/…` w przeglądarce testowej daje błąd nieznalezionego serwera albo czeka kilka sekund.
- **Przyczyna:** nazwa nie jest przypisana do komputera (brak `network.dns.localDomains` w profilu testowym albo literówka na liście) albo Firefox najpierw próbuje HTTPS (tryb HTTPS-First, który nowsze wersje włączają coraz szerzej) i wraca do `http` dopiero po nieudanej próbie.
- **Rozwiązanie:** w profilu testowym `network.dns.localDomains` z nazwami oddzielonymi przecinkami (kierują na komputer lokalny), wyłączone `dom.security.https_first` i `dom.security.https_only_mode`, port zawsze jawnie w adresie (SR-07). Końcówka `.test` jest zarezerwowana do testów (RFC 2606), więc nigdy nie trafi w prawdziwą stronę, a lista końcówek domen traktuje ją jak każdą nieznaną, więc `pl.wikipedia.test` i `en.wikipedia.test` tworzą rodzinę tak jak prawdziwe.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-032 [testy] Skrót dodatku nie reaguje na klawisze z narzędzia testowego
- **Objaw:** test wysyła kombinację klawiszy skrótu Yoinka, a zgarnięcie się nie dzieje; ręcznie skrót działa.
- **Przyczyna (do sprawdzenia w P01-K01):** klawisze z WebDriver trafiają do treści strony, a skróty dodatków obsługuje interfejs przeglądarki, więc mogą do nich nie docierać.
- **Obejście:** test wywołuje obsługę polecenia (`commands.onCommand`) tą samą ścieżką kodu i z tymi samymi danymi (TE-10); sam skrót sprawdza Instrukcja w podręczniku oddania, krok po kroku na podpisanym pliku (OD-05). Wynik sprawdzenia dopisujesz tutaj.
- **Stan:** otwarte · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-033 [budowanie] Skrypt wstrzyknięty na stronę pada na `import`
- **Komunikat:** `SyntaxError: import declarations may only appear at top level of a module`.
- **Mylący trop:** błąd w kodzie skryptu.
- **Przyczyna:** `scripting.executeScript` z `files` wczytuje skrypt klasyczny, a nie moduł, a narzędzie budowania podzieliło kod na moduły ze wspólnymi kawałkami.
- **Rozwiązanie:** skrypty wstrzykiwane na strony budowane jako samodzielne pliki bez `import` (format IIFE), z własnym wpisem w konfiguracji budowania i wspólnym kodem wkompilowanym do środka. Test na zbudowanym dodatku (TE-10), bo w trybie deweloperskim błąd potrafi się nie pokazać. Rozmiar tych plików to osobna pozycja przekroju (WD-07, WD-11).
- **Sprawdzono w P01-K01-E02** (Vite 8.4): osobne `build()` z `build.lib`, `formats: ['iife']` i `emptyOutDir: false` daje samodzielny plik ze wspólnym kodem w środku. Uwaga: `scripting.executeScript` zwraca wartość ostatniego wyrażenia skryptu, a bundler usuwa takie wyrażenie jako martwy kod, więc wynik trzeba oddać jawnie (np. przez `output.footer` albo wiadomość do tła); sposób wybiera K03.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-034 [git] Test pliku wzorcowego pada tylko na Windowsie
- **Objaw:** porównanie bajt w bajt z `tests/fixtures/` przechodzi w CI na Linuksie, a pada lokalnie na Windowsie albo w świeżym klonie.
- **Mylący trop:** błąd w eksporcie.
- **Przyczyna:** Git for Windows z `core.autocrlf=true` (ustawienie z instalatora) zamienia przy pobraniu LF na CRLF w plikach uznanych za tekstowe, także we wzorcach.
- **Rozwiązanie:** wzorce oznaczone w `.gitattributes` jako nietekstowe (`-text`), więc git ich nie rusza, a reszta repo z `eol=lf`; sprawdzenie przez `git ls-files --eol tests/fixtures` i sumy SHA-256 (P01-K01, FM-07). Zasada ogólna: GT-07, WAR-010.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka · **Potwierdzono:** P01-K01-E01, świeży klon przy systemowym `core.autocrlf=true`: same LF, sumy wzorców zgodne

## WAR-035 [PDF] Podręcznik nie drukuje się do PDF
- **Komunikat:** błąd `page.pdf` mówiący, że generowanie PDF działa tylko w Chromium.
- **Przyczyna:** `page.pdf()` w Playwrighcie działa tylko w Chromium, w trybie bez okna; z Firefoksem nie zadziała.
- **Rozwiązanie:** Edge z Windowsa przez kanał `msedge`, bez okna (OD-04, D-0032); przed drukiem czekanie na `document.fonts.ready`, drukowane tła (`printBackground: true`), format A4. Podręcznik buduje się tylko lokalnie na Windowsie, nie w CI.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-036 [web-ext] `web-ext run` uruchamia nie tego Firefoksa albo sięga po profil właściciela
- **Objaw:** podgląd otwiera się w wydaniu stabilnym zamiast w Becie albo z dodatkami i zakładkami właściciela.
- **Przyczyna:** bez `--firefox` narzędzie bierze domyślnie zainstalowanego Firefoksa; `--firefox-profile` z nazwą albo ścieżką profilu właściciela używa jego danych, a z `--keep-profile-changes` zapisuje w nim zmiany.
- **Rozwiązanie:** `--firefox` wskazujący Firefoksa Beta (ścieżka do pliku albo alias, jeśli narzędzie go zna; sprawdź `web-ext run --help`); profil zawsze tymczasowy albo z `.cache/` projektu, nigdy profil właściciela (SR-08). `--keep-profile-changes` wyłącznie z profilem z `.cache/`.
- **Nie działa:** kopia profilu właściciela „tylko do odczytu”: zawiera jego bazę wycinków, a profilu właściciela nie dotykasz w żadnej postaci (SR-08).
- **Sprawdzono w P01-K01-E02** (web-ext 10.9.0, Firefox Beta 163): alias `beta` na Windowsie wskazuje folder `Mozilla Firefox` w Program Files, bo instalator Bety używa tego samego folderu co wydanie stabilne. Bez `--firefox-profile` `web-ext` tworzy świeży profil w `%TEMP%` i uruchamia Firefoksa z `-no-remote`, więc działa obok otwartego Firefoksa właściciela. W Yoinku alias stoi w `web-ext-config.mjs`, a inną kompilację podaje zmienna `FIREFOX_BIN`.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-037 [AMO] Podpis odrzucony z błędem uwierzytelnienia
- **Komunikat:** np. `401`, `Incorrect authentication credentials`, `Signature has expired`.
- **Mylący trop:** klucze wygasły, więc trzeba wygenerować nowe.
- **Przyczyna:** najczęściej brak sekretów w środowisku przebiegu (workflow uruchomiony w kontekście bez dostępu do sekretów, np. z PR), literówka w nazwie zmiennej albo zegar maszyny przesunięty o więcej niż minutę, bo token podpisu ma krótką ważność. Dopiero potem klucze naprawdę nieważne.
- **Rozwiązanie:** nazwy sprawdzasz w `gh secret list` (pokazuje nazwy, nigdy wartości) razem z warunkami uruchomienia workflow (CI-08); zegar runnera jest pewny, lokalny sprawdzasz. Nowe klucze wkłada wyłącznie właściciel, według instrukcji PA-04; wartości nigdy nie trafiają do czatu, plików ani logów (GT-10).
- **Nie działa:** wypisanie sekretu w logu „na chwilę”, żeby sprawdzić.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** planowanie Yoinka

## WAR-038 [GitHub] Profil społeczności nie widzi formularzy zgłoszeń
- **Komunikat:** `gh api repos/{owner}/{repo}/community/profile` zwraca `"issue_template": null`, a GraphQL `issueTemplates` pustą listę, choć `.github/ISSUE_TEMPLATE/` ma formularze YAML.
- **Mylący trop:** formularze są błędne albo w złym folderze. Do tego GraphQL `isBlankIssuesEnabled` zwraca `true` mimo `blank_issues_enabled: false`: to widok osoby z prawem zapisu, która puste zgłoszenie założyć może zawsze.
- **Przyczyna:** prawdopodobnie oba pola liczą tylko stare szablony Markdown (`.md`), a nie formularze YAML; `contactLinks` z `config.yml` GraphQL odczytuje poprawnie.
- **Obejście:** formularz sprawdzasz na podglądzie pliku na GitHubie (`/blob/main/.github/ISSUE_TEMPLATE/<plik>.yml`, działa bez logowania): poprawny pokazuje tabelę „Name, About, Labels” i pola, błędny komunikat o błędzie. Linki kontaktowe: GraphQL `contactLinks`.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E01, Claude

## WAR-039 [web-ext] `web-ext lint` przy zerze błędów zgłasza dwa ostrzeżenia
- **Komunikat:** `KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION` („requires Firefox for Android 140, which was released before version 142 introduced support for … data_collection_permissions”) oraz `UNSAFE_VAR_ASSIGNMENT`, `Unsafe assignment to innerHTML` w pliku strony z kodem Svelte.
- **Mylący trop:** trzeba dodać `browser_specific_settings.gecko_android` albo usunąć `innerHTML` z kodu Yoinka.
- **Przyczyna:** bez klucza `gecko_android` walidator przyjmuje dla Androida tę samą minimalną wersję co dla komputera (140), a deklaracja zbierania danych działa na Androidzie od 142. Drugie ostrzeżenie dotyczy środowiska Svelte, które buduje stałe szablony komponentów przez `innerHTML` z napisów wygenerowanych przy kompilacji, a nie z treści stron.
- **Rozwiązanie:** oba ostrzeżenia zostają. Klucz `gecko_android` deklarowałby wersję na telefon, której Yoink nie ma (KONCEPCJA, „Platformy”). Treść wycinków nigdy nie trafia do `innerHTML` (AGENTS, twarde reguły; reguła ESLinta z P01-K01-E05). Każde inne ostrzeżenie albo błąd to nowa sprawa.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E02, Claude, web-ext 10.9.0

## WAR-040 [web-ext] Po zabiciu `web-ext run` zostaje Firefox i jego tymczasowy profil
- **Objaw:** po `taskkill /T /F` na procesie `web-ext run` (albo ogranicznika, który go uruchomił) okno Firefoksa z dodatkiem dalej działa, a w `%TEMP%` zostaje folder `firefox-profile…`.
- **Mylący trop:** `taskkill /T` zamyka całe drzewo procesów.
- **Przyczyna:** `firefox.exe` uruchomiony przez `web-ext` przekazuje pracę nowemu procesowi i sam się kończy, więc prawdziwy Firefox nie jest już potomkiem `web-ext`. Profil tymczasowy `web-ext` usuwa tylko przy zwykłym zakończeniu.
- **Rozwiązanie:** proces Firefoksa wybierasz po linii poleceń: `Get-CimInstance Win32_Process -Filter "Name='firefox.exe'" | Where-Object { $_.CommandLine -match 'firefox-profile' }`, zamykasz go przez `taskkill /T /F /PID`, a potem usuwasz folder profilu z `%TEMP%` (profil testowy jest odtwarzalny, SR-09). Filtr `firefox-profile` nie łapie Firefoksa właściciela, który działa na profilu bez tego członu w ścieżce.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E02, Claude

## WAR-041 [web-ext] Plik konfiguracji odrzuca znaną opcję
- **Komunikat:** `UsageError: The config file at … specified an unknown option: "noInput"`.
- **Mylący trop:** opcja nie istnieje w tej wersji `web-ext`.
- **Przyczyna:** opcje globalne (`noInput`, `sourceDir`, `artifactsDir`, `verbose`) stoją na najwyższym poziomie pliku `web-ext-config.mjs`, a w sekcjach `run`, `lint`, `sign` tylko opcje danego polecenia.
- **Rozwiązanie:** opcję przenosisz na najwyższy poziom. Pełną listę dla polecenia daje `web-ext <polecenie> --help`.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E02, Claude

## WAR-042 [web-ext] Preferencja z wartością JSON psuje profil tymczasowy
- **Komunikat:** Firefox na starcie: `user.js:75: prefs parse error: unknown keyword`, po `--pref 'extensions.webextensions.uuids={"yoink@nightbossman":"…"}'`.
- **Przyczyna:** prawdopodobnie zapis do `user.js`: `web-ext` zostawia taką wartość jako napis (`coerceCLICustomPreference`), ale cudzysłowy wewnątrz niej nie dostają znaku ucieczki, więc linia ma błędną składnię. Skutek pewny: preferencja nie działa, a dodatek dostaje losowy identyfikator `moz-extension://`.
- **Obejście:** nie sprawdzone. Do sprawdzenia przy testach z wczytanym dodatkiem (P01-K01-E04): profil przygotowany z gotowym `user.js` albo ustawienie preferencji przez narzędzie testów.
- **Rozwiązanie:** własny `user.js` z wartościami zapisanymi przez `JSON.stringify` (cudzysłowy dostają znak ucieczki), jak w `tests/support/firefox.ts`: Firefox Beta 163 przyjmuje identyfikator z preferencji, a test go sprawdza. Dla `web-ext run` obejścia dalej nie ma.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E02, Claude · **Sprawdzono:** P01-K01-E04, Firefox Beta 163

## WAR-043 [knip] Narzędzie z `package.json` zgłoszone jako nieużywana zależność
- **Komunikat:** `Unused devDependencies` z pakietem, który skrypt npm uruchamia, np. `oxfmt` albo `svelte-check`.
- **Mylący trop:** pakiet jest zbędny i można go usunąć.
- **Przyczyna:** skrypt woła narzędzie przez ogranicznik obciążenia (`node scripts/load-limiter.mjs oxfmt`), a knip przy `node <skrypt>` nie czyta dalszych argumentów. Pakiety z własną wtyczką knipa (ESLint, Stylelint, Vitest, Vite) przechodzą, bo knip widzi ich pliki konfiguracji.
- **Rozwiązanie:** pakiet w `ignoreDependencies` w `knip.config.ts`, z komentarzem; przy usuwaniu skryptu usuwasz też wpis.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E03, Claude, knip 6.55

## WAR-044 [Stylelint] `CssSyntaxError` w plikach `.ts`, `.json` i `.svg`
- **Komunikat:** `Unknown word …  CssSyntaxError` dla każdego pliku w folderze, np. `src/background/index.ts`.
- **Mylący trop:** zła składnia CSS albo brak `customSyntax` dla tych plików.
- **Przyczyna:** Stylelint 17 z folderem jako argumentem (`stylelint src`) bierze wszystkie pliki w folderze i czyta je jako CSS.
- **Rozwiązanie:** wzorzec plików zamiast folderu: `stylelint "src/**/*.{css,svelte}"`, tak jak w `npm run lint:css`.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E03, Claude, Stylelint 17.16

## WAR-045 [ogranicznik] Argument ze spacją rozbity albo polecenie w cudzysłowie nie startuje
- **Objaw:** do P01-K01-E03 `npm run test -- -t "zapis wycinka"` filtrował po samym „zapis”, a wzorzec plików mógł rozwinąć powłoka Linuksa w CI. Teraz `node scripts/load-limiter.mjs "vite build"` kończy się błędem `'"vite build"' is not recognized as an internal or external command`.
- **Przyczyna:** ogranicznik uruchamia polecenie przez powłokę; kiedyś sklejał argumenty spacjami, a od E03 bierze każdy argument w cudzysłów, jeśli ma spację albo znak wzorca.
- **Rozwiązanie:** polecenie i jego argumenty podajesz ogranicznikowi jako osobne słowa (`node scripts/load-limiter.mjs vite build`), nigdy jako jeden napis. Test: `tests/scripts/load-limiter.test.ts`.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** nie · **Odkryto:** P01-K01-E03, Claude

## WAR-046 [Oxfmt] Formatowanie zmienia wielkość liter w kolorach CSS
- **Objaw:** `oxfmt` zamienia `#DCE2F4` na `#dce2f4`, a w YAML cudzysłowy podwójne na apostrofy (przy `singleQuote`).
- **Przyczyna:** Oxfmt formatuje CSS jak Prettier, który zapisuje kolory szesnastkowe małymi literami.
- **Rozwiązanie:** `src/styles/tokens.css` jest w `ignorePatterns` w `.oxfmtrc.jsonc`, bo dokumentacja i wzorce zapisują kolory wielkimi literami (`#1E1E1E`) i ma się dać je wyszukać. Poza tokenami kolorów w stylach nie ma (WG-01), więc różnica nie wychodzi gdzie indziej.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E03, Claude, Oxfmt 0.82

## WAR-047 [knip] „Remove redundant pattern” dla punktów wejścia z Vite
- **Komunikat:** `Configuration hints … src/background/index.ts  Remove redundant pattern from knip.config.ts → entry`.
- **Mylący trop:** punkty wejścia dodatku trzeba knipowi podać osobno, bo dodatek nie ma `index.html` w korzeniu.
- **Przyczyna:** wtyczka Vite w knipie ładuje `vite.config.ts` i sama bierze `build.rolldownOptions.input` (albo `rollupOptions.input`), a strony HTML śledzi przez ich skrypty.
- **Rozwiązanie:** w `knip.config.ts` tylko to, czego Vite nie zna (`scripts/*.mjs`). Nowy punkt wejścia dodatku dopisujesz wyłącznie do `ENTRIES` w `vite.config.ts`.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E03, Claude, knip 6.55

## WAR-048 [Firefox, BiDi] „System access is required” przy karcie dodatku albo zakresie chrome
- **Komunikat:** `System access is required. Start Firefox with the "MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1" environment variable set to enable it.` albo `Navigation to "moz-extension://…" is not allowed in this context`.
- **Mylący trop:** wystarczy flaga `--remote-allow-system-access` w linii poleceń.
- **Przyczyna:** Firefox 163 włącza dostęp systemowy WebDriver BiDi tylko zmienną środowiskową; bez niego BiDi nie otwiera kart `moz-extension://`, nie wykonuje kodu w zakresie `chrome` (`browsingContext.getTree` z `moz:scope`) i nie podaje `policy` (UUID) w `webExtension.moz:listExtensions`. Sama instalacja dodatku działa i bez niego.
- **Rozwiązanie:** `MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1` w środowisku procesu Firefoksa, jak w `tests/support/firefox.ts`.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E04, Claude, Firefox Beta 163

## WAR-049 [Firefox, testy] `console.error` z tła dodatku nie widać w konsoli procesu głównego
- **Objaw:** `Services.console` w zakresie chrome pokazuje nieobsłużone wyjątki dodatku, ale `console.error` z tła nie ma ani tam, ani w `nsIConsoleAPIStorage`.
- **Przyczyna:** tło i strony dodatku działają w osobnym procesie dodatków; wyjątki Firefox przekazuje do konsoli procesu głównego, a wywołania `console.*` zostają w magazynie procesu, w którym padły.
- **Rozwiązanie:** preferencja `devtools.console.stdout.content` na `true`: Firefox wypisuje wtedy na swoje wyjście linie `console.error: "…"`, bez adresu źródła. Test dymny zbiera je z wyjścia (`addonErrors()`); w przebiegu działają tylko dodatek i strony testowe, które nie wypisują błędów.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E04, Claude, Firefox Beta 163

## WAR-050 [Firefox, testy] Budzone tło dodatku ma `readyState` „interactive”
- **Objaw:** test raz na kilka przebiegów dostaje `interactive` zamiast `complete` z `(await browser.runtime.getBackgroundPage()).document.readyState`, zwykle po uśpieniu tła.
- **Mylący trop:** tło startuje z błędem albo za wolno i trzeba dłużej poczekać.
- **Przyczyna:** `runtime.getBackgroundPage()` budzi uśpioną stronę zdarzeń i oddaje jej okno, zanim skończy się wczytywać.
- **Rozwiązanie:** gdy `readyState` nie jest `complete`, czekasz na zdarzenie `load` okna tła (`BACKGROUND_READY` w `tests/firefox/smoke.test.ts`), a stan tła sprawdzasz przez `waitUntil`, nie jednym odczytem (TE-05).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E04, Claude, Firefox Beta 163

## WAR-051 [npm] Argument ze spacją po `--` rozbity w skrypcie z `&&`
- **Objaw:** `npm run test:pages -- --grep "karta-720p: atrapa"` kończy się `No tests found`, choć to samo przez `node scripts/load-limiter.mjs npx playwright test … --grep "karta-720p: atrapa"` znajduje test.
- **Przyczyna:** npm na Windowsie dokleja argumenty do skryptu złożonego z kilku poleceń połączonych `&&` tak, że cmd rozbija je na spacji; skrypt z jednym poleceniem dostaje je w całości (WAR-045).
- **Rozwiązanie:** skrypty npm wywołują jedno polecenie przez ogranicznik; to, co miało iść przed nim (np. build przed testami w przeglądarce), robi przygotowanie przebiegu testów (`buildAddon()` w `tests/support/testServer.ts`).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E04, Claude, npm 11

## WAR-052 [Playwright] „needs an import attribute of type: json”
- **Komunikat:** `TypeError: Module "file:///…/src/manifest.json" needs an import attribute of "type: json"` przy wczytywaniu `playwright.config.ts`.
- **Mylący trop:** Playwright nie obsługuje importu JSON albo aliasu `@` z `tsconfig.json`.
- **Przyczyna:** projekt ma `"type": "module"`, więc Playwright ładuje pliki TS jako natywny ESM, a Node wymaga przy JSON atrybutu importu; Vite i Vitest go nie wymagają, więc błąd wychodzi dopiero w Playwrighcie.
- **Rozwiązanie:** `import manifest from '@/manifest.json' with { type: 'json' };` we wszystkich plikach testów, także tych dla Vitest, żeby moduły wspólne działały w obu narzędziach.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E04, Claude, Playwright 1.65

## WAR-053 [Playwright, Firefox] Pismo powiększone preferencją nie zmienia zrzutu
- **Objaw:** zrzut strony przy `firefoxUserPrefs` z `ui.textScaleFactor: 150` albo `font.size.systemFontScale: 150` jest piksel w piksel taki sam jak przy 100%.
- **Mylący trop:** preferencja ma złą nazwę albo wartość i wystarczy inna.
- **Przyczyna:** nieznana; prawdopodobnie Firefox bez okna bierze skalę pisma z własnego, stałego „systemu”, a nie z preferencji.
- **Nie działa:** obie preferencje w Firefoksie Playwrighta 1.65 (Firefox 159) bez okna.
- **Rozwiązanie:** pismo 150% sprawdza drugi poziom: w zakresie chrome `gBrowser.selectedBrowser.textZoom = 1.5` (powiększenie samego tekstu, jak skala pisma Windows), potem pomiar i zrzut według WAR-063 (`tests/firefox/settingsTab.test.ts`); rozmiar pisma na stronie rośnie wtedy z 15 do 22,5 px.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E04, Claude, Playwright 1.65; obejście P01-K02-E06

## WAR-054 [Firefox, BiDi] Start Firefoksa w drugim poziomie raz zawisł
- **Objaw:** `beforeAll` z `FirefoxSession.launch` przekroczył 120 s (`HookTimeoutError`), już po wypisaniu adresu WebDriver BiDi, raz na około 20 startów; bez osieroconego procesu.
- **Przyczyna:** nieznana; polecenia BiDi i połączenie nie miały wtedy limitu, więc nie wiadomo, które nie dostało odpowiedzi.
- **Obejście:** każde polecenie BiDi i połączenie mają limit 30 s, a błąd startu podaje nazwę polecenia i końcówkę wyjścia Firefoksa. Po tej zmianie 65 startów pod rząd bez zawieszenia. Gdy wróci, błąd wskaże polecenie: wtedy diagnoza, a nie ponawianie testu (TE-06).
- **Wróciło:** P01-K03-E01, raz na około 40 startów: `session.new: brak odpowiedzi Firefoksa w 30 s` zaraz po „Perform WebSocket upgrade”, przy drugim starcie w jednym pliku testów (`settingsTab.test.ts`). W wyjściu Firefoksa wcześniej `RenderCompositorSWGL failed mapping default framebuffer, no dt` (t=0,8 s), a przy zamknięciu `VideoBridgeParent receives IPC close with reason=AbnormalShutdown`. Trop: okno bez okna (`-headless`) nie dostało pierwszej klatki z programowego kompozytora, a `session.new` czeka na gotowe okno. Do sprawdzenia przy następnym powrocie: czy błąd SWGL występuje też przy udanych startach (porównać wyjścia) i czy pomaga ustawienie profilu wyłączające programowy WebRender.
- **Stan:** otwarte · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E04, Claude, Firefox Beta 163

## WAR-055 [ESLint] Wyjątek dla jednego modułu wyłącza w nim wszystkie zakazy tej reguły
- **Objaw:** po dodaniu bloku `{ files: ['src/data/**'], rules: { 'no-restricted-globals': ['error', …] } }`, który miał zwolnić `src/data/` z jednego zakazu, w tym folderze przestają działać pozostałe zakazy tej reguły.
- **Mylący trop:** ESLint łączy listy opcji z bloków jak przy `extends` w starym formacie `.eslintrc`.
- **Przyczyna:** płaska konfiguracja bierze opcje reguły w całości z ostatniego pasującego bloku; nic się nie dokleja.
- **Rozwiązanie:** bloki generowane z jednej tabeli zakazów, od ścieżek najkrótszych, każdy z kompletem zakazów obowiązujących pod swoją ścieżką: `restrictionBlocks` w `tools/eslint-rules/restrictions.js`, tabela `BANS` w `eslint.config.js` (D-0041). Test fragmentów negatywnych (TE-13) sprawdza też moduły z wyjątkiem.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E05, Claude, ESLint 10 (rozpoznane przy projektowaniu reguł)

## WAR-056 [typescript-eslint] „ts.parser.parse is not a function”
- **Komunikat:** `TypeError: ts.parser.parse is not a function` przy parsowaniu tekstu parserem z `import ts from 'typescript-eslint'`.
- **Przyczyna:** eksport `parser` pakietu `typescript-eslint` ma tylko `meta` i `parseForESLint`.
- **Rozwiązanie:** `ts.parser.parseForESLint(tekst, { ecmaVersion: 'latest', sourceType: 'module' }).ast`; błąd składni rzuca wyjątek, więc nadaje się do rozpoznawania kodu w komentarzach (`tools/eslint-rules/commentLimits.js`).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E05, Claude, typescript-eslint 8.75

## WAR-057 [typescript-eslint, git] Hak na tymczasowym indeksie: „was not found by the project service”
- **Komunikat:** `Parsing error: …/src/background/comments.ts was not found by the project service. Consider either including it in the tsconfig.json or including it in allowDefaultProject`.
- **Mylący trop:** brak pliku w `include` w `tsconfig.json`; dopisanie go albo `allowDefaultProject` zmieniłoby konfigurację całego projektu dla testu.
- **Przyczyna:** ESLint z informacją o typach (`projectService`) sprawdza przez `lintText` tylko ścieżki, które są na dysku; treść może być inna, ale plik musi istnieć. Hak dostaje treść z indeksu, więc plik nowy w indeksie, a nieobecny na dysku, kończy się błędem parsera (commit i tak jest odrzucony).
- **Rozwiązanie:** test haka wstawia treść naruszenia do istniejącego pliku tego samego rodzaju (`tests/scenariusze/hardRules.test.ts`). Hak uruchamia `git -c core.hooksPath=.githooks hook run pre-commit` z `GIT_INDEX_FILE` w `.cache/`, `GIT_OBJECT_DIRECTORY` w `.cache/` i `GIT_ALTERNATE_OBJECT_DIRECTORIES` wskazującym `.git/objects`: prawdziwy indeks i magazyn obiektów zostają nietknięte, a `git read-tree HEAD` daje czysty punkt wyjścia.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K01-E07, Claude, typescript-eslint 8.75


## WAR-058 [Git Bash] Fałszywy alarm CRLF: `grep -c $'\r'` w `"$(…)"` liczy wszystkie linie
- **Objaw:** `echo "CR=$(grep -c $'\r' plik)"` podaje liczbę równą liczbie linii pliku, choć plik ma same LF; samo `grep -c $'\r' plik` poza cudzysłowami daje 0.
- **Mylący trop:** narzędzie zapisu albo `core.autocrlf=true` (WAR-034) zapisuje CRLF; sprawdzone `od -c`: narzędzie Write zapisuje LF, a `git ls-files --eol` pokazuje `w/lf`.
- **Przyczyna:** w Git Bash 5.3 `$'\r'` wewnątrz podstawienia polecenia w cudzysłowach podwójnych rozwija się do pustego napisu, a pusty wzorzec pasuje do każdej linii.
- **Rozwiązanie:** końce linii sprawdza `git ls-files --eol <ścieżki>` (kolumna `w/`) albo `od -c`; `grep -c $'\r'` tylko poza cudzysłowami.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E01, Claude

## WAR-059 [Claude Code, Write, Edit] Sekwencja ucieczki Unicode w treści zapisuje się jako sam znak
- **Komunikat:** ESLint `Irregular whitespace not allowed  no-irregular-whitespace` w linii, w której miała stać spacja nierozdzielająca zapisana sekwencją ucieczki.
- **Mylący trop:** formatter albo edytor zamienił zapis; `oxfmt` niczego takiego nie robi.
- **Przyczyna:** narzędzia Write i Edit dekodują w podanej treści ukośnik wsteczny z `u` i czterema cyframi szesnastkowymi, więc do pliku trafia dosłowny znak (tu U+00A0). Podwojony ukośnik zostaje za to podwojony w pliku, więc nie da się tego obejść zapisem.
- **Rozwiązanie:** po zapisie `grep -rnP "\xC2\xA0" src tests`; dosłowne znaki zamienia skrypt Node, który składa sekwencję z `String.fromCharCode(92)` i czytaną z argumentów ścieżki, bez przechodzenia treści przez narzędzie zapisu.
- **Stan:** obejście · **Dotyczy:** Claude Code · **Ogólne:** tak · **Odkryto:** P01-K02-E02, Claude

## WAR-060 [Vite] Ostrzeżenie o `configLoader: 'native'` przy imporcie bez rozszerzenia
- **Komunikat:** `Your Vite config uses features that are unsupported by configLoader: 'native'` … `import "./appName" without a file extension`.
- **Mylący trop:** błąd w `vite.config.ts`; ostrzeżenie wskazuje plik z `src/`, który konfiguracja importuje pośrednio.
- **Przyczyna:** `vite.config.ts` importuje teksty z `src/i18n/` (manifest, PL-01), a przyszły domyślny tryb wczytywania konfiguracji Vite wymaga rozszerzeń we wszystkich importach, które konfiguracja czyta, także pośrednio.
- **Rozwiązanie:** pliki czytane przez `vite.config.ts` importują się z rozszerzeniem `.ts` (`tsconfig`: `allowImportingTsExtensions`), z komentarzem w linii importu; reszta `src/` zostaje bez rozszerzeń.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E02, Claude

## WAR-061 [npm, Git Bash] `Segmentation fault` npm po poleceniu, które skończyło się dobrze
- **Komunikat:** `npm: line 65: … Segmentation fault "$NODE_EXE" "$NPM_CLI_JS" "$@"` zaraz po wyjściu narzędzia (tu `oxfmt --check`: „Finished in … on 91 files”).
- **Mylący trop:** błąd sprawdzanego narzędzia albo plików; jego wynik był pełny i poprawny.
- **Obejście:** powtórzenie tego samego skryptu npm przeszło z kodem 0; liczy się kod wyjścia powtórzenia, a nie samo wystąpienie komunikatu.
- **Stan:** otwarte (jedno wystąpienie, przyczyna nieznana) · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E02, Claude

## WAR-062 [fake-indexeddb, Vitest] Test czekania poza transakcją przechodzi na Windowsie, a w CI nie
- **Komunikat:** `AssertionError: promise resolved "'za późno'" instead of rejecting` albo `promise resolved "IDBDatabase{ … }" instead of rejecting` w teście, w którym praca w transakcji albo krok migracji czeka na `setTimeout(0)`.
- **Mylący trop:** pomocnik transakcji nie wykrywa przedwczesnego zatwierdzenia na Linuksie.
- **Przyczyna:** `fake-indexeddb` prowadzi transakcje zadaniami `setImmediate` i trzyma transakcję aktywną aż do swojego następnego zadania, a nie do końca bieżącego, jak przeglądarka. Kolejność `setImmediate` i `setTimeout(0)` w Node zależy od chwili wywołania, więc licznik czasu wraca raz przed zakończeniem transakcji (zapis po nim się udaje), raz po nim. Do tego `abort()` na transakcji nieaktywnej, która czeka na swoje zadanie, potrafi dać i `complete`, i `abort`.
- **Rozwiązanie:** test czeka na coś, co na pewno przychodzi po zatwierdzeniu: odczyt przez `db` zamiast `tx` (osobna transakcja rusza dopiero po zakończeniu tej z zapisem) albo `tx.done` w kroku migracji (`tests/data/`). Liczniki czasu w testach bazy tylko tam, gdzie wynik nie zależy od kolejności.
- **Nie działa:** `setImmediate` zamiast `setTimeout(0)`: na Windowsie przechodzi, ale kolejność wobec zadań biblioteki dalej zależy od tego, kiedy padło wywołanie.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E03, Claude

## WAR-063 [Firefox, BiDi] `setViewport` i `captureScreenshot` odmawiają na stronie dodatku
- **Komunikat:** `browsingContext.setViewport: unsupported operation The command does not support browsing contexts in privileged scope`.
- **Mylący trop:** zły identyfikator karty albo brak dostępu systemowego (WAR-048).
- **Przyczyna:** Firefox traktuje karty `moz-extension://` jako zakres uprzywilejowany, a te polecenia BiDi obsługują tylko zwykłe strony.
- **Rozwiązanie:** w zakresie chrome: rozmiar obszaru przez `window.resizeTo` z zapasem na pasek przeglądarki, zrzut przez `drawSnapshot` aktualnego `WindowGlobalParent` wybranej karty i płótno; oba w `tests/support/firefox.ts` (`resizeContent`, `screenshot`).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E06, Claude, Firefox Beta 163

## WAR-064 [ESLint, Svelte] Parametry w szablonie Svelte mają typ `any`
- **Komunikat:** `Unsafe assignment of an any value`, `Unsafe member access .label on an any value` przy `onchange={(checked) => …}` albo parametrze fragmentu `{#snippet control(ids)}`, choć `svelte-check` nie zgłasza nic.
- **Mylący trop:** komponent ma złe typy właściwości.
- **Przyczyna:** ESLint z `typescript-eslint` widzi import pliku `.svelte` przez ogólną deklarację modułu, bez typów właściwości komponentu; zna je tylko `svelte-check`. Z tej samej przyczyny `no-undef` nie zna `browser` ani stałych z `define`.
- **Rozwiązanie:** typ parametru wpisany jawnie (`(checked: boolean) => …`, `{#snippet control({ labelId }: { labelId: string })}`), a `no-undef` wyłączone dla plików `.svelte`, bo nazwy sprawdza TypeScript (`eslint.config.js`). Rzutowanie `as Value` w komponencie z `generics` zastępuje wyszukanie wartości w liście.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E06, Claude, eslint-plugin-svelte 3.24

## WAR-065 [Stylelint] `inherit` w `border-radius` albo `calc()` z tokenem odrzucone przez kontrolę tokenów
- **Komunikat:** `Wartość „inherit” właściwości border-radius spoza tokenów` albo to samo dla `calc(var(--space-2) * -1)` w `margin`.
- **Mylący trop:** wartości ogólne (`inherit`, `0`) są dozwolone wszędzie, a `calc` z tokenem to wciąż token.
- **Przyczyna:** w `stylelint-declaration-strict-value` lista wyjątków przypisana do właściwości zastępuje listę ogólną zamiast ją uzupełniać, a funkcje są sprawdzane jako całość, więc `calc` z tokenem nie przechodzi.
- **Rozwiązanie:** lista właściwości powtarza listę ogólną (`PLAIN` w `stylelint.config.js`); ujemnego odstępu nie ma, układ obywa się marginesem z tokenu (`AboutSection.svelte`).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E06, Claude, stylelint-declaration-strict-value 1.13

## WAR-066 [Playwright] Druga karta otwarta w teście nie ma atrapy `browser.*`
- **Komunikat:** `page.evaluate: browser is not defined` na stronie z `context.newPage()`.
- **Mylący trop:** strona dodatku nie zdążyła się wczytać.
- **Przyczyna:** `addInitScript` wołane na `page` działa tylko w tej jednej karcie.
- **Rozwiązanie:** wspólne przygotowanie testów (`tests/support/fixtures.ts`) wstawia atrapę przez `context.addInitScript`, więc dostaje ją każda karta kontekstu.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E06, Claude, Playwright 1.65

## WAR-067 [Firefox, testy] `switchToTabHavingURI` otwiera stronę w pustej karcie zamiast w nowej
- **Objaw:** po otwarciu ustawień tak jak panel dodatków przeglądarka ma jedną kartę, a nie dwie; test liczący karty myli się co do tego, która jest która.
- **Przyczyna:** funkcja okna przeglądarki, której używa panel dodatków przy `open_in_tab`, wczytuje adres w wybranej karcie, gdy ta jest pusta (`about:blank`).
- **Rozwiązanie:** test otwiera najpierw zwykłą kartę i porównuje karty po identyfikatorach z `browsingContext.getTree` (`tests/firefox/settingsTab.test.ts`).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E06, Claude, Firefox Beta 163

## WAR-068 [Playwright, npm] Ścieżka pliku po `npm run test:pages --` uznana za nazwę projektu
- **Komunikat:** `Project(s) "tests/pages/singleTab.spec.ts" not found. Available projects: "strony", "zrzuty"`.
- **Mylący trop:** zła ścieżka pliku.
- **Przyczyna:** skrypt kończy się `--project strony`, a ta opcja przyjmuje kilka wartości, więc doklejona ścieżka staje się drugim projektem.
- **Rozwiązanie:** wybór testów przez `npm run test:pages -- --grep "<fragment tytułu>"`, jak w `npm run shots`.
- **Stan:** obejście · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E06, Claude, Playwright 1.65

## WAR-069 [PowerShell] Argument z polskimi cudzysłowami „…” rozbity na części
- **Objaw:** wiersz stopera E06 kończy się na „…komponentami,”, a reszta tematu commita zniknęła.
- **Przyczyna:** PowerShell uznaje „ i ” (a także ‘ i ’) za zwykłe cudzysłowy, więc napis w "…" kończy się na pierwszym „, a dalsze słowa idą jako osobne argumenty bez znaków cudzysłowu.
- **Rozwiązanie:** `scripts/stoper.mjs` składa temat ze wszystkich argumentów poza `--zamyka`. Tekst z polskimi cudzysłowami podaje się z Git Basha albo w apostrofach PowerShella ('…'), w których „ i ” są zwykłymi znakami; temat commita i tak idzie z pliku (`-F`).
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** P01-K02-E07, Claude, PowerShell 5.1

## WAR-070 [GitHub, README] Ikona w komórce tabeli HTML zapada się do kilku pikseli
- **Objaw:** w tabeli `<table>` w README komórka z samym `<img width="48">` ma na stronie repo kilkanaście pikseli szerokości, a ikona 9 px, zwłaszcza w węższym oknie.
- **Mylący trop:** atrybut `width` obrazka wystarczy; tabela Markdowna wyglądała dobrze, bo podpis w komórce dawał jej szerokość.
- **Przyczyna:** GitHub dokleja obrazkom `max-width: 100%`, a komórka bez tekstu nie ma szerokości minimalnej, więc tabela oddaje całe miejsce kolumnie z tekstem.
- **Rozwiązanie:** szerokość na komórce, np. `<td align="center" width="80">` (GitHub zostawia `width` i `align` na `td`). Wygląd README sprawdzasz **przed pushem**: `gh api markdown -F text=@plik.md -f mode=gfm` pokazuje, co zostaje po oczyszczeniu HTML, a nową tabelę da się podstawić w DOM żywej strony repo w przeglądarce i zmierzyć przy kilku szerokościach okna.
- **Stan:** rozwiązane · **Dotyczy:** wszystkich agentów · **Ogólne:** tak · **Odkryto:** SKR-002, 2026-12-12, Claude
