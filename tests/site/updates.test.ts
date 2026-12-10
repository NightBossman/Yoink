// Plik aktualizacji site/updates.json ma format Mozilli dla dodatków dystrybuowanych samodzielnie (RP-06, RZ-11):
// zainstalowany Yoink czyta go pod adresem z manifestu, więc nawet pusta lista wersji musi być poprawna.
// Każda wersja wskazuje plik .xpi z wydania na GitHubie przez https i ma skrót sha256 tego pliku.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import manifest from '@/manifest.json' with { type: 'json' };

const UPDATES_FILE = 'site/updates.json';
const RELEASES = 'https://github.com/NightBossman/Yoink/releases/download';
const UPDATE_KEYS = [
  'version',
  'update_link',
  'update_hash',
  'update_info_url',
  'applications',
  'browser_specific_settings',
];
const { id, update_url: updateUrl } = manifest.browser_specific_settings.gecko;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Wersja jako trzy liczby do porównań; null, gdy numer nie ma postaci X.Y.Z. */
function semver(version: unknown): Semver | null {
  const match = typeof version === 'string' ? /^(\d+)\.(\d+)\.(\d+)$/.exec(version) : null;
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}

type Semver = [number, number, number];
const newer = ([a1, a2, a3]: Semver, [b1, b2, b3]: Semver): boolean => (a1 - b1 || a2 - b2 || a3 - b3) > 0;

/** Błędy formatu pliku aktualizacji; pusta lista znaczy, że Firefox go przyjmie. */
function problems(data: unknown): string[] {
  if (!isRecord(data) || Object.keys(data).join() !== 'addons' || !isRecord(data.addons)) {
    return ['plik ma mieć wyłącznie obiekt „addons”'];
  }
  if (Object.keys(data.addons).join() !== id) return [`„addons” ma mieć wyłącznie identyfikator ${id}`];
  const addon = data.addons[id];
  if (!isRecord(addon) || Object.keys(addon).join() !== 'updates' || !Array.isArray(addon.updates)) {
    return ['dodatek ma mieć wyłącznie listę „updates”'];
  }
  const found: string[] = [];
  let previous: Semver | null = null;
  for (const [index, update] of (addon.updates as unknown[]).entries()) {
    if (!isRecord(update)) {
      found.push(`wersja ${String(index)}: to nie obiekt`);
      continue;
    }
    const version = semver(update.version);
    const name = String(update.version);
    for (const key of Object.keys(update).filter((k) => !UPDATE_KEYS.includes(k))) {
      found.push(`${name}: nieznane pole ${key}`);
    }
    if (!version) found.push(`${name}: numer wersji nie ma postaci X.Y.Z`);
    if (update.update_link !== `${RELEASES}/v${name}/Yoink-${name}.xpi`) {
      found.push(`${name}: update_link nie wskazuje pliku Yoink-${name}.xpi z wydania v${name}`);
    }
    if (typeof update.update_hash !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(update.update_hash)) {
      found.push(`${name}: update_hash nie ma postaci sha256: z 64 znakami szesnastkowymi`);
    }
    if (version && previous && !newer(version, previous)) found.push(`${name}: wersje nie rosną`);
    previous = version ?? previous;
  }
  return found;
}

describe('plik aktualizacji na Pages', () => {
  it('leży pod ścieżką z adresu aktualizacji w manifeście', () => {
    expect(new URL(updateUrl).pathname).toBe('/Yoink/updates.json');
    expect(UPDATES_FILE.endsWith(new URL(updateUrl).pathname.split('/').at(-1) ?? '')).toBe(true);
  });

  it('ma format Mozilli', () => {
    expect(problems(JSON.parse(readFileSync(UPDATES_FILE, 'utf8')))).toEqual([]);
  });

  it('odrzuca wpisy, których Firefox nie przyjmie albo które nie prowadzą do wydania', () => {
    const hash = `sha256:${'a'.repeat(64)}`;
    const entry = (version: string) => ({
      version,
      update_link: `${RELEASES}/v${version}/Yoink-${version}.xpi`,
      update_hash: hash,
    });
    const file = (updates: unknown[]) => ({ addons: { [id]: { updates } } });

    expect(problems(file([entry('1.0.0'), entry('1.1.0')]))).toEqual([]);
    expect(problems({ addons: { 'inny@dodatek': { updates: [] } } })).toHaveLength(1);
    expect(problems(file([{ ...entry('1.0.0'), update_link: 'http://example.test/Yoink.xpi' }]))).toHaveLength(1);
    expect(problems(file([{ ...entry('1.0.0'), update_hash: 'md5:abc' }]))).toHaveLength(1);
    expect(problems(file([entry('1.1.0'), entry('1.0.0')]))).toEqual(['1.0.0: wersje nie rosną']);
    expect(problems(file([{ ...entry('1.0'), link: '' }]))).toEqual([
      '1.0: nieznane pole link',
      '1.0: numer wersji nie ma postaci X.Y.Z',
    ]);
  });
});
