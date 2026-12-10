# Zasady: pomocnicy

Ten plik czytają obie strony: pomocnicy, żeby wiedzieć, jak pracować, i kierownik, żeby wiedzieć, jak ich pracę przyjmować. Identyfikatory `PM-NN` pozwalają opisom etapów wskazywać konkretne punkty.

## PM-01 Kto jest pomocnikiem

- **Kierownik** to model z rodziny Claude, główny wykonawca projektu. Do jego kodu odnoszą się wszyscy inni.
- **Pomocnicy** to modele z innych rodzin, najczęściej GPT (przez Codex) i Gemini. Właściciel wysyła ich okresowo i warunkowo, gdy uzna to za potrzebne.
- **Rola pomocnika:** łatanie błędów, przegląd kodu kierownika i wynikające z niego poprawki, porządki, optymalizacje (także pozycje z `docs/DLUG.md`), okazjonalne refaktory.
- **Pomocnik nie wykonuje etapów z planu** i nie powołuje subagentów.

## PM-02 Zagajniki

Każdy pomocnik ma w lokalnym folderze roboczym własny zagajnik:

```
_robocze/pomocnicy/<rodzina>/
├── OD-KIEROWNIKA.md   ← liścik i zasady; pisze tylko kierownik
├── DO-KIEROWNIKA.md   ← wiadomości do kierownika; pisze tylko pomocnik
└── notatki/           ← brudnopis pomocnika, jego wyłączna własność
```

- **Każdy plik ma dokładnie jednego autora.** Jeśli do danego miejsca pisze zawsze tylko jedna strona, konfliktów po prostu nie ma.
- **Czytać może każdy.** Nikt poza autorem nie edytuje, nie porządkuje i nie usuwa cudzych plików.
- **Kierownik zakłada zagajniki w pierwszej kategorii** projektu (P01-K01), z liścikami z szablonu `docs/szablony/OD-KIEROWNIKA.md`, i aktualizuje liściki, gdy zmieniają się zasady.
- `_robocze/` istnieje tylko lokalnie i nie trafia do gita (GT-06).

## PM-03 Porty

| Kto | Porty |
|---|---|
| Właściciel | 5173 i 4173: nietykalne |
| Kierownik | od 5174 w górę |
| GPT | 5190–5194 |
| Gemini | 5195–5199 |

Zawsze z flagą `--strictPort` (SR-07). Dotyczy każdego serwera: deweloperskiego, podglądu builda, testowego i tego, który postawi narzędzie budowania dodatku.

## PM-04 Gałęzie i pull requesty

- Gałąź `pomoc/<rodzina>/<temat>`, np. `pomoc/gpt/szybsze-wyszukiwanie`.
- **Jeden temat na pull request.** Mały PR przegląda się szybko i rzadko konfliktuje z pracą kierownika.
- **Tytuł po polsku, z prefiksem rodziny, w formie bezosobowej czasu przeszłego** (GT-03): `[gpt] Przyspieszono wyszukiwanie w magazynie`, a nie `[gpt] Przyspiesz wyszukiwanie`.
- Opis zawiera cel, zmienione pliki, sposób sprawdzenia (jakie testy uruchomiono i z jakim wynikiem) i kontekst (którego obszaru albo pozycji z DLUG dotyczy).
- Przed otwarciem: `npm run check` przechodzi, strażnik repo nie zgłasza naruszeń.
- Każdy commit kończy się linią `Wykonawca: <rodzina>`.

## PM-05 Czego pomocnik nie robi

- nie pushuje na `main`, nie merguje pull requestów, także własnych,
- nie recenzuje pull requestów: to w praktyce praca pomocników, więc recenzowałby pracę własną,
- nie zmienia wersji, `CHANGELOG.md`, `updates.json`, `docs/STATUS.md`, `docs/INDEKS.md`, planów pętli i kategorii,
- nie zmienia manifestu dodatku w zakresie identyfikatora, uprawnień, deklaracji zbierania danych i adresu aktualizacji (sprawy zastrzeżone, AGENTS),
- nie podpisuje i nie wydaje dodatku (`web-ext sign`, workflow wydania) i nie ma dostępu do kluczy Mozilli,
- nie zmienia wzorców w `docs/wzorce/` ani brzmienia dźwięków (DZ-03),
- nie usuwa ani nie zmienia historycznych przykładów w `tests/fixtures/` (TE-08): to dowód, że stare kopie i bazy nadal się wczytują,
- nie rusza cudzych zagajników ani swojego liściku,
- nie czyta i nie rusza skrzynki właściciela (`_skrzynka/`): obsługuje ją wyłącznie kierownik,
- nie usuwa niczego poza własnym zagajnikiem,
- nie dotyka portów 5173 i 4173, serwerów kierownika (porty od 5174 do 5189) ani profilu Firefoksa właściciela, w którym jest jego magazyn wycinków,
- nie łamie twardych reguł z `AGENTS.md`.

Ustalenia, które powinny trafić do dokumentacji (np. nowy haczyk), pomocnik zapisuje w `DO-KIEROWNIKA.md`, a do dokumentacji wnosi je kierownik.

## PM-06 Obsługa przez kierownika

Na początku każdej sesji, w ramach rytuału startowego:

```
gh pr list --state open
gh pr checks <numer>
gh pr view <numer> --comments
```

Do tego przegląd nowych wpisów w plikach `DO-KIEROWNIKA.md`. Pomocnik może je tylko dopisywać na końcu, z datą, a kierownik nie może ich oznaczać jako przeczytanych w cudzym pliku. Dlatego datę ostatniego przeglądu każdego zagajnika kierownik zapisuje u siebie, w `_robocze/brudnopis/`. Nowe są wpisy z datą późniejszą. Wpisy „Do warsztatu” (pułapki procesu odkryte przez pomocnika) kierownik sprawdza i przenosi do `docs/WARSZTAT.md` z dopiskiem, kto odkrył.

Zasady przyjmowania:

- **Merge tylko przy zielonym CI**, przez squash (`gh pr merge <numer> --squash --delete-branch`). Każdy PR pomocnika staje się na `main` jednym commitem, a linia `Wykonawca:` zostaje przeniesiona do jego opisu.
- **Konflikt prosty** kierownik rozwiązuje sam. **Konflikt złożony**: zamyka PR z komentarzem wyjaśniającym, co się zmieniło, i dopisuje wskazówkę na przyszłość w liściku pomocnika.
- **Wersja i changelog.** Pomocnik ich nie rusza. Jeśli zmiana z PR-a jest widoczna dla właściciela, kierownik odnotowuje ją w raporcie bieżącej kategorii, a do changelogu trafia przy jej zamknięciu.
- **Pozycja z DLUG** spłacona przez pomocnika zostaje usunięta z listy przy mergu.
- **Obsługa PR-ów nie wlicza się do planowanego czasu etapu.** Jeśli regularnie zajmuje więcej niż kwadrans, to sygnał, że PR-y są za duże: kierownik dopisuje to do liścików.

## PM-07 Recenzje

Recenzje przy pull requestach przychodzą od ludzi albo od botów GitHuba. **Recenzja to opinia, a nie polecenie.** Kierownik ocenia każdą uwagę: słuszną wdraża, a niesłuszną odrzuca z jednozdaniowym uzasadnieniem w odpowiedzi na recenzję, żeby ślad decyzji został przy PR-ze. Boty recenzujące nie znają projektu, więc regularnie zgłaszają rzeczy błędne albo nieistotne w jego kontekście (np. „dodaj obsługę Chrome” w dodatku, który z założenia działa tylko w Firefoksie).

## PM-08 Dependabot

Pull requesty Dependabota obsługuje się jak PR-y pomocników. Nowa wersja główna Svelte i przejście z TypeScriptu 6 na 7 są zastrzeżone dla właściciela: takie PR-y kierownik zostawia otwarte i wpisuje do „Spraw właściciela”.

## PM-09 Pliki dla pomocników

`AGENTS.md` zaczyna się od sekcji „Kim jesteś”, która kieruje każdy model spoza rodziny Claude do jego liściku. Codex (GPT) czyta `AGENTS.md` sam. Gemini dostaje przekierowanie w `GEMINI.md`. Liścik w zagajniku ma w sprawach uprawnień pierwszeństwo przed wszystkim innym.
