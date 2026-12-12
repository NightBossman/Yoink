<!-- Odznaki dla repo publicznego: wersja, licencja i status CI czytane z repo (WG-14). Spacja jako %20, plus jako %2B, polskie litery zakodowane (ą = %C4%85). Kolory z palety Yoinka (turkus 0B7A6E, koral C2384A), technologie w barwach marek. -->
<!-- Grafiki z .github/media/ renderuje npm run media ze źródeł w .github/media/zrodla/ (WG-14); po zmianie źródła renderujesz je od nowa. -->
<div align="center">

<img src=".github/media/baner.png" alt="Yoink" width="100%">

<!-- Odznakę „Pobierz” odkomentowujesz przy wydaniu 1.0.0 (P01-K12-E05), razem ze zmianą statusu na „rozbudowa”. -->
<!-- [![pobierz](https://img.shields.io/github/v/release/NightBossman/Yoink?label=pobierz&color=C2384A)](https://github.com/NightBossman/Yoink/releases/latest) -->
![wersja](https://img.shields.io/github/package-json/v/NightBossman/Yoink?label=wersja&color=0B7A6E)
[![CI](https://github.com/NightBossman/Yoink/actions/workflows/ci.yml/badge.svg)](https://github.com/NightBossman/Yoink/actions/workflows/ci.yml)
![licencja](https://img.shields.io/github/license/NightBossman/Yoink?label=licencja)
![status](https://img.shields.io/badge/status-w%20budowie%20(przed%201.0)-C2384A)
![platforma](https://img.shields.io/badge/platforma-Firefox%20140%2B-0B7A6E?logo=firefoxbrowser&logoColor=white)
![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

**Yoink** to dodatek do Firefoksa, który jednym kliknięciem zgarnia zaznaczony tekst ze strony i trzyma wszystkie wycinki w jednym magazynie, poukładane według stron i dni.

</div>

## Co w środku

<!-- Ikony sekcji: .github/media/ikony/<nazwa>.png w podwójnej gęstości, pokazywane po 48 px (WG-14). -->

<!-- Tabela w HTML, bo tabela Markdowna zawsze ma wiersz nagłówka, który tu byłby pusty; szerokość komórki trzyma ikonę w 48 px (SKR-002). -->

<table>
  <tr>
    <td align="center" width="80"><img src=".github/media/ikony/zgarnianie.png" width="48" alt=""></td>
    <td><b>Zgarnianie</b><br>Zaznaczasz tekst i wybierasz „Zgarnij” w menu pod prawym przyciskiem myszy albo naciskasz skrót. Wycinek zapisuje się z formatowaniem, nazwą strony, datą i linkiem, który prowadzi dokładnie do tego miejsca. Na tekście już zgarniętym menu proponuje „Usuń”, więc pomyłkę cofasz tym samym ruchem.</td>
  </tr>
  <tr>
    <td align="center" width="80"><img src=".github/media/ikony/magazyn.png" width="48" alt=""></td>
    <td><b>Magazyn</b><br>Trzy widoki: Worek (wszystko jedno pod drugim), Strony i Dni. Wyszukiwanie rozumie polską odmianę i nie wymaga polskich znaków: „zrodlo” znajdzie „źródło”.</td>
  </tr>
  <tr>
    <td align="center" width="80"><img src=".github/media/ikony/podswietlanie.png" width="48" alt=""></td>
    <td><b>Podświetlanie</b><br>Na stronach, z których coś zgarnąłeś, wycinki świecą jak zakreślacz, także w innej formie słowa: „jezioro” złapie „jeziorze”.</td>
  </tr>
  <tr>
    <td align="center" width="80"><img src=".github/media/ikony/eksport-kopie.png" width="48" alt=""></td>
    <td><b>Eksport i kopie</b><br>Eksport do TXT, Markdowna i JSON do czytania i przenoszenia, a do tego dwie kopie do przywracania, robione ręcznie albo automatycznie co tydzień.</td>
  </tr>
  <tr>
    <td align="center" width="80"><img src=".github/media/ikony/statystyki.png" width="48" alt=""></td>
    <td><b>Statystyki</b><br>Dziesięć działów: kalendarz, serie, kamienie milowe, ulubione źródła, języki, porównania okresów i inne.</td>
  </tr>
  <tr>
    <td align="center" width="80"><img src=".github/media/ikony/wskaznik.png" width="48" alt=""></td>
    <td><b>Wskaźnik stanu</b><br>Kropka nad „i” w nazwie Yoink zmienia kolor i kształt, gdy coś wymaga uwagi, a Diagnostyka mówi prostym językiem, co się stało i co zrobić.</td>
  </tr>
  <tr>
    <td align="center" width="80"><img src=".github/media/ikony/dzwieki.png" width="48" alt=""></td>
    <td><b>Dźwięki</b><br>Cztery krótkie dźwięki w trzech charakterach do wyboru, domyślnie ciche, z możliwością całkowitego wyciszenia.</td>
  </tr>
</table>

<details>
<summary>Jak to działa</summary>

```mermaid
flowchart LR
  A["Zaznaczasz tekst"] -->|"menu albo skrót"| B["Yoink zapisuje wycinek<br/>z formatowaniem i źródłem"]
  B --> C[("Magazyn w Twoim Firefoksie")]
  C --> D["Przeglądanie:<br/>Worek, Strony, Dni"]
  C --> E["Podświetlenia na stronach,<br/>z których coś zgarnięto"]
  C --> F["Eksport TXT, MD, JSON<br/>i kopie do plików"]
```

</details>

## Instalacja

> [!NOTE]
> Pierwsze podpisane wydanie to 1.0.0. Do tego czasu Yoinka da się uruchomić tylko ze źródeł (niżej).

1. Pobierz plik `Yoink-X.Y.Z.xpi` z [najnowszego wydania](https://github.com/NightBossman/Yoink/releases/latest).
2. Przeciągnij go na okno Firefoksa albo wybierz w menedżerze dodatków (`about:addons`) instalację dodatku z pliku.
3. Potwierdź instalację. Firefox zapyta o uprawnienia, w tym o dostęp do wszystkich stron (wyjaśnienie niżej).

Yoink wymaga Firefoksa w wersji 140 lub nowszej. Kolejne wersje instalują się same: Firefox sprawdza je raz na dobę.

## Prywatność i uprawnienia

- **Nic nie opuszcza przeglądarki.** Yoink nie ma kont ani serwerów i niczego nie wysyła. Wycinki leżą w bazie dodatku w Twoim profilu Firefoksa, a kopie w plikach na Twoim dysku.
- **Dostęp do wszystkich stron** jest potrzebny do dwóch rzeczy: żeby menu wiedziało, czy zaznaczony tekst jest już zgarnięty (i proponowało „Usuń”), oraz żeby podświetlać wycinki na stronach, z których pochodzą. Na pozostałych stronach Yoink nie robi nic. Bez tego dostępu zgarnianie nadal działa.
- **Usunięty wycinek naprawdę znika.** Statystyki pamiętają tylko fakty (kiedy, skąd, jak długi), bez treści.

## Uruchomienie ze źródeł

Potrzebny jest Node 24 (wersja w `.nvmrc`).

```powershell
npm ci                               # instalacja zależności
npm run build                        # zbudowany dodatek w dist/
npm run lint:addon                   # walidator Mozilli na zbudowanym dodatku
npm run firefox                      # Firefox Beta z tymczasowym profilem i wczytanym dodatkiem
npm run dev                          # strony dodatku na serwerze deweloperskim: http://localhost:5173
npm run check                        # testy, lint i reszta bramki
```

Do budowania potrzebna jest sieć: przy pierwszym budowaniu skrypt pobiera źródło słownika odmian (PoliMorf).

## Dokumentacja

Plany, zasady i decyzje żyją w `docs/` i są nadrzędne wobec kodu. Mapa całej dokumentacji: [docs/INDEKS.md](docs/INDEKS.md). Założenia dodatku: [docs/KONCEPCJA.md](docs/KONCEPCJA.md). Luki w zabezpieczeniach zgłasza się prywatnie: [SECURITY.md](SECURITY.md).

## Stan projektu

> [!NOTE]
> Yoink powstaje w dwóch pętlach: wersja 1.0 ze wszystkim, co zaplanowano, i rozbudowana wersja 2.0 z panelem bocznym, tagami i Gablotą z odznakami. Zmiany: [CHANGELOG.md](CHANGELOG.md).

---

<div align="center">

© 2026 NightBossman & [AUTORZY.md](AUTORZY.md)

</div>
