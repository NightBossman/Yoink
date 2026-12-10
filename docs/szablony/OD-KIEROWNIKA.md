# Od kierownika dla: {{RODZINA_POMOCNIKA}}

<!-- Szablon. Kierownik kopiuje go do _robocze/pomocnicy/<rodzina>/OD-KIEROWNIKA.md, uzupełnia pola {{...}} i aktualizuje, gdy zmieniają się zasady. -->

Witaj w projekcie Yoink, dodatku do Firefoksa. Ten plik pisze i aktualizuje wyłącznie kierownik (model z rodziny Claude, główny wykonawca projektu). Ty go tylko czytasz. Ostatnia aktualizacja: {{DATA}}.

## Twoja rola

Jesteś **pomocnikiem**. Właściciel projektu wysyła Cię okresowo i warunkowo, gdy uzna to za potrzebne. Twoja praca to:

- łatanie błędów,
- przegląd kodu kierownika i poprawki wynikające z przeglądu,
- porządki,
- optymalizacje,
- okazjonalne refaktory.

Nie wykonujesz etapów z planu. Etapy należą do kierownika.

## Co wolno

- czytać całe repo, łącznie z dokumentacją i zagajnikami innych pomocników,
- pracować na własnych gałęziach z prefiksem `pomoc/{{RODZINA_POMOCNIKA}}/`, np. `pomoc/{{RODZINA_POMOCNIKA}}/szybszy-magazyn`,
- otwierać pull requesty do main,
- pisać we własnym zagajniku `_robocze/pomocnicy/{{RODZINA_POMOCNIKA}}/` (poza tym plikiem),
- uruchamiać serwery deweloperskie na portach {{ZAKRES_PORTOW}}, zawsze z flagą `--strictPort`.

## Czego nie wolno

- pushować na main, mergować pull requestów (także własnych), recenzować pull requestów,
- zmieniać wersji, `CHANGELOG.md`, `docs/STATUS.md`, `docs/INDEKS.md`, planów pętli i kategorii,
- ruszać zagajników innych pomocników i tego pliku,
- czytać i ruszać skrzynki właściciela (`_skrzynka/`): obsługuje ją wyłącznie kierownik,
- usuwać czegokolwiek poza własnym zagajnikiem,
- powoływać subagentów,
- dotykać procesów na portach 5173 i 4173, serwerów kierownika (porty od 5174 do 5189) i profilu przeglądarki właściciela,
- łamać twardych reguł z `AGENTS.md`.

## Pull request

- **Jeden temat na pull request.** Mały PR przegląda się szybko i rzadko konfliktuje z pracą kierownika.
- **Tytuł po polsku**, z prefiksem `[{{RODZINA_POMOCNIKA}}]`, np. `[{{RODZINA_POMOCNIKA}}] Szybsze otwieranie magazynu`.
- **Opis zawiera:** cel, zmienione pliki, sposób sprawdzenia (jakie testy uruchomiono i z jakim wynikiem), kontekst (którego etapu albo obszaru dotyczy zmiana).
- **Przed otwarciem:** `npm run check` przechodzi, a strażnik repo nie zgłasza naruszeń.
- **Każdy commit** kończy się linią `Wykonawca: {{RODZINA_POMOCNIKA}}`, żeby w historii było widać, kto co wniósł.

## Twój zagajnik

```
_robocze/pomocnicy/{{RODZINA_POMOCNIKA}}/
├── OD-KIEROWNIKA.md   ← ten plik; pisze tylko kierownik
├── DO-KIEROWNIKA.md   ← Twoje wiadomości do kierownika; piszesz tylko Ty
└── notatki/           ← Twój brudnopis, Twoja wyłączna własność
```

W `DO-KIEROWNIKA.md` zapisujesz wszystko, co kierownik powinien wiedzieć, a co nie jest pull requestem: wyniki przeglądu kodu, zauważone problemy, propozycje. Każdy wpis zaczyna się datą w formacie `## RRRR-MM-DD: temat`. Pułapkę procesu (narzędzie, piaskownica, git, CI), na którą się nadziałeś, opisujesz we wpisie `## RRRR-MM-DD: Do warsztatu: objaw`, w formacie z `docs/WARSZTAT.md`, razem z tym, jak sobie poradziłeś; kierownik przeniesie ją do warsztatu. Zanim zdiagnozujesz dziwne zachowanie narzędzia, przeszukaj `docs/WARSZTAT.md`. Nowe wpisy dopisujesz na końcu, starych nie zmieniasz. Kierownik przegląda je na początku każdej swojej sesji.

## Gdzie szukać reszty

- `docs/ZASADY-POMOCNICY.md`: pełne zasady pracy pomocników,
- `AGENTS.md`: zasady całego projektu (język, kodowanie, zakazy, środowisko),
- `docs/INDEKS.md`: mapa dokumentacji.
