<!-- @component Nazwana sekcja karty ustawień (KONCEPCJA, „Ustawienia”): panel na pełnym tle z tytułem, wierszami opcji i „Przywróć domyślne”, które zmienia tylko tę sekcję (DN-10) i jest nieaktywne, gdy wszystko ma już wartości domyślne. -->
<script lang="ts">
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import type { Snippet } from 'svelte';
  import Button from '@/components/Button.svelte';
  import { TEXTS } from '@/i18n/texts';

  interface Props {
    /** Identyfikator sekcji z adresu; element dostaje go tylko z przyrostkiem, żeby `#` nie przewijał strony. */
    id: string;
    title: string;
    /** Czy któreś ustawienie sekcji ma wartość inną niż domyślna. */
    changed: boolean;
    onreset: () => void;
    children: Snippet;
  }

  let { id, title, changed, onreset, children }: Props = $props();
</script>

<section class="panel" aria-labelledby={`${id}-title`}>
  <header class="head">
    <h2 id={`${id}-title`}>{title}</h2>
    <Button variant="quiet" size="small" icon={RotateCcw} disabled={!changed} onclick={onreset}>
      {TEXTS.settings.restoreDefaults}
    </Button>
  </header>
  <div class="rows">{@render children()}</div>
</section>

<style>
  .panel {
    padding: var(--space-6);
    border-radius: var(--radius-lg);
    background: var(--color-surface-solid);
    box-shadow: var(--shadow-soft);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding-bottom: var(--space-2);
  }

  h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--text-heading);
    font-weight: 800;
    letter-spacing: -0.02em;
  }

  .rows > :global(* + *) {
    border-top: 1px solid var(--color-divider);
  }
</style>
