// Składa stronę Yoinka na GitHub Pages w podanym folderze: pliki z site/ oraz tokeny i ikonę dodatku, żeby strona
// brała kolory i znak z tych samych plików co Yoink (WG-01). Publikuje ją workflow pages (RP-06, D-0046).
// Użycie: node scripts/site.mjs [folder], domyślnie .cache/strona
import { cpSync } from 'node:fs';
import { join } from 'node:path';

const target = process.argv[2] ?? '.cache/strona';
cpSync('site', target, { recursive: true });
cpSync('src/styles/tokens.css', join(target, 'tokens.css'));
cpSync('src/icons/icon.svg', join(target, 'icon.svg'));
console.log(`Strona złożona w ${target}/`);
