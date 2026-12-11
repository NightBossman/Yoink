<!-- @component Lista wyboru Yoinka (WG-01): natywny `<select>` w stylu Matówki ze strzałką Lucide, więc klawiatura i czytniki ekranu działają jak w Firefoksie. Zgłasza wybraną wartość, a pokazuje tę, którą dostał. -->
<script lang="ts" generics="Value extends string">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import type { HTMLSelectAttributes } from 'svelte/elements';

  type Props = Omit<HTMLSelectAttributes, 'value' | 'onchange'> & {
    /** Wartość pokazywana teraz. */
    value: Value;
    /** Pozycje listy w kolejności wyświetlania. */
    options: readonly { value: Value; label: string }[];
    /** Wołane z wartością wybraną przez właściciela. */
    onchange: (value: Value) => void;
  };

  let { value, options, onchange, ...rest }: Props = $props();
</script>

<span class="select focus-ring">
  <select
    {value}
    onchange={(event) => {
      const chosen = options.find((option) => option.value === event.currentTarget.value);
      if (chosen !== undefined) onchange(chosen.value);
    }}
    {...rest}
  >
    {#each options as option (option.value)}
      <option value={option.value}>{option.label}</option>
    {/each}
  </select>
  <span class="arrow" aria-hidden="true"><ChevronDown size={18} /></span>
</span>

<style>
  .select {
    --focus-radius: var(--radius-focus-md);
    display: inline-grid;
    align-items: center;
    min-width: 0;
    isolation: isolate;
  }

  select {
    grid-area: 1 / 1;
    min-width: 0;
    min-height: 44px;
    padding: 0 var(--space-12) 0 var(--space-4);
    border: 1px solid var(--color-control);
    border-radius: var(--radius-md);
    background: var(--color-surface-raised);
    color: var(--color-text);
    font-size: var(--text-body);
    appearance: none;
    cursor: pointer;
  }

  .arrow {
    grid-area: 1 / 1;
    justify-self: end;
    display: flex;
    margin-right: var(--space-4);
    color: var(--color-text-2);
    pointer-events: none;
  }

  /* Najechanie: nakładka atramentu przez przenikanie, pod strzałką i tekstem listy. */
  .select::before {
    content: '';
    grid-area: 1 / 1;
    align-self: stretch;
    z-index: 1;
    border-radius: var(--radius-md);
    background: var(--color-hover);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--dur-out) var(--ease-out);
  }

  .select:hover::before {
    opacity: 1;
    transition-duration: var(--dur-in);
  }

  select:disabled {
    cursor: default;
    opacity: 0.45;
  }
</style>
