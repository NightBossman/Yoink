// Start każdej strony dodatku: tokeny i styl bazowy, żywa kopia ustawień od pierwszej chwili (zmiany z innych kart
// i z tła widać bez odświeżania, DN-10), zdarzenia z innych części dodatku (ZDARZENIA), ruch według „Ogranicz ruch”
// i systemu (WG-05) i jedna karta strony (RZ-09).
import { mount, type Component } from 'svelte';
import { followMotion } from '@/animation/motion';
import { liveSettings } from '@/data/settings/live';
import { listenForEvents } from '@/messages/bus';
import type { SingleTabPage } from '@/messages/events';
import '@/styles/tokens.css';
import '@/styles/base.css';
import { keepSingleTab } from './singleTab';

/** Ustawienia startu strony: `singleTab` dla stron, które mogą mieć tylko jedną kartę. */
interface StartOptions {
  singleTab?: SingleTabPage;
}

/** Przygotowuje stronę dodatku i montuje jej komponent w `<body>`. */
export function startPage(component: Component, options: StartOptions = {}): void {
  const live = liveSettings();
  listenForEvents();
  followMotion(live);
  if (options.singleTab !== undefined) keepSingleTab(options.singleTab, () => live.ready);
  mount(component, { target: document.body });
}
