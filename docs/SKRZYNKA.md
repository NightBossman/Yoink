# SKRZYNKA

Historia tego, co właściciel wrzucił do skrzynki (`_skrzynka/`), i tego, co z tym zrobiono. Zasady: `ZASADY-SKRZYNKA.md`. Format wpisu: `szablony/WPISY.md`, sekcja 8. Sama skrzynka i jej zawartość nie trafiają do gita; tutaj zostaje zapis decyzji, bez przepisywania prywatnych notatek (SK-09).

<!-- Nowe wpisy dopisujesz na końcu. Numeracja SKR-NNN jest ciągła przez cały projekt. -->

## SKR-001 · 2026-12-10 · prośba

**Co było:** notatka tekstowa z prośbą o zmianę stopki README z „© 2026 NightBossman · cudza praca użyta w Yoinku: AUTORZY.md” na „© 2026 NightBossman & AUTORZY.md”, z odnośnikiem do `AUTORZY.md`, i o usunięcie notatki po załatwieniu.
**Co zrobiono:** stopka zmieniona dosłownie według notatki; notatka trafiła do Kosza (SK-08).
**Dlaczego tak:** treść jednoznaczna; żadna zasada ani decyzja nie ustala brzmienia stopki, więc zmiana nie wymagała wpisu w DECYZJACH.
**Commit:** 764b27f · **Pliki:** `README.md` · **Po etapie:** P01-K02-E01

## SKR-002 · 2026-12-12 · błąd

**Co było:** notatka i zrzut tabeli „Co w środku” z README na GitHubie: pusty wiersz na samej górze tabeli i podpisy przy ikonach, które nie mieszczą się w kolumnie ikon (np. „Eksport i kopie” łamie się w trzech miejscach); prośba o przeniesienie podpisów do kolumny opisów i wyśrodkowanie ikon.
**Co zrobiono:** tabela Markdowna zamieniona na tabelę HTML bez wiersza nagłówka; ikony wyśrodkowane w swojej kolumnie, a nazwa każdej funkcji pogrubiona na początku opisu, nad tekstem. Na żywej stronie repo ikony zapadły się do kilku pikseli, bo komórka z samym obrazkiem nie miała szerokości minimalnej, a GitHub dokleja obrazkom `max-width: 100%`; komórka dostała szerokość 80 px. Sprawdzone na stronie repo przy oknie 1024 i 420 px: ikony po 48 px, bez nagłówka i bez poziomego przewijania.
**Dlaczego tak:** pusty wiersz to nagłówek, który składnia tabeli Markdowna wymaga zawsze, więc da się go usunąć tylko tabelą w HTML; podpisy w kolumnie opisów to wprost prośba z notatki.
**Commit:** 3373517, f28a6fe · **Pliki:** `README.md` · **Po etapie:** P01-K03-E01
