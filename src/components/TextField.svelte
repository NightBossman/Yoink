<!-- @component Pole tekstowe Yoinka (WG-01): natywne `<input>` w stylu Matówki z krawędzią widoczną na jasnym tle i pierścieniem fokusu przez przenikanie (WG-05). Zgłasza każdy wpisany tekst, a pokazuje ten, który dostał. -->
<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  type Props = Omit<HTMLInputAttributes, 'value' | 'oninput'> & {
    /** Tekst pokazywany teraz. */
    value: string;
    /** Wołane z tekstem po każdej zmianie. */
    oninput: (value: string) => void;
  };

  let { value, oninput, type = 'text', ...rest }: Props = $props();
</script>

<span class="field focus-ring">
  <input
    {type}
    {value}
    oninput={(event) => {
      oninput(event.currentTarget.value);
    }}
    {...rest}
  />
</span>

<style>
  .field {
    --focus-radius: var(--radius-focus-md);
    display: inline-flex;
    min-width: 0;
  }

  input {
    width: 100%;
    min-width: 0;
    min-height: 44px;
    padding: 0 var(--space-4);
    border: 1px solid var(--color-control);
    border-radius: var(--radius-md);
    background: var(--color-surface-raised);
    color: var(--color-text);
    font-size: var(--text-body);
  }

  input::placeholder {
    color: var(--color-text-fine);
    opacity: 1;
  }

  input:disabled {
    opacity: 0.45;
  }
</style>
