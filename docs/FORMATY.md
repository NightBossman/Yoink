# Formaty plików

Jedno źródło prawdy dla wszystkich plików, które Yoink zapisuje: eksportu (TXT, MD, JSON) i obu kopii. Przykłady w tym pliku są wzorcami **znak po znaku**: te same dane w `tests/fixtures/wzorce/` muszą dać dokładnie te same pliki (TE-14). Zmiana formatu to zmiana tego pliku, plików wzorcowych i testów w jednym commicie (FM-07). Identyfikatory `FM-NN` pozwalają wskazywać konkretne punkty. Jak dane żyją w bazie, opisuje `docs/ZASADY-DANE.md`.

## FM-01 Zasady wspólne

- **Kodowanie UTF-8 bez BOM, końce linii LF**, jedna nowa linia na końcu pliku, żadnych spacji na końcach linii. Notatnik Windows od 2018 roku poprawnie wyświetla pliki z samym LF, więc nie ma powodu zapisywać CRLF.
- **Nazwy plików** bez polskich znaków i bez dwukropków (Windows ich nie dopuszcza), z datą i godziną lokalną w chwili zapisu:

| Plik | Nazwa |
|---|---|
| eksport | `Yoink-2026-12-09.txt`, `.md` albo `.json` |
| kopia magazynu | `Yoink-kopia-magazynu-2026-12-09-1430.json` |
| kopia ustawień i statystyk | `Yoink-kopia-ustawien-2026-12-09-1430.json` |
| kopia automatyczna | jak wyżej, z `-auto-` przed datą: `Yoink-kopia-magazynu-auto-2026-12-09-1430.json`, w podfolderze `Yoink` folderu pobierania |
| kopia przed „Zastąp” | z `-przed-importem-` przed datą |

- **Plik o tej samej nazwie:** Firefox sam dopisuje numer; Yoink nigdy niczego nie nadpisuje.
- **Daty w plikach zawsze pełne**, nigdy „Dziś” ani „Wczoraj” (KONCEPCJA). Nagłówek dnia: dzień tygodnia, dzień, miesiąc w dopełniaczu i rok z `Intl.DateTimeFormat('pl-PL')`, z wielką pierwszą literą: „Środa, 2 grudnia 2026”. Godzina: dwie cyfry, dwukropek, dwie cyfry: „09:12”. Datę i godzinę łączy kod przecinkiem i spacją („9 grudnia 2026, 14:30”), zamiast polegać na łączeniu w `Intl`, które różni się między wersjami bazy CLDR.
- **Znaczniki czasu w JSON:** ISO 8601 z sekundami i przesunięciem strefy (`2026-12-02T14:05:00+01:00`), dni jako `RRRR-MM-DD`, strefa jako nazwa IANA (`Europe/Warsaw`).
- **Układ** (`exportLayout`): według stron (dni w środku), według dni (strony w środku) albo chronologicznie, bez grup. **Kolejność:** od najstarszego (domyślnie) albo od najnowszego. Kolejność dotyczy wycinków w grupie i samych grup: grupa stoi tam, gdzie wypada jej pierwszy wycinek w wybranej kolejności.
- **Zakres:** całość, jedna strona, jeden dzień, zakres dat albo bieżący widok. Pusty zakres nie tworzy pliku, tylko komunikat.
- **Liczebniki w nagłówkach** według PL-04 i PL-05: „1 wycinek z 1 strony”, „3 wycinki z 2 stron”, „12 wycinków z 5 stron”.
- **Liczba znaków** (`charCount`) to liczba grafemów czystego tekstu, czyli znaków tak, jak liczy je człowiek (`Intl.Segmenter` z podziałem na grafemy): emoji złożone z kilku punktów kodowych liczy się jako jeden znak.

## FM-02 Dane przykładowe

Wszystkie przykłady tego pliku powstają z tych samych trzech wycinków, zapisanych w `tests/fixtures/wzorce/magazyn.json` jako kopia magazynu w bieżącym formacie (FM-06). Ten plik i trzy pliki wzorcowe eksportu są w paczce startowej od pierwszego dnia, wygenerowane razem z tym dokumentem, a suma kontrolna kopii jest policzona; test eksportu porównuje z nimi wynik znak po znaku. Eksport zrobiono 9 grudnia 2026 o 14:30, z zakresem „całość”, w układzie według stron, od najstarszego.

| | Strona | Moment | Rodzaj | Co szczególnego |
|---|---|---|---|---|
| 1 | pl.wikipedia.org | 2 grudnia, 14:05 | słówko „palimpsest” | kontekst, flaga „Do zgłębienia” |
| 2 | pl.wikipedia.org | 2 grudnia, 21:40 | fragment po polsku | link w treści, pogrubienie |
| 3 | developer.mozilla.org | 6 grudnia, 09:12 | fragment po angielsku | kod w linii, lista, notatka |

Treść wycinków jest wymyślona na potrzeby przykładu, a nie skopiowana ze stron.

## FM-03 TXT

Zwykły tekst do czytania w dowolnym edytorze, bez znaczników.

- **Nagłówek pliku:** cztery linie (tytuł z momentem eksportu, zakres, układ z kolejnością, liczba wycinków i stron) i pusta linia.
- **Grupa najwyższego poziomu** podkreślona znakami `=`, grupa w środku znakami `-`, w obu przypadkach tyle znaków, ile grafemów ma nagłówek. Nagłówek strony to host i ładna nazwa witryny w nawiasie; nagłówek dnia jak w FM-01.
- **Wycinek:** linia nagłówka (godzina · tytuł podstrony · kod języka wielkimi literami), opcjonalnie linia `[Do zgłębienia]`, pusta linia, treść, pusta linia, potem bez pustych linii między sobą: przypisy, `Kontekst:` (słówka), `Notatka:`, `Źródło:` (link do fragmentu).
- **Między wycinkami w tej samej grupie:** pusta linia, linia `· · ·` (kropki środkowe U+00B7 rozdzielone spacjami), pusta linia. Między grupami separatora nie ma, bo oddziela je nagłówek.
- **W układzie chronologicznym** nie ma nagłówków grup, a linia nagłówka wycinka ma pełną datę i stronę: `Środa, 2 grudnia 2026, 14:05 · pl.wikipedia.org · Palimpsest – Wikipedia, wolna encyklopedia · PL`.

**Zamiana Markdownu na tekst:**

| W treści | W TXT |
|---|---|
| akapity | oddzielone jedną pustą linią |
| nagłówek | sam tekst w osobnej linii, bez `#` |
| pogrubienie, kursywa, przekreślenie, kod w linii | sam tekst, bez znaczników |
| blok kodu | każda linia z wcięciem czterech spacji |
| lista nieuporządkowana | `• ` (U+2022 i spacja); każdy poziom zagnieżdżenia dodaje dwie spacje wcięcia |
| lista numerowana | numer jak w źródle, kropka i spacja: `1. ` |
| cytat | każda linia poprzedzona `> ` |
| link | tekst linku i przypis w indeksie górnym, adres w liście przypisów pod treścią |
| tabela | komórki rozdzielone ` \| ` (spacja, kreska pionowa, spacja), pod wierszem nagłówka linia z `-` tej samej długości |

**Przypisy** numerowane od 1 w każdym wycinku; ten sam adres dwa razy w jednym wycinku dostaje ten sam numer. Cyfry indeksu górnego biorą się **wyłącznie z tablicy**, bo w Unicode nie leżą obok siebie: trzy pierwsze trafiły do starego bloku Latin-1 jeszcze w latach 80., a pozostałe dopisano później w osobnym bloku. Kod, który „liczy” indeks górny, dodając stałą do zwykłej cyfry, dla 4 da poprawne ⁴, a dla 2 przypadkowy znak.

| Cyfra | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Znak | ⁰ | ¹ | ² | ³ | ⁴ | ⁵ | ⁶ | ⁷ | ⁸ | ⁹ |
| Kod | U+2070 | U+00B9 | U+00B2 | U+00B3 | U+2074 | U+2075 | U+2076 | U+2077 | U+2078 | U+2079 |

Liczby wielocyfrowe składają się ze znaków z tablicy (12 → ¹²). Przypis stoi zaraz po tekście linku, przed znakiem interpunkcyjnym.

**Opcja „bez linków”:** znikają znaczniki przypisów, lista przypisów i linia `Źródło:`. Wycinek, któremu nie zostaje nic pod treścią, kończy się na treści.

**Opcja zawijania** (domyślnie wyłączona, KONCEPCJA): linie dłuższe niż 80 znaków łamane na spacjach, kolejne linie z wcięciem dwóch spacji (w listach wyrównane do tekstu po punktorze). Słów i adresów się nie łamie, więc linia z długim adresem może być dłuższa niż 80 znaków. Przykład dla drugiego wycinka:

```
Jezioro Retba w Senegalu¹ zawdzięcza różowy kolor glonom, które dobrze znoszą
  bardzo słoną wodę.
```

**Wzorzec** (`tests/fixtures/wzorce/eksport.txt`):

```
Yoink: eksport z 9 grudnia 2026, 14:30
Zakres: całość
Układ: według stron, od najstarszego
3 wycinki z 2 stron

pl.wikipedia.org (Wikipedia)
============================

Środa, 2 grudnia 2026
---------------------

14:05 · Palimpsest – Wikipedia, wolna encyklopedia · PL
[Do zgłębienia]

palimpsest

Kontekst: Rękopis, z którego zeskrobano pierwotny tekst, by zapisać nowy, to palimpsest.
Źródło: https://pl.wikipedia.org/wiki/Palimpsest#:~:text=palimpsest

· · ·

21:40 · Jezioro Retba – Wikipedia, wolna encyklopedia · PL

Jezioro Retba w Senegalu¹ zawdzięcza różowy kolor glonom, które dobrze znoszą bardzo słoną wodę.

¹ https://pl.wikipedia.org/wiki/Senegal
Źródło: https://pl.wikipedia.org/wiki/Jezioro_Retba#:~:text=Jezioro%20Retba%20w,s%C5%82on%C4%85%20wod%C4%99

developer.mozilla.org (MDN Web Docs)
====================================

Niedziela, 6 grudnia 2026
-------------------------

09:12 · CSS Custom Highlight API - Web APIs | MDN · EN

Highlights are painted with the ::highlight() pseudo-element:

• no extra elements in the page
• one rule per highlight name

Notatka: Sprawdzić w Firefoksie 140.
Źródło: https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API#:~:text=Highlights%20are%20painted,pseudo%2Delement
```

## FM-04 MD

Markdown zgodny z CommonMark i z rozszerzeniami GitHuba (tabele, przekreślenie), czytelny zarówno jako tekst, jak i po wyrenderowaniu.

- **Poziomy nagłówków:** tytuł pliku `#`, grupy `##` i `###`, nagłówek wycinka na pierwszym wolnym poziomie (`####` w układach z grupami, `##` w chronologicznym).
- **Nagłówki w treści wycinka** schodzą poniżej nagłówka wycinka: najwyższy z nich dostaje poziom o jeden niższy niż nagłówek wycinka, a wszystko, co wypadłoby poniżej `######`, zamienia się w pogrubiony akapit. Inaczej nagłówek z treści wycinka udawałby nową grupę.
- **Nagłówek wycinka:** godzina · tytuł podstrony jako link do fragmentu · kod języka. W tytule znaki `\` `` ` `` `*` `_` `[` `]` `<` `>` dostają ukośnik wsteczny, żeby tytuł nie zamienił się w formatowanie.
- **Wszystkie linki w postaci `[tekst](<adres>)`**, także w treści wycinków (tak zapisuje je zamiana HTML na Markdown przy zgarnięciu). Nawiasy ostre pozwalają w adresie na nawiasy okrągłe, częste w Wikipedii (`…/Merkury_(planeta)`), które w zwykłej postaci urwałyby link.
- **Pod nagłówkiem wycinka**, każde jako osobny akapit: `**Do zgłębienia**` (gdy flaga), treść bez zmian, `> Kontekst: …` (słówka), `*Notatka:* …`.
- **Między wycinkami w tej samej grupie:** linia `---` z pustą linią przed i po. Pusta linia przed `---` jest obowiązkowa: bez niej Markdown uznałby poprzednią linię za nagłówek drugiego poziomu (tak zwany nagłówek setextowy) i treść wycinka zrobiłaby się nagle wielka i pogrubiona.
- **Żadnych spacji na końcach linii.** W Markdownie dwie spacje na końcu linii oznaczają twarde złamanie, niewidoczne w edytorze.

**Wzorzec** (`tests/fixtures/wzorce/eksport.md`):

```
# Yoink: eksport z 9 grudnia 2026, 14:30

- Zakres: całość
- Układ: według stron, od najstarszego
- 3 wycinki z 2 stron

## pl.wikipedia.org (Wikipedia)

### Środa, 2 grudnia 2026

#### 14:05 · [Palimpsest – Wikipedia, wolna encyklopedia](<https://pl.wikipedia.org/wiki/Palimpsest#:~:text=palimpsest>) · PL

**Do zgłębienia**

palimpsest

> Kontekst: Rękopis, z którego zeskrobano pierwotny tekst, by zapisać nowy, to palimpsest.

---

#### 21:40 · [Jezioro Retba – Wikipedia, wolna encyklopedia](<https://pl.wikipedia.org/wiki/Jezioro_Retba#:~:text=Jezioro%20Retba%20w,s%C5%82on%C4%85%20wod%C4%99>) · PL

Jezioro Retba w [Senegalu](<https://pl.wikipedia.org/wiki/Senegal>) zawdzięcza **różowy** kolor glonom, które dobrze znoszą bardzo słoną wodę.

## developer.mozilla.org (MDN Web Docs)

### Niedziela, 6 grudnia 2026

#### 09:12 · [CSS Custom Highlight API - Web APIs | MDN](<https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API#:~:text=Highlights%20are%20painted,pseudo%2Delement>) · EN

Highlights are painted with the `::highlight()` pseudo-element:

- no extra elements in the page
- one rule per highlight name

*Notatka:* Sprawdzić w Firefoksie 140.
```

## FM-05 JSON (eksport)

Plik do przeglądania i dalszej obróbki innymi programami. **To nie jest kopia:** nie da się go zaimportować, a importer mówi dlaczego (DN-08).

- **Zapis:** `JSON.stringify(obiekt, null, 2)` i znak nowej linii. Firefox otwiera pliki JSON we wbudowanej przeglądarce z drzewem do zwijania, więc wcięcia ułatwiają też podgląd.
- **Wycinki jako płaska lista** w kolejności wynikającej z układu i kolejności eksportu; każdy rekord ma stronę i dzień, więc inny program może pogrupować je po swojemu.
- **Pola zawsze obecne i zawsze w tej samej kolejności**; brak wartości to `null`, a nie brak klucza. Polskie znaki zapisane wprost, bez sekwencji `\u…`.
- **Bez pól wewnętrznych:** klucz przełącznika, formy, ikona strony i wyłączenie podświetlania nie trafiają do eksportu.
- **`scope`:** `{ "type": "all" }`, `{ "type": "site", "site": … }`, `{ "type": "day", "day": … }`, `{ "type": "range", "from": …, "to": … }` albo `{ "type": "view", "description": … }`. **`layout`:** `bySite`, `byDay`, `chronological`. **`order`:** `oldestFirst` albo `newestFirst`.

**Wzorzec** (`tests/fixtures/wzorce/eksport.json`):

```json
{
  "format": "yoink-export",
  "formatVersion": 1,
  "exportedAt": "2026-12-09T14:30:00+01:00",
  "appVersion": "1.0.0",
  "scope": {
    "type": "all"
  },
  "layout": "bySite",
  "order": "oldestFirst",
  "count": 3,
  "snippets": [
    {
      "id": "0b7a6e00-0000-4000-8000-000000000001",
      "kind": "word",
      "savedAt": "2026-12-02T14:05:00+01:00",
      "timeZone": "Europe/Warsaw",
      "day": "2026-12-02",
      "site": "pl.wikipedia.org",
      "siteFamily": "wikipedia.org",
      "siteName": "Wikipedia",
      "pageUrl": "https://pl.wikipedia.org/wiki/Palimpsest",
      "pageTitle": "Palimpsest – Wikipedia, wolna encyklopedia",
      "textFragmentUrl": "https://pl.wikipedia.org/wiki/Palimpsest#:~:text=palimpsest",
      "lang": "pl",
      "markdown": "palimpsest",
      "plainText": "palimpsest",
      "context": "Rękopis, z którego zeskrobano pierwotny tekst, by zapisać nowy, to palimpsest.",
      "note": null,
      "toExplore": true,
      "fallbackCapture": false
    },
    {
      "id": "0b7a6e00-0000-4000-8000-000000000002",
      "kind": "fragment",
      "savedAt": "2026-12-02T21:40:00+01:00",
      "timeZone": "Europe/Warsaw",
      "day": "2026-12-02",
      "site": "pl.wikipedia.org",
      "siteFamily": "wikipedia.org",
      "siteName": "Wikipedia",
      "pageUrl": "https://pl.wikipedia.org/wiki/Jezioro_Retba",
      "pageTitle": "Jezioro Retba – Wikipedia, wolna encyklopedia",
      "textFragmentUrl": "https://pl.wikipedia.org/wiki/Jezioro_Retba#:~:text=Jezioro%20Retba%20w,s%C5%82on%C4%85%20wod%C4%99",
      "lang": "pl",
      "markdown": "Jezioro Retba w [Senegalu](<https://pl.wikipedia.org/wiki/Senegal>) zawdzięcza **różowy** kolor glonom, które dobrze znoszą bardzo słoną wodę.",
      "plainText": "Jezioro Retba w Senegalu zawdzięcza różowy kolor glonom, które dobrze znoszą bardzo słoną wodę.",
      "context": null,
      "note": null,
      "toExplore": false,
      "fallbackCapture": false
    },
    {
      "id": "0b7a6e00-0000-4000-8000-000000000003",
      "kind": "fragment",
      "savedAt": "2026-12-06T09:12:00+01:00",
      "timeZone": "Europe/Warsaw",
      "day": "2026-12-06",
      "site": "developer.mozilla.org",
      "siteFamily": "mozilla.org",
      "siteName": "MDN Web Docs",
      "pageUrl": "https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API",
      "pageTitle": "CSS Custom Highlight API - Web APIs | MDN",
      "textFragmentUrl": "https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API#:~:text=Highlights%20are%20painted,pseudo%2Delement",
      "lang": "en",
      "markdown": "Highlights are painted with the `::highlight()` pseudo-element:\n\n- no extra elements in the page\n- one rule per highlight name",
      "plainText": "Highlights are painted with the ::highlight() pseudo-element:\n\nno extra elements in the page\none rule per highlight name",
      "context": null,
      "note": "Sprawdzić w Firefoksie 140.",
      "toExplore": false,
      "fallbackCapture": false
    }
  ]
}
```

## FM-06 Kopie

### Koperta

Obie kopie mają tę samą kopertę:

| Pole | Znaczenie |
|---|---|
| `format` | `yoink-library-backup` albo `yoink-settings-backup` |
| `formatVersion` | wersja formatu kopii, liczba całkowita od 1 |
| `createdAt` | moment utworzenia |
| `appVersion` | wersja Yoinka, która zrobiła kopię |
| `recordCount` | liczba wycinków (kopia magazynu) albo wpisów dziennika (kopia ustawień) |
| `checksum` | `sha256:` i 64 cyfry szesnastkowe małymi literami |
| `data` | treść kopii |

- **Zapis:** `JSON.stringify(koperta)` w jednej linii i znak nowej linii. Kopia nie jest do czytania, więc bez wcięć, które przy 50 000 wycinków dodałyby kilkanaście megabajtów.
- **Suma kontrolna:** SHA-256 bajtów UTF-8 napisu `JSON.stringify(data)` (bez wcięć, klucze w kolejności z pliku). Przy imporcie importer liczy ją tak samo z wczytanego `data` i porównuje. Przykład do testu: dla `data` równego `{"snippets":[]}` suma to `sha256:fca491ce8afb2434b2e7eb613bd48a57b855aa798ec4d60d6fc0f7996d66320d`.
- **Żadnych obiektów z kluczami, które są danymi.** JavaScript ustawia klucze wyglądające jak liczby całkowite (np. `"2026"`) przed wszystkimi innymi, w kolejności rosnącej, niezależnie od kolejności zapisu, więc obiekt z takimi kluczami po wczytaniu dałby inny napis i inną sumę. Zbiory zapisujesz jako tablice rekordów (`[{ "site": …, "lastSeenAt": … }]`), a klucze obiektów to zawsze nazwy pól.
- **Pochodnych nie ma w kopii** (DN-08): form słów, podsumowań dziennych, momentu ostatniej kopii.

### Kopia magazynu

`data` to `{ "snippets": [ … ] }`. Rekord wycinka ma pola w tej kolejności (nazwy z SLOWNIKA):

| Pole | Typ | Uwagi |
|---|---|---|
| `id` | tekst | UUID |
| `kind` | tekst | `word` albo `fragment` |
| `markdown` | tekst | treść sformatowana |
| `plainText` | tekst | czysty tekst |
| `toggleKey` | tekst | klucz przełącznika (DN-03) |
| `context` | tekst albo `null` | tylko słówka |
| `charCount` | liczba | FM-01 |
| `site`, `siteFamily`, `siteName` | tekst | `siteName` może być `null` |
| `pageUrl`, `pageTitle` | tekst | `pageTitle` może być `null` (strona bez tytułu) |
| `lang` | tekst albo `null` | kod języka z deklaracji strony |
| `textFragmentUrl` | tekst albo `null` | `null` w trybie awaryjnym |
| `siteIcon` | tekst albo `null` | obraz zapisany jako adres `data:` |
| `fallbackCapture` | prawda/fałsz | tryb awaryjny |
| `savedAt`, `timeZone`, `day`, `updatedAt` | tekst | FM-01 |
| `note` | tekst albo `null` | |
| `toExplore`, `highlightDisabled` | prawda/fałsz | |

Przykład z jednym wycinkiem, **z wcięciami tylko dla czytelności tego pliku** (prawdziwy plik ma jedną linię). Suma kontrolna jest policzona dla tych danych i test może ją sprawdzić:

```json
{
  "format": "yoink-library-backup",
  "formatVersion": 1,
  "createdAt": "2026-12-09T14:30:00+01:00",
  "appVersion": "1.0.0",
  "recordCount": 1,
  "checksum": "sha256:c952d1494489cfbc2b614732bd3ab02cfd2d7605847ef01532649f512d2cb22f",
  "data": {
    "snippets": [
      {
        "id": "0b7a6e00-0000-4000-8000-000000000001",
        "kind": "word",
        "markdown": "palimpsest",
        "plainText": "palimpsest",
        "toggleKey": "palimpsest",
        "context": "Rękopis, z którego zeskrobano pierwotny tekst, by zapisać nowy, to palimpsest.",
        "charCount": 10,
        "site": "pl.wikipedia.org",
        "siteFamily": "wikipedia.org",
        "siteName": "Wikipedia",
        "pageUrl": "https://pl.wikipedia.org/wiki/Palimpsest",
        "pageTitle": "Palimpsest – Wikipedia, wolna encyklopedia",
        "lang": "pl",
        "textFragmentUrl": "https://pl.wikipedia.org/wiki/Palimpsest#:~:text=palimpsest",
        "siteIcon": null,
        "fallbackCapture": false,
        "savedAt": "2026-12-02T14:05:00+01:00",
        "timeZone": "Europe/Warsaw",
        "day": "2026-12-02",
        "updatedAt": "2026-12-02T14:05:00+01:00",
        "note": null,
        "toExplore": true,
        "highlightDisabled": false
      }
    ]
  }
}
```

### Kopia ustawień i statystyk

`data` ma cztery pola w tej kolejności:

| Pole | Treść |
|---|---|
| `settingsVersion` | wersja schematu ustawień (DN-10) |
| `settings` | obiekt ustawień: klucze to nazwy ustawień z kodu, wartości proste albo tablice |
| `journal` | tablica wpisów dziennika w kolejności `at`: `id`, `type` (`capture`, `delete`, `restore`), `at`, `timeZone`, `day`, `snippetId`, `site`, `siteFamily`, `kind`, `lang`, `charCount` |
| `viewState` | `{ "lastView": "bag" \| "sites" \| "days", "lastVisitAt": …, "siteVisits": [{ "site": …, "lastSeenAt": … }] }` |

### Sprawdzanie przy imporcie

Kolejność jest stała i nic w bazie się nie zmienia, dopóki wszystkie kroki nie przejdą (DN-08). Teksty komunikatów żyją w `src/i18n/`; poniżej ich sens.

| Krok | Gdy się nie uda |
|---|---|
| 1. Plik to poprawny JSON | „Ten plik nie jest kopią Yoinka albo jest uszkodzony.” |
| 2. `format` to znany rodzaj kopii | eksport: „To jest eksport do czytania, a nie kopia. Do przywracania służą pliki z »kopia« w nazwie.”; inny rodzaj: „To jest kopia ustawień, a nie magazynu” (albo odwrotnie) |
| 3. `formatVersion` nie jest nowsza niż znana | „Tę kopię zrobiła nowsza wersja Yoinka. Zaktualizuj dodatek i spróbuj ponownie.” |
| 4. Suma kontrolna się zgadza | „Kopia jest uszkodzona albo niekompletna i nie zostanie wczytana.” |
| 5. `recordCount` zgadza się z liczbą rekordów | jak w kroku 4 |
| 6. Każdy rekord ma wszystkie pola właściwego typu | jak w kroku 4, z liczbą błędnych rekordów |
| 7. Starsza wersja formatu przechodzi przez migracje formatu (DN-09) | błąd migracji: komunikat i nic nie zostaje zapisane |

## FM-07 Zmiany formatów

- **Kopie:** każda zmiana kształtu `data` to nowa `formatVersion`, krok migracji formatu i przykład poprzedniej wersji w `tests/fixtures/kopie/`, który zostaje na zawsze (TE-08). Zmiana bez migracji to sprawa zastrzeżona dla właściciela (AGENTS).
- **Eksport JSON:** zmiana kształtu to nowa `formatVersion` eksportu; starych eksportów nikt nie wczytuje, więc migracji nie ma.
- **TXT i MD:** każda zmiana wyglądu pliku to zmiana wzorca w tym pliku i w `tests/fixtures/wzorce/`.
- **W każdym przypadku** zmiana tego pliku, plików wzorcowych, testów i wpis w `CHANGELOG.md` idą w jednym commicie (TE-14).
- **Pliki wzorcowe są nietykalne dla narzędzi:** folder `tests/fixtures/` jest wyłączony z formatowania (Oxfmt), lintowania i kontroli tekstów, a `.gitattributes` chroni go przed zamianą końców linii. Formatowanie „naprawiające” wzorzec po cichu zmieniłoby wzorzec, a test zacząłby porównywać wynik z czymś, czego nikt nie zatwierdził.
