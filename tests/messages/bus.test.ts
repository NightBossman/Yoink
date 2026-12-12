// Droga zdarzeń (ZDARZENIA, D-0063): w części dodatku słuchacze dostają zdarzenie od razu i po kolei, wyjątek jednego
// nie zatrzymuje reszty, a do innych części zdarzenie idzie według zasięgu: `addon` przez runtime.sendMessage, `pages`
// kanałem stron, `local` nigdzie. Wiadomość z innej części dociera do słuchaczy, a łańcuch reakcji ma granicę.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isMessage, listenForEvents, publish, subscribe, type EventMessage } from '@/messages/bus';
import type { AddonInstalledEvent, AddonPageOpenedEvent, SettingChangedEvent } from '@/messages/events';
import { useBrowserMock } from '../support/browser';
import type { BrowserMockCall, BrowserMockControls } from '../support/browserMock';

useBrowserMock();

const INSTALLED: AddonInstalledEvent = { kind: 'addonInstalled', at: '2026-12-12T08:00:00+01:00', version: '0.3.0' };
const OPENED: AddonPageOpenedEvent = { kind: 'addonPageOpened', page: 'settings', instance: 'a1' };
const CHANGED: SettingChangedEvent = { kind: 'settingChanged', at: '2026-12-12T08:00:00+01:00', key: 'paused' };

type MockGlobals = typeof globalThis & BrowserMockControls & { browserMockCalls: BrowserMockCall[] };
const mock = (): MockGlobals => globalThis as MockGlobals;
const sentMessages = (): unknown[] =>
  mock()
    .browserMockCalls.filter(([method]) => method === 'runtime.sendMessage')
    .map(([, message]) => message);

let reported: ReturnType<typeof vi.fn>;

beforeEach(() => {
  reported = vi.fn();
  vi.stubGlobal('reportError', reported);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('w jednej części dodatku', () => {
  it('słuchacze dostają zdarzenie od razu, w kolejności publikacji, tylko swojego rodzaju', () => {
    const heard: string[] = [];
    subscribe('addonInstalled', (event) => heard.push(`a:${event.version}`));
    subscribe('settingChanged', (event) => heard.push(`s:${event.key}`));
    subscribe('addonInstalled', () => heard.push('b'));

    publish(INSTALLED);
    publish(CHANGED);

    expect(heard).toEqual(['a:0.3.0', 'b', 's:paused']);
  });

  it('wyjątek jednego słuchacza trafia do konsoli i nie zatrzymuje pozostałych', () => {
    const later = vi.fn();
    subscribe('addonInstalled', () => {
      throw new Error('słuchacz padł');
    });
    subscribe('addonInstalled', later);

    publish(INSTALLED);

    expect(later).toHaveBeenCalledExactlyOnceWith(INSTALLED);
    expect(reported).toHaveBeenCalledOnce();
  });

  it('odłączony słuchacz nie dostaje kolejnych zdarzeń', () => {
    const listener = vi.fn();
    const stop = subscribe('addonInstalled', listener);
    stop();
    publish(INSTALLED);
    expect(listener).not.toHaveBeenCalled();
  });

  it('przerywa łańcuch reakcji dłuższy niż 8 ogniw jako cykl', () => {
    let published = 0;
    subscribe('addonInstalled', () => {
      published += 1;
      publish(INSTALLED);
    });

    publish(INSTALLED);

    expect(published).toBe(8);
    expect(reported).toHaveBeenCalledOnce();
    expect(String(reported.mock.calls[0]?.[0])).toContain('addonInstalled');
  });
});

describe('między częściami dodatku', () => {
  it('zdarzenie o zasięgu `addon` idzie przez runtime.sendMessage jako wiadomość z ogniwem łańcucha', () => {
    publish(INSTALLED);
    expect(sentMessages()).toEqual([{ type: 'event', chain: 1, event: INSTALLED }]);
  });

  it('zdarzenie o zasięgu `local` zostaje w swojej części', () => {
    publish(CHANGED);
    expect(sentMessages()).toEqual([]);
  });

  it('zdarzenie o zasięgu `pages` idzie kanałem stron, bez budzenia tła', async () => {
    const otherPage = new BroadcastChannel('yoink-pages');
    const arrived = new Promise<unknown>((done) => {
      otherPage.addEventListener('message', ({ data }: MessageEvent<unknown>) => {
        done(data);
      });
    });
    try {
      publish(OPENED);
      expect(await arrived).toEqual({ type: 'event', chain: 1, event: OPENED });
      expect(sentMessages()).toEqual([]);
    } finally {
      otherPage.close();
    }
  });

  it('wiadomość z innej części trafia do słuchaczy, a łańcuch liczy się dalej od jej ogniwa', () => {
    listenForEvents();
    listenForEvents();
    const heard = vi.fn();
    subscribe('addonInstalled', heard);
    subscribe('addonInstalled', () => {
      publish(CHANGED);
    });
    const relayed = vi.fn();
    subscribe('settingChanged', relayed);

    mock().browserMockReceive({ type: 'event', chain: 3, event: INSTALLED } satisfies EventMessage);
    mock().browserMockReceive({ type: 'event', chain: 8, event: INSTALLED } satisfies EventMessage);
    mock().browserMockReceive({ type: 'request', what: 'coś innego' });

    expect(heard).toHaveBeenCalledTimes(2);
    expect(relayed).toHaveBeenCalledOnce();
    expect(reported).toHaveBeenCalledOnce();
  });

  it('brak innej części do odebrania nie jest błędem, a inna odmowa trafia do konsoli', async () => {
    const send = vi.spyOn(browser.runtime, 'sendMessage');
    send.mockRejectedValueOnce(new Error('Could not establish connection. Receiving end does not exist.'));
    publish(INSTALLED);
    send.mockRejectedValueOnce(new Error('Message manager disconnected'));
    publish(INSTALLED);
    await vi.waitFor(() => {
      expect(reported).toHaveBeenCalledOnce();
    });
    expect(String(reported.mock.calls[0]?.[0])).toContain('disconnected');
  });
});

describe('rozpoznawanie wiadomości', () => {
  it.each([
    [{ type: 'event', chain: 1, event: INSTALLED }, true],
    [{ type: 'event', chain: 1, event: { kind: 'snippetEaten' } }, false],
    [{ type: 'event', event: INSTALLED }, false],
    [{ type: 'event', chain: 1, event: null }, false],
    ['event', false],
    [null, false],
  ])('%j → %s', (message, expected) => {
    expect(isMessage(message)).toBe(expected);
  });
});
