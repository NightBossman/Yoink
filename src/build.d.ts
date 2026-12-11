// Stałe, które build wpisuje do kodu stron dodatku (`define` w vite.config.ts): wersja z package.json i autorzy
// zasobów z zewnątrz z AUTORZY.md, oba z jednego źródła, bez drugiej, ręcznie prowadzonej listy (WG-13).

/** Zasób z zewnątrz z tabeli AUTORZY.md: nazwa, autor, adres źródła i licencja, do sekcji „O dodatku”. */
interface Credit {
  readonly name: string;
  readonly author: string;
  readonly source: string;
  readonly license: string;
}

/** Dane sekcji „O dodatku”, wpisywane przy budowaniu. */
declare const __YOINK_ABOUT__: { readonly version: string; readonly credits: readonly Credit[] };
