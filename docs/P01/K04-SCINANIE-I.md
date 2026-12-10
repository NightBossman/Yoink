# P01-K04 · Ścinanie I

**Cel kategorii:** pierwszy przystanek wydajności (WD-01): każde twarde przekroczenie z K01–K03 spłacone, zanim magazyn i eksport dołożą swoje.
**Wejście:** K01–K03, pozycje w `docs/DLUG.md`.
**Zasady ponad obowiązkowe:** WYDAJNOSC.

---

### P01-K04-E01 · Ścinanie I

**Cel:** pierwszy pełny obraz kosztów Yoinka i spłata pozycji twardych.
**Zakres:**
1. **Świeży pomiar** na zbudowanym dodatku, w Firefoksie Beta, przez ogranicznik z `--measure` (WD-09): scenariusz obciążeniowy na danych z generatora w skali testowej, czyli zgarnięcie z obudzonym i z uśpionym tłem, otwarcie okienka, pierwsza strona Worka, odczyt liczników; do tego długie zadania i reakcja na interakcję na stronach dodatku (WD-03).
2. **Przekrój kosztów** według WD-11, pierwszy w projekcie: rozmiar paczki z osobną pozycją skryptu na stronie, rozmiar bazy na wycinek, czas pętli pracy, CI (`npm run ci:minutes`), ślad na dysku, zależności. Tabela przekroju w dzienniku przystanku jest punktem odniesienia dla kolejnych przystanków.
3. **Spłata wszystkich pozycji twardych** z `docs/DLUG.md`, potem oszczędności z przekroju i pozycje aspiracyjne, jeśli czas pozwala.
**Pułapki:** procedura przystanku: WD-01. Pomiar bez otwartych narzędzi deweloperskich, bo podtrzymują tło przy życiu (RZ-03). Pomiar zrobiony na obciążonym komputerze jest oznaczany do powtórzenia, a nie zapisywany jako wynik (SR-03). Spadek wyniku bez zmiany kodu sprawdzasz na buildzie z zamknięcia K03, zanim uznasz go za dług (WD-09). Ścinanie nie usuwa i nie osłabia testów (WD-11).
**Gotowe, gdy:** w `docs/DLUG.md` nie ma pozycji twardych, a tabela przekroju z wartościami i krótkim komentarzem jest w dzienniku przystanku.

<!-- Wynik (RRRR-MM-DD): … -->
