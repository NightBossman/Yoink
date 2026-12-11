// Start każdej strony dodatku: tokeny i styl bazowy, żywa kopia ustawień od pierwszej chwili (zmiany z innych kart
// i z tła widać bez odświeżania, DN-10), ruch według „Ogranicz ruch” i systemu (WG-05), jedna karta strony (RZ-09).
import { mount, type Component } from 'svelte';
import { followMotion } from '@/animation/motion';
import { liveSettings } from '@/data/settings/live';
import '@/styles/tokens.css';
import '@/styles/base.css';
import { keepSingleTab, type SingleTabPage } from './singleTab';

/** Ustawienia startu strony: `singleTab` dla stron, które mogą mieć tylko jedną kartę. */
interface StartOptions {
  singleTab?: SingleTabPage;
}

/** Przygotowuje stronę dodatku i montuje jej komponent w `<body>`. */
export function startPage(component: Component, options: StartOptions = {}): void {
  const live = liveSettings();
  followMotion(live);
  if (options.singleTab !== undefined) keepSingleTab(options.singleTab, () => live.ready);
  mount(component, { target: document.body });
}
