# Zasady: strażnik repo

Strażnik repo (`repo-guard`) to mały program, który automatycznie pilnuje zasad projektu dających się sprawdzić maszynowo. Agenci zapominają, skrypty nie. Każda reguła, którą da się sprawdzić programem, powinna być sprawdzana programem. Identyfikatory `ST-NN` pozwalają opisom etapów wskazywać konkretne punkty.

## ST-01 Budowa

- Program w Ruście, w folderze `tools/repo-guard/`, jako samodzielny pakiet z własnym `Cargo.toml`. Rust jest wybrany ze względu na szybkość.
- **Wymagania wydajności:** pełny przebieg poniżej 1 sekundy, tryb `--staged` poniżej 0,5 sekundy (na buildzie release, na sprzęcie właściciela).
- Hak i skrypty npm uruchamiają **zbudowany plik wykonywalny**, a nie `cargo run`, które przy każdym wywołaniu sprawdza, czy trzeba coś przekompilować. Jeśli pliku wykonywalnego brakuje albo źródła są nowsze, skrypt najpierw go buduje.
- Do rozpoznawania komentarzy w plikach `.ts`, `.js` i `.svelte` potrzebne jest rozumienie napisów, szablonów tekstowych i wyrażeń regularnych, inaczej `https://` w napisie zostanie wzięte za komentarz. Wybór sposobu (parser z rodziny Oxc albo własny, prosty tokenizer) należy do Ciebie i trafia do DECYZJI. Wybrany: własny tokenizer (D-0043).
- Konfiguracja jest w `tools/repo-guard/config.json`: rozszerzenia plików tekstowych, wartości manifestu (ST-28) i wyjątki od kontroli jako przedrostki ścieżek przy identyfikatorze kontroli; przedrostek z ukośnikiem na końcu obejmuje cały folder.
- Każda kontrola ma własne testy w pakiecie strażnika.

## ST-02 Tryby i wynik

- `repo-guard`: sprawdza wszystkie pliki śledzone przez gita oraz nowe, nieignorowane, w stanie z kopii roboczej, żeby bramka widziała plik, zanim trafi do indeksu.
- `repo-guard --staged`: sprawdza dokładną zawartość przygotowaną do commita. Uruchamia go hak przed commitem (GT-08) przez `scripts/repo-guard.mjs --staged`, który potem uruchamia ESLinta na treści plików z indeksu (D-0042, D-0044).
- Każde naruszenie jest zgłaszane z identyfikatorem kontroli, ścieżką pliku i numerem linii, np. `ST-10 src/engine/clock.ts:42: komentarz ma 5 linii (limit 3)`.
- Kod wyjścia różny od zera, gdy jest choć jedno naruszenie.
- **Strażnik niczego nie poprawia ani nie usuwa.** Tylko zgłasza.
- Skrypt `npm run guard` uruchamia pełny przebieg, a `npm run check` zawiera go. W CI strażnik jest pierwszym, najszybszym zadaniem.

## ST-03 Granica odpowiedzialności

Komunikat „repo-guard OK” oznacza przejście **tych konkretnych kontroli** i nic więcej. Strażnik nie ocenia sensu komentarzy, poprawności dodatku ani jakości kodu, nie wykrywa też dowolnego sekretu wklejonego w kod. Poprawność dodatku, jakość i bezpieczeństwo sprawdzają testy, ESLint, knip, svelte-check, `web-ext lint` i przegląd zmian.

## Kontrole

### ST-10 Komentarze

Blok komentarza ma najwyżej 3 linie treści, łącznie z komentarzami dokumentującymi. Jedyny wyjątek to opis pliku na jego początku (ST-26, ST-27), który może mieć do 6 linii. Linie, na których są wyłącznie znaczniki komentarza (`/**`, `*/`, `<!--`, `<!-- @component`, `-->`), nie liczą się do limitu. Dotyczy plików `.ts`, `.js`, `.mjs`, `.svelte`, `.css` i `.rs` (sam strażnik). W plikach `.svelte` obowiązują trzy składnie naraz: `<!-- -->` w znacznikach, `//` i `/* */` w skrypcie oraz `/* */` w stylach. Blokiem są też kolejne komentarze liniowe w sąsiednich liniach, a w CSS kolejne jednoliniowe komentarze `/* */` w sąsiednich liniach.

**Podział z ESLintem (D-0042).** W plikach, które lintuje ESLint (`.ts`, `.js`, `.mjs` i `.svelte` poza stylami), ten limit i zakaz zakomentowanego kodu egzekwuje reguła `yoink/comment-limits`. Strażnik sprawdza ST-10 w `.css`, w stylach plików `.svelte` i w `.rs`, żeby nie dublować ESLinta (ST-03).

### ST-11 STATUS

`docs/STATUS.md` ma najwyżej 60 linii (licząc bez komentarzy HTML), a każda linia najwyżej 200 znaków. Sam limit linii łatwo obejść, pisząc całe akapity w jednej linii, a wtedy STATUS przestaje być tablicą i zamienia się w dziennik. Wiedza trwała należy do HACZYKÓW, a STATUS podaje tylko jej numer.

### ST-12 Niedozwolone pliki

Rozpoznawane po nazwach i rozszerzeniach: `.env` i `.env.*`, klucze prywatne (`*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa` i pokrewne), keystore'y, `.npmrc` zawierający token, spakowane dodatki (`*.xpi`) i źródło słownika odmian (archiwum PoliMorfu).

### ST-13 Rzeczy wymagające innej kontroli

Dowiązania symboliczne i podmoduły gita są zgłaszane jako wymagające innej kontroli, bo strażnik nie potrafi ich sprawdzić.

### ST-14 Zawartość robocza

Nic z folderów `_robocze/` i `_skrzynka/` nie jest śledzone przez gita.

### ST-15 Testy poza `src/`

W `src/` nie ma plików testów (`*.test.*`, `*.spec.*`). Testy leżą w `tests/`, w strukturze odzwierciedlającej `src/`.

### ST-16 Artefakty i rozmiar

Nie są śledzone: `node_modules/`, `dist/`, `.cache/`, `coverage/`, `playwright-report/`, `test-results/`, `web-ext-artifacts/`, foldery `target/` i foldery wyjściowe narzędzia budowania dodatku. Plik większy niż 5 MB jest zgłaszany, chyba że figuruje na liście wyjątków strażnika, uzasadnionej wpisem w DECYZJACH (GT-11).

### ST-17 Kodowanie

Pliki tekstowe (według listy rozszerzeń) są poprawnym UTF-8, nie mają BOM i mają wyłącznie końce linii LF. Ta kontrola wyłapuje mechanicznie wszystkie pułapki PowerShella 5.1 (SR-05).

### ST-18 Nazwy

- Wszystkie śledzone ścieżki są wyłącznie ASCII.
- Pliki fundamentalne istnieją z dokładnie poprawną wielkością liter: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `docs/STATUS.md`, `docs/INDEKS.md`, `docs/SLOWNIK.md`, `docs/KONCEPCJA.md`, `docs/DECYZJE.md`, `docs/HACZYKI.md`, `docs/UWAGI.md`, `docs/DLUG.md`, `docs/ZDARZENIA.md`, `docs/SKRZYNKA.md`, `docs/WARSZTAT.md`, `docs/STOPER.md`, `docs/FORMATY.md`, `SECURITY.md`, `LICENSE` oraz plik bieżącej pętli. Windows nie rozróżnia wielkości liter w nazwach, a git na Windowsie domyślnie też nie, więc zmiana `STATUS.MD` na `STATUS.md` może przejść niezauważona lokalnie i zepsuć się gdzie indziej.

### ST-19 Indeks

`docs/INDEKS.md` jest zgodny z rzeczywistością w obie strony: każdy plik w nim wymieniony istnieje, a każdy plik `.md` w `docs/` jest w nim wymieniony. Wyjątek: pliki w `docs/raporty/` i `docs/szablony/`, które indeks opisuje jako foldery.

### ST-20 Odwołania do haczyków i warsztatu

Każde odwołanie `HAK-NNN` w kodzie i dokumentacji ma odpowiadający wpis w `docs/HACZYKI.md`, a każde odwołanie `WAR-NNN` w `docs/WARSZTAT.md`.

### ST-21 Wersje

Numer wersji w `package.json` jest zgodny z najnowszym wydaniem w `CHANGELOG.md` (którego format sprawdza osobny automat w budowaniu, WPISY sekcja 7). Źródłowy manifest dodatku nie ma wpisanej wersji albo ma dokładnie tę samą, bo build bierze ją z `package.json` (GT-03). Najnowsza wersja w `updates.json` nie jest wyższa niż `package.json` i ma tag wydania. Kontrola obowiązuje dla każdego z tych plików od chwili, gdy istnieje.

### ST-22 Prywatność

W śledzonych plikach tekstowych nie ma ścieżek z profilu użytkownika Windows (np. `C:\Users\` albo `/c/Users/` z nazwą użytkownika), adresów IP z sieci lokalnej ani nazw sieci. Wyjątki (np. testy samego strażnika i ten plik, który opisuje wzorce) są wymienione w konfiguracji strażnika. Nazwę komputera i nazwy sieci Wi-Fi podaje strażnikowi `scripts/repo-guard.mjs`, tylko nazwy o kształcie identyfikatora (z cyfrą, `-`, `_` albo wielką literą w środku), bo zwykłe słowo niczego nie zdradza i myliłoby się z prozą (D-0043). Testy strażnika składają przykładowe ścieżki i adresy w czasie działania, więc wyjątku nie potrzebują.

### ST-23 Licencje zasobów

Każdy plik graficzny i fontowy pochodzący z zewnątrz (nie wygenerowany w projekcie i nie zainstalowany jako pakiet npm) oraz słownik odmian zbudowany z PoliMorfu mają wpis w `AUTORZY.md`: plik, autor, źródło, licencja i ewentualne zmiany.

### ST-24 Pozostałości szablonów

W dokumentacji i plikach w katalogu głównym nie ma niewypełnionych pól szablonów w postaci `{{NAZWA}}`. Wyjątki: folder `docs/szablony/`, gdzie pola są celowe, i ten plik, który je opisuje.

### ST-25 Budżet lektury

Pliki czytane na początku każdej sesji mają limity rozmiaru, bo każdy bajt w nich kosztuje w każdej sesji, a puchnięcie jest powolne i niewidoczne:

| Plik | Limit |
|---|---|
| `AGENTS.md` | 13 KB |
| `docs/SLOWNIK.md` | 24 KB |
| plik kategorii (`docs/PNN/KYY-*.md`) | 32 KB |
| razem z `docs/STATUS.md` | 80 KB |

80 KB polskiego tekstu to rząd 25–30 tysięcy tokenów: kilka procent dużego okna kontekstu. Przekroczenie nie oznacza, że trzeba coś skracać na siłę, tylko że plik robi za dużo: słownik dzieli się na części według obszarów dodatku (INDEKS mówi, którą czytać), kategoria na dwie, a procedura z AGENTS przenosi się do pliku zasad z wyzwalaczem.

### ST-26 Opis komponentu

Każdy plik `.svelte` zaczyna się w pierwszej linii od komentarza `<!-- @component`. To standardowy sposób dokumentowania komponentów w Svelte: edytor pokazuje ten opis po najechaniu na komponent i formatuje go jak Markdown. Pierwsza linia nie może być `<script>` ani niczym innym. Przykład:

```svelte
<!-- @component
Wpis Worka: plakietka strony, data, treść wycinka i flaga „Do zgłębienia”. Kliknięcie rozwija szczegóły.
-->
```

Opis mieści się w pierwszych 6 liniach pliku, tak jak nagłówek z ST-27. Mówi, czym komponent jest i do czego służy. Właściwości opisuje typ `Props` z komentarzami `/** */` przy polach, które nie tłumaczą się same, a nie kolejny akapit w opisie.

### ST-27 Nagłówek pliku

Każdy śledzony przez gita plik źródłowy, skrypt i plik konfiguracji w kodzie (`.ts`, `.js`, `.mjs`, `.css`, `.rs`, także `vite.config.ts` czy `eslint.config.js`) zaczyna się komentarzem, który mówi, co plik robi. Wyjątek to pliki generowane automatycznie przez narzędzia. Pliki `.svelte` mają swój opis z ST-26, a wymagania treści są te same:

- **Pełne zdanie, które opisuje:** „Liczy klucz przełącznika z zaznaczonego tekstu: ucina go i obcina spacje z brzegów tak samo jak Firefox.” Nie wycinek, z którego ucięto początek („Klucz przełącznika (…): ucięcie i obcięcie…”), nie polecenie („Mierz…”), nie zwracanie się do kogoś („Tutaj trzymamy…”).
- **Zrozumiały bez dokumentacji:** ktoś, kto zna tylko ten plik, wie, do czego on służy. Odsyłacz do zasady albo haczyka wolno dopisać na końcu jako dodatek („Zasady: SR-13.”), nigdy zamiast opisu.
- **Bez historii pracy:** identyfikatory etapów, numery funkcji z dokumentacji i znaki paragrafu (`§`) nie należą do kodu. Historia jest w gicie.
- **W pierwszych 6 liniach pliku**, licząc od pierwszej (po ewentualnej linii `#!`). To górna granica, a nie norma: opis ma tyle linii, ile potrzebuje. Żadnych pustych linii komentarza ani miejsca zostawionego na zapas. Pozostałe komentarze w pliku mają limit 3 linii z ST-10.

Strażnik sprawdza, czy nagłówek jest, czy kończy się najpóźniej w 6. linii i czy nie ma w nim pustych linii, oraz zgłasza w komentarzach identyfikatory etapów (`PXX-KYY-EZZ`) i znak `§`. Treść ocenia kierownik, bo jej sensu automat nie zmierzy.

### ST-28 Manifest dodatku

Źródłowy manifest dodatku ma:

- identyfikator dokładnie `yoink@nightbossman`,
- deklarację zbierania danych dokładnie „none”,
- adres aktualizacji dokładnie `https://nightbossman.github.io/Yoink/updates.json`,
- miejsce przycisku `action.default_area` dokładnie `navbar` (HAK-072),
- wyłącznie uprawnienia z listy dozwolonych w konfiguracji strażnika (lista odpowiada sekcji „Prywatność i uprawnienia” w KONCEPCJI),
- minimalną wersję Firefoksa równą wartości w konfiguracji strażnika (dziś `140.0`, RZ-01).

Zmiana pierwszych pięciu to sprawa zastrzeżona dla właściciela (AGENTS), więc strażnik zatrzymuje ją przed commitem. Minimalną wersję podnosisz sam, ale tylko razem z wpisem w DECYZJACH i zmianą konfiguracji strażnika w tym samym commicie.

## Rozbudowa

Nowa kontrola dostaje kolejny wolny identyfikator `ST-NN`, testy w pakiecie strażnika i wpis w tym pliku. Jeśli wynika z decyzji, ma też wpis w DECYZJACH. Kontrole się nie dublują z innymi narzędziami: strażnik pilnuje plików, dokumentacji i kodowania, ESLint sensu kodu, a knip martwego kodu.
