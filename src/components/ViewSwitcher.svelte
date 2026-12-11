<!-- @component Przełącznik widoków Yoinka (WG-01), jak „Worek, Strony, Dni” we wzorcu Matówki: lista zakładek z rolą `tablist`, strzałkami, Home i End. Wybrana zakładka dostaje białe tło przez przenikanie, więc przy ograniczonym ruchu nic się nie zmienia (WG-05). -->
<script lang="ts" generics="Id extends string">
  interface Props {
    /** Zakładki w kolejności; `id` wskazuje też panel `${id}-panel`, który zakładka opisuje. */
    views: readonly { id: Id; label: string }[];
    /** Wybrana zakładka. */
    current: Id;
    /** Wołane z zakładką wybraną kliknięciem albo klawiaturą. */
    onselect: (id: Id) => void;
    /** Nazwa całej listy dla czytników ekranu. */
    label: string;
  }

  let { views, current, onselect, label }: Props = $props();
  const buttons: HTMLButtonElement[] = $state([]);

  function move(event: KeyboardEvent, index: number): void {
    const last = views.length - 1;
    const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const wrapped = target > last ? 0 : target < 0 ? last : target;
    const view = views[wrapped];
    if (view === undefined) return;
    onselect(view.id);
    buttons[wrapped]?.focus();
  }
</script>

<div class="switcher" role="tablist" aria-label={label}>
  {#each views as view, index (view.id)}
    <button
      bind:this={buttons[index]}
      type="button"
      role="tab"
      id={`${view.id}-tab`}
      aria-selected={view.id === current}
      aria-controls={`${view.id}-panel`}
      tabindex={view.id === current ? 0 : -1}
      class={['view', 'focus-ring', { current: view.id === current }]}
      onclick={() => {
        onselect(view.id);
      }}
      onkeydown={(event) => {
        move(event, index);
      }}
    >
      <span class="name" data-label={view.label}>{view.label}</span>
    </button>
  {/each}
</div>

<style>
  .switcher {
    display: inline-flex;
    gap: var(--space-1);
    padding: var(--space-1);
    border-radius: var(--radius-md);
    background: var(--color-hover);
  }

  .view {
    --focus-radius: var(--radius-focus-sm);
    min-height: 36px;
    padding: 0 var(--space-4);
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-fine);
    font-size: var(--text-small);
    font-weight: 500;
    cursor: pointer;
    isolation: isolate;
  }

  /* Białe tło wybranej zakładki i nakładka najechania zmieniają tylko przezroczystość. */
  .view::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: var(--color-surface-raised);
    box-shadow: var(--shadow-control);
    opacity: 0;
    transition: opacity var(--dur-out) var(--ease-out);
  }

  .view:hover:not(.current)::before {
    opacity: 0.5;
    transition-duration: var(--dur-in);
  }

  .current {
    color: var(--color-primary-text);
    font-weight: 600;
  }

  .current::before {
    opacity: 1;
    transition-duration: var(--dur-in);
    transition-timing-function: var(--ease-in);
  }

  /* Pogrubienie nie zmienia szerokości zakładki: niewidoczna kopia napisu grubszym krojem rezerwuje miejsce. */
  .name {
    display: inline-flex;
    flex-direction: column;
  }

  .name::after {
    content: attr(data-label);
    height: 0;
    overflow: hidden;
    font-weight: 600;
    visibility: hidden;
  }
</style>
