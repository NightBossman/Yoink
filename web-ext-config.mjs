// Ustawienia web-ext dla zbudowanego dodatku w dist/: lint jak przy podpisie poza katalogiem Mozilli (WAR-022)
// i podgląd w Firefoksie Beta na tymczasowym profilu, nigdy na profilu właściciela (SR-08, WAR-036).
// FIREFOX_BIN podaje inną kompilację Firefoksa; domyślny alias „beta” web-ext odnajduje sam.
export default {
  sourceDir: 'dist',
  artifactsDir: 'web-ext-artifacts',
  lint: {
    selfHosted: true,
  },
  run: {
    firefox: process.env.FIREFOX_BIN ?? 'beta',
    startUrl: ['about:debugging#/runtime/this-firefox'],
  },
};
