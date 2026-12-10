# Pętla {{N}}: {{NAZWA_PETLI}}

<!-- Szablon pliku pętli, kopia trafia do docs/PETLA-N.md. Sekcje oznaczone jako warunkowe usuń, jeśli nie dotyczą. -->

> **Zakres:** {{CEL_PETLI_W_KATEGORIACH_WLASCICIELA}}
> **Rozmiar:** {{K}} kategorii, {{E}} etapów. Zmiany rozmiaru w trakcie pętli: sekcja „Zmiany planu”.
> **Wersje:** w trakcie {{N-1}}.y.z (MINOR za kategorię, PATCH za etap czysto naprawczy), na koniec {{N}}.0.0.

Definicja ukończenia etapu z `AGENTS.md` obowiązuje przy każdym etapie i nie jest powtarzana w opisach. Wyjątek: w pierwszej kategorii narzędzia dopiero powstają, więc bramka obowiązuje stopniowo, w miarę jak powstają jej części.

## Uzasadnienie kolejności

<!-- Dlaczego kategorie stoją w tej kolejności. Najważniejsze: która kategoria buduje najcieńszą pełną pętlę użycia (zgarnięcie, magazyn, powrót) i dlaczego tak wcześnie. -->

{{UZASADNIENIE}}

## Kategorie

| Kategoria | Nazwa | Etapy | Zasady ponad obowiązkowe | Rodzaj |
|---|---|---|---|---|
| K01 | {{NAZWA}} | {{N}} | {{PLIKI}} | zwykła |
| K04 | Ścinanie I | 1 | WYDAJNOSC | przystanek |
| KYY | Ścinanie końcowe | 1+ | WYDAJNOSC | przystanek |
| KZZ | Oddanie | 1–4 | ODDANIE | oddanie |

**Rytm:** przystanek „Ścinanie” po każdych trzech kategoriach (nie licząc samych przystanków) ścinanie końcowe jako przedostatnia kategoria (WD-01) i oddanie jako ostatnia (OD-01); porządki co około pięć kategorii (PO-01); gdy wypadają obok siebie, najpierw ścinanie.

**Kolejność wykonania** (gdy różni się od numeracji, np. po dodaniu kategorii w trakcie pętli):

## Warunki odbioru

Pętla jest skończona, gdy wszystkie warunki są spełnione. Warunki opisują to, co właściciel może zrobić albo zobaczyć, a nie moduły. Rodzaj warunku mówi, czym się go sprawdza: **[M]** pomiarem, **[P]** ścieżką w dodatku (ekran i sekwencja kliknięć), **[O]** oceną właściciela (kierownik przedstawia dowody, właściciel orzeka).

| Warunek | Rodzaj | Opis | Kategorie |
|---|---|---|---|
| WO-01 | [P] | {{WLASCICIEL_MOZE}} | {{KATEGORIE}} |

Kolumna „Kategorie” to jedyne źródło pokrycia: warunek bez kategorii oznacza brak w planie.

## Haczyki powrotu

Każda skala czasu ma coś, co ciągnie właściciela z powrotem (KONCEPCJA, „Pętla użycia”). Pusta skala to skala, w której dodatek jest obojętny.

| Skala | Haczyk | Kategorie |
|---|---|---|
| Minuty | {{HACZYK}} | {{KATEGORIE}} |
| Godziny | {{HACZYK}} | {{KATEGORIE}} |
| Doba | {{HACZYK}} | {{KATEGORIE}} |
| Tydzień i dłużej | {{HACZYK}} | {{KATEGORIE}} |

## Czego w tej pętli nie ma

Zapisane wprost, żeby nie było wątpliwości ani pokusy.

- {{CZEGO_NIE_MA_I_GDZIE_TRAFIA}}

## Przygotowania pod pętlę {{N+1}}

<!-- Sekcja warunkowa: gdy następna pętla ma już szkielet (PETLA-{{N+1}}.md). Zasada: wiedz z góry, buduj w swoim czasie. -->

**Robimy zawczasu:** {{CO_PRZYGOTOWAC_ZAWCZASU_Z_POWODEM}}

**Celowo nie robimy przed pętlą {{N+1}}:** {{CZEGO_NIE_BUDOWAC_ZAWCZASU}}

## Materiał wejściowy

<!-- Sekcja warunkowa: pętle 2 i dalsze. Szkielet na starcie projektu, pełny plan po przegraniu poprzedniej pętli (ZASADY-NOTATKI). -->

- notatki właściciela z burzy mózgów,
- miejsca cienkie z dzienników i podsumowań kategorii,
- zdarzenia bez słuchaczy z `ZDARZENIA.md`,
- etapy infrastrukturalne, które nic nie dały właścicielowi,
- uwagi sklasyfikowane jako materiał na tę pętlę (`UWAGI.md`).

## Zmiany planu

<!-- Dopisywane w trakcie pętli: podzielone etapy (przyrostek literowy), nowe etapy i kategorie (kolejny numer), zmiany kolejności, z odwołaniem do DECYZJI albo UWAG. -->
