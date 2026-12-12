// Menu Yoinka (RZ-04): pozycje przy zaznaczeniu, jedna albo dwie według ustawienia `menuItems`, i „Wstrzymaj Yoinka”
// albo „Wznów Yoinka” pod prawym przyciskiem na ikonie. Stan bierze się z ustawień, a nie ze zmiennych tła (RZ-03).
// Każda zmiana menu idzie w kolejce, więc rejestracja i aktualizacje nie przeplatają się nawet przy serii zdarzeń.
import { liveSettings } from '@/data/settings/live';
import type { SettingKey, Settings } from '@/data/settings/defaults';
import { TEXTS } from '@/i18n/texts';

/** Identyfikatory wszystkich pozycji menu Yoinka, także tych, których bieżące ustawienia nie pokazują. */
const MENU_ITEM_IDS = ['capture', 'captureWord', 'captureFragment', 'pause'] as const;

type MenuItemId = (typeof MENU_ITEM_IDS)[number];

type CreateProperties = browser.menus._CreateCreateProperties & { id: MenuItemId };

let queue: Promise<void> = Promise.resolve();

/** Dokłada zmianę menu na koniec kolejki; błąd trafia do konsoli i nie zatrzymuje następnych zmian. */
function enqueue(change: () => Promise<void>): Promise<void> {
  queue = queue.then(change).catch(reportError);
  return queue;
}

/** Tytuł pozycji z tekstem z src/i18n/: „&” Firefox bierze za znacznik klawisza dostępu, więc idzie podwojone (PL-09). */
export function menuTitle(text: string): string {
  return text.replaceAll('&', '&&');
}

/** Pozycje menu przy zaznaczeniu według ustawień; wstrzymanie je ukrywa. */
function selectionItems(settings: Settings): CreateProperties[] {
  const shared = { contexts: ['selection'], visible: !settings.paused } satisfies browser.menus._CreateCreateProperties;
  if (settings.menuItems === 'single') return [{ id: 'capture', title: menuTitle(TEXTS.menus.capture), ...shared }];
  return [
    { id: 'captureWord', title: menuTitle(TEXTS.menus.captureWord), ...shared },
    { id: 'captureFragment', title: menuTitle(TEXTS.menus.captureFragment), ...shared },
  ];
}

function pauseTitle(settings: Settings): string {
  return menuTitle(settings.paused ? TEXTS.menus.resume : TEXTS.menus.pause);
}

/** Wszystkie pozycje menu Yoinka dla podanych ustawień, w kolejności tworzenia. */
function menuItems(settings: Settings): CreateProperties[] {
  return [...selectionItems(settings), { id: 'pause', title: pauseTitle(settings), contexts: ['action'] }];
}

function create(properties: CreateProperties): Promise<void> {
  return new Promise((done, fail) => {
    browser.menus.create(properties, () => {
      const error = browser.runtime.lastError;
      if (error) fail(new Error(error.message));
      else done();
    });
  });
}

async function confirmedSettings(): Promise<Settings> {
  const live = liveSettings();
  await live.ready;
  return live.confirmed;
}

/** Zmienia pozycję na miejscu, a gdy jej nie ma, tworzy ją. */
async function upsert(properties: CreateProperties): Promise<void> {
  const { id, ...changes } = properties;
  const updated = await browser.menus.update(id, changes).then(
    () => true,
    () => false,
  );
  if (!updated) await create(properties);
}

/**
 * Rejestruje menu według ustawień: zbędne pozycje usuwa, a potrzebne zmienia na miejscu albo tworzy. Firefox pamięta
 * pozycje między uśpieniami tła i uruchomieniami, więc nie ma ani duplikatów, ani chwili bez pozycji (HAK-028).
 */
export function registerMenus(): Promise<void> {
  return enqueue(async () => {
    const items = menuItems(await confirmedSettings());
    const wanted = new Set<MenuItemId>(items.map(({ id }) => id));
    for (const id of MENU_ITEM_IDS) if (!wanted.has(id)) await browser.menus.remove(id).catch(() => undefined);
    for (const properties of items) await upsert(properties);
  });
}

/** Przenosi zmianę ustawienia na menu: wstrzymanie chowa pozycje i zmienia tytuł, a liczba pozycji je wymienia. */
export function followMenuSetting(key: SettingKey): Promise<void> {
  if (key === 'menuItems') return registerMenus();
  if (key !== 'paused') return Promise.resolve();
  return enqueue(async () => {
    const settings = await confirmedSettings();
    for (const { id, visible } of selectionItems(settings)) await browser.menus.update(id, { visible });
    await browser.menus.update('pause', { title: pauseTitle(settings) });
  });
}

/**
 * Przy otwarciu menu z zaznaczeniem sprawdza, czy pozycje Yoinka są widoczne zgodnie z wstrzymaniem, i poprawia otwarte
 * menu, gdy zmiana ustawienia nie obudziła tła (HAK-086). Firefox podaje w `menuIds` pozycje, które właśnie pokazał.
 */
export function onMenuShown(info: browser.menus._OnShownInfo): Promise<void> {
  if (!info.contexts.includes('selection')) return Promise.resolve();
  return enqueue(async () => {
    const settings = await confirmedSettings();
    const items = selectionItems(settings);
    const shown = items.some(({ id }) => info.menuIds.includes(id));
    if (shown !== settings.paused) return;
    for (const { id, visible } of items) await browser.menus.update(id, { visible });
    await browser.menus.refresh();
  });
}

/** Obsługa kliknięcia pozycji Yoinka: „Wstrzymaj Yoinka” i „Wznów Yoinka” zmieniają ustawienie `paused`. */
export async function onMenuClicked(info: browser.menus.OnClickData): Promise<void> {
  if (info.menuItemId !== 'pause') return;
  const settings = await confirmedSettings();
  await liveSettings().set('paused', !settings.paused);
}
