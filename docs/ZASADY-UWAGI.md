# Zasady: uwagi właściciela

Uwagi i poprawki od właściciela to codzienność, a nie wyjątek. Ten plik mówi, jak je przyjmować, żeby żadna nie zginęła i żeby żadna nie została zrealizowana na kolanie. Identyfikatory `UW-NN` pozwalają opisom etapów wskazywać konkretne punkty.

W medycynie nazywa się to triażem, od francuskiego „trier”, czyli sortować. Za twórcę nowoczesnego triażu uchodzi Dominique-Jean Larrey, naczelny chirurg armii Napoleona, który kazał opatrywać rannych według ciężkości obrażeń, a nie według stopnia czy kolejności przybycia. Zasada jest ta sama: najpierw ocena, potem działanie.

## UW-01 Zapis

- **Rozmowa w surowej postaci**, słowa właściciela dosłownie, trafia do `_robocze/rozmowy/RRRR-MM-DD-temat.md`. Ten folder istnieje tylko lokalnie i nie trafia do gita.
- **Katalog uwag** jest w `docs/UWAGI.md`, śledzony przez gita, żeby decyzje przetrwały utratę lokalnego repo. Każda uwaga ma wpis: numer (`U-001`), datę, streszczenie, Twoją interpretację, klasyfikację, decyzję, miejsce realizacji (identyfikator etapu albo kategorii) i stan.
- Granica przebiega między decyzją a rozmową: decyzje są trwałe i śledzone, a rozmowa jest prywatna. Repo jest publiczne, więc streszczenie uwagi nie cytuje treści wycinków właściciela ani adresów stron, które czyta.
- Sprawy wrzucone do skrzynki właściciela (`_skrzynka/`) mają własną procedurę (`ZASADY-SKRZYNKA.md`) i własną historię; do UWAG nie są przepisywane.

## UW-02 Jedna uwaga to jedna sprawa

Jedna wiadomość często zawiera kilka niezależnych spraw. Rozbijasz ją na pojedyncze uwagi, każda z własnym numerem. Trzy sprawy w jednym zdaniu to trzy uwagi. Ta sama sprawa wspomniana w trzech miejscach to jedna uwaga.

## UW-03 Klasyfikacja przed kodem

Każda uwaga dostaje klasyfikację, **zanim napiszesz choć jedną linię kodu**:

| Klasa | Kiedy | Co robisz |
|---|---|---|
| **Poprawka teraz** | Mała, dotyczy obszaru bieżącego etapu, żaden zaplanowany etap tego nie przebuduje | Robisz w bieżącym etapie |
| **Etap dodatkowy** | Większa, ale mieści się tematycznie w bieżącej kategorii | Kolejny wolny numer etapu w bieżącej kategorii |
| **Nowa praca w pętli** | Temat na etap albo całą kategorię | Sam decydujesz: dopisujesz do istniejącej kategorii albo zakładasz nową (kolejny wolny numer); kolejność wykonania zapisujesz w pliku pętli |
| **Następna pętla** | Nowa funkcja, większa rozbudowa, zmiana kierunku | Trafia do katalogu jako materiał na plan kolejnej pętli |
| **Już w planie** | Zaplanowany etap i tak to robi | Dopisujesz uwagę do opisu tego etapu |
| **Do wyjaśnienia** | Wynika z nieporozumienia albo kłóci się z dokumentacją | Wyjaśniasz w raporcie etapu; sprzeczność w tym, jak dodatek ma działać dla właściciela, to sprawa zastrzeżona |

**Pomysł to materiał do zaplanowania, a nie polecenie do wykonania w bieżącym etapie.** Uwaga o błędzie albo drobnej niedoróbce istniejącej rzeczy może być poprawką teraz. Nowa funkcja nigdy nią nie jest.

**Gdy uwaga przychodzi jako „nie wiem, czy A, czy B”**, obowiązuje zasada właściciela „wszystkie opcje” (KONCEPCJA): oba warianty jako ustawienie z wartością domyślną, a nie pytanie, który wybrać.

## UW-04 Kryteria

Przy klasyfikacji bierzesz pod uwagę:

- **rozmiar:** czy zmieści się w bieżącym etapie bez uszczerbku dla jego zakresu,
- **obszar:** czy dotyczy tego, nad czym właśnie pracujesz,
- **ryzyko:** czy dotyka miejsc newralgicznych (baza, migracje i kopie, dziennik i liczniki, moduł czasu, katalog, przełącznik Zgarnij/Usuń, moduł liczb i odmian, uprawnienia i manifest),
- **plan:** czy któryś zaplanowany etap i tak przebuduje to miejsce. Wtedy nie poprawiasz czegoś, co za tydzień zniknie,
- **jasność:** czy rozumiesz zamiar. Jeśli uwaga dopuszcza kilka interpretacji prowadzących do różnego działania dodatku, to sprawa do wyjaśnienia, a nie do zgadywania.

## UW-05 Nadgorliwość

Pilnujesz własnej nadgorliwości, bo uwagi mają tendencję do realizowania się szybciej i szerzej, niż powinny:

- **Nie upychasz.** Uwaga nie trafia do etapu, z którym tematycznie nie ma nic wspólnego, tylko dlatego, że „przy okazji”.
- **Nie przyspieszasz.** Duży temat nie zamienia się w szybką łatkę tylko dlatego, że łatka zmieści się w bieżącym etapie. Uwaga dotykająca miejsc newralgicznych albo kilku systemów naraz nie jest małą poprawką, nawet jeśli w wiadomości zajmuje pół linijki. „Niech eksport ma jeszcze datę w nazwie pliku” brzmi jak drobiazg, a zmienia format opisany w `docs/FORMATY.md`, pliki wzorcowe i testy (TE-14).
- **W razie wątpliwości klasyfikujesz większą klasą.** Lepiej zaplanować porządnie coś, co okaże się krótkie, niż zrobić na kolanie coś, co zasługiwało na projekt.

## UW-06 Raport

W podsumowaniu etapu, w którym uwagi przyszły, wymieniasz każdą z nich jedną linijką: numer, streszczenie i decyzja. Właściciel widzi od razu, czy coś zostało źle zaklasyfikowane. Później nie przypominasz o uwagach, które czekają na swój etap albo pętlę.

## UW-07 Prośba o porządki

Gdy właściciel prosi o porządki, bo zauważył coś niepokojącego, zaczynasz od diagnozy, a nie od usuwania: co to jest, skąd się wzięło, czy coś tego używa. Potem raport, a dopiero potem sprzątanie według `docs/ZASADY-PORZADKI.md`.
