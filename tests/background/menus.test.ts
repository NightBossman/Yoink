// Menu Yoinka w tle (RZ-04): rejestracja tworzy pozycje według ustawień i powtórzona nie dubluje ich, wstrzymanie
// chowa pozycje przy zaznaczeniu i zmienia tytuł w menu ikony, dwie pozycje zastępują jedną, otwarte menu niezgodne
// z wstrzymaniem zostaje poprawione, kliknięcie „Wstrzymaj Yoinka” zmienia ustawienie, a „&” z tekstów idzie do
// tytułu podwojone (PL-09, HAK-032, HAK-086).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followMenuSetting, menuTitle, onMenuClicked, onMenuShown, registerMenus } from '@/background/menus';
import { liveSettings } from '@/data/settings/live';
import { TEXTS } from '@/i18n/texts';
import { storageChangesDelivered, useBrowserMock } from '../support/browser';
import type { BrowserMockCall, BrowserMockControls, BrowserMockMenuItem } from '../support/browserMock';

useBrowserMock();

const menus = (): BrowserMockMenuItem[] => (globalThis as typeof globalThis & BrowserMockControls).browserMockMenus();
const menuCalls = (): BrowserMockCall[] =>
  (globalThis as typeof globalThis & { browserMockCalls: BrowserMockCall[] }).browserMockCalls.filter(([method]) =>
    method.startsWith('menus.'),
  );
const click = (menuItemId: string): Promise<void> => onMenuClicked({ menuItemId, editable: false, modifiers: [] });

let reported: ReturnType<typeof vi.fn>;

beforeEach(() => {
  reported = vi.fn();
  vi.stubGlobal('reportError', reported);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('rejestracja', () => {
  it('tworzy „Zgarnij „%s”” przy zaznaczeniu i „Wstrzymaj Yoinka” w menu ikony', async () => {
    await registerMenus();
    expect(menus()).toEqual([
      { id: 'capture', title: TEXTS.menus.capture, contexts: ['selection'], visible: true },
      { id: 'pause', title: TEXTS.menus.pause, contexts: ['action'] },
    ]);
    expect(reported).not.toHaveBeenCalled();
  });

  it('powtórzona, także kilka razy naraz, zostawia każdą pozycję dokładnie raz i bez błędów', async () => {
    await registerMenus();
    await Promise.all([registerMenus(), registerMenus(), followMenuSetting('menuItems')]);
    expect(menus().map((item) => item.id)).toEqual(['capture', 'pause']);
    expect(reported).not.toHaveBeenCalled();
  });

  it('powtórzona zmienia pozycje na miejscu, bez chwili, w której ich nie ma (HAK-028)', async () => {
    await registerMenus();
    const before = menuCalls().length;
    await registerMenus();
    const again = menuCalls().slice(before);
    expect(again.filter(([method]) => method === 'menus.create')).toEqual([]);
    expect(again.filter(([method, id]) => method === 'menus.remove' && (id === 'capture' || id === 'pause'))).toEqual(
      [],
    );
    expect(again.filter(([method]) => method === 'menus.update').map(([, id]) => id)).toEqual(['capture', 'pause']);
  });

  it('przy dwóch pozycjach tworzy „Zgarnij słówko” i „Zgarnij fragment”', async () => {
    await browser.storage.local.set({ settingsVersion: 1, menuItems: 'split' });
    await registerMenus();
    expect(menus().map(({ id, title }) => [id, title])).toEqual([
      ['captureWord', TEXTS.menus.captureWord],
      ['captureFragment', TEXTS.menus.captureFragment],
      ['pause', TEXTS.menus.pause],
    ]);
  });

  it('po wstrzymaniu tworzy pozycje przy zaznaczeniu ukryte i „Wznów Yoinka”', async () => {
    await browser.storage.local.set({ settingsVersion: 1, paused: true });
    await registerMenus();
    expect(menus()).toMatchObject([
      { id: 'capture', visible: false },
      { id: 'pause', title: TEXTS.menus.resume },
    ]);
  });
});

// Menu idzie za ustawieniem potwierdzonym przez storage, tak jak po zdarzeniu `settingChanged` w tle.
describe('zmiana ustawień', () => {
  it('wstrzymanie chowa pozycje przy zaznaczeniu, a wznowienie je pokazuje', async () => {
    await registerMenus();
    await liveSettings().set('paused', true);
    await storageChangesDelivered();
    await followMenuSetting('paused');
    expect(menus()).toMatchObject([
      { id: 'capture', visible: false },
      { id: 'pause', title: TEXTS.menus.resume },
    ]);
    await liveSettings().set('paused', false);
    await storageChangesDelivered();
    await followMenuSetting('paused');
    expect(menus()).toMatchObject([
      { id: 'capture', visible: true },
      { id: 'pause', title: TEXTS.menus.pause },
    ]);
  });

  it('zmiana liczby pozycji wymienia je, zachowując wstrzymanie', async () => {
    await browser.storage.local.set({ settingsVersion: 1, paused: true });
    await registerMenus();
    await liveSettings().set('menuItems', 'split');
    await storageChangesDelivered();
    await followMenuSetting('menuItems');
    // Pozycja ikony leży w innym menu niż pozycje przy zaznaczeniu, więc liczy się tylko kolejność tych drugich.
    const selection = menus().filter((item) => item.id !== 'pause');
    expect(selection).toMatchObject([
      { id: 'captureWord', visible: false },
      { id: 'captureFragment', visible: false },
    ]);
    expect(menus().find((item) => item.id === 'pause')).toMatchObject({ title: TEXTS.menus.resume });
  });

  it('inne ustawienia nie ruszają menu', async () => {
    await registerMenus();
    const before = menus();
    await followMenuSetting('soundVolume');
    expect(menus()).toEqual(before);
  });
});

describe('otwarcie menu', () => {
  const shown = (menuIds: string[], contexts: browser.menus.ContextType[] = ['selection', 'all']): Promise<void> =>
    onMenuShown({ menuIds, contexts, editable: false });

  it('pozycja widoczna mimo wstrzymania zostaje ukryta w otwartym menu', async () => {
    await registerMenus();
    await browser.storage.local.set({ paused: true });
    await storageChangesDelivered();
    const before = menuCalls().length;
    await shown(['capture']);
    expect(menus().find((item) => item.id === 'capture')).toMatchObject({ visible: false });
    expect(
      menuCalls()
        .slice(before)
        .map(([method]) => method),
    ).toEqual(['menus.update', 'menus.refresh']);
  });

  it('pozycja ukryta mimo wznowienia wraca do otwartego menu', async () => {
    await browser.storage.local.set({ settingsVersion: 1, paused: true });
    await registerMenus();
    await browser.storage.local.set({ paused: false });
    await storageChangesDelivered();
    await shown([]);
    expect(menus().find((item) => item.id === 'capture')).toMatchObject({ visible: true });
  });

  it('menu zgodne z ustawieniami albo bez zaznaczenia zostaje nietknięte', async () => {
    await registerMenus();
    const before = menuCalls().length;
    await shown(['capture']);
    await shown([], ['page', 'all']);
    expect(menuCalls().slice(before)).toEqual([]);
  });
});

describe('kliknięcie', () => {
  it('„Wstrzymaj Yoinka” wstrzymuje, a „Wznów Yoinka” wznawia przez ustawienie `paused`', async () => {
    await click('pause');
    await storageChangesDelivered();
    expect(await browser.storage.local.get('paused')).toEqual({ paused: true });
    await click('pause');
    await storageChangesDelivered();
    expect(await browser.storage.local.get('paused')).toEqual({ paused: false });
  });

  it('pozycja zgarnięcia nie zmienia ustawień', async () => {
    await click('capture');
    expect(await browser.storage.local.get(null)).toEqual({});
  });
});

describe('tytuł pozycji', () => {
  it.each([
    ['Tom & Jerry', 'Tom && Jerry'],
    ['A && B', 'A &&&& B'],
    [TEXTS.menus.pause, TEXTS.menus.pause],
  ])('„%s” → „%s”', (text, title) => {
    expect(menuTitle(text)).toBe(title);
  });
});
