// Bramka jakości: nieznany krok w --od kończy się błędem z listą kroków, zanim ruszy którykolwiek krok.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

describe('bramka jakości', () => {
  it('odrzuca nieznany krok wznowienia i podaje listę kroków', () => {
    const result = spawnSync(process.execPath, ['scripts/check.mjs', '--od', 'nieznany'], { encoding: 'utf8' });
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('Kroki: guard, events, format, typecheck, lint, lint:css, knip, rust, test');
  });
});
