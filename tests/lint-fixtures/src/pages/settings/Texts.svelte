<!-- @component Fragment negatywny: teksty wpisane na sztywno w komponencie (PL-01); separator bez liter jest dozwolony. -->
<script lang="ts">
  import { TEXTS } from '../../i18n/texts';

  const status = 'Zgarnięto';
  let saved = $state(false);
</script>

<svelte:head>
  <title>Ustawienia</title>
</svelte:head>

<main class="karta" aria-label="Ustawienia Yoinka">
  <h1>{TEXTS.settingsTitle} · {status}</h1>
  <p>Wycinki według stron</p>
  <button title={saved ? 'Zapisano' : 'Zapisz'} onclick={() => (saved = true)}>{saved && 'Gotowe'}</button>
</main>
