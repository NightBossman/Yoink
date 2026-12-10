// Regresja ogranicznika obciążenia: argumenty polecenia docierają do niego w całości, bez rozbijania i rozwijania przez powłokę.
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const PRINT_ARGS = 'process.stdout.write(JSON.stringify(process.argv.slice(1)))';

/** Uruchamia przez ogranicznik polecenie wypisujące swoje argumenty; LOAD_LIMITER_PID pomija kolejkę i limity rdzeni. */
function argsSeenThroughLimiter(args: string[]): unknown {
  const output = execFileSync(process.execPath, ['scripts/load-limiter.mjs', 'node', '-e', PRINT_ARGS, ...args], {
    encoding: 'utf8',
    env: { ...process.env, LOAD_LIMITER_PID: String(process.pid) },
  });
  return JSON.parse(output);
}

describe('ogranicznik obciążenia', () => {
  it('przekazuje argument ze spacjami jako jeden argument', () => {
    expect(argsSeenThroughLimiter(['zapis wycinka', '-t'])).toEqual(['zapis wycinka', '-t']);
  });

  it('nie pozwala powłoce rozwinąć wzorca plików', () => {
    expect(argsSeenThroughLimiter(['src/**/*.{css,svelte}', 'tests/*.ts'])).toEqual([
      'src/**/*.{css,svelte}',
      'tests/*.ts',
    ]);
  });
});
