// Przygotowanie przebiegu drugiego poziomu (Vitest, projekt „firefox”): sprząta profile po przerwanych przebiegach,
// buduje dodatek od nowa i uruchamia serwer stron testowych na czas wszystkich plików testów.
import { rmSync } from 'node:fs';
import { PROFILES_DIR } from './firefox';
import { buildAddon, startTestServer } from './testServer';

export default async function setup(): Promise<() => Promise<void>> {
  rmSync(PROFILES_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  await buildAddon();
  return startTestServer();
}
