# UWAGI

Katalog uwag właściciela: błędy, odczucia z używania Yoinka, sprawy wydajności i pomysły. Zasady przyjmowania: `ZASADY-UWAGI.md`. Format wpisu: `szablony/WPISY.md`, sekcja 5. Pełne rozmowy leżą tylko lokalnie, w `_robocze/rozmowy/`.

Otwartych: 0

<!-- Nowe wpisy dopisujesz na końcu. Liczbę otwartych aktualizujesz przy każdej zmianie stanu. -->

## U-001 · 2026-12-12 · odczucie

**Sedno:** sesja P01-K03-E01 trwała za długo.
**Interpretacja:** 1:20 przy planie około 50 minut. Najwięcej zajęło szukanie przyczyn niestabilnych testów w Firefoksie (trzy prawdziwe błędy: puste menu po wyłączeniu, zgubiona zmiana ustawienia przy usypianiu tła, cykl zdarzeń karty), potem własne potknięcia (zepsuty `ci.yml` przy podmianie, zapis przez powłokę, kilka rund lintu), a na końcu trzy pushe z czekaniem na CI i skrzynka liczona w tym samym wierszu stopera zamiast we własnym (PA-07).
**Gdzie:** przebieg sesji · **Jak wywołać:** —
**Klasa:** do wyjaśnienia
**Decyzja i miejsce:** wyjaśnione w rozmowie; czas czekania na CI ubywa dzięki U-004 i U-005, a wynik w README sprawdza się przed pushem (WAR-070), nie po nim.
**Stan:** zrobiona 2026-12-12, poza etapem

## U-002 · 2026-12-12 · błąd

**Sedno:** skrzynka jest obowiązkowa, więc pytanie, czy ją robić, nie miało sensu.
**Interpretacja:** punkt kontrolny PA-09 obejmował też skrzynkę i zamienił się w pytanie o coś, co SK-01 nakazuje załatwić w tej samej sesji.
**Gdzie:** koniec sesji, przed skrzynką · **Jak wywołać:** sesja dłuższa niż godzina z czymś w `_skrzynka/`
**Klasa:** poprawka teraz
**Decyzja i miejsce:** PA-09 nie obejmuje skrzynki; skrzynkę załatwiasz bez pytania (D-0065).
**Stan:** zrobiona 2026-12-12, poza etapem

## U-003 · 2026-12-12 · błąd

**Sedno:** po każdej sesji coś zostaje niezatwierdzone.
**Interpretacja:** wiersz stopera celowo zostawał poza commitem do następnej sesji (PA-07, GT-05), więc każda sesja kończyła się brudnym drzewem.
**Gdzie:** `docs/STOPER.md` po sesji · **Jak wywołać:** każde `stoper stop`
**Klasa:** poprawka teraz
**Decyzja i miejsce:** stoper zatrzymujesz przed ostatnim commitem, a wiersz idzie w commicie `Stoper: identyfikatory` w tym samym, jedynym pushu (D-0065).
**Stan:** zrobiona 2026-12-12, poza etapem

## U-004 · 2026-12-12 · błąd

**Sedno:** push na main ma być jeden, na samym końcu.
**Interpretacja:** SK-02 kazało robić skrzynkę po pushu i zielonym CI etapu, wbrew CI-07, więc sesja miała trzy pushe: etap, skrzynkę i poprawkę skrzynki.
**Gdzie:** koniec sesji · **Jak wywołać:** etap i skrzynka w jednej sesji
**Klasa:** poprawka teraz
**Decyzja i miejsce:** jeden push na sesję, po etapie, skrzynce i wierszu stopera; skrzynka po commitach i zielonej bramce lokalnej etapu (GT-04, SK-02, D-0065).
**Stan:** zrobiona 2026-12-12, poza etapem

## U-005 · 2026-12-12 · błąd

**Sedno:** CI nie powinno ruszać dla zmian, które go nie potrzebują.
**Interpretacja:** push samej dokumentacji uruchamiał CI z samym strażnikiem, choć strażnik i tak sprawdza każdy commit w haku.
**Gdzie:** `.github/workflows/ci.yml` · **Jak wywołać:** push zmieniający tylko `docs/` albo pliki `.md`
**Klasa:** poprawka teraz
**Decyzja i miejsce:** filtr ścieżek: push samej dokumentacji nie uruchamia CI, poza KONCEPCJĄ, ZDARZENIAMI i CHANGELOG (CI-06, D-0065).
**Stan:** zrobiona 2026-12-12, poza etapem
