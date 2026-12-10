// Testy zamiany wyjątków na problemy z danymi: rodzaje dla braku miejsca i nieaktywnej transakcji, nazwa błędu bez
// komunikatu (DN-12) i opis z tekstów interfejsu.
import { describe, expect, it } from 'vitest';
import { DataError, describeDataProblem, toDataError } from '@/data/problems';
import { TEXTS } from '@/i18n/texts';

describe('toDataError', () => {
  it.each([
    [new DOMException('', 'QuotaExceededError'), 'diskFull', 'QuotaExceededError'],
    [new DOMException('', 'TransactionInactiveError'), 'transactionInactive', 'TransactionInactiveError'],
    [new DOMException('', 'ConstraintError'), 'operationFailed', 'ConstraintError'],
    [new RangeError('test'), 'operationFailed', 'RangeError'],
    ['napis zamiast błędu', 'operationFailed', null],
  ])('%s daje problem %s', (error, kind, errorName) => {
    const result = toDataError(error, 'operationFailed');

    expect(result).toBeInstanceOf(DataError);
    expect(result.problem).toEqual({ kind, errorName });
    expect(result.cause).toBe(error);
  });

  it('przepuszcza DataError bez zmian i nie wkłada do komunikatu treści błędu', () => {
    const original = toDataError(
      new DOMException('treść, której nie wolno pokazać', 'UnknownError'),
      'databaseUnavailable',
    );

    expect(toDataError(original, 'operationFailed')).toBe(original);
    expect(original.message).toBe('databaseUnavailable (UnknownError)');
  });
});

describe('describeDataProblem', () => {
  it('bierze opis z tekstów interfejsu', () => {
    expect(describeDataProblem({ kind: 'diskFull', errorName: 'QuotaExceededError' })).toBe(
      TEXTS.dataProblems.diskFull,
    );
  });
});
