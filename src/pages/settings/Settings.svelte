<!-- @component Karta ustawień Yoinka, otwierana z panelu dodatków Firefoksa (options_ui), z tytułem karty i nagłówkiem. -->
<script lang="ts">
  import { TEXTS } from '../../i18n/texts';
</script>

<svelte:head>
  <title>{TEXTS.settingsTitle}</title>
</svelte:head>

<main>
  <h1>{TEXTS.settingsTitle}</h1>
</main>

<style>
  :global(body) {
    margin: 0;
    background: var(--color-surface-solid);
    color: var(--color-text);
    font-family: var(--font-body);
  }

  main {
    padding: var(--space-8) var(--space-12);
  }

  h1 {
    margin: 0;
    font-family: var(--font-display);
  }
</style>
