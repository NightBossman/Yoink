<!-- @component Przycisk Yoinka (WG-01): główny, drugorzędny albo cichy, w dwóch wielkościach, z ikoną Lucide; z `href` jest odnośnikiem o wyglądzie przycisku. Najechanie i wciśnięcie to nakładka przez przenikanie, a wciśnięcie lekko zmniejsza przycisk, chyba że ruch jest ograniczony (WG-05). -->
<script lang="ts">
  import type { Component, Snippet } from 'svelte';
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

  type Shared = {
    /** Główny przycisk to jeden na obszar (WG-15); drugorzędny ma tło, cichy sam tekst. */
    variant?: 'primary' | 'secondary' | 'quiet';
    /** Mały do pasków i nagłówków sekcji, zwykły do reszty. */
    size?: 'regular' | 'small';
    /** Ikona Lucide przed tekstem, importowana pojedynczo (WG-09). */
    icon?: Component<{ size?: number }>;
    children: Snippet;
  };
  type Props = Shared & ((HTMLButtonAttributes & { href?: undefined }) | (HTMLAnchorAttributes & { href: string }));

  let { variant = 'secondary', size = 'regular', icon: Icon, children, ...rest }: Props = $props();
  const classes = $derived(['button', 'focus-ring', variant, size]);
</script>

{#snippet content()}
  {#if Icon}<Icon size={size === 'small' ? 16 : 18} />{/if}
  <span class="label">{@render children()}</span>
{/snippet}

{#if rest.href === undefined}
  <button type="button" class={classes} {...rest as HTMLButtonAttributes}>{@render content()}</button>
{:else}
  <a class={classes} {...rest as HTMLAnchorAttributes}>{@render content()}</a>
{/if}

<style>
  .button {
    --focus-radius: var(--radius-focus-md);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: 44px;
    padding: 0 var(--space-6);
    border: 0;
    border-radius: var(--radius-md);
    font-family: var(--font-body);
    font-size: var(--text-body);
    font-weight: 600;
    line-height: var(--leading-tight);
    text-decoration: none;
    cursor: pointer;
    isolation: isolate;
    transition: transform var(--dur-out) var(--ease-out);
  }

  .small {
    --focus-radius: var(--radius-focus-sm);
    min-height: 32px;
    padding: 0 var(--space-3);
    border-radius: var(--radius-sm);
    font-size: var(--text-small);
  }

  /* Nakładka najechania i wciśnięcia: zmienia się tylko jej przezroczystość. */
  .button::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: var(--color-hover);
    opacity: 0;
    transition: opacity var(--dur-out) var(--ease-out);
  }

  .primary {
    background: var(--color-primary);
    color: var(--color-primary-ink);
    box-shadow: var(--shadow-primary);
  }

  .primary::before {
    background: var(--color-hover-on-primary);
  }

  .secondary {
    background: var(--color-surface-raised);
    color: var(--color-text);
    font-weight: 500;
    box-shadow: var(--shadow-control);
  }

  .quiet {
    background: transparent;
    color: var(--color-primary-text);
  }

  .button:hover::before {
    opacity: 1;
    transition-duration: var(--dur-in);
    transition-timing-function: var(--ease-in);
  }

  .button:active::before {
    background: var(--color-press);
  }

  .primary:active::before {
    background: var(--color-hover-on-primary);
  }

  .button:disabled {
    cursor: default;
    opacity: 0.45;
    box-shadow: none;
  }

  .button:disabled::before {
    opacity: 0;
  }

  .button:active:not(:disabled) {
    transform: scale(0.97);
  }

  :global([data-motion='reduced']) .button:active {
    transform: none;
  }

  .label {
    padding: var(--space-1) 0;
  }
</style>
