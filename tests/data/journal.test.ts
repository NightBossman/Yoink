// Testy dziennika: wpis ma dokładnie pola z FM-06, bez treści, tytułu i adresu podstrony, a po usunięciu wycinka jego
// treść znika z całej bazy (DN-04, DN-12); dziennik tylko przybywa, a wpis o zajętym identyfikatorze cofa fakt.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createConnection, type Connection, type YoinkDatabase } from '@/data/connection';
import { journalEntry } from '@/data/journal';
import { capture, deleteSnippet, toSnippet } from '@/data/snippets';
import { installFakeClock, restoreSystemClock } from '../support/clock';
import { dumpDatabase, sampleId, sampleSnippet, useFreshIndexedDb } from '../support/database';
import { installIdQueue, queueIds, restoreRandomIds } from '../support/ids';

useFreshIndexedDb();

let connection: Connection;
let db: YoinkDatabase;

beforeEach(async () => {
  installFakeClock('2026-12-10T14:05:00+01:00', 'Europe/Warsaw');
  installIdQueue();
  connection = createConnection();
  db = await connection.open();
});

afterEach(() => {
  connection.close();
  restoreRandomIds();
  restoreSystemClock();
});

describe('journalEntry', () => {
  it('ma pola z FM-06 w kolejności z kopii i dzień według granicy dnia', () => {
    queueIds(sampleId(1001));
    const snippet = sampleSnippet(1);

    const entry = journalEntry('delete', snippet, { at: '2026-12-07T01:30:00+01:00', timeZone: 'Europe/Warsaw' }, 4);

    expect(Object.keys(entry)).toEqual([
      'id',
      'type',
      'at',
      'timeZone',
      'day',
      'snippetId',
      'site',
      'siteFamily',
      'kind',
      'lang',
      'charCount',
    ]);
    expect(entry).toMatchObject({ id: sampleId(1001), type: 'delete', day: '2026-12-06', snippetId: snippet.id });
  });
});

describe('dziennik w bazie', () => {
  it('po usunięciu wycinka nie ma w bazie jego treści, kontekstu, notatki, tytułu ani adresu', async () => {
    const secret = sampleSnippet(1, {
      markdown: 'Tajna *treść* wycinka',
      plainText: 'Tajna treść wycinka',
      toggleKey: 'Tajna treść wycinka',
      context: 'Tajny kontekst słówka',
      pageUrl: 'https://pl.wikipedia.org/wiki/Tajny_adres',
      pageTitle: 'Tajny tytuł podstrony',
      textFragmentUrl: 'https://pl.wikipedia.org/wiki/Tajny_adres#:~:text=Tajna',
      note: 'Tajna notatka',
      savedAt: '2026-12-10T14:05:00+01:00',
    });
    queueIds(sampleId(1), sampleId(1001), sampleId(2001));
    await capture(db, toSnippet(secret), 0);

    await deleteSnippet(db, sampleId(1), 0);

    const stored = JSON.stringify(await dumpDatabase());
    expect(stored).not.toMatch(/Tajn/u);
    expect(stored).toContain('pl.wikipedia.org');
  });

  it('nie dopisuje wpisu o identyfikatorze, który już jest, i nie liczy faktu drugi raz', async () => {
    queueIds(sampleId(1), sampleId(1001), sampleId(1001));
    await capture(db, toSnippet(sampleSnippet(1, { savedAt: '2026-12-10T14:05:00+01:00' })), 0);

    await expect(deleteSnippet(db, sampleId(1), 0)).rejects.toMatchObject({
      problem: { errorName: 'ConstraintError' },
    });

    expect(await db.getAllKeys('snippets')).toEqual([sampleId(1)]);
    expect(await db.getAllKeys('journal')).toEqual([sampleId(1001)]);
    expect(await db.get('meta', 'allTime')).toMatchObject({ captures: 1, deletes: 0 });
  });
});
