// Punkt wejścia karty ustawień: wspólny start strony dodatku z jedną kartą ustawień (RZ-09) i komponent karty.
import { startPage } from '../startPage';
import Settings from './Settings.svelte';

startPage(Settings, { singleTab: 'settings' });
