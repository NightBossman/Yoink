// Materiał generatora danych testowych: prawdziwe strony z rodzinami, nazwami i językami, słowa do treści wycinków
// i adresy oraz tytuły podstron. Same sztuczne zdania, żadnych danych właściciela (DN-12).

/** Strona, z której generator zgarnia wycinki; `weight` mówi, ile razy częściej niż strona z wagą 1. */
export interface Source {
  site: string;
  siteFamily: string;
  siteName: string | null;
  lang: string | null;
  weight: number;
  /** Adres podstrony o temacie `slug`. */
  pageUrl(slug: string): string;
  /** Tytuł podstrony o temacie `topic`; `null` dla strony bez tytułu. */
  pageTitle(topic: string): string | null;
}

const wiki = (lang: string, suffix: string, weight: number): Source => ({
  site: `${lang}.wikipedia.org`,
  siteFamily: 'wikipedia.org',
  siteName: 'Wikipedia',
  lang,
  weight,
  pageUrl: (slug) => `https://${lang}.wikipedia.org/wiki/${slug}`,
  pageTitle: (topic) => `${topic}${suffix}`,
});

const page = (site: string, siteFamily: string, siteName: string, lang: string, weight = 1): Source => ({
  site,
  siteFamily,
  siteName,
  lang,
  weight,
  pageUrl: (slug) => `https://${site}/artykul/${slug}`,
  pageTitle: (topic) => `${topic} | ${siteName}`,
});

/** Zwykłe strony generatora; Wikipedia najczęściej, jak u człowieka, który dużo czyta. */
export const SOURCES: readonly Source[] = [
  wiki('pl', ' – Wikipedia, wolna encyklopedia', 12),
  wiki('en', ' - Wikipedia', 8),
  wiki('de', ' – Wikipedia', 2),
  page('pl.wiktionary.org', 'wiktionary.org', 'Wikisłownik', 'pl', 3),
  page('pl.wikisource.org', 'wikisource.org', 'Wikiźródła', 'pl'),
  page('sjp.pwn.pl', 'pwn.pl', 'Słownik języka polskiego PWN', 'pl', 4),
  page('encyklopedia.pwn.pl', 'pwn.pl', 'Encyklopedia PWN', 'pl', 2),
  page('developer.mozilla.org', 'mozilla.org', 'MDN Web Docs', 'en', 6),
  page('support.mozilla.org', 'mozilla.org', 'Pomoc Mozilli', 'pl'),
  page('docs.python.org', 'python.org', 'Python documentation', 'en', 2),
  page('doc.rust-lang.org', 'rust-lang.org', 'The Rust Programming Language', 'en', 2),
  page('stackoverflow.com', 'stackoverflow.com', 'Stack Overflow', 'en', 3),
  page('github.com', 'github.com', 'GitHub', 'en', 2),
  page('arxiv.org', 'arxiv.org', 'arXiv', 'en'),
  page('plato.stanford.edu', 'stanford.edu', 'Stanford Encyclopedia of Philosophy', 'en'),
  page('gutenberg.org', 'gutenberg.org', 'Project Gutenberg', 'en'),
  page('polona.pl', 'polona.pl', 'Polona', 'pl'),
  page('culture.pl', 'culture.pl', 'Culture.pl', 'pl', 2),
  page('bbc.co.uk', 'bbc.co.uk', 'BBC', 'en', 2),
  page('theguardian.com', 'theguardian.com', 'The Guardian', 'en', 2),
];

const POLISH = [
  'palimpsest',
  'rękopis',
  'pergamin',
  'zakładka',
  'księgozbiór',
  'przypis',
  'marginalia',
  'inkunabuł',
  'kodeks',
  'skryptorium',
  'iluminacja',
  'inicjał',
  'kolofon',
  'sygnatura',
  'archiwum',
  'kronika',
  'latopis',
  'słownik',
  'odmiana',
  'przypadek',
  'miejscownik',
  'dopełniacz',
  'liczebnik',
  'rzeczownik',
  'przymiotnik',
  'czasownik',
  'zdanie',
  'akapit',
  'rozdział',
  'tom',
  'wydanie',
  'przekład',
  'tłumacz',
  'autor',
  'czytelnik',
  'biblioteka',
  'źródło',
  'cytat',
  'pojęcie',
  'definicja',
  'teoria',
  'hipoteza',
  'dowód',
  'twierdzenie',
  'lemat',
  'wniosek',
  'algorytm',
  'funkcja',
  'zmienna',
  'pętla',
  'warunek',
  'tablica',
  'drzewo',
  'graf',
  'kolejka',
  'stos',
  'żuraw',
  'gęś',
  'łódź',
  'źdźbło',
  'mięta',
  'jaźń',
  'ściółka',
  'pszczoła',
  'wrzos',
  'szczaw',
];

const ENGLISH = [
  'palimpsest',
  'manuscript',
  'vellum',
  'bookmark',
  'footnote',
  'marginalia',
  'incunable',
  'codex',
  'scriptorium',
  'illumination',
  'colophon',
  'archive',
  'chronicle',
  'dictionary',
  'inflection',
  'grammar',
  'sentence',
  'paragraph',
  'chapter',
  'volume',
  'edition',
  'translation',
  'author',
  'reader',
  'library',
  'source',
  'quotation',
  'concept',
  'definition',
  'theory',
  'hypothesis',
  'proof',
  'theorem',
  'lemma',
  'corollary',
  'algorithm',
  'function',
  'variable',
  'loop',
  'condition',
  'array',
  'tree',
  'graph',
  'queue',
  'stack',
  'closure',
  'promise',
  'iterator',
  'generator',
  'transaction',
  'index',
  'cursor',
  'schema',
  'migration',
  'serendipity',
  'ephemeral',
];

const GERMAN = [
  'Handschrift',
  'Pergament',
  'Lesezeichen',
  'Fußnote',
  'Wörterbuch',
  'Satz',
  'Absatz',
  'Kapitel',
  'Ausgabe',
  'Übersetzung',
  'Bibliothek',
  'Quelle',
  'Begriff',
  'Theorie',
  'Beweis',
  'Algorithmus',
  'Schlüssel',
  'Straße',
];

const WORDS = new Map<string, readonly string[]>([
  ['pl', POLISH],
  ['en', ENGLISH],
  ['de', GERMAN],
]);

/** Słowa treści w języku strony; język spoza listy albo jego brak dostaje słowa angielskie. */
export function wordsFor(lang: string | null): readonly string[] {
  return WORDS.get(lang ?? '') ?? ENGLISH;
}

/** Zdania na notatki właściciela przy wycinkach. */
export const NOTES: readonly string[] = [
  'Sprawdzić, skąd się wzięło.',
  'Do rozdziału o źródłach.',
  'Dobre zdanie na początek.',
  'Porównać z innym przekładem.',
  'Wrócić w weekend.',
];
