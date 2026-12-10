// Lintuje kod tak, jakby leżał pod podaną ścieżką repo, z pełną konfiguracją z eslint.config.js, ale bez informacji
// o typach: reguły projektowe ich nie potrzebują, a plik pod udawaną ścieżką nie należy do projektu TypeScriptu (TE-13).
import { resolve } from 'node:path';
import { ESLint, type Linter } from 'eslint';
import ts from 'typescript-eslint';

const ROOT = resolve(import.meta.dirname, '../..');

/** Jedno zgłoszenie lintera w postaci wygodnej do porównań w testach; `rule` to null dla uwag samego ESLinta. */
export type LintMessage = { line: number; rule: string | null; message: string };

let eslint: ESLint | undefined;

/** Zwraca zgłoszenia ESLinta dla kodu udającego plik `path` (względem korzenia repo), posortowane po miejscu. */
export async function lintAs(path: string, code: string): Promise<LintMessage[]> {
  eslint ??= new ESLint({ cwd: ROOT, overrideConfig: ts.configs.disableTypeChecked as Linter.Config });
  const [result] = await eslint.lintText(code, { filePath: resolve(ROOT, path) });
  if (result === undefined) throw new Error(`ESLint nie zwrócił wyniku dla ${path}`);
  return result.messages
    .toSorted((a, b) => a.line - b.line || (a.ruleId ?? '').localeCompare(b.ruleId ?? '') || a.column - b.column)
    .map(({ line, ruleId, message }) => ({ line, rule: ruleId, message }));
}

/** Wczytuje konfigurację i wtyczki z wyprzedzeniem, żeby pierwszy test nie płacił za start ESLinta. */
export async function warmUpLinter(): Promise<void> {
  await lintAs('src/rozgrzewka.ts', 'export {};\n');
}
