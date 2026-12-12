// Zgodność katalogu zdarzeń z kodem (ZDARZENIA): nazwy, rodzaj i pola ładunku każdego zdarzenia z typów w
// src/messages/events.ts mają się zgadzać z tabelami „Zdarzenia dodatku” i „Zdarzenia interfejsu” w docs/ZDARZENIA.md.
// Sprawdza też, że zdarzenie jest płaskie: pola tylko do odczytu, bez tablic i obiektów. Kolumny opisowe są ręczne.
// Użycie: node scripts/check-events.mjs, przez npm run check:events (krok bramki).
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const CODE_FILE = 'src/messages/events.ts';
const DOCS_FILE = 'docs/ZDARZENIA.md';
const UNION = 'YoinkEvent';
const SECTIONS = { addon: '## Zdarzenia dodatku', interface: '## Zdarzenia interfejsu' };
const COMPOUND_TYPES = new Set(['Array', 'ReadonlyArray', 'Record', 'Map', 'ReadonlyMap', 'Set', 'ReadonlySet']);

/** Czy typ pola jest złożony: tablica, krotka, obiekt albo kolekcja, czyli coś, czego zdarzenie nie może nieść. */
function isCompound(type) {
  if (ts.isArrayTypeNode(type) || ts.isTupleTypeNode(type) || ts.isTypeLiteralNode(type)) return true;
  if (ts.isTypeOperatorNode(type)) return isCompound(type.type);
  if (ts.isUnionTypeNode(type)) return type.types.some(isCompound);
  return ts.isTypeReferenceNode(type) && COMPOUND_TYPES.has(type.typeName.getText());
}

/** Zdarzenia z kodu: interfejsy z polem `kind` o stałej wartości, z polami ładunku i błędami budowy. */
export function parseCodeEvents(source) {
  const file = ts.createSourceFile(CODE_FILE, source, ts.ScriptTarget.Latest, true);
  const events = [];
  const errors = [];
  let union = null;
  for (const statement of file.statements) {
    if (ts.isTypeAliasDeclaration(statement) && statement.name.text === UNION && ts.isUnionTypeNode(statement.type)) {
      union = statement.type.types.map((type) => type.getText());
    }
    if (!ts.isInterfaceDeclaration(statement)) continue;
    const members = statement.members.filter(ts.isPropertySignature);
    const kind = members.find((member) => member.name.getText() === 'kind');
    if (kind?.type === undefined || !ts.isLiteralTypeNode(kind.type) || !ts.isStringLiteral(kind.type.literal))
      continue;
    const name = kind.type.literal.text;
    for (const member of members) {
      const field = member.name.getText();
      if (!member.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ReadonlyKeyword))
        errors.push(`${name}: pole ${field} nie jest tylko do odczytu.`);
      if (member.type !== undefined && isCompound(member.type))
        errors.push(`${name}: pole ${field} ma typ złożony; zdarzenie niesie tylko wartości proste.`);
    }
    const fields = members.map((member) => member.name.getText());
    events.push({
      name,
      type: statement.name.text,
      hasAt: fields.includes('at'),
      payload: fields.filter((field) => field !== 'kind' && field !== 'at'),
    });
  }
  if (union === null) errors.push(`${CODE_FILE}: brak typu ${UNION} jako sumy zdarzeń.`);
  else
    for (const event of events)
      if (!union.includes(event.type)) errors.push(`${event.name}: typ ${event.type} nie należy do ${UNION}.`);
  return { events, errors };
}

/** Pola ładunku z komórki tabeli: nazwy w `…`, bez wartości wymienionych w nawiasach; „—” to brak pól. */
function payloadFields(cell) {
  const withoutValues = cell.replace(/\([^)]*\)/g, '');
  return [...withoutValues.matchAll(/`([A-Za-z]\w*)`/g)].map((match) => match[1]);
}

/** Wiersze tabeli z sekcji dokumentu: nazwa zdarzenia i pola ładunku. */
function sectionRows(markdown, heading) {
  const start = markdown.indexOf(`\n${heading}\n`);
  if (start === -1) return null;
  const rest = markdown.slice(start + heading.length + 2);
  const end = rest.search(/\n## /);
  const rows = [];
  for (const line of (end === -1 ? rest : rest.slice(0, end)).split('\n')) {
    const cells = line.split('|').map((cell) => cell.trim());
    const name = /^`(\w+)`$/.exec(cells[1] ?? '');
    if (line.startsWith('|') && name !== null) rows.push({ name: name[1], payload: payloadFields(cells[3] ?? '') });
  }
  return rows;
}

/** Zdarzenia z katalogu: wiersze tabel zdarzeń dodatku i interfejsu, z rodzajem z nazwy tabeli. */
export function parseDocEvents(markdown) {
  const errors = [];
  const events = [];
  for (const [category, heading] of Object.entries(SECTIONS)) {
    const rows = sectionRows(markdown, heading);
    if (rows === null) errors.push(`${DOCS_FILE}: brak sekcji „${heading.slice(3)}”.`);
    else events.push(...rows.map((row) => ({ ...row, category })));
  }
  return { events, errors };
}

const list = (fields) => (fields.length === 0 ? '—' : fields.join(', '));

/** Rozbieżności między kodem a katalogiem; pusta lista znaczy zgodność. */
export function compareEvents(code, docs) {
  const errors = [];
  for (const name of new Set(docs.map((event) => event.name)))
    if (docs.filter((event) => event.name === name).length > 1)
      errors.push(`${name}: zdarzenie występuje w katalogu więcej niż raz.`);
  for (const event of code) {
    const described = docs.find((other) => other.name === event.name);
    if (described === undefined) {
      errors.push(`${event.name}: zdarzenie z kodu nie ma wiersza w tabelach katalogu.`);
      continue;
    }
    if (event.hasAt !== (described.category === 'addon'))
      errors.push(
        event.hasAt
          ? `${event.name}: ma pole at, więc należy do „Zdarzeń dodatku”.`
          : `${event.name}: nie ma pola at, więc należy do „Zdarzeń interfejsu”.`,
      );
    const same =
      event.payload.length === described.payload.length &&
      event.payload.every((field) => described.payload.includes(field));
    if (!same)
      errors.push(`${event.name}: ładunek w kodzie: ${list(event.payload)}; w katalogu: ${list(described.payload)}.`);
  }
  for (const event of docs)
    if (!code.some((other) => other.name === event.name))
      errors.push(`${event.name}: wiersz katalogu bez typu w ${CODE_FILE}.`);
  return errors;
}

function main() {
  const code = parseCodeEvents(readFileSync(CODE_FILE, 'utf8'));
  const docs = parseDocEvents(readFileSync(DOCS_FILE, 'utf8'));
  const errors = [...code.errors, ...docs.errors, ...compareEvents(code.events, docs.events)];
  if (errors.length > 0) {
    console.error(`check:events: ${String(errors.length)} rozbieżności między kodem a katalogiem zdarzeń:`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }
  console.log(`check:events OK (zdarzeń: ${String(code.events.length)})`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
