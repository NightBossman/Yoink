// Plik `licencje.txt` w paczce dodatku (WG-13): licencja kodu Yoinka i pełne teksty licencji każdego pakietu npm,
// z którego coś trafiło do paczki, czyli kodu w wyniku budowania albo pliku zasobu (np. fontu). Pakiet bez pliku
// licencji przerywa budowanie, bo licencje MIT, ISC, BSD i SIL OFL wymagają jej tekstu przy każdej kopii.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Pakiet albo kod Yoinka z tekstem licencji. */
export interface LicensedPackage {
  name: string;
  version: string;
  license: string;
  text: string;
}

const LICENSE_FILE = /^(licen[cs]e|copying)(\.(md|txt))?$/i;
const RULE = '='.repeat(78);

/** Nazwy pakietów npm, z których pochodzą podane ścieżki modułów i plików, posortowane i bez powtórzeń. */
export function packagesIn(paths: Iterable<string>): string[] {
  const names = new Set<string>();
  for (const path of paths) {
    const normalized = `/${path.replaceAll('\\', '/').split('?')[0] ?? ''}`;
    const at = normalized.lastIndexOf('/node_modules/');
    if (at < 0) continue;
    const [first = '', second = ''] = normalized.slice(at + '/node_modules/'.length).split('/');
    names.add(first.startsWith('@') ? `${first}/${second}` : first);
  }
  return [...names].sort();
}

/** Czyta nazwę, wersję, licencję i tekst licencji pakietu z jego folderu. */
export function readPackage(folder: string): LicensedPackage {
  const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')) as Record<string, unknown>;
  const name = String(manifest.name);
  const file = readdirSync(folder).find((entry) => LICENSE_FILE.test(entry));
  if (file === undefined) throw new Error(`Pakiet ${name} trafia do paczki dodatku, ale nie ma pliku licencji.`);
  return {
    name,
    version: String(manifest.version),
    license: String(manifest.license),
    text: readFileSync(join(folder, file), 'utf8'),
  };
}

/** Treść `licencje.txt`: znak kolejności bajtów, nagłówek, potem kod Yoinka i pakiety, każdy z pełnym tekstem. */
export function formatLicenses(heading: { title: string; intro: string }, entries: LicensedPackage[]): string {
  const sections = entries.map((entry) =>
    [
      RULE,
      `${entry.name} ${entry.version} · ${entry.license}`,
      RULE,
      '',
      entry.text.replace(/\r\n?/g, '\n').trim(),
    ].join('\n'),
  );
  // Znak kolejności bajtów każe Firefoksowi czytać plik tekstowy jako UTF-8, z polskimi literami w nagłówku.
  return `${String.fromCodePoint(0xfeff)}${heading.title}\n\n${heading.intro}\n\n${sections.join('\n\n\n')}\n`;
}
