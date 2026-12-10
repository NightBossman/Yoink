// Testy pomocnika transakcji: wynik po zatwierdzeniu, cofnięcie całości przy każdym błędzie, brak miejsca jako problem
// i czekanie na coś spoza bazy w środku transakcji wykryte jako błąd (DN-06, DN-07, HAK-048, HAK-049).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createConnection, type Connection, type YoinkDatabase } from '@/data/connection';
import { inTransaction } from '@/data/transaction';
import { sampleJournalEntry, sampleSnippet, useFreshIndexedDb } from '../support/database';

useFreshIndexedDb();

let connection: Connection;
let db: YoinkDatabase;

beforeEach(async () => {
  connection = createConnection();
  db = await connection.open();
});

afterEach(() => {
  connection.close();
});

const outsideTheDatabase = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('inTransaction', () => {
  it('zapisuje do kilku magazynów naraz i zwraca wynik pracy dopiero po zatwierdzeniu', async () => {
    const snippet = sampleSnippet(1);

    const result = await inTransaction(db, ['snippets', 'journal'], 'readwrite', async (tx) => {
      await tx.objectStore('snippets').put(snippet);
      await tx.objectStore('journal').put(sampleJournalEntry(1, snippet));
      return snippet.id;
    });

    expect(result).toBe(snippet.id);
    expect(await db.get('snippets', snippet.id)).toEqual(snippet);
    expect(await db.count('journal')).toBe(1);
    expect(await inTransaction(db, ['snippets'], 'readonly', (tx) => tx.store.getAllKeys())).toEqual([snippet.id]);
  });

  it('wyjątek pracy cofa wszystkie wcześniejsze zapisy i daje operationFailed', async () => {
    const failing = inTransaction(db, ['snippets', 'journal'], 'readwrite', async (tx) => {
      await tx.objectStore('snippets').put(sampleSnippet(1));
      throw new TypeError('błąd testowy');
    });

    await expect(failing).rejects.toMatchObject({
      name: 'DataError',
      problem: { kind: 'operationFailed', errorName: 'TypeError' },
    });
    expect(await db.count('snippets')).toBe(0);
  });

  it('błąd żądania w połowie cofa zapisy sprzed niego', async () => {
    await db.put('snippets', sampleSnippet(2));

    const failing = inTransaction(db, ['snippets'], 'readwrite', async (tx) => {
      await tx.store.put(sampleSnippet(1));
      await tx.store.add(sampleSnippet(2));
    });

    await expect(failing).rejects.toMatchObject({ problem: { kind: 'operationFailed', errorName: 'ConstraintError' } });
    expect(await db.getAllKeys('snippets')).toEqual([sampleSnippet(2).id]);
  });

  it('brak miejsca cofa całą transakcję i daje stan diskFull', async () => {
    const failing = inTransaction(db, ['snippets'], 'readwrite', async (tx) => {
      await tx.store.put(sampleSnippet(1));
      throw new DOMException('brak miejsca w teście', 'QuotaExceededError');
    });

    await expect(failing).rejects.toMatchObject({ problem: { kind: 'diskFull', errorName: 'QuotaExceededError' } });
    expect(await db.count('snippets')).toBe(0);
  });

  it('żądanie po czekaniu na coś spoza bazy daje transactionInactive', async () => {
    const failing = inTransaction(db, ['snippets'], 'readwrite', async (tx) => {
      await tx.store.put(sampleSnippet(1));
      await outsideTheDatabase();
      await tx.store.put(sampleSnippet(2));
    });

    await expect(failing).rejects.toMatchObject({ problem: { kind: 'transactionInactive' } });
  });

  it('praca, która skończyła się po zatwierdzeniu transakcji, daje transactionInactive zamiast sukcesu', async () => {
    const finishedLate = inTransaction(db, ['snippets'], 'readwrite', async (tx) => {
      await tx.store.put(sampleSnippet(1));
      // Odczyt przez `db`, a nie `tx`, to osobna transakcja, która rusza dopiero po zatwierdzeniu tej (WAR-062).
      await db.get('snippets', sampleSnippet(1).id);
      return 'za późno';
    });

    await expect(finishedLate).rejects.toMatchObject({ problem: { kind: 'transactionInactive', errorName: null } });
  });

  it('zamknięta baza daje stan databaseUnavailable', async () => {
    db.close();

    await expect(inTransaction(db, ['snippets'], 'readonly', (tx) => tx.store.count())).rejects.toMatchObject({
      problem: { kind: 'databaseUnavailable', errorName: 'InvalidStateError' },
    });
  });
});
