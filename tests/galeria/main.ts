// Galeria wspólnych komponentów (WG-01, WG-15): strona tylko dla testów stron i zrzutów, budowana przy przygotowaniu
// przebiegu do .cache/galeria/, nigdy do paczki dodatku. Startuje jak każda strona dodatku, z atrapą browser.*.
import { startPage } from '@/pages/startPage';
import Gallery from './Gallery.svelte';

startPage(Gallery);
