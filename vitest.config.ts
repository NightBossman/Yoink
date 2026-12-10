// Testy jednostkowe w Vitest, zawsze jednorazowo (`vitest run`, TE-03), w środowisku node (TE-04).
// Liczbę procesów nadaje ogranicznik obciążenia przez LIMIT_CORES (SR-13), a strefę czasową ustala konfiguracja,
// żeby daty wychodziły tak samo na Windowsie i w CI (TE-05). Importy w testach przez alias @ do src/ (TE-01).
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    env: { TZ: 'Europe/Warsaw' },
    maxWorkers: Number(process.env.LIMIT_CORES) || undefined,
    watch: false,
  },
});
