// Lint stylów w plikach .css i .svelte (D-0038): błędy składni oraz wartości wpisane na sztywno zamiast tokenów (WG-01).
// Kolory, cienie, gradienty, odstępy, zaokrąglenia, kroje i ruch biorą się wyłącznie ze zmiennych z src/styles/tokens.css.
// Wyjątki od kontroli tokenów dopisujesz w TOKEN_EXCEPTIONS, każdy z odwołaniem do DECYZJI.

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

/** Wartości dozwolone obok tokenów: brak wartości, dziedziczenie i zero, koło z 50% i rozmycie szkła z tokenu. */
const TOKEN_KEYWORDS = {
  '': ['/^(transparent|currentcolor|inherit|initial|unset|revert|revert-layer|none|auto|0)$/i'],
  '/radius$/': ['50%'],
  'backdrop-filter': ['blur(var(--glass-blur))'],
};

/** Jawne wyjątki od kontroli tokenów: plik i powód z numerem decyzji. Na razie żadnych. */
const TOKEN_EXCEPTIONS = [];

export default {
  extends: ['stylelint-config-recommended'],
  plugins: ['stylelint-declaration-strict-value'],
  rules: {
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
    'scale-unlimited/declaration-strict-value': [
      TOKEN_PROPERTIES,
      {
        ignoreFunctions: false,
        ignoreValues: TOKEN_KEYWORDS,
        expandShorthand: true,
        disableFix: true,
        message:
          'Wartość „${value}” właściwości ${property} spoza tokenów: użyj zmiennej z src/styles/tokens.css (WG-01).',
      },
    ],
  },
  overrides: [
    { files: ['**/*.svelte'], customSyntax: 'postcss-html' },
    {
      files: ['src/styles/tokens.css', ...TOKEN_EXCEPTIONS],
      rules: { 'scale-unlimited/declaration-strict-value': null },
    },
  ],
};
