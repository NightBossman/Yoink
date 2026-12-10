# ZASADY-REPO

Repo na GitHubie to wizytówka projektu, a nie tylko magazyn kodu: ma wyglądać atrakcyjnie od góry do dołu, od pola opisu po listę wydań. Jest publiczne od pierwszego commita, więc każdy element widać od pierwszego dnia. Wszystko poniżej robisz sam, przez `gh`; właściciel dostaje instrukcję (PA-04) wyłącznie tam, gdzie GitHub albo Mozilla nie pozwalają zrobić czegoś inaczej niż w przeglądarce, na jego koncie.

## RP-01 Widoczność

- **Repo publiczne od pierwszego commita.** To decyzja właściciela.
- **Wszystko w gicie piszesz tak, jakby czytał to każdy:** commity, dokumentację, dzienniki, historię skrzynki, uwagi. Surowe rozmowy i zawartość skrzynki nigdy nie trafiają do gita (UW-01, SK-01), a sekrety i dane z komputera właściciela pilnuje strażnik (ST-22).
- **Zmiana widoczności** należy do spraw zastrzeżonych dla właściciela.

## RP-02 Nazwa

- **Repo i folder na dysku nazywają się `Yoink`**, z wielkiej litery: `NightBossman/Yoink`.
- **Trzy miejsca z małymi literami:** nazwa pakietu w `package.json` (`yoink`, bo npm wymaga małych liter), identyfikator dodatku w manifeście (`yoink@nightbossman`, ustalony raz na zawsze, bo od niego zależy baza wycinków w przeglądarce) i nazwy gałęzi.
- **Adres na GitHub Pages rozróżnia wielkość liter w ścieżce:** `nightbossman.github.io/Yoink/` działa, a `/yoink/` nie. Adres aktualizacji w manifeście (RP-06) piszesz więc dokładnie z `Yoink`.

## RP-03 Pole „About”

Ustawiasz przez `gh repo edit` w P01-K01 i poprawiasz przy każdym oddaniu:

- **Opis:** jedno zdanie po polsku, czym jest dodatek, w słowach zrozumiałych bez kontekstu (PL-13), najważniejsze na początku, np. „Dodatek do Firefoksa: zgarnij zaznaczony tekst z menu kontekstowego i trzymaj wycinki w jednym magazynie”.
- **Strona:** strona dodatku na GitHub Pages (RP-06).
- **Tematy** (topics): 6–10, wyłącznie małymi literami i łącznikami. Mieszanka angielskich i polskich: rodzaj (`firefox-addon`, `firefox-extension`, `webextension`), przeznaczenie (`text-snippets`, `highlighter`, `read-later`), technologie (`svelte`, `typescript`, `vite`), język (`polish`, `polski`).
- **Sekcje na stronie repo:** widoczne wydania i środowiska (Pages); pakiety ukryte. Te przełączniki nie mają API, więc ustawia je właściciel razem z obrazem podglądu (RP-08, D-0035).

## RP-04 Pliki, które GitHub rozpoznaje

Od pierwszego commita są w repo i GitHub pokazuje je w osobnych miejscach strony:

- `README.md`: wizytówka (WG-14),
- `LICENSE`: licencja MIT (tekst zostaje po angielsku, bo tylko oryginał ma moc prawną; nazwa pliku też, bo GitHub rozpoznaje licencję po niej),
- `SECURITY.md`: zasady zgłaszania luk, z prywatnym zgłoszeniem zamiast publicznego,
- `.github/ISSUE_TEMPLATE/`: formularze zgłoszeń po polsku (błąd, propozycja), bez pustych zgłoszeń i z odesłaniem luk do prywatnego zgłoszenia,
- `CHANGELOG.md` i `AUTORZY.md` (z licencjami cudzych składników, w tym słownika PoliMorf).

Kompletność sprawdzasz przez profil społeczności repo: `gh api repos/{owner}/{repo}/community/profile`. Formularzy zgłoszeń ten profil nie widzi; je sprawdzasz na podglądzie pliku na GitHubie (WAR-038). Kodeks postępowania i przewodnik dla współtwórców nie są potrzebne w projekcie jednej osoby.

## RP-05 Zabezpieczenia repo

W P01-K01 włączasz przez `gh api`:

- **prywatne zgłaszanie luk** (`PUT repos/{owner}/{repo}/private-vulnerability-reporting`), bez którego formularz z `SECURITY.md` nie działa,
- **alerty Dependabota** (`PUT repos/{owner}/{repo}/vulnerability-alerts`): same powiadomienia o lukach w zależnościach, bez automatycznych pull requestów,
- **skanowanie sekretów z blokadą pushu**, jeśli nie jest włączone samo.

Ustawienia, których nie da się włączyć przez `gh`, trafiają do „Spraw właściciela” z instrukcją według PA-04.

## RP-06 GitHub Pages: strona dodatku i plik aktualizacji

- **Pages hostuje dwie rzeczy:** prostą stronę dodatku (opis, zrzut, link do najnowszego `.xpi` z wydań) oraz plik `updates.json`, z którego Firefox sprawdza aktualizacje.
- **Adres aktualizacji** w manifeście dodatku to `https://nightbossman.github.io/Yoink/updates.json`. Jest w manifeście od pierwszego podpisanego wydania i nigdy się nie zmienia: zainstalowana wersja szuka nowych tylko pod adresem zapisanym w sobie samej.
- **`updates.json`** wymienia każdą podpisaną wersję z adresem jej pliku `.xpi` w wydaniach na GitHubie (zawsze `https`) i z sumą kontrolną SHA-256 pliku. Format opisuje dokumentacja Mozilli dla dodatków dystrybuowanych samodzielnie; zgodność pliku z formatem sprawdza test w CI.
- **Workflow `.github/workflows/pages.yml`** publikuje stronę i `updates.json` z `site/` po zielonym CI na main, tylko gdy ich źródło zmieniło się od ostatniej publikacji, a przy wydaniu razem z nowym wpisem; nie przy każdym commicie (D-0046). Plik aktualizacji ma wskazywać tylko podpisane, wydane wersje, więc wpis do niego dodaje wyłącznie workflow wydania.
- **Włączenie Pages** ze źródłem „GitHub Actions” robisz w P01-K01 (`gh api -X POST repos/{owner}/{repo}/pages -f build_type=workflow`).

## RP-07 Wydania

- **Wydanie z podpisanym plikiem `.xpi`** dostaje: koniec pętli 1 (`v1.0.0`), każda zamknięta kategoria pętli 2 (`v1.1.0`, `v1.2.0`…), koniec pętli 2 (`v2.0.0`) i każda poprawka (`v1.0.1`).
- **Każde wydanie to jeden krok:** tag (GT-09), podpis pliku `.xpi` przez Mozillę jako dodatek niepubliczny (ZASADY-ROZSZERZENIE), wydanie na GitHubie z plikiem `Yoink-X.Y.Z.xpi`, notatka z CHANGELOG pisana dla właściciela (GT-03) i nowy wpis w `updates.json`. Wydanie bez wpisu w `updates.json` nie dotrze do zainstalowanego dodatku.
- **Koniec pętli** dołącza do wydania podręcznik oddania (OD-04).
- **Firefox sam pobiera aktualizację** z `updates.json`, gdy sprawdza dodatki (domyślnie raz na dobę), więc właściciel instaluje plik `.xpi` ręcznie tylko raz: przy wersji 1.0.0.

## RP-08 Obraz podglądu

Obraz 1280×640, który pokazuje się przy udostępnianiu linku do repo w komunikatorach i serwisach. Robisz go w `.github/media/` ze źródłem w `.github/media/zrodla/` (WG-14). O ile wiadomo, GitHub nie pozwala ustawić go przez API, więc to jedna z niewielu czynności dla właściciela: **raz przy wydaniu 1.0.0**, z instrukcją według PA-04, i ponownie tylko wtedy, gdy wygląd dodatku zmienił się wyraźnie. Ta sama instrukcja obejmuje przełączniki sekcji strony repo (RP-03, D-0035).

## RP-09 Przegląd wizytówki

Przy każdym oddaniu (OD-01) oglądasz stronę repo od góry do dołu, jak ktoś, kto trafił na nią pierwszy raz:

- pole „About”: opis, strona, tematy,
- README: baner, odznaki, zrzuty i link do najnowszego wydania (WG-14),
- profil społeczności bez braków (RP-04),
- wydania z notatkami i plikami `.xpi` (RP-07),
- strona na Pages działa, a `updates.json` wskazuje najnowszą wersję z poprawnym adresem i sumą kontrolną.

Braki poprawiasz w tej samej kategorii; nie odkładasz ich na później.
