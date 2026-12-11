<!-- @component Przełącznik Yoinka (WG-01): przycisk z rolą `switch`, który zgłasza nową wartość, a pokazuje tę, którą dostał. Gałka przesuwa się po torze, a przy ograniczonym ruchu przenika z jednego końca na drugi; kolor toru też zmienia się przez przenikanie (WG-05). -->
<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';

  type Props = Omit<HTMLButtonAttributes, 'onchange' | 'role'> & {
    /** Wartość pokazywana teraz; przełącznik sam jej nie zmienia, tylko zgłasza zmianę. */
    checked: boolean;
    /** Wołane z nową wartością po kliknięciu albo naciśnięciu spacji. */
    onchange: (checked: boolean) => void;
  };

  let { checked, onchange, ...rest }: Props = $props();
</script>

<button
  type="button"
  role="switch"
  aria-checked={checked}
  class={['switch', 'focus-ring', { on: checked }]}
  onclick={() => {
    onchange(!checked);
  }}
  {...rest}
>
  <span class="track" aria-hidden="true">
    <span class="fill"></span>
    <span class="knob off-end"></span>
    <span class="knob on-end"></span>
  </span>
</button>

<style>
  .switch {
    --focus-radius: var(--radius-focus-pill);
    --on: 0;
    display: inline-flex;
    flex: none;
    width: 46px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-pill);
    background: transparent;
    cursor: pointer;
  }

  .on {
    --on: 1;
  }

  .track {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: var(--radius-pill);
    background: var(--color-control);
  }

  /* Najechanie i wciśnięcie to nakładka atramentu nad torem. */
  .track::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--color-hover);
    opacity: 0;
    transition: opacity var(--dur-out) var(--ease-out);
  }

  .switch:hover .track::after {
    opacity: 1;
    transition-duration: var(--dur-in);
  }

  .switch:active .track::after {
    background: var(--color-press);
  }

  .fill {
    position: absolute;
    inset: 0;
    background: var(--color-primary);
    opacity: var(--on);
    transition: opacity var(--dur-in) var(--ease-in);
  }

  .knob {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--color-surface-raised);
    box-shadow: var(--shadow-control);
    transition:
      transform var(--dur-in) var(--ease-in),
      opacity var(--dur-in) var(--ease-in);
  }

  /* Pełny ruch: jedna gałka przesuwa się na drugi koniec toru. */
  .off-end {
    transform: translateX(calc(var(--on) * 18px));
  }

  .on-end {
    display: none;
  }

  /* Ograniczony ruch: gałka na każdym końcu i przenikanie między nimi (WG-05). */
  :global([data-motion='reduced']) .off-end {
    transform: none;
    opacity: calc(1 - var(--on));
  }

  :global([data-motion='reduced']) .on-end {
    display: block;
    transform: translateX(18px);
    opacity: var(--on);
  }

  .switch:disabled {
    cursor: default;
    opacity: 0.45;
  }
</style>
