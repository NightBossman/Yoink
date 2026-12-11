// Składa stronę Yoinka na GitHub Pages w podanym folderze: pliki z site/ oraz tokeny, kroje i ikonę dodatku, żeby strona
// brała kolory, pismo i znak z tych samych plików co Yoink (WG-01, WG-02). Publikuje ją workflow pages (RP-06, D-0046).
// Użycie: node scripts/site.mjs [folder], domyślnie .cache/strona
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const target = process.argv[2] ?? '.cache/strona';
cpSync('site', target, { recursive: true });
cpSync('src/styles/tokens.css', join(target, 'tokens.css'));
cpSync('src/icons/icon.svg', join(target, 'icon.svg'));

// Reguły @font-face dodatku z plikami krojów z pakietów Fontsource, skopiowanymi do fonts/ obok strony.
mkdirSync(join(target, 'fonts'), { recursive: true });
const fonts = readFileSync('src/styles/fonts.css', 'utf8').replace(
  /url\('(@fontsource-variable\/[^']+)'\)/g,
  (_, file) => {
    const name = file.split('/').at(-1);
    cpSync(join('node_modules', file), join(target, 'fonts', name));
    return `url('fonts/${name}')`;
  },
);
writeFileSync(join(target, 'fonts.css'), fonts);
console.log(`Strona złożona w ${target}/`);
