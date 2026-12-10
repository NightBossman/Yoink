// Hak przed commitem działa w każdym klonie: ma bit wykonywalności w repo (WAR-013), jest skryptem POSIX sh
// wyłącznie ze znaków ASCII i uruchamia strażnika w trybie --staged (GT-08).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const HOOK = '.githooks/pre-commit';

describe('hak przed commitem', () => {
  it('ma w repo bit wykonywalności', () => {
    expect(execFileSync('git', ['ls-files', '-s', HOOK], { encoding: 'utf8' })).toMatch(/^100755 /);
  });

  it('jest skryptem sh z samych znaków ASCII i uruchamia strażnika na indeksie', () => {
    const text = readFileSync(HOOK, 'utf8');
    expect(text.startsWith('#!/bin/sh\n')).toBe(true);
    expect(text).not.toMatch(/[^\t\n\x20-\x7E]/);
    expect(text).toContain('node scripts/repo-guard.mjs --staged');
  });
});
