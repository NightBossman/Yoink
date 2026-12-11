// Ruch na stronach dodatku: przy włączonym „Ogranicz ruch” albo systemowej prośbie o ograniczony ruch korzeń strony
// dostaje `data-motion="reduced"`, a style zamieniają przesunięcia i powiększenia w przenikanie (WG-05, WG-11).
// Prośba systemu działa zawsze, niezależnie od ustawienia (D-0009); zmiana ustawienia działa od razu (podgląd na żywo).
import type { LiveSettings } from '@/data/settings/live';

/** Zapytanie o systemową prośbę o ograniczony ruch. */
const SYSTEM_REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Czas przejścia z tokenu w milisekundach, dla przejść Svelte, które nie czytają zmiennych CSS (WG-01). */
export function durationMs(token: '--dur-in' | '--dur-out', root: Element = document.documentElement): number {
  return Number.parseFloat(getComputedStyle(root).getPropertyValue(token)) || 0;
}

/** Ustawia `data-motion` korzenia strony według pokazywanej wartości ustawienia i systemu; zwraca funkcję odłączającą. */
export function followMotion(live: LiveSettings, root: HTMLElement = document.documentElement): () => void {
  const system = matchMedia(SYSTEM_REDUCED_MOTION);
  const apply = (): void => {
    root.dataset.motion = live.values.reduceMotion || system.matches ? 'reduced' : 'full';
  };
  apply();
  const stopSettings = live.onUpdate(apply);
  system.addEventListener('change', apply);
  return () => {
    stopSettings();
    system.removeEventListener('change', apply);
  };
}
