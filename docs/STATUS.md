# STATUS

<!-- Przepisywany przy każdym etapie, nigdy dopisywany. Najwyżej 60 linii bez komentarzy HTML, linia najwyżej 200 znaków. -->
<!-- Historia: docs/raporty/ i git. Wiedza trwała: docs/HACZYKI.md. Rzeczy odłożone z terminami: docs/DLUG.md. -->

**Wersja:** brak (`package.json` powstaje w P01-K01-E02) · **Wersja bazy:** brak (schemat powstaje w P01-K02-E03)
**Pętla:** P01 · **Kategoria:** P01-K01 Fundament
**Etap w toku:** brak
**Poprzedni commit:** `P01-K01-E01: Zapisano wynik etapu i dziennik kategorii`
**Aktualizacja:** 2026-12-10

## Stan bieżący

Publiczne repo `NightBossman/Yoink` na `main`, z paczką startową bez zmian w treści, samymi LF i wzorcami bajt w bajt.
Na GitHubie: opis, strona (Pages odpowie po E07), tematy, MIT, prywatne zgłaszanie luk, alerty Dependabota, skanowanie sekretów.
Formularze zgłoszeń po polsku (`błąd`, `propozycja`) bez pustych zgłoszeń; luki odsyłane do prywatnego formularza.
Kodu dodatku jeszcze nie ma. Hak przed commitem działa, ale przepuszcza wszystko, dopóki nie powstanie strażnik (E06).

## Następny krok

`P01-K01-E02` Stos, narzędzie budowania i manifest. Dodatek budujący się z jednego polecenia i wczytujący do Firefoksa Beta.
Wybór między WXT a Vite z `web-ext`, oba zbudowane na próbę; wynik w DECYZJACH. Reguły: RZ-01, RZ-03, RZ-05, RZ-10, ST-21, ST-28.
Haczyki: WAR-022 (`update_url` w `web-ext lint`), WAR-036 (`web-ext run` i profil właściciela), WAR-033 (`import` w skrypcie na stronie).

## Ostatnio ukończone

- `P01-K01-E01` Repozytorium i higiena (2026-12-10): repo, `.gitignore`, formularze, zabezpieczenia, zagajniki pomocników.

## Sprawy właściciela

Brak.

## Odstępstwa

Brak.

## Dla następnej sesji

- Na starcie `git status` pokaże wiersz stopera w `docs/STOPER.md`: commit `Stoper: identyfikatory` (GT-05, PA-07).
- `core.hooksPath` ustawiono lokalnie ręcznie; skrypt `prepare` w `package.json` ma ustawiać to samo (GT-08).
- CI jeszcze nie ma (workflow w E07), więc warunek „CI zielone” obowiązuje od E07.
- Przełączniki sekcji strony repo dochodzą do instrukcji dla właściciela przy 1.0.0 (D-0035, RP-08).
