# Formaty wpisów

Bez wspólnego formatu pierwsza sesja wymyśli własny układ, trzecia inny, a po dwudziestu kategoriach dziennik będzie zbiorem notatek w pięciu konwencjach, z którego nikt nic nie wyciągnie. Format ma być na tyle sztywny, żeby dało się czytać po przekątnej, i na tyle luźny, żeby nikt go nie omijał.

**Zasada nadrzędna:** wpis piszesz dla kogoś, kto nie widział poprzedniej sesji i nie ma jej kontekstu. To nie jest notatka dla siebie.

Formaty decyzji, haczyków, pułapek procesu i zdarzeń są na początku plików `DECYZJE.md`, `HACZYKI.md`, `WARSZTAT.md` i `ZDARZENIA.md`. Formaty pochodzą w dużej części z Grimdark: M42.

---

## 1. Wpis dziennika etapu

**Gdzie:** `docs/raporty/PXX-KYY.md`, jeden plik na kategorię, wpisy dopisywane na końcu.

Dziennik nie jest opisem tego, co powstało: od tego jest changelog i kod. **Jest zapisem tego, co nie zadziałało i dlaczego.** Wpis o etapie, który poszedł gładko, może mieć kilka linii. Wpis o etapie, który zjadł pięć podejść, ma mieć wszystkie pięć. To jedyne miejsce na ślepe zaułki i olśnienia: nigdy do komentarzy w kodzie.

```
## PXX-KYY-EZZ · Nazwa etapu

**Data:** RRRR-MM-DD · **Commity:** skróty · **Podejścia:** ile · **Tryb pracy:** pełny | oszczędny (SR-01)

### Co powstało
Dwa–trzy zdania. Bez szczegółów, które widać w kodzie.

### Co nie zadziałało
Obowiązkowe. Każda nieudana próba z objawem i przyczyną.
Jeśli wszystko zadziałało od razu: „wszystko za pierwszym podejściem”.

### Rozwiązanie
Co ostatecznie zadziałało i dlaczego to, a nie tamto.

### Haczyk
Rzecz, której nie widać z kodu ani z planu, a która kosztowała czas.
Jeśli przyda się dłużej niż przez ten etap: nowy wpis w HACZYKACH (kod dodatku) albo w WARSZTACIE (narzędzia, środowisko, git, CI), a tutaj jego numer. Jeśli brak: „brak”.

### Dla właściciela
Czy właściciel ma po tym etapie nową możliwość, nowy widok albo nowy powód, żeby sięgnąć po Yoinka?
Jeśli trzy razy „nie”, etap jest infrastrukturalny i musi być tak oznaczony w planie.

### Miejsca cienkie
Co po drodze wyglądało na ubogie, ale nie było przedmiotem tego etapu.
Materiał dla pętli 2: nie naprawiasz tego teraz. Jeśli brak: „brak”.

### Przy okazji
Co zauważono i naprawiono, co przekazano dalej (etap dodatkowy, DLUG, UWAGI, WARSZTAT) i co zaproponowano jako zadanie poboczne (PA-06). Jeśli brak: „brak”.

### Uwagi właściciela
Uwagi, które przyszły w tym etapie: numer, streszczenie, decyzja (UW-06). Jeśli brak: „brak”.

### Instrukcja dla właściciela
Tylko gdy etap naprawdę wymaga czynności właściciela: pełna instrukcja według PA-04. Inaczej tej sekcji nie ma.

### Ślad na dysku
Jedna linia: zajętość względem budżetu 5 GB (SR-09).
```

Sekcja „Co nie zadziałało” jest obowiązkowa, nawet gdy odpowiedź brzmi „wszystko za pierwszym podejściem”. Pusta sekcja zwykle znaczy, że ktoś jej nie wypełnił, a nie że wszystko poszło gładko.

---

## 2. Podsumowanie kategorii

**Gdzie:** `docs/raporty/PXX-KYY-PODSUMOWANIE.md`, przy zamknięciu kategorii. W czacie jego esencja w kilku linijkach i „Co nowego”.

Nowy agent czyta podsumowania, a do dziennika sięga tylko przy konkretnym problemie. Bez nich albo nikt nie przeczyta nic, albo ktoś przeczyta wszystko i wyczerpie kontekst przed napisaniem linijki kodu. Każda sekcja zwięźle, w kilku liniach.

```
# PXX-KYY · Nazwa kategorii

**Zamknięta:** RRRR-MM-DD · **Etapy:** PXX-KYY-E01 … EZZ · **Wersja:** X.Y.Z

## Co powstało
Pięć–dziesięć punktów, w kategoriach właściciela, nie modułów.

## Przebieg
Etapy z nazwami; etapy dodatkowe oznaczone, z powodem powstania.

## Pliki i zmiany
Utworzone, zmienione i usunięte pliki pogrupowane według warstw; diff-stat całej kategorii.

## Testy i jakość
Dodane testy, wynik pełnego zestawu i czas jego trwania, najwolniejsze testy;
wyniki svelte-check, ESLint, knip, formatu, strażnika; CI: najdłuższy przebieg (limit 8 min) i minuty z prognozą na miesiąc względem budżetu projektu (CI-12).

## Wydajność
Pomiary w Firefoksie względem budżetów, porównanie z poprzednią kategorią,
nowe pozycje w DLUG z klasą i terminem.

## Audyt
Wynik audytu zależności i podjęte działania.

## Czas produkcji
Etapy, które już teraz widać jako graniczne w `docs/STOPER.md` (ponad godzinę albo ponad dwukrotność mediany), po jednym zdaniu: dlaczego. Pełne statystyki kategorii dopisuje stoper przy zatrzymaniu etapu zamykającego.

## Decyzje
- D-NNNN · tytuł · jedno zdanie o skutku.

## Haczyki odkryte
- HAK-NNN · jedno zdanie. Najcenniejsza sekcja dla przyszłych sesji.

## Odstępstwa i dług
Każde z odwołaniem do decyzji albo pozycji w DLUG. Jeśli brak: „brak”.

## Kandydaci na czerwone szwy
Miejsca, gdzie ta kategoria może się kłócić z innymi: nazwy, wygląd, opisy. Materiał dla pętli 3.

## Materiał dla pętli 2
Zebrane „miejsca cienkie” z dziennika tej kategorii i nowe zdarzenia bez słuchaczy.

## Co nowego
Krótki tekst dla właściciela: co może teraz zrobić albo zobaczyć i gdzie to znaleźć.

## Dla następnej kategorii
O czym powinna pamiętać. Ślad na dysku.
```

---

## 3. Raport pętli

**Gdzie:** `docs/raporty/PXX-RAPORT.md`, przy zamknięciu pętli, przed wersją główną.

```
# PXX · Raport zgodności

**Zamknięta:** RRRR-MM-DD · **Wersja:** N.0.0 · **Kategorie:** K01 … KYY

## Warunki odbioru
Każdy warunek z pliku pętli: spełniony (gdzie w dodatku to jest) albo nie (dlaczego).
Pętla nie dostaje wersji głównej z niespełnionym warunkiem bez decyzji właściciela.

## Zaplanowane a wykonane
Kategorie i etapy: wykonane, dodane w trakcie (z powodem), przeniesione za zgodą właściciela.

## Budżety
Stan twardych budżetów po ścinaniu końcowym: wszystkie spełnione.

## Materiał dla następnej pętli
Wszystkie „miejsca cienkie” pętli, zdarzenia bez słuchaczy z ZDARZENIA.md,
uwagi właściciela sklasyfikowane jako materiał na następną pętlę.
```

---

## 4. Raport porządków

**Gdzie:** `docs/raporty/PXX-KYY-PORZADKI.md` (albo sekcja we wpisie dziennika, gdy porządki są etapem w zwykłej kategorii).

```
# Porządki · PXX-KYY-EZZ · RRRR-MM-DD

## Usunięte
| Ścieżka | Rozmiar | Powód | Jak przywrócić |
|---|---|---|---|

## Połączone
Co z czym i dlaczego.

## Przeniesione
Skąd → dokąd.

## Spłacony dług
DT-NNN, DW-NNN.

## Dokumentacja i README
Co zaktualizowano.

## Odzyskane miejsce
Przed → po.
```

---

## 5. Wpis w UWAGACH

**Gdzie:** `docs/UWAGI.md`, nowe wpisy na końcu. Pełna rozmowa leży w `_robocze/rozmowy/`.

```
## U-NNN · RRRR-MM-DD · błąd | odczucie | wydajność | pomysł

**Sedno:** najważniejsza myśl właściciela, własnymi słowami, bez dosłownego cytatu: repo jest domyślnie publiczne, a dosłowne słowa zostają w `_robocze/rozmowy/` (UW-01).
**Interpretacja:** co to oznacza w istniejącym dodatku.
**Gdzie:** ekran albo sytuacja · **Jak wywołać:** kroki, jeśli znane.
**Klasa:** poprawka teraz | etap dodatkowy | nowa praca w pętli | następna pętla | już w planie | do wyjaśnienia
**Decyzja i miejsce:** co z tym zrobiono, identyfikator etapu albo kategorii.
**Stan:** nowa | odtworzona | w planie | zrobiona w PXX-KYY-EZZ | nie do odtworzenia
```

**Błąd najpierw się odtwarza, dopiero potem naprawia.** Stan „nie do odtworzenia” wymaga opisu, co sprawdzono.

---

## 6. Wpis w DLUGU

**Gdzie:** `docs/DLUG.md`. Pozycja znika po spłacie, a ślad zostaje w raporcie przystanku albo porządków.

```
## DW-NNN · twarde | aspiracyjne · krótki opis       (dług wydajnościowy)
**Pomiar:** wartość względem budżetu, przeglądarka (dla CI: czas przebiegu albo prognoza minut) · **Gdzie:** widok, cudza strona, moduł albo zadanie CI
**Pojawiło się:** PXX-KYY · **Termin:** najbliższy przystanek wydajności (PXX-KYY)

## DT-NNN · krótki opis                             (dług techniczny)
**Co i dlaczego odłożone:** jedno–dwa zdania · **Gdzie:** moduł
**Pojawiło się:** PXX-KYY-EZZ · **Termin:** najbliższe porządki (PXX-KYY)
```

---

## 7. CHANGELOG

**Gdzie:** `CHANGELOG.md` w katalogu głównym. Czyta go właściciel, więc format jest ścisły i sprawdzany automatem: wpis niezgodny z formatem przerywa budowanie, dzięki czemu z tego samego pliku powstaje widok „Co nowego” w Yoinku (KONCEPCJA).

```
# Kronika zmian

## 0.3.0 – 2026-10-14

### Nowe
- Fragment można oznaczyć flagą „Do zgłębienia” prosto z paska po zgarnięciu.

### Zmienione
- Magazyn otwiera się w widoku, który był wybrany przy ostatnim zamknięciu.

### Usunięte
- Osobna pozycja menu do zgarniania cytatów: cytat jest teraz rozpoznawany sam.

### Naprawione
- Po zmianie czasu na zimowy licznik „Dziś” liczy wycinki od właściwej godziny.
```

- Układ według Keep a Changelog, ustalonego wzorca dzienników zmian: najnowsza wersja na górze, data przy każdej wersji, zmiany pogrupowane według rodzaju.
- Nagłówek wersji: `## X.Y.Z – RRRR-MM-DD`, z półpauzą (–), nie pauzą (—) ani łącznikiem. Numer z `package.json`, w tym samym commicie co jego podbicie (GT-03).
- Cztery podsekcje, w kolejności z Keep a Changelog: **Nowe**, **Zmienione**, **Usunięte**, **Naprawione**. Pusta jest pomijana. Pozostałe rodzaje z tego wzorca („Przestarzałe”, „Bezpieczeństwo”) właściciela nie dotyczą.
- Każda pozycja to jedno zdanie **w języku właściciela**: co może teraz zrobić albo zobaczyć. Bez nazw plików, modułów, identyfikatorów reguł i etapów.
- Żadnego procesu: nie „przepisano warstwę danych”, tylko „magazyn otwiera się szybciej przy kilku tysiącach wycinków”.
- Polskie cudzysłowy i półpauzy, zdanie od wielkiej litery, zakończone kropką.

---

## 8. Wpis w historii skrzynki

**Gdzie:** `docs/SKRZYNKA.md`, nowe wpisy na końcu, jeden wpis na każdą pozycję ze skrzynki (SK-06).

```
## SKR-NNN · RRRR-MM-DD · pytanie | prośba | przegląd | błąd | zasób | inne

**Co było:** pliki w skrzynce i streszczenie treści, bez przepisywania prywatnych notatek.
**Co zrobiono:** wykonanie albo zaplanowanie (identyfikatory etapów); przy pytaniu odpowiedź.
**Dlaczego tak:** przyjęta interpretacja i powód, zwłaszcza gdy treść dało się zrozumieć różnie.
**Commit:** skrót albo „bez zmian w plikach” · **Pliki:** ścieżki, których dotyczyło · **Po etapie:** PXX-KYY-EZZ
```
