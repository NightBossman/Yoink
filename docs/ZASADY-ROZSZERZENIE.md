# Zasady: rozszerzenie

Wszystko, co sprawia, że Yoink jest dodatkiem do Firefoksa, a nie zwykłą stroną: manifest, uprawnienia, tło, menu, skrypty na stronach, skróty, podpis i aktualizacje. Identyfikatory `RZ-NN` pozwalają opisom etapów wskazywać konkretne punkty. Szczegóły interfejsów Firefoksa zmieniają się między wersjami, więc przy każdej rzeczy, która nie jest tu przesądzona, sprawdzasz aktualny stan w dokumentacji MDN i Extension Workshop, a wynik zapisujesz w DECYZJACH albo w HACZYKACH.

## RZ-01 Manifest

- **Manifest V3**, budowany z pliku źródłowego przez narzędzie wybrane w P01-K01. Wersję wpisuje build z `package.json` (GT-03), a teksty (nazwa, opis, opisy skrótów, podpowiedź ikony) pochodzą z `src/i18n/` (PL-01).
- **`browser_specific_settings.gecko`**, cztery wartości pilnowane przez strażnika (ST-28):
  - `id`: dokładnie `yoink@nightbossman`. Ustalany raz i nigdy niezmieniany: od niego zależy, czy Firefox uzna nową wersję za aktualizację tego samego dodatku i czy baza wycinków przetrwa. Mozilla wymaga identyfikatora przy podpisie dodatków MV3.
  - `data_collection_permissions`: `{ "required": ["none"] }`. Od 3 listopada 2025 roku Mozilla wymaga tej deklaracji od każdego nowego dodatku; Yoink nie wysyła niczego poza przeglądarkę.
  - `update_url`: dokładnie `https://nightbossman.github.io/Yoink/updates.json` (RP-06).
  - `strict_min_version`: `140.0`, bo od tej wersji Firefox ma CSS Custom Highlight API, na którym stoi podświetlanie (fragmenty tekstu `#:~:text=` działają od 131). Podniesienie minimalnej wersji to wpis w DECYZJACH.
- **Tło jako strona zdarzeń:** klucz `background.scripts` (RZ-03).
- **Okienko:** `action.default_popup`, ikony z wariantami dla jasnego i ciemnego motywu Firefoksa (`theme_icons`, WG-09).
- **Przycisk na pasku narzędzi:** `action.default_area` dokładnie `navbar`, od pierwszej wersji, bo Firefox zapamiętuje miejsce przycisku na zawsze dla identyfikatora dodatku (HAK-072, D-0034). Wartości pilnuje strażnik (ST-28).
- **Skrypty na stronach wyłącznie dynamiczne:** manifest nie ma stałej listy `content_scripts`, bo Yoink nie wstrzykuje niczego na strony, które nie są źródłami (WD-02, RZ-05).
- **`web_accessible_resources`:** najkrótsza możliwa lista, tylko to, czego naprawdę potrzebuje pasek na stronach (np. fonty, WG-08), każda pozycja z uzasadnieniem w DECYZJACH. Każdy udostępniony plik strona może spróbować wczytać, więc nic ponad konieczność.
- **Polityka bezpieczeństwa treści:** domyślna dla MV3, bez `eval` i bez kodu z internetu (AGENTS, twarde reguły). Jedyny dopuszczalny wyjątek to `'wasm-unsafe-eval'` w `content_security_policy.extension_pages`, wpisany razem z decyzją o WebAssembly (WD-10), nigdy wcześniej.

## RZ-02 Uprawnienia

Lista uprawnień jest w KONCEPCJI (sekcja „Prywatność i uprawnienia”), z uzasadnieniem każdej pozycji, a strażnik porównuje z nią manifest (ST-28). Nowe uprawnienie, usunięcie uprawnienia albo zamiana na węższe to sprawa zastrzeżona dla właściciela (AGENTS): opisujesz potrzebę i proponujesz, a nie dopisujesz.

- **Dostęp do wszystkich stron (`<all_urls>`)** to cena przełącznika Zgarnij/Usuń: Firefox podaje dodatkowi zaznaczony tekst w chwili otwarcia menu tylko wtedy, gdy dodatek ma dostęp do tej strony. Od Firefoksa 127 uprawnienia do stron z `host_permissions` dodatku MV3 są pokazywane i nadawane przy instalacji, ale **właściciel może je w każdej chwili cofnąć** w panelu dodatków. Kod nigdy nie zakłada, że dostęp jest:
  - samosprawdzenie (`permissions.contains`) wykrywa cofnięty dostęp i wskaźnik przechodzi w ostrzeżenie (żółty), bo zgarnianie działa dalej, a przełącznik i podświetlanie nie (KONCEPCJA, „Wskaźnik stanu”),
  - Diagnostyka ma przycisk „Przywróć dostęp”, który wywołuje `permissions.request` z kliknięcia na stronie ustawień (Firefox pozwala prosić o uprawnienie tylko w odpowiedzi na działanie człowieka),
  - zgarnięcie przez menu i skrót działa wtedy dzięki `activeTab`: kliknięcie pozycji menu albo skrót daje dodatkowi chwilowy dostęp do bieżącej karty.
- **Uprawnienia, które nie pojawiają się w oknie instalacji** (np. `unlimitedStorage`, `alarms`, `storage`), obowiązują tak samo: są na liście w KONCEPCJI z powodem i pilnuje ich strażnik.
- **Okna prywatne:** Firefox domyślnie nie uruchamia dodatków w oknach prywatnych; właściciel może to włączyć w panelu dodatków. Yoink nie próbuje tego obchodzić ani do tego namawiać. Gdy działa w oknie prywatnym, zachowuje się tak samo, bo zgarnięcie jest świadomym działaniem właściciela; podręcznik o tym mówi (OD-02).

## RZ-03 Tło dodatku

- **Strona zdarzeń, a nie stały skrypt.** W MV3 Firefox obsługuje wyłącznie tło niestałe: ładuje je przy zdarzeniu i usypia po około 30 sekundach bezczynności (WD-06). Firefox nie używa w dodatkach tła opartego na service workerze tak jak Chrome; sprawdzasz aktualny stan przed pierwszym etapem z tłem.
- **Słuchacze na najwyższym poziomie skryptu tła**, rejestrowani synchronicznie przy jego starcie: `menus.onShown`, `menus.onClicked`, `commands.onCommand`, `runtime.onMessage`, `runtime.onInstalled`, `runtime.onStartup`, `runtime.onUpdateAvailable`, `alarms.onAlarm`. Słuchacz dopisany po `await` nie złapie zdarzenia, które obudziło tło.
- **Stan nie żyje w zmiennych tła.** Co ma przetrwać uśpienie, leży w bazie, w ustawieniach albo w `storage.session` (stan ulotny między przebudzeniami, np. dane ostatniego zgarnięcia dla „Cofnij”).
- **Długie operacje nie idą w tle.** Firefox usypia tło, gdy przez około 30 sekund nie dzieje się w nim nic, co resetuje licznik bezczynności, nawet jeśli w środku trwa długa praca. Import, eksport, przebudowa form i podsumowań idą w otwartej karcie dodatku (magazyn, ustawienia), która żyje, dopóki jest otwarta. W tle zostaje tylko to, co krótkie: zgarnięcie, usunięcie, przełącznik, dźwięk i automatyczna kopia. Czas automatycznej kopii mierzysz w skali testowej (WD-09); jeśli zbliża się do kilku sekund, dzielisz ją na kroki albo odkładasz na najbliższe otwarcie karty Yoinka.
- **Otwarte narzędzia deweloperskie podtrzymują tło przy życiu**: Firefox nie usypia strony zdarzeń, do której podłączone są DevTools. Pomiar przebudzenia i test zachowania po uśpieniu robisz bez nich, bo inaczej mierzysz sytuację, której u właściciela nigdy nie ma.
- **Baza tylko z kontekstów dodatku.** IndexedDB wywołane w skrypcie na stronie to baza tej strony, a nie dodatku: skrypt na stronie widzi świat oczami strony. Dlatego bazę otwierają wyłącznie tło i strony dodatku, przez warstwę `src/data/` (AGENTS), a skrypt na stronie prosi tło o dane wiadomością.
- **Wiadomości między częściami dodatku są typowane**: jedna lista rodzajów wiadomości z typami treści i odpowiedzi, w jednym module, a każdy rodzaj ma wpis w `docs/ZDARZENIA.md`, jeśli jest zdarzeniem.

## RZ-04 Menu kontekstowe

- **Rejestracja** w `runtime.onInstalled` i `runtime.onStartup`, idempotentnie (najpierw usunięcie własnych pozycji, potem utworzenie), żeby po aktualizacji i restarcie nie było ani braków, ani duplikatów.
- **Pozycja tylko przy zaznaczeniu** (kontekst `selection`), z tytułem `Zgarnij „%s”`, w którym Firefox sam podstawia zaznaczony tekst (KONCEPCJA). Wariant z dwiema pozycjami („Zgarnij słówko”, „Zgarnij fragment”) jako opcja. Znak „&” w tytułach według PL-09.
- **Przełącznik w `menus.onShown`:** tło sprawdza w indeksie, czy klucz przełącznika (DN-03) z tej podstrony już istnieje, i jeśli tak, zmienia tytuł na `Usuń „%s” z Yoinka` przez `menus.update` i `menus.refresh`. Sprawdzenie musi być błyskawiczne, bo menu jest już otwarte: jedno zapytanie do indeksu, bez słownika i bez czytania wycinków.
- **Kliknięcie robi to, co pokazywała etykieta.** Stan wyliczony w `onShown` jest zapamiętany dla tego otwarcia menu; jeśli go brak (np. odświeżenie nie zdążyło), `onClicked` liczy go od nowa tą samą funkcją.
- **Tekst z menu to nie treść wycinka.** Zaznaczony tekst, który Firefox podaje w danych menu, służy tylko przełącznikowi i trybowi awaryjnemu. Treść i formatowanie odczytuje skrypt zgarnięcia (RZ-05).
- **Menu ikony Yoinka** (kontekst `action`): „Wstrzymaj Yoinka” / „Wznów Yoinka”. Wstrzymanie ukrywa pozycje menu na stronach (`visible: false`) i gasi podświetlenia (KONCEPCJA).
- **Ramki:** zaznaczenie w ramce (`iframe`) ma w danych menu `frameId`, a skrypt zgarnięcia trafia do tej właśnie ramki.

## RZ-05 Skrypty na stronach

Dwa rodzaje, oba wstrzykiwane przez `scripting`:

1. **Jednorazowy skrypt zgarnięcia**, wstrzykiwany w chwili kliknięcia albo skrótu. Odczytuje zaznaczenie razem ze strukturą HTML, tytuł, język i ładną nazwę witryny, zwraca zwykłe dane (bez odwołań do elementów strony) i kończy pracę, nie zostawiając słuchaczy ani obiektów. Zamiana HTML na Markdown i oczyszczanie odbywają się poza stroną, w kontekście dodatku, a do stron dodatku nigdy nie trafia surowy HTML (AGENTS, twarde reguły).
2. **Stały skrypt podświetlania** na stronach-źródłach (WD-07): podświetlenia, dymek i pasek po zgarnięciu. Sposób wstrzykiwania (rejestracja skryptów z listą stron albo wstrzykiwanie po wczytaniu karty) wybierasz pomiarem i zapisujesz w DECYZJACH.

- **Piaskownica Firefoksa.** Skrypty dodatku działają na stronie w osobnym świecie (Firefox nazywa to Xray): widzą prawdziwy DOM, ale nie zmienne i obiekty skryptów strony, a obiekty tworzone przez skrypt dodatku bywają dla strony niewidoczne. Przy pierwszym etapie podświetlania sprawdzasz, czy obiekty CSS Custom Highlight API tworzone w skrypcie dodatku działają na stronie wprost, i zapisujesz wynik w HACZYKACH.
- **Reguła koloru zakreślacza** (`::highlight(…)`) musi należeć do dokumentu strony, a nie do drzewa shadow DOM paska, więc wstrzykujesz ją przez `scripting.insertCSS`. To arkusz stylów, a nie element strony, i dotyczy wyłącznie nazwy podświetlenia Yoinka.
- **Strony, na które Firefox nie pozwala wstrzykiwać:** strony `about:` (w tym widok czytania), strony Mozilli objęte ochroną (np. addons.mozilla.org), `view-source:`, wbudowana przeglądarka PDF. Wstrzyknięcie kończy się tam błędem: łapiesz go i przechodzisz w tryb awaryjny z tekstem z menu (KONCEPCJA), z komunikatem i wskaźnikiem ostrzeżenia. Nigdy po cichu.
- **Pliki lokalne** (`file://`) trafiają do grupy „Pliki na dysku” (KONCEPCJA); czy wstrzykiwanie na nie działa, sprawdzasz w praktyce.
- **Brak śladów:** skrypty nie zmieniają globalnych zmiennych strony, nie nadpisują jej funkcji i po wyłączeniu podświetlania sprzątają po sobie (WD-07).

## RZ-06 Link do fragmentu

- **Format:** adres podstrony (już bez kotwicy, KONCEPCJA) plus `#:~:text=…` według specyfikacji fragmentów tekstu (Text Fragments): kodowanie procentowe z zakodowanymi także znakami `-`, `,` i `&`, które w tej składni mają znaczenie.
- **Długie fragmenty:** postać `start,koniec` (kilka pierwszych i kilka ostatnich słów), a nie cały tekst; adres musi zostać rozsądnej długości.
- **Fragment występujący na stronie kilka razy:** przedrostek albo przyrostek z sąsiedniego tekstu (`prefiks-,` i `,-sufiks`), żeby link trafiał w miejsce zgarnięcia, a nie w pierwsze wystąpienie.
- **Test:** link otwarty na lokalnej stronie testowej przewija ją do miejsca wycinka (TE-10).

## RZ-07 Skróty

- **Dwa polecenia w `commands`:** zgarnięcie zaznaczenia oraz `_execute_action`, czyli natywne otwarcie okienka (KONCEPCJA). Opisy po polsku z `src/i18n/`.
- **Domyślne klawisze** proponujesz po sprawdzeniu konfliktów z Firefoksem i zapisujesz w DECYZJACH. Właściciel zmienia je w menedżerze skrótów Firefoksa; Yoink ich nie przechwytuje inaczej.
- **Skrót na tekście już zgarniętym z tej podstrony** niczego nie dubluje ani nie usuwa: pasek mówi „Już w Yoinku” i daje przycisk „Usuń”. Usuwanie zawsze wymaga wyraźnego wyboru „Usuń”, w menu albo na pasku.
- **Skrót bez zaznaczenia** nie robi nic poza krótkim komunikatem na pasku; nie gra dźwięku błędu, bo to nie jest błąd.

## RZ-08 Ikona, plakietka i okienko

- **Plakietka na ikonie** (`action.setBadgeText`, `setBadgeBackgroundColor`) według ustawienia: przy problemie (domyślnie), dzisiejsza liczba albo brak (KONCEPCJA). Kolory z tokenów.
- **Okienko zamyka się, gdy traci fokus**, i przy każdym otwarciu startuje od zera: nie trzyma stanu, czyta liczniki z podsumowań (DN-05) w budżecie z KONCEPCJI.
- **Ikona i plakietka zmieniają się przy zmianie stanu wskaźnika**, także gdy żadna strona dodatku nie jest otwarta.
- **Ikony z paczki startowej** (`src/icons/`, D-0033): `icon.svg` to ikona dodatku (klucz `icons`), `toolbar-ink-dark.svg` i `toolbar-ink-light.svg` to stan „działa” dla `theme_icons`, a `toolbar-ok.svg`, `toolbar-paused.svg`, `toolbar-warn.svg`, `toolbar-error.svg` i `toolbar-info.svg` to pięć stanów dla `setIcon`, każdy dopasowujący kolor kreski do motywu (HAK-068). Znak to chwytak trzymający lampkę wskaźnika w tych samych kształtach co kropka nad „i”. Nowy stan albo zmiana kształtu to zmiana we wszystkich plikach naraz i nowy zrzut paska (TE-11).

## RZ-09 Strony dodatku

- **Magazyn, ustawienia i „Co nowego”** to strony dodatku otwierane w kartach (`runtime.getURL`). Każda ma `<html lang="pl">` (PL-09) i korzysta z tych samych tokenów i komponentów.
- **Jedna karta magazynu i jedna ustawień.** Ponowne otwarcie przełącza na istniejącą kartę zamiast otwierać drugą, bez dodatkowego uprawnienia `tabs` (np. przez `BroadcastChannel` między stronami dodatku i `tabs.getCurrent` w karcie, która się zgłosi).
- **Zmiany widać od razu w każdej otwartej stronie**: zgarnięcie w innej karcie, zmiana ustawień, import. Źródłem jest jedna droga powiadomień (ZDARZENIA), a nie odpytywanie bazy co sekundę.

## RZ-10 Podpis i wydanie

- **`web-ext lint` w każdym przebiegu CI** na zbudowanym dodatku (CI-03): ten sam walidator, którego Mozilla używa przy podpisie, więc problem wychodzi od razu, a nie w dniu wydania.
- **Podpis jako dodatek niepubliczny:** `web-ext sign --channel unlisted` w workflow wydania (CI-08), z kluczami z sekretów repo, nigdy z logów ani plików (GT-10). Mozilla sprawdza dodatek automatem, zwykle w kilka minut.
- **Źródła dla Mozilli.** Zbudowany dodatek jest połączony i przetworzony przez Vite, a Mozilla wymaga wtedy źródeł, z których da się go odtworzyć. Do każdego zgłoszenia dołączasz archiwum źródeł (np. `git archive` z tagu) i instrukcję budowania po angielsku: wersja Node, `npm ci`, polecenie budowania oraz adres i suma kontrolna źródła słownika PoliMorf, które skrypt budowania pobiera. Opcję wysyłania źródeł w `web-ext sign` sprawdzasz w aktualnej dokumentacji narzędzia.
- **Każdy numer wersji da się podpisać tylko raz.** Nieudane wydanie poprawia się nowym numerem (GT-09); nieudany podpis nie publikuje niczego (CI-08).
- **Pierwszy podpis wymaga właściciela:** klucze API z jego konta Mozilli, wkładane do sekretów repo według instrukcji PA-04 (P01-K12).

## RZ-11 Aktualizacje

- **`updates.json`** na Pages wymienia podpisane wersje: numer, adres pliku `.xpi` z wydania na GitHubie (`https`) i skrót `sha256:` pliku (RP-06). Zgodność z formatem Mozilli sprawdza test w CI.
- **Firefox sprawdza aktualizacje sam**, domyślnie raz na dobę (RP-07).
- **Aktualizacja nie przerywa pracy.** Firefox podmienia dodatek i przeładowuje jego strony, co przerwałoby trwający import. Dlatego tło nasłuchuje `runtime.onUpdateAvailable` i odkłada przeładowanie, dopóki trwa długa operacja w którejś karcie Yoinka, a potem wywołuje `runtime.reload()`.
- **Po aktualizacji** (`runtime.onInstalled` z powodem `update`): migracje bazy przy jej otwarciu (DN-09), wskaźnik w stan informacji i „Co nowego” (KONCEPCJA). Menu rejestruje się od nowa (RZ-04).

## RZ-12 Podgląd i testy dodatku

- **`web-ext run`** do podglądu: Firefox z tymczasowym profilem i dodatkiem przeładowywanym przy zmianach (SR-08). Nigdy profil właściciela.
- **Testy z wczytanym dodatkiem** według TE-10; menu kontekstowe testujesz przez jego obsługę i przez skrót, bo narzędzia automatyzacji nie sięgają do natywnego menu.
- **Zachowanie po uśpieniu tła** ma własny test: tło uśpione (w tymczasowym profilu da się skrócić czas bezczynności ustawieniem `extensions.background.idle.timeout`), potem zgarnięcie i przełącznik działają w budżecie.
