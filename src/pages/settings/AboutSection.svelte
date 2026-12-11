<!-- @component Sekcja „O dodatku” (WG-13): nazwa i wersja z package.json, autorzy zasobów z zewnątrz z AUTORZY.md, oba wpisane przy budowaniu, z odnośnikami do źródeł, oraz plik z tekstami licencji w paczce dodatku. -->
<script lang="ts">
  import ExternalLink from '@lucide/svelte/icons/external-link';
  import FileText from '@lucide/svelte/icons/file-text';
  import Button from '@/components/Button.svelte';
  import { APP_NAME } from '@/i18n/appName';
  import { TEXTS } from '@/i18n/texts';

  const ABOUT = __YOINK_ABOUT__;
  /** Plik z tekstami licencji, który build dokłada do paczki dodatku. */
  const LICENSES_URL = browser.runtime.getURL('licencje.txt');
  const T = TEXTS.settings.about;
</script>

<section class="panel" aria-labelledby="o-dodatku-title">
  <h2 id="o-dodatku-title">{TEXTS.settings.sections.about}</h2>
  <div class="identity" data-os="o-dodatku">
    <span class="name">{APP_NAME}</span>
    <span class="version">{T.version} <span class="number">{ABOUT.version}</span></span>
  </div>
  <h3>{T.credits}</h3>
  <ul class="credits">
    {#each ABOUT.credits as credit (credit.name)}
      <li>
        <a class="credit focus-ring" href={credit.source} target="_blank" rel="noopener noreferrer">
          <span class="credit-text">
            <span class="credit-name">{credit.name}</span>
            <span class="credit-author">{credit.author}</span>
            <span class="credit-license">{T.license}: {credit.license}</span>
          </span>
          <span class="credit-icon"><ExternalLink size={16} /></span>
          <span class="visually-hidden">({T.opensInNewTab})</span>
        </a>
      </li>
    {/each}
  </ul>
  <div class="actions" data-os="licencje">
    <Button href={LICENSES_URL} target="_blank" icon={FileText}>{T.licenses}</Button>
  </div>
</section>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6) var(--space-4);
    border-radius: var(--radius-lg);
    background: var(--color-surface-solid);
    box-shadow: var(--shadow-soft);
  }

  h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--text-heading);
    font-weight: 800;
    letter-spacing: -0.02em;
  }

  .identity {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-2) 0 var(--space-4);
  }

  .name {
    font-family: var(--font-display);
    font-size: var(--text-display);
    font-weight: 800;
    letter-spacing: -0.035em;
    line-height: var(--leading-tight);
  }

  .version {
    font-size: var(--text-small);
    color: var(--color-text-2);
  }

  .number {
    font-variant-numeric: tabular-nums;
  }

  h3 {
    margin: 0;
    font-size: var(--text-small);
    font-weight: 600;
    color: var(--color-text-2);
  }

  /* Wiersze listy mają wewnętrzny odstęp na nakładkę najechania, więc reszta panelu ma go jako margines: */
  /* tekst wierszy stoi w jednej linii z nagłówkami. */
  .panel > :not(.credits) {
    margin-inline: var(--space-2);
  }

  .credits {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .credits li + li {
    border-top: 1px solid var(--color-divider);
  }

  .credit {
    --focus-radius: var(--radius-focus-sm);
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-2);
    border-radius: var(--radius-sm);
    color: inherit;
    text-decoration: none;
    isolation: isolate;
  }

  /* Najechanie: nakładka atramentu przez przenikanie, jak na przyciskach. */
  .credit::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: var(--color-hover);
    opacity: 0;
    transition: opacity var(--dur-out) var(--ease-out);
  }

  .credit:hover::before {
    opacity: 1;
    transition-duration: var(--dur-in);
  }

  .credit-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }

  .credit-name {
    font-weight: 600;
  }

  .credit-author {
    font-size: var(--text-small);
    color: var(--color-text-2);
  }

  .credit-license {
    font-size: var(--text-fine);
    color: var(--color-text-fine);
  }

  .credit-icon {
    display: flex;
    flex: none;
    color: var(--color-primary-text);
  }

  .actions {
    display: flex;
    justify-content: center;
  }
</style>
