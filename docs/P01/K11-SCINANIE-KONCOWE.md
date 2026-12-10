# P01-K11 · Ścinanie końcowe

**Cel kategorii:** przystanek końcowy pętli (WD-01): wszystkie twarde budżety z KONCEPCJI, z WD-03 i z budżetów danych spełnione w skali testowej, zanim powstanie pierwszy podpisany plik. Pętla nie dostaje wersji 1.0.0 z niespełnionym twardym budżetem (PA-02).
**Wejście:** K09–K10, pozycje w `docs/DLUG.md`, tabele przekroju ze Ścinania I i II.
**Zasady ponad obowiązkowe:** WYDAJNOSC.

Kategoria ma jeden etap, a jeśli pozycji twardych jest więcej, niż mieści się w jednym, kolejne etapy dodajesz według zwykłych zasad (WD-01). Kończy się dopiero wtedy, gdy nie ma pozycji twardych.

---

### P01-K11-E01 · Ścinanie końcowe

**Cel:** pełny pomiar całego Yoinka i spełnienie wszystkich twardych budżetów przed wydaniem.
**Zakres:**
1. **Pełny pomiar** (WD-09) w skali testowej, w Firefoksie Beta, na zbudowanym dodatku: każdy budżet z KONCEPCJI („Budżety dodatku”), każdy z WD-03 i każdy budżet danych, łącznie ze statystykami, podświetlaniem na stronach testowych, dźwiękiem po uśpieniu tła, automatyczną kopią w tle i importem 50 000 wycinków. Wynik to tabela „budżet, wartość, stan” do warunku WO-17.
2. **Przekrój kosztów** (WD-11) z porównaniem do Ścinania II i z trendem od Ścinania I.
3. **Spłata wszystkich pozycji twardych** z `docs/DLUG.md`, potem oszczędności z przekroju i pozycje aspiracyjne, jeśli czas pozwala; aspiracje, które zostają, mają w DLUG termin „pętla 2”.
4. **Porównanie z wydaniem stabilnym Firefoksa** dla każdego budżetu, który w Beta jest blisko granicy, bo właściciel może kiedyś zmienić kanał przeglądarki.
**Pułapki:** procedura przystanku: WD-01. Budżet danych, który okazał się nierealny, doprecyzowujesz z pomiarem i wpisem w DECYZJACH (WD-03); budżetu z KONCEPCJI nie luzujesz, bo to sprawa zastrzeżona dla właściciela. Pomiar bez narzędzi deweloperskich (RZ-03) i na nieobciążonym komputerze (SR-03). Wynik pogorszony bez zmiany kodu najpierw sprawdzasz na buildzie z zamknięcia K10 (WD-09).
**Gotowe, gdy:** tabela budżetów nie ma żadnego twardego przekroczenia, w `docs/DLUG.md` nie ma pozycji twardych, a tabela przekroju z trendem od Ścinania I jest w dzienniku przystanku.

<!-- Wynik (RRRR-MM-DD): … -->
