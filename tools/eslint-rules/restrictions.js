// Składa bloki konfiguracji ESLinta z listy zakazów: każdy zakaz obowiązuje w swoim zakresie poza wskazanymi modułami.
// Ścieżki to katalogi zakończone ukośnikiem albo pliki. ESLint bierze opcje reguły z ostatniego pasującego bloku,
// więc bloki idą od ścieżek najkrótszych, a każdy wymienia komplet zakazów obowiązujących pod swoją ścieżką.

const DEFAULT_SCOPE = ['src/'];

/** Obiekty, przez które da się sięgnąć do zmiennej globalnej jak do właściwości, np. `window.fetch`. */
const GLOBAL_OBJECTS = ['window', 'self', 'globalThis'];

const toGlob = (path) => (path.endsWith('/') ? `${path}**` : path);
const covers = (outer, inner) => inner.startsWith(outer);

function rulesFor(bans) {
  const globals = bans.flatMap((ban) => (ban.globals ?? []).map((name) => ({ name, message: ban.why })));
  const properties = bans.flatMap((ban) => [
    ...(ban.properties ?? []).map(([object, property]) => ({
      ...(object ? { object } : {}),
      property,
      message: ban.why,
    })),
    ...(ban.globals ?? []).flatMap((name) =>
      GLOBAL_OBJECTS.map((object) => ({ object, property: name, message: ban.why })),
    ),
  ]);
  const syntax = bans.flatMap((ban) => (ban.syntax ?? []).map((selector) => ({ selector, message: ban.why })));
  return {
    'no-restricted-globals': globals.length > 0 ? ['error', ...globals] : 'off',
    'no-restricted-properties': properties.length > 0 ? ['error', ...properties] : 'off',
    'no-restricted-syntax': syntax.length > 0 ? ['error', ...syntax] : 'off',
    'svelte/no-at-html-tags': bans.some((ban) => ban.svelteHtml) ? 'error' : 'off',
  };
}

/** Zamienia zakazy (`why`, `globals`, `properties`, `syntax`, `svelteHtml`, `scope`, `allow`) na bloki konfiguracji. */
export function restrictionBlocks(bans) {
  const zones = [...new Set(bans.flatMap((ban) => [...(ban.scope ?? DEFAULT_SCOPE), ...(ban.allow ?? [])]))];
  zones.sort((a, b) => a.length - b.length);
  return zones.map((zone) => {
    const active = bans.filter(
      (ban) =>
        (ban.scope ?? DEFAULT_SCOPE).some((root) => covers(root, zone)) &&
        !(ban.allow ?? []).some((path) => covers(path, zone)),
    );
    return { name: `yoink/zakazy: ${zone}`, files: [toGlob(zone)], rules: rulesFor(active) };
  });
}
