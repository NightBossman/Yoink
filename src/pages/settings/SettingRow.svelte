<!-- @component Wiersz opcji na karcie ustawień (WG-16): etykieta, jedno zdanie opisu, aktualna wartość słowami (chyba że pokazuje ją sama kontrolka, jak lista wyboru) i kontrolka. Zapis trwający dłużej niż chwilę pokazuje „Zapisywanie…”, a nieudany zastępuje opis komunikatem; oba przez przenikanie, bez przesuwania układu. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fade } from 'svelte/transition';
  import { durationMs } from '@/animation/motion';
  import { TEXTS } from '@/i18n/texts';

  /** Identyfikatory etykiety i opisu, które kontrolka wskazuje w `aria-labelledby` i `aria-describedby`. */
  interface RowIds {
    labelId: string;
    descriptionId: string;
  }

  interface Props {
    /** Nazwa ustawienia w kodzie, z której powstają identyfikatory elementów wiersza. */
    id: string;
    label: string;
    description: string;
    /** Aktualna wartość słowami, np. „Włączone”; bez niej, gdy kontrolka sama ją pokazuje, jak lista wyboru. */
    value?: string | undefined;
    /** Dodatkowa uwaga drobnym drukiem pod opisem, np. o prośbie systemu. */
    note?: string | undefined;
    /** Zapis czeka na potwierdzenie storage. */
    pending: boolean;
    /** Ostatni zapis się nie udał. */
    failed: boolean;
    control: Snippet<[RowIds]>;
  }

  let { id, label, description, value, note, pending, failed, control }: Props = $props();
  const ids: RowIds = $derived({ labelId: `${id}-label`, descriptionId: `${id}-description` });
</script>

<div class={['row', { pending, failed }]} aria-busy={pending}>
  <span class="label" id={ids.labelId}>{label}</span>
  <span class="description" id={ids.descriptionId}>
    <span class="text">{description}</span>
    <span class="error" role="status">{failed ? TEXTS.settings.saveFailed : ''}</span>
  </span>
  {#if note !== undefined}
    <span class="note" transition:fade={{ duration: durationMs('--dur-in') }}>{note}</span>
  {/if}
  <span class="value">
    <span class="current">{value ?? ''}</span>
    <span class="saving" aria-hidden="true">{TEXTS.settings.saving}</span>
  </span>
  <span class="control">{@render control(ids)}</span>
</div>

<style>
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    grid-template-areas:
      'label value control'
      'description description description'
      'note note note';
    align-items: center;
    column-gap: var(--space-3);
    padding: var(--space-4) 0;
  }

  .label {
    grid-area: label;
    font-weight: 600;
  }

  .description,
  .value {
    display: grid;
  }

  /* Opis i komunikat o błędzie, aktualna wartość i „Zapisywanie…” leżą w tym samym miejscu i przenikają się. */
  .description > *,
  .value > * {
    grid-area: 1 / 1;
    transition: opacity var(--dur-out) var(--ease-out);
  }

  .description {
    grid-area: description;
    max-width: 62ch;
    margin-top: var(--space-1);
    font-size: var(--text-small);
    color: var(--color-text-fine);
  }

  .error {
    color: var(--color-accent-text);
    opacity: 0;
  }

  .failed .text {
    opacity: 0;
  }

  .failed .error {
    opacity: 1;
    transition-duration: var(--dur-in);
  }

  .note {
    grid-area: note;
    max-width: 62ch;
    margin-top: var(--space-2);
    font-size: var(--text-fine);
    color: var(--color-text-fine);
  }

  .value {
    grid-area: value;
    justify-items: end;
    font-size: var(--text-small);
    color: var(--color-text-2);
  }

  .saving {
    opacity: 0;
  }

  /* Krótki zapis niczego nie pokazuje: „Zapisywanie…” pojawia się dopiero po chwili oczekiwania. */
  .pending .current {
    opacity: 0;
    transition-delay: var(--delay-busy);
  }

  .pending .saving {
    opacity: 1;
    transition-delay: var(--delay-busy);
  }

  .control {
    grid-area: control;
    display: flex;
  }
</style>
