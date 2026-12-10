// Testy w Vitest, zawsze jednorazowo (`vitest run`, TE-03): projekt „unit” to logika w środowisku node (TE-04),
// a „firefox” to drugi poziom testów z dodatkiem wczytanym do prawdziwego Firefoksa (TE-10), plik po pliku.
// Liczbę procesów nadaje ogranicznik obciążenia przez LIMIT_CORES (SR-13), a strefę czasową ustala konfiguracja,
// żeby daty wychodziły tak samo na Windowsie i w CI (TE-05). Importy w testach przez alias @ do src/ (TE-01).
import { resolve } from 'node:path';
import { configDefaults, defineConfig } from 'vitest/config';

const FIREFOX_TESTS = 'tests/firefox/**/*.test.ts';

export default defineConfig({
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  test: {
    env: { TZ: 'Europe/Warsaw' },
    maxWorkers: Number(process.env.LIMIT_CORES) || undefined,
    watch: false,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['tests/**/*.test.ts'],
          exclude: [...configDefaults.exclude, FIREFOX_TESTS],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'firefox',
          include: [FIREFOX_TESTS],
          environment: 'node',
          globalSetup: ['tests/support/firefoxSetup.ts'],
          fileParallelism: false,
          // Limity to siatka bezpieczeństwa na obciążony komputer, a nie czekanie (HAK-010).
          testTimeout: 120_000,
          hookTimeout: 120_000,
        },
      },
    ],
  },
});
