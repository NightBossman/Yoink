// Autorzy zasobów z zewnątrz do sekcji „O dodatku” z tabel AUTORZY.md (WG-13): jedno źródło, bez drugiej listy.
// Każda tabela ma stały układ: nazwa w pierwszej kolumnie oraz kolumny „Autor”, „Źródło” i „Licencja”; tabela
// bez nich albo wiersz bez adresu źródła przerywa budowanie, zamiast po cichu zniknąć z „O dodatku”.

const REQUIRED_COLUMNS = ['Autor', 'Źródło', 'Licencja'] as const;

function isRow(line: string | undefined): line is string {
  return line?.trimStart().startsWith('|') === true;
}

function cells(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim());
}

/** Tekst komórki bez znaczników Markdowna: kod w odwrotnych apostrofach i pogrubienia zostają samym tekstem. */
function plain(cell: string): string {
  return cell.replace(/`([^`]*)`/g, '$1').replace(/\*\*([^*]*)\*\*/g, '$1');
}

/** Wpisy wszystkich tabel AUTORZY.md, w kolejności z pliku. */
export function readCredits(markdown: string): Credit[] {
  const lines = markdown.split(/\r?\n/);
  const credits: Credit[] = [];
  for (let index = 0; index < lines.length; index++) {
    const headerLine = lines[index];
    if (!isRow(headerLine) || !/^\s*\|[\s|:-]+\|\s*$/.test(lines[index + 1] ?? '')) continue;
    const header = cells(headerLine);
    const missing = REQUIRED_COLUMNS.filter((column) => !header.includes(column));
    if (missing.length > 0)
      throw new Error(`AUTORZY.md: tabela „${header.join(' | ')}” nie ma kolumn: ${missing.join(', ')}`);
    const [author, source, license] = REQUIRED_COLUMNS.map((column) => header.indexOf(column));
    for (index += 2; isRow(lines[index]); index++) {
      const row = cells(lines[index] ?? '');
      const name = plain(row[0] ?? '');
      const url = /https?:\/\/[^\s,;)]+/.exec(row[source ?? -1] ?? '')?.[0];
      if (url === undefined) throw new Error(`AUTORZY.md: wiersz „${name}” nie ma adresu źródła`);
      credits.push({
        name,
        author: plain(row[author ?? -1] ?? ''),
        source: url,
        license: plain(row[license ?? -1] ?? ''),
      });
    }
  }
  return credits;
}
