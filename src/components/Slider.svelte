<!-- @component Suwak Yoinka (WG-01): natywny `<input type="range">` w stylu Matówki, z torem, wypełnieniem i gałką z pseudoelementów Firefoksa. `oninput` dostaje każdą wartość w trakcie przesuwania, a `onchange` wartość po puszczeniu gałki (DZ-14). -->
<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  type Props = Omit<HTMLInputAttributes, 'type' | 'value' | 'min' | 'max' | 'oninput' | 'onchange'> & {
    /** Wartość pokazywana teraz. */
    value: number;
    min: number;
    max: number;
    /** Wołane przy każdej zmianie w trakcie przesuwania. */
    oninput?: (value: number) => void;
    /** Wołane z wartością po puszczeniu gałki albo po zmianie klawiaturą. */
    onchange: (value: number) => void;
  };

  let { value, min, max, step = 1, oninput, onchange, ...rest }: Props = $props();
</script>

<span class="slider focus-ring">
  <input
    type="range"
    {value}
    {min}
    {max}
    {step}
    oninput={(event) => oninput?.(event.currentTarget.valueAsNumber)}
    onchange={(event) => {
      onchange(event.currentTarget.valueAsNumber);
    }}
    {...rest}
  />
</span>

<style>
  .slider {
    --focus-radius: var(--radius-focus-sm);
    display: inline-flex;
    min-width: 0;
  }

  input {
    width: 100%;
    min-width: 160px;
    height: 28px;
    margin: 0;
    background: transparent;
    cursor: pointer;
  }

  input::-moz-range-track {
    height: 6px;
    border-radius: var(--radius-pill);
    background: var(--color-control);
  }

  input::-moz-range-progress {
    height: 6px;
    border-radius: var(--radius-pill);
    background: var(--color-primary);
  }

  /* Gałka z obrysem w kolorze przewodnim, żeby było ją widać także nad jasnym tłem panelu (kontrast 3:1). */
  input::-moz-range-thumb {
    width: 22px;
    height: 22px;
    border: 2px solid var(--color-primary);
    border-radius: 50%;
    background: var(--color-surface-raised);
    box-shadow: var(--shadow-control);
  }

  input:disabled {
    cursor: default;
    opacity: 0.45;
  }
</style>
