// Punkt wejścia karty ustawień: wczytuje tokeny stylów, zaczyna żywą kopię ustawień i montuje komponent karty.
import { mount } from 'svelte';
import { liveSettings } from '../../data/settings/live';
import '../../styles/tokens.css';
import Settings from './Settings.svelte';

// Karta trzyma żywą kopię od startu, więc zmiany z innych kart i z tła widać bez odświeżania (RZ-09, DN-10).
liveSettings();
mount(Settings, { target: document.body });
