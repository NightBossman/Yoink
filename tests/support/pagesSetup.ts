// Przygotowanie przebiegu pierwszego poziomu (Playwright): świeży build dodatku i galerii komponentów, strona na Pages
// złożona tak jak w publikacji i serwer testowy na czas wszystkich testów; zwrócona funkcja zamyka serwer po przebiegu.
import { execFileSync } from 'node:child_process';
import { buildAddon, buildGallery, startTestServer } from './testServer';
import { SITE_DIR } from './views';

export default async function setup(): Promise<() => Promise<void>> {
  await buildAddon();
  await buildGallery();
  execFileSync(process.execPath, ['scripts/site.mjs', SITE_DIR], { stdio: 'ignore' });
  return startTestServer();
}
