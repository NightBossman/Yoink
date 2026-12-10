# P01-K08 · Ścinanie II

**Cel kategorii:** drugi przystanek wydajności (WD-01), po magazynie, eksporcie i podświetlaniu: każde twarde przekroczenie z K05–K07 spłacone, ze szczególnym naciskiem na koszt Yoinka na cudzych stronach.
**Wejście:** K05–K07, pozycje w `docs/DLUG.md`, tabela przekroju z Ścinania I.
**Zasady ponad obowiązkowe:** WYDAJNOSC.

---

### P01-K08-E01 · Ścinanie II

**Cel:** pełny obraz kosztów po trzech kategoriach, które najbardziej obciążają przeglądanie i bazę, oraz spłata pozycji twardych.
**Zakres:**
1. **Świeży pomiar** (WD-09) w skali testowej: wszystko z Ścinania I oraz pierwsze wyniki wyszukiwania z odmianami, widoki Strony i Dni ze znacznikami nowości, eksport 10 000 wycinków, kopia i import 50 000, przebudowa form; **na stronach testowych**: pierwsze podświetlenia w widocznej części strony z tysiącem wycinków, praca skryptu w kawałkach, długie zadania strony gospodarza, pamięć po godzinie na stronie dopisującej treść, koszt ruchu myszy przy wykrywaniu dymku (WD-02, WD-07).
2. **Przekrój kosztów** (WD-11) z porównaniem do Ścinania I. Wzrost rozmiaru paczki tłumaczy słownik odmian, ale każdą inną zmianę ponad 25% wyjaśniasz albo naprawiasz.
3. **Spłata wszystkich pozycji twardych** z `docs/DLUG.md`, potem oszczędności z przekroju i pozycje aspiracyjne.
**Pułapki:** procedura przystanku: WD-01. Pomiary na stronach testowych z wczytanym dodatkiem, nie na stronach dodatku z atrapą (TE-10), bez otwartych narzędzi deweloperskich (RZ-03). Koszt na stronach, które nie są źródłami, sprawdzasz wprost: zero skryptu Yoinka (KONCEPCJA, „Budżety dodatku”). Wynik pogorszony bez zmiany kodu najpierw porównujesz z buildem z zamknięcia K07 (WD-09).
**Gotowe, gdy:** w `docs/DLUG.md` nie ma pozycji twardych, a tabela przekroju z porównaniem do Ścinania I jest w dzienniku przystanku.

<!-- Wynik (RRRR-MM-DD): … -->
