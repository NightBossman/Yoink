# P01-K01 · Fundament

**Cel kategorii:** repo, w którym reguły są egzekwowane maszynowo od pierwszego commita: stos budujący dodatek do Firefoksa, narzędzia jakości, oba poziomy testów w Firefoksie, strażnik, hak, CI i strona na Pages. Po kategorii Yoink wczytuje się w Firefoksie, choć jeszcze nic nie robi.
**Wejście:** paczka startowa (dokumentacja, tokeny, wzorce, pliki wzorcowe, skrypty).
**Zasady ponad obowiązkowe:** SRODOWISKO, GIT, REPO, CI, STRAZNIK, TESTY, ROZSZERZENIE.

W tej kategorii bramka etapu obowiązuje stopniowo: każda jej część działa od etapu, w którym powstała. **Pakiety instaluje etap, który ich pierwszy używa**, a nie fundament „na zapas”: pakiet zainstalowany wcześniej jest dla knipa martwą zależnością, a dla kolejnych sesji mylącą wskazówką.

---

### P01-K01-E01 · Repozytorium i higiena

**Cel:** repo z poprawnymi końcami linii, tożsamością i wizytówką od pierwszego commita.
**Zakres:** tożsamość gita (GT-01); `git init`; **najpierw** `.gitattributes` i `.editorconfig` z paczki, **dopiero potem** pierwsze `git add`; `.gitignore` (GT-06); repo `gh repo create NightBossman/Yoink --public` z polem „About”, tematami, zabezpieczeniami i licencją (RP-01–RP-05); `CLAUDE.md`, `GEMINI.md`; zagajniki pomocników z liścikami z `docs/szablony/OD-KIEROWNIKA.md` (PM-02); pusty folder `_skrzynka/`; pliki z paczki w repo bez zmian w treści.
**Pułapki:** `.gitattributes` dodany po pierwszym `git add` nie poprawia plików już zapisanych w indeksie i repo zostaje z CRLF (WAR-010). Pliki wzorcowe w `tests/fixtures/` muszą wejść do repo bajt w bajt (FM-07): sprawdzasz ich sumy SHA-256 przed commitem i po nim. Prywatny adres zastępczy GitHuba w tożsamości, inaczej push zostanie odrzucony (WAR-021). Zapis plików wyłącznie narzędziami edycji, nigdy przekierowaniem w PowerShellu (SR-05, WAR-001).
**Gotowe, gdy:** `git ls-files --eol` pokazuje LF w repo i w kopii roboczej dla wszystkich niepustych plików tekstowych, sumy plików wzorcowych są identyczne z paczką, a repo na GitHubie ma opis, tematy i licencję MIT.

Wynik (2026-12-10): Założono publiczne repo z samymi LF i wzorcami bajt w bajt, także w świeżym klonie; opis, tematy, MIT i zabezpieczenia ustawione.

---

### P01-K01-E02 · Stos, narzędzie budowania i manifest

**Cel:** dodatek budujący się z jednego polecenia i wczytujący się do Firefoksa.
**Zakres:** Node w wersji LTS przypiętej w `.nvmrc` i polu `engines`; Svelte 5 (bez SvelteKit), TypeScript 6, Vite. **Wybór narzędzia budowania dodatku** (KONCEPCJA, „Opcje warte świeczki”): gotowa platforma do budowania rozszerzeń (WXT) albo Vite z `web-ext`. Oba warianty budujesz na próbę i porównujesz według kryteriów: obsługa MV3 w Firefoksie z tłem jako stroną zdarzeń, przeładowywanie stron dodatku przy zmianach, wygoda `web-ext run`, czytelny i powtarzalny wynik budowania (Mozilla musi umieć go odtworzyć ze źródeł, RZ-10), liczba zależności, aktywność projektu. Wynik w DECYZJACH. Źródłowy manifest według RZ-01 z czterema wartościami pilnowanymi przez strażnika (ST-28) i uprawnieniami dokładnie z listy w KONCEPCJI; wersja `0.1.0` z `package.json`; `options_ui` z `open_in_tab`, żeby „Ustawienia” w panelu dodatków otwierały kartę; puste katalogi z `.gitkeep`, bez plików-zaślepek.
**Pułapki:** identyfikator `yoink@nightbossman` jest na zawsze (RZ-01). Tło przez `background.scripts`, nie przez service worker (RZ-03). Żadnej stałej listy `content_scripts` (RZ-05). Wersja w manifeście wyłącznie z `package.json` (GT-03, ST-21). Narzędzie, które wymaga kodu z internetu w wyniku budowania albo `eval`, odpada (RZ-01). Nowa wersja główna Svelte i TypeScript 7 to sprawy zastrzeżone.
**Gotowe, gdy:** `npm run build` daje dodatek, `web-ext lint` na nim nie zgłasza błędów, a `web-ext run` w jednorazowym profilu wczytuje go do Firefoksa Beta bez błędów w konsoli tła.

Wynik (2026-12-10): Wybrano Vite z `web-ext` po próbie z WXT; build daje dodatek 0.1.0, lint bez błędów, Firefox Beta 163 wczytuje go bez błędów tła.

---

### P01-K01-E03 · Narzędzia jakości

**Cel:** każda klasa błędów ma automat, który ją łapie przed commitem.
**Zakres:** svelte-check jako sprawdzenie typów; ESLint z regułami opartymi na typach i wtyczką Svelte; Stylelint z wymuszaniem tokenów (WG-01); Oxfmt; knip; Vitest w trybie jednorazowym (`vitest run`). Wyłączenia: Oxfmt nie rusza plików `.md` dokumentacji ani `tests/fixtures/` (FM-07), ESLint i kontrola tekstów pomijają `tests/fixtures/` i `tests/lint-fixtures/` (TE-13).
**Pułapki:** samo `tsc` nie sprawdza komponentów Svelte (WAR-012). Knip musi znać wszystkie punkty wejścia dodatku: tło, okienko, strony dodatku, skrypty wstrzykiwane na strony i workery; bez tego zgłosi połowę kodu jako martwą. Punkty wejścia bierzesz z konfiguracji narzędzia budowania albo z manifestu, a nie z listy wpisanej drugi raz. Stylelint dla plików `.svelte` potrzebuje składni `postcss-html`. Każde narzędzie przez ogranicznik obciążenia (SR-13), nigdy w trybie obserwacji.
**Gotowe, gdy:** każde narzędzie przechodzi na czystym repo i zgłasza błąd na celowo zepsutym pliku (sprawdzone i cofnięte, bez śladu w repo).

Wynik (2026-12-10): Sześć narzędzi przez ogranicznik przechodzi na czystym repo i każde zgłosiło błąd na zepsutym pliku; Stylelint 17 zamiast 18 przez Node 24.14 (D-0038).

---

### P01-K01-E04 · Testy w Firefoksie

**Cel:** oba poziomy testów z TE-10 działają lokalnie na Windowsie i w CI na Linuksie.
**Zakres:**
- **Poziom stron dodatku:** Playwright z kompilacją Firefoksa, serwer testowy na Twoim porcie (SR-07), wspólna atrapa `browser.*` w `tests/support/` (TE-04; jeśli narzędzie budowania z E02 ma gotową, używasz jej), axe-core (`@axe-core/playwright`, WG-15), `npm run shots` w profilach z TE-11, pomiar symetrii bloków `data-os` (WG-16).
- **Poziom dodatku wczytanego do Firefoksa:** wybór narzędzia (geckodriver z instalacją dodatku na czas sesji albo WebDriver BiDi) po sprawdzeniu aktualnego stanu; wynik w DECYZJACH. Każdy przebieg w świeżym, jednorazowym profilu (SR-08), z ustawieniami testowymi w jednym pliku (w tym `extensions.background.idle.timeout` do testów uśpienia tła, RZ-12).
- **Strony testowe** w `tests/strony/` serwowane lokalnie pod kilkoma nazwami hostów, żeby katalog widział je jako różne strony (np. `pl.wikipedia.test` i `en.wikipedia.test`). Firefox potrafi skierować wybrane nazwy na komputer lokalny ustawieniem `network.dns.localDomains` w profilu testowym; sprawdzasz, czy działa w obu narzędziach.
- **Test dymny:** dodatek wczytuje się, tło startuje bez błędów, strona testowa się otwiera.
**Pułapki:** Playwright wczytuje rozszerzenia wyłącznie w Chromium, więc do drugiego poziomu się nie nadaje (TE-10). Testy czekają na zdarzenia, nie na stały czas (TE-05, HAK-010). Liczba procesów testów ze zmiennej `LIMIT_CORES` ustawianej przez ogranicznik (SR-13). Profil właściciela jest nietykalny (AGENTS). Przeglądarki testowe pobierane przez narzędzia trafiają do cache, a nie do repo (SR-09).
**Gotowe, gdy:** test dymny przechodzi lokalnie na obu poziomach, a drugi poziom rozróżnia `pl.wikipedia.test` i `en.wikipedia.test` jako dwa hosty.

Wynik (2026-12-10): Test dymny przechodzi na obu poziomach; drugi to własny klient WebDriver BiDi w Firefoksie Beta 163 bez okna, który widzi `pl.wikipedia.test` i `en.wikipedia.test` jako dwa hosty.

---

### P01-K01-E05 · Reguły projektowe w linterze

**Cel:** twarde reguły z AGENTS zamienione w blokady maszynowe.
**Zakres:** reguły ESLinta, każda z fragmentem negatywnym w `tests/lint-fixtures/` i testem, który oczekuje błędu (TE-13):
- `indexedDB` poza `src/data/`; `browser.storage` poza modułem ustawień (DN-10); `browser.downloads` poza modułami eksportu i kopii,
- `Date.now()`, `new Date()` i `performance.now()` poza modułem czasu (wyjątek: znaczniki pomiarów, WD-09),
- surowy `requestAnimationFrame` poza harmonogramem animacji (WD-05),
- `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` i `navigator.sendBeacon` w całym kodzie dodatku (DN-12); jedyny przewidziany wyjątek, wczytywanie plików z wnętrza paczki dodatku w module słownika odmian, dodaje dopiero K07,
- `eval`, `new Function`, `innerHTML`, `outerHTML`, `insertAdjacentHTML` i `{@html}` poza modułem bezpiecznego wyświetlania Markdowna,
- `Math.random()` poza generatorem identyfikatorów i generatorem danych testowych (TE-06),
- tekst wpisany na sztywno w komponentach (PL-01),
- komentarze dłuższe niż 3 linie i zakomentowany kod (AGENTS, „Komentarze”).
**Pułapki:** reguła z literówką albo złym typem wyłącza się po cichu (WAR-011), dlatego test każdej reguły na fragmencie negatywnym jest obowiązkowy. Wyjątki dla konkretnych modułów zapisujesz w konfiguracji ESLinta z komentarzem i odwołaniem do reguły, a nie komentarzami wyłączającymi w kodzie.
**Gotowe, gdy:** test fragmentów negatywnych przechodzi, czyli każdy fragment daje dokładnie oczekiwany błąd.

Wynik (2026-12-10): Szesnaście fragmentów daje dokładnie oczekiwane błędy, a celowa literówka w tabeli zakazów wywraca test; zakazy z tabeli `BANS` i dwie reguły własne (D-0041, D-0042).

---

### P01-K01-E06 · Bramka, hak i strażnik

**Cel:** jedno polecenie sprawdza wszystko, a commit łamiący reguły nie przechodzi.
**Zakres:** `npm run check` i `npm run check:category`, wznawiane od kroku, który zawiódł (`--od <krok>`, TE-03), z `node scripts/stoper.mjs status` na końcu (PA-09). Strażnik repo w Ruście z kontrolami z ZASADY-STRAZNIK, w tym ST-28 (manifest) i ST-25 (budżet lektury). Hak przed commitem jako skrypt `sh` wyłącznie ze znaków ASCII, podpinany przez `prepare`, oznaczony jako wykonywalny (`git update-index --chmod=+x`, WAR-013). Hak jest w paczce startowej i wywołuje `node scripts/repo-guard.mjs --staged`: ten skrypt powstaje tutaj, uruchamia zbudowany plik strażnika i buduje go, gdy go brakuje albo źródła są nowsze (ST-01). Wszystkie skrypty w `.mjs`, nigdy `.ps1` (SR-05); ciężkie przez `scripts/load-limiter.mjs` (SR-13); `npm run ci:minutes` przez `scripts/ci-minutes.mjs` (CI-12).
**Pułapki:** strażnik nie dubluje ESLinta ani knipa (ST-03). Lista dozwolonych uprawnień w konfiguracji strażnika jest przepisana z KONCEPCJI jeden do jednego i ma test, który porównuje obie listy, żeby się nie rozjechały. Hak na Windowsie uruchamia Git Bash, a na Linuksie zwykły `sh`: żadnych konstrukcji tylko z Basha.
**Gotowe, gdy:** commit z czterolinijkowym komentarzem, z tekstem wpisanym na sztywno w komponencie albo z dodatkowym uprawnieniem w manifeście jest odrzucany, a polecenie uruchomione przez ogranicznik w trybie oszczędnym ma maskę rdzeni `3` i priorytet `BelowNormal`, razem z procesami potomnymi.

Wynik (2026-12-10): Strażnik w Ruście (0,3 s, `--staged` 0,25 s), hak z ESLintem na indeksie i bramki z `--od`; cztery próbne commity odrzucone, ogranicznik daje maskę 3 i `BelowNormal` całemu drzewu.

---

### P01-K01-E07 · Zamknięcie: CI, Pages i katalogi

**Rodzaj:** zamykający
**Cel:** CI i strona na Pages działają, katalogi dokumentacji są gotowe do pracy; Wielkie Testy kategorii i jej zamknięcie.
**Zakres:** workflow `ci` według ZASADY-CI (jedno zadanie, kroki od najtańszych, `web-ext lint` na końcu, cache z kluczami z plików zależności, 10 minut na zadanie i 8 na przebieg); publikacja strony dodatku na Pages po zielonym CI z plikiem `updates.json` w poprawnym formacie Mozilli i z pustą listą wersji (RP-06); nagłówek katalogu zdarzeń w `docs/ZDARZENIA.md`; w DECYZJACH sprzęt referencyjny i lista modułów; testy scenariuszowe: „naruszenie każdej twardej reguły zatrzymane przed commitem, czyste repo przechodzi bramkę kategorii i CI”.
**Pułapki:** procedura zamknięcia: PA-01, TE-09, CI-11, WD-09 (w tej kategorii pomiar dotyczy tylko CI i pętli pracy, WD-11). Pusty `updates.json` musi być poprawny, bo zainstalowany później Yoink zacznie go czytać (RZ-11). Workflow wydania (`release.yml`) jeszcze nie powstaje: należy do K12.
**Gotowe, gdy:** bramka kategorii i CI zielone, strona na Pages odpowiada pod adresem z manifestu, podsumowanie i „Co nowego” napisane.

Wynik (2026-12-10): Bramka kategorii (93 s) i CI (1:53) zielone za pierwszym razem, `updates.json` odpowiada pod adresem z manifestu; hak zatrzymuje 17 naruszeń; kategoria zamknięta na 0.1.0.
