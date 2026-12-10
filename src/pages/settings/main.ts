// Punkt wejścia karty ustawień: wczytuje tokeny stylów i montuje komponent karty w dokumencie.
import { mount } from 'svelte';
import '../../styles/tokens.css';
import Settings from './Settings.svelte';

mount(Settings, { target: document.body });
