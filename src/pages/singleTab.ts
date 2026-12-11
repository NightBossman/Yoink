// Jedna karta strony dodatku (RZ-09): nowa karta ogłasza się przez BroadcastChannel, karta otwarta wcześniej przełącza
// na siebie i odpowiada, a nowa zamyka się sama, bez uprawnienia `tabs`. Dwie karty świeże naraz rozstrzyga mniejszy
// identyfikator, a świeża z większym ogłasza się ponownie, bo druga mogła nie słyszeć jej ogłoszenia (ZDARZENIA).
import { newId } from '@/data/ids';

/** Strona dodatku, która może mieć tylko jedną kartę. */
export type SingleTabPage = 'settings';

/** Zdarzenie interfejsu: otworzyła się karta strony dodatku; `instance` to jej jednorazowy identyfikator. */
interface AddonPageOpenedEvent {
  readonly kind: 'addonPageOpened';
  readonly page: SingleTabPage;
  readonly instance: string;
}

/** Zdarzenie interfejsu: karta otwarta wcześniej przełączyła na siebie w odpowiedzi na kartę `instance`. */
interface AddonPageFocusedEvent {
  readonly kind: 'addonPageFocused';
  readonly page: SingleTabPage;
  readonly instance: string;
}

type AddonPageEvent = AddonPageOpenedEvent | AddonPageFocusedEvent;

/** Kanał stron dodatku; ma go każda strona tego samego dodatku, i tylko ona. */
const CHANNEL = 'yoink-pages';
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
  const channel = new BroadcastChannel(CHANNEL);
  const instance = newId();
  let settled = false;
  let closing = false;
  const timer = setTimeout(() => {
    settled = true;
  }, SETTLE_MS);
  const publish = (event: AddonPageEvent): void => {
    channel.postMessage(event);
  };
  const claim = (other: string): void => {
    focusThisTab()
      .catch(reportError)
      .finally(() => {
        publish({ kind: 'addonPageFocused', page, instance: other });
      });
  };

  // Kanał nie doręcza wiadomości nadawcy, a kanał jest wspólny dla wszystkich stron dodatku.
  channel.addEventListener('message', ({ data }: MessageEvent<AddonPageEvent | undefined>) => {
    if (data?.page !== page || closing) return;
    if (data.kind === 'addonPageFocused') {
      if (data.instance !== instance) return;
      closing = true;
      const close = (): void => {
        closeThisTab().catch(reportError);
      };
      beforeClose().then(close, close);
    } else if (settled || instance < data.instance) {
      claim(data.instance);
    } else {
      publish({ kind: 'addonPageOpened', page, instance });
    }
  });
  publish({ kind: 'addonPageOpened', page, instance });
  return () => {
    clearTimeout(timer);
    channel.close();
  };
}
