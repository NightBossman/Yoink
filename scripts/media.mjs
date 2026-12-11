// Renderuje grafiki README z .github/media/zrodla/ do PNG w .github/media/ przeglądarką testową (Firefox Playwrighta)
// z krojami dodatku: baner, emblemat i obraz podglądu w naturalnym rozmiarze elementu .plotno, ikony sekcji po 48 px
// w podwójnej gęstości (WG-14, WAR-008, D-0062). Kroje to te same reguły co w src/styles/fonts.css, z plikami z pakietów.
// Użycie: npm run media
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { firefox } from '@playwright/test';

const MEDIA = resolve('.github/media');
const SOURCES = join(MEDIA, 'zrodla');
const PAGES = [
  { name: 'baner', roundCorners: false },
  { name: 'emblemat', roundCorners: true },
  { name: 'podglad', roundCorners: false },
];
const ICON_SIZE = 48;
const ICON_DENSITY = 2;
const FONT_SAMPLE = 'Yoinkąę';

/** Reguły @font-face dodatku z plikami krojów wpisanymi jako data: URL, bo strona z file:// nie wczyta ich z pakietów. */
function fontFaces() {
  return readFileSync('src/styles/fonts.css', 'utf8').replace(/url\('(@fontsource-variable\/[^']+)'\)/g, (_, file) => {
    const data = readFileSync(join('node_modules', file)).toString('base64');
    return `url('data:font/woff2;base64,${data}')`;
  });
}

/** Czeka na kroje i obrazki; brak kroju dodatku przerywa, zamiast zapisać grafikę z krojem zastępczym (WAR-008). */
async function settle(page) {
  const missing = await page.evaluate(async (sample) => {
    const wanted = ['800 100px "Manrope Variable"', '500 20px "Inter Variable"'];
    await Promise.all(wanted.map((font) => document.fonts.load(font, sample)));
    await Promise.all([...document.images].map((image) => image.decode()));
    return wanted.filter((font) => !document.fonts.check(font, sample));
  }, FONT_SAMPLE);
  if (missing.length > 0) throw new Error(`Nie wczytały się kroje: ${missing.join(', ')}`);
}

/** Zapisuje plik z data: URL obrazu z płótna strony. */
function writeDataUrl(path, url) {
  writeFileSync(path, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  console.log(`media: ${path.slice(MEDIA.length + 1).replaceAll('\\', '/')}`);
}

/** Zrzut elementu .plotno; Firefox Playwrighta nie robi zrzutów z przezroczystym tłem, więc narożniki wycina płótno. */
async function renderPage(page, { name, roundCorners }) {
  const plotno = page.locator('.plotno');
  const png = await plotno.screenshot();
  const radius = roundCorners ? await plotno.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius)) : 0;
  const url = await page.evaluate(
    async ({ source, corner }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      context.beginPath();
      context.roundRect(0, 0, canvas.width, canvas.height, corner);
      context.clip();
      context.drawImage(image, 0, 0);
      return canvas.toDataURL('image/png');
    },
    { source: `data:image/png;base64,${png.toString('base64')}`, corner: radius },
  );
  writeDataUrl(join(MEDIA, `${name}.png`), url);
}

/** Ikona sekcji narysowana z SVG wprost na płótnie, z przezroczystym tłem. */
async function renderIcon(page, file) {
  const svg = readFileSync(join(SOURCES, 'ikony', file)).toString('base64');
  const url = await page.evaluate(
    async ({ source, size }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      canvas.getContext('2d').drawImage(image, 0, 0, size, size);
      return canvas.toDataURL('image/png');
    },
    { source: `data:image/svg+xml;base64,${svg}`, size: ICON_SIZE * ICON_DENSITY },
  );
  writeDataUrl(join(MEDIA, 'ikony', file.replace(/\.svg$/, '.png')), url);
}

const browser = await firefox.launch();
try {
  const fonts = fontFaces();
  const page = await browser.newPage({ viewport: { width: 1400, height: 800 } });
  for (const source of PAGES) {
    await page.goto(pathToFileURL(join(SOURCES, `${source.name}.html`)).href);
    await page.addStyleTag({ content: fonts });
    await settle(page);
    await renderPage(page, source);
  }
  for (const file of readdirSync(join(SOURCES, 'ikony')).filter((f) => f.endsWith('.svg')))
    await renderIcon(page, file);
} finally {
  await browser.close();
}
