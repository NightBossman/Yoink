# INDEKS dokumentacji

Mapa całej dokumentacji Yoinka. Odpowiada na pytanie „co czytać i kiedy”, a nie „jak to zrobić”. Strażnik repo (ST-19) pilnuje, żeby każdy plik z `docs/` był tu opisany, a każdy opisany istniał.

---

## 1. Rodzaje prawdy

Dokumentacja jest podzielona według tego, **jak długo żyje** dana informacja. Mieszanie ich w jednym pliku to główny powód, dla którego dokumentacja projektów agentowych się psuje: status zamienia się w dziennik, plan w notatki, a decyzji nie da się odnaleźć.

| Rodzaj | Gdzie | Pytanie | Cykl życia |
|---|---|---|---|
| Koncepcja | `KONCEPCJA.md` | czym ten dodatek jest | zmienia się rzadko, tylko przy nowej pętli albo decyzją |
| Formaty | `FORMATY.md` | jak dokładnie wyglądają pliki eksportu i kopii | zmienia się tylko razem z plikami wzorcowymi i kodem, w jednym commicie (FM-07) |
| Plan | `PETLA-N.md`, `PNN/` | co będzie | zmienia się rzadko, nowa praca dochodzi kolejnym numerem |
| Status | `STATUS.md` | gdzie jesteśmy teraz | przepisywany przy każdym etapie |
| Decyzje | `DECYZJE.md` | dlaczego tak, a nie inaczej | tylko dopisywane, nigdy edytowane wstecz |
| Dziennik | `raporty/` | jak próbowano i co nie wyszło | tylko dopisywany, datowany |
| Haczyki | `HACZYKI.md` | co gryzie w kodzie dodatku i jak się bronić | dopisywane, numery stałe |
| Warsztat | `WARSZTAT.md` | pułapki procesu produkcji (narzędzia, środowisko, git, CI, podpis Mozilli) i jak sobie z nimi poradzono | dopisywany, zmieniają się stany, numery stałe |
| Zdarzenia | `ZDARZENIA.md` | co Yoink robi i kto na to reaguje | zmienia się razem z kodem, w tym samym commicie, sprawdzany automatem |
| Dług | `DLUG.md` | co świadomie odłożono i do kiedy | pozycje znikają po spłacie |
| Uwagi | `UWAGI.md` | co powiedział właściciel i co z tym zrobiono | dopisywane, zmienia się tylko stan |
| Stoper | `STOPER.md` | ile trwał każdy etap i każde inne zadanie | dopisywany wyłącznie przez skrypt |
| Skrzynka | `SKRZYNKA.md` | co właściciel wrzucił do skrzynki i co z tym zrobiono | tylko dopisywana |
| Changelog | `../CHANGELOG.md` | co dostał właściciel; podstawa widoku „Co nowego” | tylko dopisywany, bez procesu |

---

## 2. Pliki fundamentalne

| Plik | Co zawiera | Kiedy czytać |
|---|---|---|
| `../AGENTS.md` | konstytucja: rola, autonomia, rytuał startowy, twarde reguły | zawsze, na początku sesji |
| `STATUS.md` | gdzie jesteśmy, następny krok | zawsze, zaraz po AGENTS |
| `INDEKS.md` | ten plik | na początku sesji: sekcja 4 |
| `SLOWNIK.md` | nazwy pojęć Yoinka: polska w interfejsie, angielska w kodzie, i określenia robocze | zawsze, w całości |
| `KONCEPCJA.md` | założenia dodatku, funkcje, ozdoby, uprawnienia, budżety i zakres wersji 1.0.0 | przy etapach dotyczących funkcji; wybrane sekcje |
| `PETLA-1.md` | kategorie pętli 1, warunki odbioru, przygotowania pod pętlę 2 | sekcja bieżącej kategorii |
| `P01/` | pliki kategorii pętli 1 z opisami etapów | plik bieżącej kategorii, w całości |
| `PETLA-2.md` | szkielet pętli 2: kształt, oczekiwane pozycje, materiał wejściowy | w P01-K10-E06, przy zamknięciu pętli 1 i przy planowaniu pętli 2 |
| `wzorce/` | wzorzec wyglądu (`matowka.dc.html`, jasna Matówka, ze zrzutem `matowka.webp`, bo sam plik nie renderuje się poza pokazem stylów) i wzorzec brzmienia (`pokaz-brzmien.html`) | przy etapach z interfejsem i z dźwiękiem; wzorców nie zmieniasz (WG-16, DZ-03) |
| `DECYZJE.md` | dziennik decyzji, w tym wszystkie z planowania i wartości domyślne opcji | wskazane numery i najnowsze wpisy |
| `HACZYKI.md` | pułapki kodu dodatku od strony objawu, ze spisem obszarów | wpisy z obszaru bieżącego etapu |
| `WARSZTAT.md` | pułapki procesu, pisane przez agentów dla agentów | wyszukanie po narzędziu i komunikacie, zanim postawisz diagnozę |
| `ZDARZENIA.md` | katalog zdarzeń Yoinka i ich słuchaczy, z planem zdarzeń pętli 1 | przy etapach dodających zdarzenia lub reakcje |
| `DLUG.md` | dług techniczny i wydajnościowy z terminami | na przystankach wydajności i przy porządkach |
| `UWAGI.md` | katalog uwag właściciela | gdy przychodzą nowe uwagi albo przy planowaniu pętli |
| `SKRZYNKA.md` | historia skrzynki właściciela | gdy w `_skrzynka/` coś jest |
| `STOPER.md` | czasy produkcji etapów i zadań, z podsumowaniami kategorii | przy planowaniu pętli i przy zamknięciu kategorii |
| `EFFORT-P01.md` | rada co do effortu dla właściciela | **nie jest instrukcją dla agentów: pomijasz** |

---

## 3. Pliki zasad

Każdy plik ma własny prefiks reguł. Reguły przywołuje się identyfikatorem (np. „obowiązuje `WD-05`”), bez przepisywania treści.

| Plik | Prefiks | Zakres |
|---|---|---|
| `ZASADY-SRODOWISKO.md` | `SR` | komputer właściciela, obciążenie, PowerShell, kodowanie, ścieżki, porty, przeglądarki, dysk, GitHub CLI |
| `ZASADY-GIT.md` | `GT` | tożsamość, gałęzie, commity, `.gitignore`, kodowanie, haki, tagi, historia, rozmiar plików |
| `ZASADY-STRAZNIK.md` | `ST` | strażnik repo i jego kontrole |
| `ZASADY-TESTY.md` | `TE` | co i jak testować, testy w Firefoksie na dwóch poziomach, Wielkie Testy, profile ekranu, testy reguł lintera, kwoty i dane wzorcowe |
| `ZASADY-CI.md` | `CI` | konfiguracja CI, limity czasu, cache, wydanie i podpis, audyt zależności, pula minut |
| `ZASADY-ROZSZERZENIE.md` | `RZ` | manifest, uprawnienia, tło, menu kontekstowe, skrypty na stronach, link do fragmentu, skróty, okienko, podpis, aktualizacje |
| `ZASADY-DANE.md` | `DN` | warstwa danych, baza, wycinek, dziennik, podsumowania, transakcje, kopie i import, migracje, ustawienia, czas w danych, prywatność |
| `FORMATY.md` | `FM` | pliki eksportu TXT, MD i JSON oraz kopie, znak po znaku, z plikami wzorcowymi |
| `ZASADY-WYDAJNOSC.md` | `WD` | rytm ścinania, gość na cudzej stronie, budżety, tło i czas, skrypt na stronie, magazyn w dużej skali, słownik, pomiar, przekrój kosztów |
| `ZASADY-WYGLAD.md` | `WG` | tokeny, kolory, szkło, płynność, elementy na cudzych stronach, ikony, zasoby, ozdoby i ustawienia, „O dodatku”, GitHub |
| `ZASADY-DZWIEK.md` | `DZ` | jeden moduł na Web Audio, wierność wzorcowi, miks, odtwarzanie w tle, higiena sygnału, ustawienia, pracownia |
| `ZASADY-POLONIZACJA.md` | `PL` | teksty, odmiana, duże liczby, miesiące i dni, typografia, sortowanie i wyszukiwanie, treść wycinków, słownictwo |
| `ZASADY-UWAGI.md` | `UW` | triaż uwag właściciela |
| `ZASADY-PORZADKI.md` | `PO` | porządki w repo i na dysku |
| `ZASADY-POMOCNICY.md` | `PM` | pomocnicy, ich zagajniki i pull requesty |
| `ZASADY-REPO.md` | `RP` | wizytówka repo: widoczność, nazwa, pole „About”, pliki rozpoznawane przez GitHuba, zabezpieczenia, Pages z plikiem aktualizacji, wydania |
| `ZASADY-ODDANIE.md` | `OD` | podręcznik oddania w PDF: instrukcja, poradnik, dziennik |
| `ZASADY-SKRZYNKA.md` | `SK` | skrzynka właściciela: skan, działanie zamiast pytań, commity, historia, czyszczenie, prywatne dane |
| `ZASADY-PRACA.md` | `PA` | procedury sytuacyjne: zamknięcie kategorii, pętle, kiedy coś idzie źle, instrukcje i dokumenty dla właściciela, stoper, punkt kontrolny |
| `ZASADY-NOTATKI.md` | — | procedura: notatki właściciela → plan pętli |

---

## 4. Co czytać przy jakim etapie

`ZASADY-SRODOWISKO`, `ZASADY-GIT` i `ZASADY-TESTY` dotyczą **każdego** etapu, ale też tylko wskazane reguły, nie całe pliki. Do tego przy każdym etapie wpisy z HACZYKÓW z jego obszaru. Poniżej to, co dochodzi.

| Typ etapu | Dodatkowo |
|---|---|
| Fundamenty, konfiguracja, narzędzia | `ZASADY-STRAZNIK`, `ZASADY-CI`, `ZASADY-ROZSZERZENIE` (manifest) |
| Tło, menu kontekstowe, wiadomości między częściami | `ZASADY-ROZSZERZENIE`, `ZASADY-WYDAJNOSC` (WD-06), `ZDARZENIA` |
| Dane, czas, baza, ustawienia | `ZASADY-DANE`, `ZASADY-WYDAJNOSC` (WD-08), `KONCEPCJA` |
| Eksport, kopie, import | `FORMATY`, `ZASADY-DANE` |
| Cokolwiek na cudzych stronach (zgarnięcie, pasek, dymek, podświetlenia) | `ZASADY-ROZSZERZENIE`, `ZASADY-WYDAJNOSC` (WD-02, WD-07), `ZASADY-WYGLAD` (WG-08) |
| Odmiany i podświetlanie | `ZASADY-WYDAJNOSC` (WD-07, WD-10), `ZASADY-POLONIZACJA` (PL-10) |
| Cokolwiek z tekstem widocznym dla właściciela | `ZASADY-POLONIZACJA` |
| Cokolwiek z interfejsem | `ZASADY-WYGLAD`, `ZASADY-POLONIZACJA`, `wzorce/` |
| Dźwięk | `ZASADY-DZWIEK`, `wzorce/` |
| Statystyki | `KONCEPCJA`, `ZASADY-DANE` (DN-05), `ZASADY-WYDAJNOSC` (WD-08) |
| Przystanek wydajności | `ZASADY-WYDAJNOSC`, `DLUG` |
| Porządki | `ZASADY-PORZADKI`, `DLUG` |
| Podpis, wydanie, aktualizacje | `ZASADY-ROZSZERZENIE` (RZ-10, RZ-11), `ZASADY-REPO` (RP-06, RP-07), `ZASADY-CI` (CI-08) |
| Zamknięcie kategorii | `ZASADY-PRACA` (PA-01), `ZASADY-TESTY` (TE-09), `ZASADY-CI` (CI-11) |
| Zamknięcie pętli, nowa pętla | `ZASADY-PRACA` (PA-02), `ZASADY-NOTATKI`, `PETLA-2` |
| Po etapie, gdy w `_skrzynka/` coś było | `ZASADY-SKRZYNKA`, `SKRZYNKA` |
| Kategoria „Oddanie i wydanie” albo polecenie oddania projektu | `ZASADY-ODDANIE`, `STOPER`, `CHANGELOG` |

Zasada pomocnicza: jeśli etap dotyka czegoś, co właściciel **widzi**, sięgasz do `ZASADY-WYGLAD` i `ZASADY-POLONIZACJA`. Jeśli czegoś, co dzieje się **na cudzej stronie**, do `ZASADY-ROZSZERZENIE` i WD-02. Jeśli **danych wycinków**, do `ZASADY-DANE` i TE-02.

---

## 5. Katalogi

```
AGENTS.md          ← konstytucja
CLAUDE.md          ← import AGENTS.md dla Claude Code
GEMINI.md          ← przekierowanie dla pomocnika Gemini
README.md          ← wizytówka dodatku
CHANGELOG.md       ← dla właściciela, podstawa „Co nowego”, nie zapis procesu
AUTORZY.md         ← twórcy i licencje cudzej pracy użytej w Yoinku
LICENSE            ← licencja kodu, MIT
SECURITY.md        ← zasady zgłaszania luk
.github/           ← workflowy (CI, Pages, wydanie), formularze zgłoszeń, grafiki pod GitHuba ze źródłami w media/zrodla/
docs/
  pliki fundamentalne i pliki zasad (sekcje 2 i 3)
  PNN/             ← pliki kategorii pętli NN
  wzorce/          ← wzorzec wyglądu i wzorzec brzmienia zatwierdzone przez właściciela
  raporty/         ← dzienniki kategorii, podsumowania kategorii, raporty pętli i porządków
  szablony/        ← formaty wpisów, szablony pliku pętli, kategorii i effortu, liścik dla pomocników
src/               ← kod dodatku; styles/tokens.css, i18n/number-names.ts i icons/ są z paczki startowej; miejsca modułów: D-0048
site/              ← źródło strony na Pages z updates.json; scripts/site.mjs dokłada tokeny i ikonę (D-0046)
tests/             ← testy; fixtures/wzorce/ to pliki wzorcowe formatów, porównywane bajt w bajt
  scenariusze/     ← Wielkie Testy kategorii (TE-09): systemy sprawdzane razem
  support/         ← wspólne narzędzia testów: atrapa browser.*, podstawiany zegar i identyfikatory, baza w pamięci z podglądem zapytań, serwer testowy, Firefox przez BiDi, widoki i profile ekranu
    generator/     ← generator danych testowych z ziarnem (TE-06): skala testowa, dane skrajne, odtworzenie faktów przez warstwę danych (D-0054)
  pages/           ← pierwszy poziom TE-10 (Playwright, *.spec.ts); firefox/ to drugi poziom (Vitest)
  galeria/         ← galeria wspólnych komponentów, budowana do .cache/galeria/ poza paczką (D-0059)
  strony/          ← strony testowe, folder na host, np. pl.wikipedia.test/; nowy folder to nowy host w Firefoksie
  lint-fixtures/   ← fragmenty negatywne reguł ESLinta pod ścieżkami, które udają (TE-13); tabela błędów w eslint.config.test.ts
tools/repo-guard/  ← strażnik repo w Ruście
tools/eslint-rules/ ← własne reguły ESLinta i generator bloków zakazów z tabeli BANS w eslint.config.js (D-0041)
tools/build/       ← pomocnicy budowania: autorzy z AUTORZY.md do „O dodatku” i licencje.txt (D-0060)
.githooks/         ← hak przed commitem
scripts/           ← skrypty projektu w .mjs, w tym ogranicznik obciążenia i stoper
.cache/            ← tylko lokalnie, poza gitem: profile testowe, źródło słownika, logi bramek, zrzuty
_robocze/          ← tylko lokalnie, poza gitem: rozmowy, brudnopisy, zagajniki pomocników
_skrzynka/         ← tylko lokalnie, poza gitem: skrzynka właściciela; pusta znaczy nic do załatwienia
```

---

## 6. Zasady utrzymania dokumentacji

1. **Reguły przywołuje się identyfikatorem**, nie przepisuje.
2. **Jedna reguła ma jedno źródło.** Jeśli ta sama zasada pojawia się w drugim pliku, to jako skrót z identyfikatorem źródła. W razie rozbieżności obowiązuje źródło.
3. **Regułę doprecyzowujesz sam**, gdy koliduje z inną albo z realiami narzędzia: poprawiasz plik źródłowy i zapisujesz decyzję. Zakaz cichej zmiany treści przy zachowaniu identyfikatora. Ustaleń właściciela nie zmieniasz sam.
4. **Identyfikatory nie są przenumerowywane.** Usunięta reguła zostaje jako wykreślona, z odwołaniem do decyzji, która ją znosi.
5. **Nowy plik dokumentacji** dostaje wpis w tym indeksie, a nowy plik zasad także własny prefiks i wiersz w sekcji 4.
6. **Dziennik rośnie, zasady nie.** Jeśli plik zasad puchnie, dzieli się na dwa. Plik dziennika kategorii powyżej 1500 linii dzieli się na części.
7. **Wpisy powstają w formatach z `szablony/WPISY.md`.** Odstępstwo od formatu wymaga zmiany szablonu, nie pominięcia go.
8. **AGENTS zawiera to, co obowiązuje w każdej chwili pracy.** Procedura, która obowiązuje tylko w określonej sytuacji, żyje w pliku zasad, a w AGENTS zostaje jej wyzwalacz. Pliki czytane na starcie każdej sesji mają budżet rozmiaru (ST-25).

---

## 7. Komendy

Listę utrzymuje etap, który komendę dodaje. **Opis komendy mówi, co robi teraz, a nie od kiedy co robi.** Łańcuch „od etapu X także…, od etapu Y także…” to dziennik wciśnięty do indeksu: rośnie z każdą kategorią i trafia do kontekstu każdej sesji. Historia zmian komendy należy do dziennika. Bramki (`check` i `check:category`) pokazują na ekranie tylko wynik i końcówkę błędu, a pełne logi zapisują do `.cache/`: wyjścia narzędzi to największy zjadacz kontekstu.

| Komenda | Co robi | Od etapu |
|---|---|---|
| `npm run dev` | strony dodatku na serwerze deweloperskim właściciela pod `http://localhost:5173`, z `--strictPort`; agent uruchamia `npx vite --port 5174 --strictPort` (SR-07) | `P01-K01` |
| `npm run build` | dodatek w `dist/` przez ogranicznik: manifest z wersją z `package.json` i tekstami z `src/i18n/` (D-0037) | `P01-K01` |
| `npm run lint:addon` | `web-ext lint` na `dist/`, z `--self-hosted` z `web-ext-config.mjs`; dwa stałe ostrzeżenia opisuje WAR-039 | `P01-K01` |
| `npm run firefox` | `web-ext run`: zbudowany dodatek w Firefoksie Beta na tymczasowym profilu, przeładowany po każdym `npm run build`; bez ogranicznika, bo trwa do zamknięcia; zamykanie: WAR-040 | `P01-K01` |
| `npm run typecheck` | svelte-check: typy w plikach `.ts` i `.svelte` z `tsconfig.json`, ostrzeżenia też przerywają (WAR-012) | `P01-K01` |
| `npm run lint` | ESLint z regułami opartymi na typach, wtyczkami Svelte i Vitest oraz regułami projektowymi z AGENTS (D-0041), bez tolerancji ostrzeżeń i bez komentarzy wyłączających; pomija `docs/`, `tests/fixtures/` i `tests/lint-fixtures/` | `P01-K01` |
| `npm run lint:css` | Stylelint dla `src/` i `site/` (`*.{css,svelte}`): błędy stylów i wartości spoza `tokens.css` (WG-01) | `P01-K01` |
| `npm run format` / `format:check` | Oxfmt: formatuje albo tylko sprawdza kod i konfigurację; pomija `.md`, `docs/`, `tests/fixtures/`, `tokens.css` i tablicę nazw liczb | `P01-K01` |
| `npm run knip` | martwe pliki, eksporty i zależności; punkty wejścia dodatku z `ENTRIES` w `vite.config.ts`, skrypty z `scripts/` | `P01-K01` |
| `npm run test` / `test:related -- <pliki>` | Vitest jednorazowo, projekt `unit`: wszystkie testy logiki albo tylko te, które zależą od podanych plików (TE-03); `-t "nazwa"` wybiera test | `P01-K01` |
| `npm run test:pages` | pierwszy poziom TE-10: świeży build, strony dodatku z `dist/`, galeria komponentów i złożona strona na Pages w Firefoksie Playwrighta z atrapą `browser.*`, axe-core i pomiarem symetrii `data-os`; `--last-failed` powtarza porażki | `P01-K01` |
| `npm run test:firefox` | drugi poziom TE-10: świeży build, Firefox Beta bez okna z dodatkiem wczytanym tymczasowo, sterowany przez WebDriver BiDi (D-0039); `YOINK_HEADED=1` pokazuje okno, `FIREFOX_BIN` wskazuje inny Firefox | `P01-K01` |
| `node scripts/stoper.mjs start` / `stop "temat commita"` | stoper czasu produkcji: pierwsza i ostatnia akcja sesji; `--zamyka` przy etapie zamykającym kategorię (PA-07) | `P01-K01` |
| `node scripts/stoper.mjs status` / `pauza PXX-KYY-EZZ` / `wznow` | czas pracy od startu oraz pauza i wznowienie w punkcie kontrolnym (PA-09) | `P01-K01` |
| `npm run shots` | zrzuty widoków z `tests/support/views.ts` w profilach TE-11, w wersji zwykłej, rozmytej i szarej, do `.cache/zrzuty/` (WG-15); `-- --grep <widok>` wybiera widoki zmienione w etapie | `P01-K01` |
| `npm run ci:minutes` | zużycie minut CI w bieżącym miesiącu, prognoza i przebiegi dłuższe niż 8 minut (CI-12) | `P01-K01` |
| `npm run audit` | audyt zależności (CI-11): alarmy w zależnościach dodatku przerywają, alarmy narzędzi deweloperskich są do oceny, na końcu `npm outdated` | `P01-K01` |
| `node scripts/site.mjs [folder]` | składa stronę na Pages z `site/`, tokenów i ikony, domyślnie w `.cache/strona/`; publikuje ją workflow `pages` (D-0046) | `P01-K01` |
| `node scripts/load-limiter.mjs --mode gentle` | tryb oszczędny ogranicznika obciążenia na całą sesję; `--mode auto` przywraca samodzielny wybór trybu (SR-13) | `P01-K01` |
| `npm run check` | bramka etapu przez ogranicznik: strażnik, format, typy, lint, Stylelint, knip, Rust strażnika (gdy zmieniony), testy logiki zależne od zmian od `origin/main`, build i `web-ext lint`; staje na pierwszym błędzie, logi w `.cache/bramka/`, na końcu stoper; `-- --od <krok>` wznawia (D-0044) | `P01-K01` |
| `npm run check:category` | bramka kategorii: te same kroki w całości oraz `test:pages` i `test:firefox`; `-- --od <krok>` wznawia | `P01-K01` |
| `npm run guard` | strażnik repo na kopii roboczej (pliki śledzone i nowe), budowany przez ogranicznik, gdy źródła są nowsze; hak uruchamia `node scripts/repo-guard.mjs --staged` z ESLintem na plikach z indeksu | `P01-K01` |
| `npm run guard:test` / `guard:lint` / `guard:format` | testy strażnika, clippy z błędem na ostrzeżeniach i sprawdzenie rustfmt, przez ogranicznik | `P01-K01` |
| — | pozostałe komendy dopisuje etap, który je tworzy | — |
