// Odtwarza fakty z generatora przez warstwę danych: każde zgarnięcie, usunięcie i przywrócenie w jego chwili i strefie,
// z identyfikatorami z generatora, więc baza dostaje te same rekordy, a podsumowania liczą się przyrostowo (DN-05).
// Po odtworzeniu w testach działa znowu zegar systemu i losowe identyfikatory.
import type { YoinkDatabase } from '@/data/connection';
import { capture, deleteSnippet, restoreSnippet, toSnippet } from '@/data/snippets';
import { installFakeClock, restoreSystemClock } from '../clock';
import { installIdQueue, queueIds, restoreRandomIds } from '../ids';
import type { GeneratedFact } from './index';

/** Zapisuje fakty po kolei funkcjami warstwy danych, z granicą dnia `dayStartHour`. */
export async function replayFacts(
  db: YoinkDatabase,
  facts: readonly GeneratedFact[],
  dayStartHour: number,
): Promise<void> {
  const clock = installFakeClock('2026-01-01T00:00:00+01:00', 'Europe/Warsaw');
  installIdQueue();
  try {
    for (const { entry, snippet } of facts) {
      clock.set(entry.at);
      clock.setTimeZone(entry.timeZone);
      if (entry.type === 'capture') {
        queueIds(snippet.id, entry.id);
        await capture(db, toSnippet(snippet), dayStartHour);
      } else if (entry.type === 'delete') {
        queueIds(entry.id);
        await deleteSnippet(db, snippet.id, dayStartHour);
      } else {
        queueIds(entry.id);
        await restoreSnippet(db, toSnippet(snippet), dayStartHour);
      }
    }
  } finally {
    restoreRandomIds();
    restoreSystemClock();
  }
}
