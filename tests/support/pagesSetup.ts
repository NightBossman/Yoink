// Przygotowanie przebiegu pierwszego poziomu (Playwright): świeży build dodatku i serwer testowy na czas
// wszystkich testów; zwrócona funkcja zamyka serwer po przebiegu.
import { buildAddon, startTestServer } from './testServer';

export default async function setup(): Promise<() => Promise<void>> {
  await buildAddon();
  return startTestServer();
}
