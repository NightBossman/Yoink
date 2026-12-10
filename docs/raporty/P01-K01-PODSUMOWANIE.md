# P01-K01 · Fundament

**Zamknięta:** 2026-12-10 · **Etapy:** P01-K01-E01 … E07 · **Wersja:** 0.1.0

## Co powstało
- Publiczne repo `NightBossman/Yoink` z opisem, tematami, licencją MIT, zabezpieczeniami i formularzami zgłoszeń po polsku.
- Yoink buduje się jednym poleceniem i wczytuje do Firefoksa Beta: przycisk na pasku narzędzi i karta „Ustawienia” z panelu dodatków.
- Twarde reguły z AGENTS mają automaty: ESLint z regułami projektowymi, Stylelint na tokenach i strażnik repo w Ruście; hak przed commitem zatrzymuje 17 sprawdzonych rodzajów naruszeń.
- Dwa poziomy testów w Firefoksie: strony dodatku w Playwrighcie z kontrolą dostępności i symetrii oraz dodatek wczytany do prawdziwego Firefoksa Beta przez WebDriver BiDi.
- Jedno polecenie sprawdza wszystko: bramka etapu (ok. 1 min) i bramka kategorii (ok. 1,5 min), wznawiane od kroku, który zawiódł.
- CI na GitHubie uruchamia tę samą bramkę kategorii przy każdym pushu, w niecałe 2 minuty.
- Witryna Yoinka `nightbossman.github.io/Yoink` w stylu Matówki, z plikiem aktualizacji, z którego Firefox będzie pobierał kolejne wersje od 1.0.0.
- Ogranicznik obciążenia i stoper: ciężkie polecenia zostawiają właścicielowi wolne rdzenie, a czas każdego etapu jest zapisany.

## Przebieg
- E01 Repozytorium i higiena.
- E02 Stos, narzędzie budowania i manifest (Vite z `web-ext` po próbie z WXT).
- E03 Narzędzia jakości.
- E04 Testy w Firefoksie.
- E05 Reguły projektowe w linterze.
- E06 Bramka, hak i strażnik.
- E07 Zamknięcie: CI, Pages i katalogi.

Etapów dodatkowych nie było.

## Pliki i zmiany
- **Dodatek (`src/`):** manifest, puste tło, karta ustawień, `APP_NAME` i teksty w `i18n/`, `.gitkeep` w `data/` i `content/`; tokeny, ikony i nazwy liczb z paczki startowej.
- **Witryna (`site/`):** strona, style i `updates.json`; `scripts/site.mjs` dokłada tokeny i ikonę.
- **Narzędzia:** `scripts/` (bramka, uruchamianie strażnika, minuty CI, audyt, składanie witryny; ogranicznik i stoper z paczki, poprawione), `tools/repo-guard/` (Rust, 43 testy), `tools/eslint-rules/`; konfiguracje Vite, TypeScriptu, ESLinta, Stylelinta, Oxfmt, knipa, Vitesta, Playwrighta i `web-ext`.
- **Testy (`tests/`):** narzędzia w `support/` (atrapa `browser.*`, serwer testowy, klient BiDi, widoki), `pages/`, `firefox/`, `lint-fixtures/` (16 fragmentów), `scripts/`, `githooks/`, `tools/`, `site/`, `scenariusze/`; strony testowe udające Wikipedię.
- **CI:** `.github/workflows/ci.yml` i `pages.yml`.
- **Dokumentacja:** DECYZJE D-0036–D-0049, WARSZTAT WAR-038–WAR-057, HACZYKI HAK-073, doprecyzowane ST-01, ST-02, ST-10, ST-22 i RP-06, INDEKS.
- **Diff-stat** od paczki startowej do `520bc6b`: 114 plików, 17 323 linie dodane, 54 usunięte, w tym 10 765 linii lockfile'i.

## Testy i jakość
Testy logiki: 76 w 8 plikach, 23 s; strony dodatku i witryna: 17 testów, 22,5 s; dodatek w Firefoksie Beta: 4 testy, 14,4 s; strażnik: 43 testy. Najwolniejsze: scenariusz haka (cały plik 28 s, dwa przebiegi z ESLintem 11,8 s i 8,5 s, bo każdy uruchamia ESLinta z typami), dalej `load-limiter.test.ts` (1,4 s) i `eslint.config.test.ts` (1,3 s). Duplikatów nie ma: `eslint.config.test.ts` sprawdza dokładne błędy każdej reguły, a scenariusz to, że hak je zatrzymuje. svelte-check, ESLint, Stylelint, knip, Oxfmt i strażnik bez uwag. CI: jedyny przebieg z kodem 2:12 (zadanie `ci` 1:53, publikacja 0:15), limit 8 minut; 3 minuty w grudniu, repo publiczne poza pulą (CI-12).

## Wydajność
W tej kategorii tylko CI i pętla pracy (WD-11); dodatek nie ma jeszcze czego mierzyć. Na sprzęcie referencyjnym (D-0047), w trybie auto ogranicznika: bramka etapu ok. 75 s (z testami zależnymi od zmian, wśród nich scenariusz), bramka kategorii 92,7 s (w E06 66 s; przyrost to scenariusz i witryna w testach stron), wszystkie testy logiki 23 s, build 1,9 s, start `web-ext run` do wczytania dodatku 6,9 s bez okna. CI: bramka 57,6 s. Porównania z poprzednią kategorią brak, bo to pierwsza. Nowych pozycji w DLUG brak, bezpiecznik: zero pozycji twardych.

## Audyt
Zależności dodatku: brak alarmów (dodatek nie ma zależności produkcyjnych). Narzędzia deweloperskie: pięć porad o średniej wadze w łańcuchu `web-ext` (trzy w css-what 6.2 przez addons-linter i cheerio, dwie w minimatch 10.2 przez multimatch); Dependabot ma trzy otwarte, dwie zamknął sam. Poprawki u źródła nie ma: `web-ext` 10.9 jest najnowszy. Ocena: narzędzia czytają wyłącznie pliki projektu, więc ani przepełnienie stosu, ani wstrzyknięcie CSS nie mają wejścia; zostają do następnego audytu. `npm outdated`: TypeScript 7.0.2 (przejście zastrzeżone dla właściciela, a dziś niewykonalne: typescript-eslint i svelte-check dopuszczają TypeScript tylko do 6.x) i `@types/node` 26 (zostaje 24 razem z Node 24, D-0036).

## Czas produkcji
E04 (53:38) przekroczył dwukrotność mediany: w jednym etapie powstały oba poziomy testów, z próbą narzędzi przed wyborem własnego klienta WebDriver BiDi. Pełne statystyki dopisał stoper pod tabelą kategorii.

## Decyzje
- D-0036 · Node 24 LTS · stos na wersji z długim wsparciem.
- D-0037 · Narzędzie budowania: Vite z `web-ext` · prostszy i powtarzalny build niż WXT.
- D-0038 · Narzędzia jakości i ich ustawienia · sześć narzędzi przez ogranicznik, Stylelint 17 z powodu Node 24.14.
- D-0039 · Testy z wczytanym dodatkiem: własny klient WebDriver BiDi · zero zależności, dostęp do tła i konsoli dodatku.
- D-0040 · Testy stron dodatku: Playwright z Firefoksem i axe-core · szybkie testy widoków z kontrolą dostępności.
- D-0041 · Reguły projektowe w ESLincie i miejsca modułów z wyjątkami · zakazy z jednej tabeli.
- D-0042 · Komentarze w plikach skryptów pilnuje ESLint, a strażnik resztę · brak podwójnej kontroli.
- D-0043 · Strażnik repo: własny tokenizer, jedna zależność · pełny przebieg 0,3 s.
- D-0044 · Bramki · etap sprawdza zmiany, kategoria wszystko.
- D-0045 · CI: jedno zadanie z bramką kategorii · CI i bramka lokalna nie mogą się rozjechać.
- D-0046 · Strona na Pages · publikacja po zielonym CI, tylko przy zmianie źródła witryny.
- D-0047 · Sprzęt referencyjny · i5-4670, 16 GB, 1920×1080, Firefox Beta.
- D-0048 · Lista modułów dodatku · każdy moduł ma z góry swoje miejsce.
- D-0049 · Wersja zamkniętej kategorii · MINOR równy numerowi kategorii; K01 to 0.1.0.

## Haczyki odkryte
- HAK-073 · kontrola manifestu w buildzie widziała wynik bez stron HTML, dopóki jej krok `generateBundle` nie dostał `order: 'post'`.
- WAR-048 do WAR-050 · drugi poziom testów: dostęp systemowy BiDi, `console.error` tła tylko z wyjścia Firefoksa, czekanie na `load` po przebudzeniu tła.
- WAR-057 · ESLint z typami nie sprawdza pliku spoza dysku; test haka na tymczasowym indeksie.

## Odstępstwa i dług
Brak.

## Kandydaci na czerwone szwy
- „Strona” w SŁOWNIKU znaczy host, a dokumentacja procesu mówi „strona na Pages”; w produkcie i na witrynie używane jest słowo „witryna”.
- Witryna stoi na Matówce z plamami tła i szkłem, a karta ustawień na jednolitej powierzchni; wspólne tło dla stron dodatku przyjdzie z komponentami w K02.
- Witryna i karta ustawień pokazują kroje systemowe do czasu dołączenia Manrope i Inter.

## Materiał dla pętli 2
- Domyślne etykiety zgłoszeń GitHuba po angielsku; sekcja pakietów na stronie repo do 1.0.0.
- `web-ext run` nie odświeża otwartych kart Yoinka po przeładowaniu dodatku.
- Firefox Playwrighta (159) to inna kompilacja niż Beta właściciela (163); atrapa `browser.*` rośnie z pierwszym użytym interfejsem.
- Heurystyki reguł: tekst bez polskich liter w danych, zakomentowane wywołanie bez średnika, ukośnik po `}` w tokenizerze strażnika, nazwy sieci w zwykłej postaci.
- Zakazy nie obejmują `importScripts`, `new Image().src` ani `DOMParser`; `storage.session` będzie wymagał modułu w `src/data/`.
- `AGENTS.md` 12 bajtów pod limitem ST-25.
- Witryna bez zrzutu i linku do pliku `.xpi`; scenariusz nie obejmuje Stylelinta, bo hak go nie uruchamia.
- Nowych zdarzeń bez słuchaczy nie ma: dodatek nie emituje jeszcze żadnych.

## Co nowego
Yoink wczytuje się do Firefoksa: ma swój przycisk na pasku narzędzi, a „Ustawienia” w panelu dodatków otwierają jego kartę. Ma też własną witrynę z opisem pod adresem nightbossman.github.io/Yoink; to z niej Firefox będzie sam pobierał nowe wersje, gdy pojawi się pierwsze wydanie. Samo zgarnianie przyjdzie w kategorii Zgarnianie.

## Dla następnej kategorii
- K02 zakłada moduły czasu, tekstów, danych i ustawień pod miejscami z D-0048; wyjątki ESLinta już na nie czekają (D-0041).
- Wersja po zamknięciu K02: 0.2.0 (D-0049), z wpisem w CHANGELOG w tym samym commicie.
- CI uruchamia bramkę kategorii przy każdym pushu, więc zepsuty widok wyjdzie najpóźniej tam; nowy widok dopisujesz w `tests/support/views.ts`.
- Grafiki repo (P01-K02-E07) mogą trafić także na witrynę: zmiana w `site/` sama ją opublikuje po zielonym CI.
- Ślad na dysku: około 675 MB z 5 GB.
