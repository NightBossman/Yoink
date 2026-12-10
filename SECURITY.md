# Bezpieczeństwo

## Zgłaszanie luk

**Proszę nie zgłaszać luk w zabezpieczeniach za pośrednictwem publicznych zgłoszeń w serwisie GitHub.** Publiczne zgłoszenie pokazuje lukę wszystkim, zanim pojawi się poprawka.

Zamiast tego użyj **prywatnego zgłoszenia**: zakładka **Security** w tym repozytorium, przycisk **Report a vulnerability**, albo bezpośrednio [formularz zgłoszenia](https://github.com/NightBossman/Yoink/security/advisories/new). Takie zgłoszenie widzi tylko autor projektu.

W zgłoszeniu warto podać:

- czego dotyczy luka i jakie może mieć skutki,
- jak ją odtworzyć, krok po kroku, najlepiej na prostej stronie przykładowej,
- wersję Yoinka (Ustawienia, sekcja „O dodatku”) i wersję Firefoksa.

**Nie dołączaj swoich wycinków ani plików kopii.** Kopia magazynu zawiera wszystko, co zgarnąłeś, razem z notatkami. Do odtworzenia luki wystarczy strona przykładowa i opis kroków.

## Czego się spodziewać

To projekt hobbystyczny, rozwijany przez jedną osobę. Każde zgłoszenie zostanie przeczytane, ale **bez gwarantowanego terminu odpowiedzi**. Poprawka trafia do najbliższego wydania, a osoba zgłaszająca, jeśli zechce, zostanie wymieniona w opisie wydania.

## Wspierane wersje

Poprawki bezpieczeństwa dostaje **tylko najnowsze wydanie**. Zainstalowany Yoink pobiera nowe wydania sam, więc poprawka dociera bez ręcznej instalacji. Yoink wymaga Firefoksa w wersji 140 lub nowszej.

## Zakres

Yoink działa w całości w Twoim Firefoksie: nie ma kont ani serwerów i niczego nie wysyła poza przeglądarkę. Wycinki leżą w bazie dodatku w Twoim profilu Firefoksa, a kopie w plikach na Twoim dysku. Dodatek ma dostęp do wszystkich stron, bo bez niego nie działa przełącznik „Zgarnij / Usuń” ani podświetlanie; Firefox pyta o ten dostęp przy instalacji.

**Lukami są na przykład:**

- sposób, w jaki cudza strona może odczytać wycinki, notatki albo inne dane Yoinka ponad to, co opisuje dokumentacja (strona widzi podświetlenia na sobie samej: `docs/HACZYKI.md`, HAK-035),
- treść zgarnięta ze strony albo zaimportowana z pliku kopii, która uruchamia kod w magazynie, w ustawieniach albo w okienku Yoinka,
- sposób, w jaki strona może sprawić, że Yoink coś zgarnie, usunie albo zmieni bez Twojego działania,
- cokolwiek, przez co Yoink wysyła dane poza przeglądarkę albo ładuje kod z internetu.

**Lukami nie są:** edycja własnej bazy albo własnych plików kopii, dostęp dodatku do wszystkich stron, o który Firefox pyta przy instalacji, ani działanie w oknach prywatnych, jeśli sam je włączysz w ustawieniach dodatków Firefoksa.
