// Jedyna lista zdarzeń Yoinka w kodzie: typ każdego zdarzenia i jego zasięg, czyli części dodatku, do których idzie.
// Tabele „Zdarzenia dodatku” i „Zdarzenia interfejsu” w docs/ZDARZENIA.md mają te same nazwy i pola ładunku, co
// sprawdza `npm run check:events`. Zdarzenie jest płaskie i bez treści wycinków (ZDARZENIA, DN-12).
import type { SettingKey } from '@/data/settings/defaults';
import type { RebuildReason } from '@/data/schema';
import type { Timestamp } from '@/time';

/** Strona dodatku, która może mieć tylko jedną kartę (RZ-09). */
export type SingleTabPage = 'settings';

/** Zdarzenie dodatku: pierwsza instalacja Yoinka, z wersją z manifestu. */
export interface AddonInstalledEvent {
  readonly kind: 'addonInstalled';
  readonly at: Timestamp;
  readonly version: string;
}

/** Zdarzenie dodatku: baza otwarta nowszą wersją Yoinka przeszła migrację, po zatwierdzeniu transakcji (DN-09). */
interface DatabaseMigratedEvent {
  readonly kind: 'databaseMigrated';
  readonly at: Timestamp;
  readonly fromVersion: number;
  readonly toVersion: number;
}

/** Zdarzenie dodatku: podsumowania dzienne policzone od nowa z dziennika, po ostatniej paczce przebudowy (DN-05). */
export interface SummariesRebuiltEvent {
  readonly kind: 'summariesRebuilt';
  readonly at: Timestamp;
  readonly reason: RebuildReason;
}

/** Zdarzenie dodatku: potwierdzona wartość ustawienia zmieniła się w żywej kopii ustawień tej części (DN-10). */
export interface SettingChangedEvent {
  readonly kind: 'settingChanged';
  readonly at: Timestamp;
  readonly key: SettingKey;
}

/** Zdarzenie interfejsu: otworzyła się karta strony dodatku; `instance` to jej jednorazowy identyfikator. */
export interface AddonPageOpenedEvent {
  readonly kind: 'addonPageOpened';
  readonly page: SingleTabPage;
  readonly instance: string;
}

/** Zdarzenie interfejsu: karta otwarta wcześniej przełączyła na siebie w odpowiedzi na kartę `instance`. */
interface AddonPageFocusedEvent {
  readonly kind: 'addonPageFocused';
  readonly page: SingleTabPage;
  readonly instance: string;
}

/** Każde zdarzenie Yoinka. */
export type YoinkEvent =
  | AddonInstalledEvent
  | DatabaseMigratedEvent
  | SummariesRebuiltEvent
  | SettingChangedEvent
  | AddonPageOpenedEvent
  | AddonPageFocusedEvent;

/** Nazwa zdarzenia w kodzie. */
export type EventKind = YoinkEvent['kind'];

/** Zdarzenie o podanej nazwie. */
export type EventOf<Kind extends EventKind> = Extract<YoinkEvent, { kind: Kind }>;

/**
 * Zasięg zdarzenia: `local` zostaje w części, która je opublikowała, `pages` idzie do pozostałych stron dodatku
 * bez budzenia tła, a `addon` do tła i wszystkich otwartych stron dodatku (D-0063).
 */
export type EventReach = 'local' | 'pages' | 'addon';

/** Zasięg każdego zdarzenia; `settingChanged` każda część dostaje sama od storage (D-0055). */
export const EVENT_REACH: Readonly<Record<EventKind, EventReach>> = {
  addonInstalled: 'addon',
  databaseMigrated: 'addon',
  summariesRebuilt: 'addon',
  settingChanged: 'local',
  addonPageOpened: 'pages',
  addonPageFocused: 'pages',
};
