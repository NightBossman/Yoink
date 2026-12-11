// Lint stylów w plikach .css i .svelte (D-0038): błędy składni oraz wartości wpisane na sztywno zamiast tokenów (WG-01).
// Kolory, cienie, gradienty, odstępy, zaokrąglenia, kroje i ruch biorą się wyłącznie ze zmiennych z src/styles/tokens.css,
// a w stronach dodatku także rozmiary pisma (WG-15). Wyjątki dopisujesz w TOKEN_EXCEPTIONS, każdy z numerem DECYZJI.

/** Właściwości, których wartość musi być tokenem; skróty (border, background, transition) rozwijane są na składowe. */
const TOKEN_PROPERTIES = [
  '/color$/',
  'fill',
  'stroke',
  'background-image',
  'box-shadow',
  'text-shadow',
  '/radius$/',
  'font-family',
  '/^(margin|padding|inset|gap|row-gap|column-gap)/',
  '/^(transition|animation)-(duration|delay|timing-function)$/',
  'backdrop-filter',
];

/** Brak wartości, dziedziczenie i zero; lista właściwości z własnymi wyjątkami zastępuje tę, więc ją powtarza. */
const PLAIN = '/^(transparent|currentcolor|inherit|initial|unset|revert|revert-layer|none|auto|0)$/i';

/** Wartości dozwolone obok tokenów: koło z 50% i rozmycie szkła z tokenu. */
const TOKEN_KEYWORDS = {
  '': [PLAIN],
  '/radius$/': [PLAIN, '50%'],
  'backdrop-filter': ['blur(var(--glass-blur))'],
};

const MESSAGE =
  'Wartość „${value}” właściwości ${property} spoza tokenów: użyj zmiennej z src/styles/tokens.css (WG-01).';

/** Kontrola tokenów dla podanych właściwości. */
const strictTokens = (properties) => [
  properties,
  { ignoreFunctions: false, ignoreValues: TOKEN_KEYWORDS, expandShorthand: true, disableFix: true, message: MESSAGE },
];

/** Jawne wyjątki od kontroli tokenów: plik i powód z numerem decyzji. */
const TOKEN_EXCEPTIONS = [
  // Deklaracje @font-face nadają krojom nazwy, do których odwołują się tokeny `--font-*` (D-0058).
  'src/styles/fonts.css',
];

export default {
  extends: ['stylelint-config-recommended'],
  plugins: ['stylelint-declaration-strict-value'],
  rules: {
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
    'scale-unlimited/declaration-strict-value': strictTokens(TOKEN_PROPERTIES),
  },
  overrides: [
    { files: ['**/*.svelte'], customSyntax: 'postcss-html' },
    {
      files: ['src/**/*.{css,svelte}'],
      rules: { 'scale-unlimited/declaration-strict-value': strictTokens([...TOKEN_PROPERTIES, 'font-size']) },
    },
    {
      files: ['src/styles/tokens.css', ...TOKEN_EXCEPTIONS],
      rules: { 'scale-unlimited/declaration-strict-value': null },
    },
  ],
};
