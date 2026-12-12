<!-- @component Karta ustawień Yoinka (options_ui, jedna na raz, RZ-09): sekcje z KONCEPCJI z opcjami funkcji, które już istnieją, i sekcja „O dodatku”, po jednej na ekranie, wybierane przełącznikiem (WG-16), z sekcją w adresie. Wartości pochodzą z żywej kopii ustawień: zmianę widać od razu, a karta pokazuje je dopiero po pierwszym odczycie, żeby nie mignęły wartości domyślne. -->
<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import { fade } from 'svelte/transition';
  import { durationMs } from '@/animation/motion';
  import Button from '@/components/Button.svelte';
  import Select from '@/components/Select.svelte';
  import Switch from '@/components/Switch.svelte';
  import ViewSwitcher from '@/components/ViewSwitcher.svelte';
  import {
    DEFAULT_SETTINGS,
    SETTING_KEYS,
    sectionKeys,
    type SettingKey,
    type Settings,
    type SettingsSection as SectionName,
  } from '@/data/settings/defaults';
  import { liveSettings } from '@/data/settings/live';
  import { TEXTS } from '@/i18n/texts';
  import AboutSection from './AboutSection.svelte';
  import SettingRow from './SettingRow.svelte';
  import SettingsSection from './SettingsSection.svelte';

  const T = TEXTS.settings;
  const live = liveSettings();
  let values = $state(live.values);
  let pending = $state<SettingKey[]>([]);
  let failed = $state<SettingKey[]>([]);
  let loaded = $state<'waiting' | 'ready' | 'failed'>('waiting');

  function refresh(): void {
    values = live.values;
    pending = SETTING_KEYS.filter((key) => live.isPending(key));
  }

  $effect(() => live.onUpdate(refresh));
  live.ready.then(
    () => {
      refresh();
      loaded = 'ready';
    },
    (error: unknown) => {
      loaded = 'failed';
      reportError(error);
    },
  );

  function change<Key extends SettingKey>(key: Key, value: Settings[Key]): void {
    failed = failed.filter((other) => other !== key);
    live.set(key, value).catch(() => {
      failed = [...failed, key];
    });
  }

  function reset(section: SectionName): void {
    const keys = sectionKeys(section);
    failed = failed.filter((key) => !keys.includes(key));
    live.resetSection(section).catch(() => {
      failed = [...failed, ...keys];
    });
  }

  const changed = (section: SectionName): boolean =>
    sectionKeys(section).some((key) => !Object.is(values[key], DEFAULT_SETTINGS[key]));

  /** Pozycje listy „Pozycje w menu” w kolejności wartości ustawienia. */
  const MENU_ITEMS = (['single', 'split'] as const).map((value) => ({ value, label: T.options.menuItems[value] }));

  /** Sekcje karty w kolejności z KONCEPCJI; identyfikator stoi w adresie po `#`. */
  const VIEWS = [
    { id: 'zgarnianie', label: T.sections.capture },
    { id: 'wyglad-i-dzwiek', label: T.sections.appearanceSound },
    { id: 'o-dodatku', label: T.sections.about },
  ] as const;
  type View = (typeof VIEWS)[number]['id'];

  const fromAddress = (): View => VIEWS.find((view) => `#${view.id}` === location.hash)?.id ?? VIEWS[0].id;
  let current = $state<View>(fromAddress());

  function select(view: View): void {
    current = view;
    history.replaceState(null, '', `#${view}`);
  }
</script>

<svelte:window
  onhashchange={() => {
    current = fromAddress();
  }}
/>

<svelte:head>
  <title>{T.title}</title>
</svelte:head>

<main class="page">
  <header class="masthead" data-os="naglowek">
    <h1>{T.title}</h1>
  </header>
  {#if loaded === 'ready'}
    <div class="sections">
      <div class="switcher" data-os="sekcje">
        <ViewSwitcher views={VIEWS} {current} onselect={select} label={T.title} />
      </div>
      <div class="stack">
        {#key current}
          <div
            class="view"
            role="tabpanel"
            id={`${current}-panel`}
            aria-labelledby={`${current}-tab`}
            in:fade={{ duration: durationMs('--dur-in') }}
            out:fade={{ duration: durationMs('--dur-out') }}
          >
            {#if current === 'zgarnianie'}
              {@render capture()}
            {:else if current === 'wyglad-i-dzwiek'}
              {@render appearance()}
            {:else}
              <AboutSection />
            {/if}
          </div>
        {/key}
      </div>
    </div>
  {:else if loaded === 'failed'}
    <p class="problem" role="alert">{T.readFailed}</p>
  {/if}
</main>

{#snippet capture()}
  <SettingsSection
    id="zgarnianie"
    title={T.sections.capture}
    changed={changed('capture')}
    onreset={() => {
      reset('capture');
    }}
  >
    <SettingRow
      id="paused"
      label={T.options.paused.label}
      description={T.options.paused.description}
      value={values.paused ? TEXTS.status.paused : TEXTS.status.ok}
      pending={pending.includes('paused')}
      failed={failed.includes('paused')}
    >
      {#snippet control({ descriptionId }: { descriptionId: string })}
        <Button
          aria-describedby={descriptionId}
          onclick={() => {
            change('paused', !values.paused);
          }}
        >
          <!-- Oba napisy leżą w jednym miejscu, więc przycisk ma stałą szerokość i nie ucieka spod kursora. -->
          <span class="swap">
            <span class={{ shown: !values.paused }} aria-hidden={values.paused}>{TEXTS.menus.pause}</span>
            <span class={{ shown: values.paused }} aria-hidden={!values.paused}>{TEXTS.menus.resume}</span>
          </span>
        </Button>
      {/snippet}
    </SettingRow>
    <SettingRow
      id="menuItems"
      label={T.options.menuItems.label}
      description={T.options.menuItems.description}
      pending={pending.includes('menuItems')}
      failed={failed.includes('menuItems')}
    >
      {#snippet control({ labelId, descriptionId }: { labelId: string; descriptionId: string })}
        <Select
          value={values.menuItems}
          options={MENU_ITEMS}
          aria-labelledby={labelId}
          aria-describedby={descriptionId}
          onchange={(value: Settings['menuItems']) => {
            change('menuItems', value);
          }}
        />
      {/snippet}
    </SettingRow>
  </SettingsSection>
{/snippet}

{#snippet appearance()}
  <SettingsSection
    id="wyglad-i-dzwiek"
    title={T.sections.appearanceSound}
    changed={changed('appearanceSound')}
    onreset={() => {
      reset('appearanceSound');
    }}
  >
    <SettingRow
      id="reduceMotion"
      label={T.options.reduceMotion.label}
      description={T.options.reduceMotion.description}
      note={prefersReducedMotion.current ? T.systemReducedMotion : undefined}
      value={values.reduceMotion ? T.on : T.off}
      pending={pending.includes('reduceMotion')}
      failed={failed.includes('reduceMotion')}
    >
      {#snippet control({ labelId, descriptionId }: { labelId: string; descriptionId: string })}
        <Switch
          checked={values.reduceMotion}
          aria-labelledby={labelId}
          aria-describedby={descriptionId}
          onchange={(checked: boolean) => {
            change('reduceMotion', checked);
          }}
        />
      {/snippet}
    </SettingRow>
  </SettingsSection>
{/snippet}

<style>
  :global(body) {
    background: var(--color-bg);
  }

  .page {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-8);
    min-height: 100vh;
    padding: var(--space-12) var(--space-6);
  }

  .masthead,
  .sections,
  .problem {
    width: 100%;
    max-width: 720px;
  }

  .masthead {
    display: flex;
    justify-content: center;
  }

  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--text-display);
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: var(--leading-tight);
  }

  .sections {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    animation: yoink-enter var(--dur-in) var(--ease-in) both;
  }

  .switcher {
    display: flex;
    justify-content: center;
  }

  /* Sekcja wychodząca i wchodząca leżą w tym samym miejscu, więc przenikanie niczego nie przesuwa. */
  .stack {
    display: grid;
  }

  .view {
    grid-area: 1 / 1;
  }

  .swap {
    display: inline-grid;
  }

  .swap > * {
    grid-area: 1 / 1;
    opacity: 0;
    transition: opacity var(--dur-out) var(--ease-out);
  }

  .swap > .shown {
    opacity: 1;
    transition-duration: var(--dur-in);
  }

  .problem {
    margin: 0;
    padding: var(--space-6);
    border-radius: var(--radius-lg);
    background: var(--color-surface-solid);
    color: var(--color-accent-text);
    animation: yoink-enter var(--dur-in) var(--ease-in) both;
  }
</style>
