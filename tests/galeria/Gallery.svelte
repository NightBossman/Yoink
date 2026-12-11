<!-- @component Galeria wspólnych komponentów Yoinka do testów stron i zrzutów (WG-15): każdy komponent z WG-01 w swoich wariantach i stanach, z prawdziwą polską treścią, na pełnym tle jak karta ustawień. -->
<script lang="ts">
  import Archive from '@lucide/svelte/icons/archive';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
  import Button from '@/components/Button.svelte';
  import Select from '@/components/Select.svelte';
  import Slider from '@/components/Slider.svelte';
  import Switch from '@/components/Switch.svelte';
  import TextField from '@/components/TextField.svelte';

  type SoundSet = 'glass' | 'bubble' | 'wood';
  const SOUND_SETS = [
    { value: 'glass', label: 'Szkło' },
    { value: 'bubble', label: 'Bąbel' },
    { value: 'wood', label: 'Drewno' },
  ] as const satisfies readonly { value: SoundSet; label: string }[];

  let highlight = $state(true);
  let reduceMotion = $state(false);
  let soundSet = $state<SoundSet>('bubble');
  let volume = $state(30);
  let note = $state('');
  let presses = $state(0);
</script>

<main class="page">
  <h1>Galeria komponentów</h1>

  <section class="panel" aria-labelledby="przyciski">
    <h2 id="przyciski">Przyciski</h2>
    <div class="group" data-os="przyciski">
      <Button variant="primary" icon={Archive} onclick={() => (presses += 1)}>Otwórz magazyn</Button>
      <Button icon={SlidersHorizontal}>Ustawienia</Button>
    </div>
    <div class="group" data-os="przyciski-male">
      <Button variant="quiet" size="small" icon={RotateCcw}>Przywróć domyślne</Button>
      <Button size="small">Cofnij</Button>
      <Button disabled>Zrób kopię teraz</Button>
    </div>
    <p class="fine">Naciśnięcia przycisku głównego: <output>{presses}</output></p>
  </section>

  <section class="panel" aria-labelledby="przelaczniki">
    <h2 id="przelaczniki">Przełączniki</h2>
    <div class="row">
      <span id="podswietlanie">Podświetlanie na stronach</span>
      <Switch
        checked={highlight}
        aria-labelledby="podswietlanie"
        onchange={(checked: boolean) => (highlight = checked)}
      />
    </div>
    <div class="row">
      <span id="ruch">Ogranicz ruch</span>
      <Switch checked={reduceMotion} aria-labelledby="ruch" onchange={(checked: boolean) => (reduceMotion = checked)} />
    </div>
    <div class="row">
      <span id="niedostepny">Automatyczne kopie (niedostępne)</span>
      <Switch checked={false} disabled aria-labelledby="niedostepny" onchange={() => undefined} />
    </div>
  </section>

  <section class="panel" aria-labelledby="pola">
    <h2 id="pola">Lista wyboru, suwak i pole tekstowe</h2>
    <div class="row">
      <label for="charakter">Charakter dźwięków</label>
      <Select id="charakter" value={soundSet} options={SOUND_SETS} onchange={(value: SoundSet) => (soundSet = value)} />
    </div>
    <div class="row">
      <label for="glosnosc">Głośność: <output>{volume}</output></label>
      <Slider
        id="glosnosc"
        value={volume}
        min={0}
        max={100}
        oninput={(value: number) => (volume = value)}
        onchange={(value: number) => (volume = value)}
      />
    </div>
    <div class="row stacked">
      <label for="notatka">Notatka</label>
      <TextField
        id="notatka"
        value={note}
        placeholder="Dlaczego ten wycinek…"
        oninput={(value: string) => (note = value)}
      />
    </div>
  </section>
</main>

<style>
  :global(body) {
    background: var(--color-bg);
  }

  .page {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    max-width: 720px;
    margin: 0 auto;
    padding: var(--space-12) var(--space-6);
  }

  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--text-display);
    text-align: center;
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6);
    border-radius: var(--radius-lg);
    background: var(--color-surface-solid);
    box-shadow: var(--shadow-soft);
  }

  h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--text-heading);
  }

  .group {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-3);
  }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .stacked {
    flex-direction: column;
    align-items: stretch;
  }

  .fine {
    margin: 0;
    font-size: var(--text-fine);
    color: var(--color-text-fine);
  }
</style>
