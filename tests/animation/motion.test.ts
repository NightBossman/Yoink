// Ruch strony (WG-05, WG-11): `data-motion` idzie za pokazywaną wartością „Ogranicz ruch” od razu, jeszcze przed
// potwierdzeniem zapisu, a systemowa prośba o ograniczony ruch działa niezależnie od ustawienia (D-0009).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followMotion } from '@/animation/motion';
import { LiveSettings } from '@/data/settings/live';
import { useBrowserMock } from '../support/browser';

useBrowserMock();

/** Atrapa `matchMedia` z prośbą systemu, którą test zmienia i ogłasza jak przeglądarka. */
function systemPreference(initial: boolean): { set: (reduced: boolean) => void } {
  const listeners = new Set<() => void>();
  const query = {
    matches: initial,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  };
  vi.stubGlobal('matchMedia', () => query);
  return {
    set: (reduced) => {
      query.matches = reduced;
      for (const listener of listeners) listener();
    },
  };
}

describe('ruch strony według „Ogranicz ruch” i systemu', () => {
  let live: LiveSettings;
  const root = { dataset: {} } as HTMLElement;

  beforeEach(async () => {
    live = new LiveSettings();
    await live.ready;
  });

  afterEach(() => {
    live.close();
    vi.unstubAllGlobals();
  });

  it('przełącznik działa od razu, zanim storage potwierdzi zapis, a odłączenie kończy śledzenie', async () => {
    systemPreference(false);
    const stop = followMotion(live, root);
    expect(root.dataset.motion).toBe('full');

    const saving = live.set('reduceMotion', true);
    expect(root.dataset.motion).toBe('reduced');
    await saving;
    expect(root.dataset.motion).toBe('reduced');

    stop();
    await live.set('reduceMotion', false);
    expect(root.dataset.motion).toBe('reduced');
  });

  it('prośba systemu ogranicza ruch przy wyłączonym ustawieniu i zmienia go, gdy system ją zmieni', () => {
    const system = systemPreference(true);
    followMotion(live, root);
    expect(root.dataset.motion).toBe('reduced');
    system.set(false);
    expect(root.dataset.motion).toBe('full');
  });
});
