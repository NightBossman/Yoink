# Autorzy

Yoink korzysta z pracy innych ludzi. Każdy zasób z zewnątrz ma tu wpis: kto go zrobił, skąd pochodzi i na jakiej licencji. Licencje CC BY wymagają wskazania autora, a ta lista to właśnie spełnia. Strażnik repo (ST-23) sprawdza, czy każdy plik z zewnątrz i słownik odmian mają wpis. Z tego pliku build generuje listę autorów w sekcji „O dodatku” (WG-13), więc tabele mają stały układ: nazwa w pierwszej kolumnie, a w każdej tabeli kolumny „Autor”, „Źródło” z adresem i „Licencja”. Tabela bez nich albo wiersz bez adresu źródła przerywa budowanie.

## Teksty licencji w paczce dodatku

Licencje MIT, ISC, BSD i SIL OFL pozwalają rozpowszechniać cudzą pracę pod warunkiem, że nota o prawach autorskich i tekst licencji idą razem z każdą kopią. Paczka `.xpi` jest taką kopią, więc build dokłada do niej plik `licencje.txt` z pełnymi tekstami licencji wszystkiego, co w niej jest: bibliotek z npm, fontów, ikon i słownika odmian (WG-13). Ten plik powstaje automatycznie i nie jest prowadzony ręcznie.

## Dane

| Dane | Autor | Źródło | Licencja | Zmiany |
|---|---|---|---|---|
| Słownik odmian (`PoliMorf`) | Marcin Woliński, Marcin Miłkowski, Maciej Ogrodniczuk, Adam Przepiórkowski i zespół Instytutu Podstaw Informatyki PAN; słownik łączy SGJP (Zygmunt Saloni, Włodzimierz Gruszczyński, Marcin Woliński, Robert Wołosz) i Morfologika (Marcin Miłkowski) | http://sgjp.pl/morfeusz/dopobrania.html, opis: https://zil.ipipan.waw.pl/PoliMorf | BSD 2-clause | Skompilowany przy budowaniu do zwartego formatu binarnego w częściach (WD-10, D-0016); źródło nie trafia do repo (GT-11) |

<!-- Wersję źródła, jej adres i sumę kontrolną wpisujesz tutaj w P01-K07-E01, a dokładną notę o prawach autorskich przepisujesz z pliku licencji dołączonego do pobranej wersji. -->
<!-- Lista końcówek domen (Public Suffix List, MPL 2.0, WG-10) dostaje tu wpis razem z wyborem biblioteki, która ją zawiera (P01-K03-E03). -->

## Grafika i ikony

<!-- Ikona dodatku i źródła grafik w .github/media/zrodla/ powstały w projekcie, więc nie mają wpisu. Grafika z zewnątrz dostaje tu wiersz przy dodaniu (WG-10). -->

| Plik w repo | Autor | Źródło | Licencja | Zmiany |
|---|---|---|---|---|

## Dźwięk

<!-- Yoink nie ma plików dźwiękowych: cztery dźwięki w trzech charakterach są syntezowane w kodzie według wzorca zatwierdzonego przez właściciela (DZ-03). -->

| Plik w repo | Autor | Źródło | Licencja | Zmiany |
|---|---|---|---|---|

## Fonty

| Font | Autor | Źródło | Licencja |
|---|---|---|---|
| Manrope | Mikhail Sharanda; wersja zmienna z Mirko Velimiroviciem | https://github.com/sharanda/manrope, pakiet `@fontsource-variable/manrope` | SIL Open Font License 1.1 |
| Inter | Rasmus Andersson | https://github.com/rsms/inter, pakiet `@fontsource-variable/inter` | SIL Open Font License 1.1 |

## Biblioteki z zasobami graficznymi

| Biblioteka | Autor | Źródło | Licencja | Do czego |
|---|---|---|---|---|
| Lucide | Twórcy projektu Lucide; ikony przejęte z projektu Feather: Cole Bemis | https://lucide.dev, pakiet `@lucide/svelte` | ISC; ikony z Feathera na licencji MIT | ikony interfejsu |
