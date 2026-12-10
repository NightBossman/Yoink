// Żywa kopia ustawień jednej części dodatku (tło, strona dodatku, skrypt na stronie): wartości ze storage odświeżane
// przy każdej zmianie z dowolnego miejsca, ze zdarzeniem `settingChanged` po zmianie potwierdzonej (DN-10, ZDARZENIA).
// Zapis pokazuje nową wartość od razu jako oczekującą, a za potwierdzoną uznaje ją dopiero po odpowiedzi storage.
import { now, type Timestamp } from '@/time';
import { DEFAULT_SETTINGS, type SettingKey, type Settings, type SettingsSection } from './defaults';
import { readSettings, sectionDefaults, watchSettings, writeSettings } from './storage';

/** Zdarzenie dodatku: zmiana ustawienia zapisana w storage dotarła do tej części dodatku (ZDARZENIA). */
export interface SettingChangedEvent {
  readonly kind: 'settingChanged';
  readonly at: Timestamp;
  readonly key: SettingKey;
}

/** Zapis w toku: wartość pokazywana od razu, do chwili gdy storage potwierdzi dokładnie ją. */
interface PendingWrite {
  value: unknown;
}

/** Woła każdego słuchacza; wyjątek jednego trafia do konsoli i nie zatrzymuje pozostałych (ZDARZENIA). */
function deliver<Argument>(listeners: ReadonlySet<(argument: Argument) => void>, argument: Argument): void {
  for (const listener of [...listeners]) {
    try {
      listener(argument);
    } catch (error) {
      reportError(error);
    }
  }
}

/** Ustawienia jednej części dodatku: potwierdzone ze storage i oczekujące na potwierdzenie zapisu. */
export class LiveSettings {
  /** Pierwszy odczyt ze storage; do jego końca wartości są domyślne, więc interfejs czeka na `ready`. */
  readonly ready: Promise<void>;
  #confirmed: Settings = { ...DEFAULT_SETTINGS };
  #loaded = false;
  readonly #changedBeforeLoad = new Set<SettingKey>();
  readonly #pending = new Map<SettingKey, PendingWrite>();
  readonly #changeListeners = new Set<(event: SettingChangedEvent) => void>();
  readonly #updateListeners = new Set<() => void>();
  readonly #stopWatching: () => void;

  /** Nasłuch storage rusza od razu, synchronicznie, więc w tle łapie zmianę, która je obudziła (RZ-03). */
  constructor() {
    this.#stopWatching = watchSettings((changes) => {
      this.#confirm(changes);
    });
    this.ready = readSettings().then(({ settings }) => {
      this.#load(settings);
    });
  }

  /** Wartości do pokazania: potwierdzone, z nałożonymi zapisami w toku. */
  get values(): Settings {
    const values = { ...this.#confirmed };
    for (const [key, pending] of this.#pending) Object.assign(values, { [key]: pending.value });
    return values;
  }

  /** Wartości potwierdzone przez storage; według nich działa dodatek. */
  get confirmed(): Settings {
    return { ...this.#confirmed };
  }

  /** Czy ustawienie czeka na potwierdzenie zapisu. */
  isPending(key: SettingKey): boolean {
    return this.#pending.has(key);
  }

  /** Zmienia ustawienie: nowa wartość jest widoczna od razu, a obietnica spełnia się po zapisie w storage. */
  set<Key extends SettingKey>(key: Key, value: Settings[Key]): Promise<void> {
    return this.#write({ [key]: value });
  }

  /** „Przywróć domyślne”: wartości domyślne dla ustawień jednej sekcji, bez ruszania pozostałych (DN-10). */
  resetSection(section: SettingsSection): Promise<void> {
    return this.#write(sectionDefaults(section));
  }

  /** Słuchacz zdarzenia `settingChanged`; zwraca funkcję, która go odłącza. */
  onSettingChanged(listener: (event: SettingChangedEvent) => void): () => void {
    this.#changeListeners.add(listener);
    return () => this.#changeListeners.delete(listener);
  }

  /** Słuchacz każdej zmiany `values` i zapisów w toku, do odświeżania interfejsu; zwraca funkcję odłączającą. */
  onUpdate(listener: () => void): () => void {
    this.#updateListeners.add(listener);
    return () => this.#updateListeners.delete(listener);
  }

  /** Kończy nasłuch storage i odłącza słuchaczy. */
  close(): void {
    this.#stopWatching();
    this.#changeListeners.clear();
    this.#updateListeners.clear();
  }

  #load(settings: Settings): void {
    for (const key of Object.keys(settings) as SettingKey[]) {
      if (!this.#changedBeforeLoad.has(key)) Object.assign(this.#confirmed, { [key]: settings[key] });
      this.#settle(key);
    }
    this.#loaded = true;
    deliver(this.#updateListeners, undefined);
  }

  #confirm(changes: Partial<Settings>): void {
    const changed: SettingKey[] = [];
    for (const [key, value] of Object.entries(changes) as [SettingKey, unknown][]) {
      if (!this.#loaded) this.#changedBeforeLoad.add(key);
      if (!Object.is(this.#confirmed[key], value)) {
        Object.assign(this.#confirmed, { [key]: value });
        changed.push(key);
      }
      // Inna wartość to zmiana z innego miejsca albo nasz starszy zapis; nasz zapis i tak przyjdzie po niej.
      this.#settle(key);
    }
    const { at } = now();
    for (const key of changed) {
      const event: SettingChangedEvent = { kind: 'settingChanged', at, key };
      deliver(this.#changeListeners, event);
    }
    deliver(this.#updateListeners, undefined);
  }

  async #write(patch: Partial<Settings>): Promise<void> {
    const writes = (Object.entries(patch) as [SettingKey, unknown][]).map(([key, value]) => {
      const pending: PendingWrite = { value };
      this.#pending.set(key, pending);
      return { key, pending };
    });
    deliver(this.#updateListeners, undefined);
    try {
      await writeSettings(patch);
    } catch (error) {
      for (const { key, pending } of writes) if (this.#pending.get(key) === pending) this.#pending.delete(key);
      deliver(this.#updateListeners, undefined);
      throw error;
    }
    // Storage nie musi zgłaszać zmiany, gdy zapisana wartość już tam była; wtedy potwierdza ją sama odpowiedź.
    for (const { key } of writes) this.#settle(key);
    deliver(this.#updateListeners, undefined);
  }

  /** Kończy zapis w toku, gdy potwierdzona wartość jest już dokładnie tą zapisywaną. */
  #settle(key: SettingKey): void {
    const pending = this.#pending.get(key);
    if (pending !== undefined && Object.is(pending.value, this.#confirmed[key])) this.#pending.delete(key);
  }
}

// Jedna kopia na kontekst JavaScriptu, także gdy moduł trafi do dwóch paczek skryptów na tej samej stronie.
const LIVE_SETTINGS: unique symbol = Symbol.for('yoink.liveSettings');

/** Żywa kopia ustawień tej części dodatku, tworzona przy pierwszym użyciu. */
export function liveSettings(): LiveSettings {
  const realm = globalThis as typeof globalThis & { [LIVE_SETTINGS]?: LiveSettings };
  realm[LIVE_SETTINGS] ??= new LiveSettings();
  return realm[LIVE_SETTINGS];
}
