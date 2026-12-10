// Budowanie Yoinka (D-0037): Vite składa tło i strony dodatku w dist/, a wtyczka addon zapisuje manifest.json.
// Manifest powstaje z src/manifest.json, wersji z package.json i tekstów z src/i18n/ (RZ-01, GT-03, PL-01).
// Punkty wejścia są tylko w ENTRIES (knip czyta je stąd sam); wynik budowania nie zależy od daty ani ścieżek na dysku (RZ-10).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type Plugin } from 'vite';
import { APP_NAME } from './src/i18n/appName.ts';
import { TEXTS } from './src/i18n/texts.ts';

const SRC = resolve(import.meta.dirname, 'src');
const DIST = resolve(import.meta.dirname, 'dist');

/** Punkty wejścia dodatku: nazwa wyniku i plik źródłowy względem src/. Tło dostaje stałą nazwę z manifestu. */
const ENTRIES = {
  background: 'background/index.ts',
  settings: 'pages/settings/index.html',
} as const;

/** Klucze, które wpisuje build, więc źródłowy manifest nie może ich mieć (ST-21, PL-01). */
const BUILD_KEYS = ['version', 'name', 'description'] as const;

type ThemeIcon = { dark: string; light: string; size: number };
type Command = { description?: string; [key: string]: unknown };
type SourceManifest = {
  icons: Record<string, string>;
  background: { scripts: string[] };
  action: { default_icon: string; theme_icons: ThemeIcon[]; [key: string]: unknown };
  options_ui: { page: string };
  commands: Record<string, Command>;
  [key: string]: unknown;
};

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** Polecenia z opisami z src/i18n/ (RZ-07); zwraca też błędy: opis w źródle, polecenie bez tekstu, tekst bez polecenia. */
function describeCommands(commands: Record<string, Command>): { commands: Record<string, Command>; errors: string[] } {
  const texts: Record<string, string> = TEXTS.commands;
  const errors = [
    ...Object.keys(commands)
      .filter((name) => commands[name]?.description !== undefined)
      .map((name) => `src/manifest.json nie może mieć opisu polecenia ${name}: wpisuje go build z src/i18n/`),
    ...Object.keys(commands)
      .filter((name) => !(name in texts))
      .map((name) => `Polecenie ${name} nie ma opisu w TEXTS.commands`),
    ...Object.keys(texts)
      .filter((name) => !(name in commands))
      .map((name) => `TEXTS.commands.${name} nie ma polecenia w src/manifest.json`),
  ];
  const described = Object.fromEntries(
    Object.entries(commands).map(([name, command]) => [name, { ...command, description: texts[name] }]),
  );
  return { commands: described, errors };
}

/** Wtyczka zapisująca manifest.json i ikony z manifestu; działa po stronach HTML, żeby sprawdzić, że istnieją. */
function addon(): Plugin {
  return {
    name: 'yoink-addon',
    apply: 'build',
    generateBundle: {
      order: 'post', // strony HTML powstają w tym samym kroku, patrz HAK-073
      handler(_options, bundle) {
        const source = readJson(resolve(SRC, 'manifest.json')) as SourceManifest;
        const { version } = readJson(resolve(import.meta.dirname, 'package.json')) as { version: string };
        const foreign = BUILD_KEYS.filter((key) => key in source);
        if (foreign.length > 0)
          this.error(`src/manifest.json nie może mieć kluczy, które wpisuje build: ${foreign.join(', ')}`);
        const { commands, errors } = describeCommands(source.commands);
        if (errors.length > 0) this.error(errors.join('\n'));

        const manifest = {
          manifest_version: source.manifest_version,
          name: APP_NAME,
          version,
          description: TEXTS.addonDescription,
          ...source,
          action: { ...source.action, default_title: APP_NAME },
          commands,
        };
        this.emitFile({ type: 'asset', fileName: 'manifest.json', source: `${JSON.stringify(manifest, null, 2)}\n` });

        const icons = new Set([
          ...Object.values(source.icons),
          source.action.default_icon,
          ...source.action.theme_icons.flatMap((icon) => [icon.dark, icon.light]),
        ]);
        for (const icon of icons)
          this.emitFile({ type: 'asset', fileName: icon, source: readFileSync(resolve(SRC, icon)) });

        const missing = [...source.background.scripts, source.options_ui.page].filter((file) => !(file in bundle));
        if (missing.length > 0)
          this.error(`Manifest wskazuje pliki, których build nie wytworzył: ${missing.join(', ')}`);
      },
    },
  };
}

export default defineConfig({
  root: SRC,
  publicDir: false,
  plugins: [svelte(), addon()],
  resolve: { alias: { '@': SRC } },
  server: { strictPort: true },
  build: {
    outDir: DIST,
    emptyOutDir: true,
    target: 'firefox140',
    rolldownOptions: {
      input: Object.fromEntries(Object.entries(ENTRIES).map(([name, file]) => [name, resolve(SRC, file)])),
      output: {
        entryFileNames: (chunk) => (chunk.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js'),
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
