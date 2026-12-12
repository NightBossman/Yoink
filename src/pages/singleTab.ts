// Jedna karta strony dodatku (RZ-09): nowa karta ogłasza się zdarzeniem na drodze zdarzeń, karta otwarta wcześniej
// przełącza na siebie i odpowiada, a nowa zamyka się sama, bez uprawnienia `tabs`. Dwie karty świeże naraz rozstrzyga
// mniejszy identyfikator, a świeża z większym ogłasza się ponownie, bo druga mogła nie słyszeć jej ogłoszenia (D-0061).
import { newId } from '@/data/ids';
import { publish, subscribe } from '@/messages/bus';
import type { SingleTabPage } from '@/messages/events';

/** Po tym czasie karta jest zadomowiona: zawsze zostaje i przełącza na siebie każdą nową. */
const SETTLE_MS = 400;

async function focusThisTab(): Promise<void> {
  const tab = await browser.tabs.getCurrent();
  if (tab?.id === undefined) return;
  await browser.tabs.update(tab.id, { active: true });
  if (tab.windowId !== undefined) await browser.windows.update(tab.windowId, { focused: true });
}

async function closeThisTab(): Promise<void> {
  const tab = await browser.tabs.getCurrent();
  if (tab?.id !== undefined) await browser.tabs.remove(tab.id);
}

/**
 * Pilnuje, żeby strona miała jedną kartę: ta karta albo przełącza na starszą i się zamyka, albo zostaje jedyną.
 * `beforeClose` to praca strony z API dodatku, która musi się skończyć przed zamknięciem karty (HAK-082).
 */
export function keepSingleTab(page: SingleTabPage, beforeClose: () => Promise<unknown> = async () => {}): () => void {
  const instance = newId();
  let settled = false;
  let closing = false;
  const timer = setTimeout(() => {
    settled = true;
  }, SETTLE_MS);
  const claim = (other: string): void => {
    focusThisTab()
      .catch(reportError)
      .finally(() => {
        publish({ kind: 'addonPageFocused', page, instance: other });
      });
  };

  // Droga zdarzeń doręcza ogłoszenie także słuchaczom tej karty, więc własny identyfikator nie jest inną kartą.
  // Jedyna strona z jedną kartą to ustawienia; druga strona w `SingleTabPage` wymaga filtra po `event.page`.
  const stopFocused = subscribe('addonPageFocused', (event) => {
    if (closing || event.instance !== instance) return;
    closing = true;
    const close = (): void => {
      closeThisTab().catch(reportError);
    };
    beforeClose().then(close, close);
  });
  const stopOpened = subscribe('addonPageOpened', (event) => {
    if (closing || event.instance === instance) return;
    if (settled || instance < event.instance) claim(event.instance);
    else publish({ kind: 'addonPageOpened', page, instance });
  });
  publish({ kind: 'addonPageOpened', page, instance });
  return () => {
    clearTimeout(timer);
    stopFocused();
    stopOpened();
  };
}
