// Testy długości wycinka w grafemach: emoji z modyfikatorem i rodzina emoji to jeden znak, a polska litera
// w obu postaciach Unicode liczy się tak samo (FM-01, HAK-065).
import { describe, expect, it } from 'vitest';
import { charCount } from '@/catalog/charCount';

const ZWJ = String.fromCodePoint(0x200d);
const NBSP = String.fromCodePoint(0xa0);

describe('charCount', () => {
  it('liczy znaki tak, jak widzi je człowiek', () => {
    expect(charCount('')).toBe(0);
    expect(charCount('palimpsest')).toBe(10);
    expect(charCount(`👍${String.fromCodePoint(0x1f3fd)}`)).toBe(1);
    expect(charCount(`👨${ZWJ}👩${ZWJ}👧${ZWJ}👦`)).toBe(1);
    expect(charCount(`300${NBSP}km`)).toBe(6);
    expect(charCount('Akapit.\n\nDrugi akapit.')).toBe(22);
    expect(charCount('a\r\nb')).toBe(3);
    expect(charCount('שלום')).toBe(4);
  });

  it('daje tę samą długość dla polskich liter złożonych i rozłożonych', () => {
    const composed = 'zażółć gęślą jaźń'.normalize('NFC');
    const decomposed = composed.normalize('NFD');

    expect(decomposed).not.toBe(composed);
    expect(decomposed.length).toBeGreaterThan(composed.length);
    expect(charCount(decomposed)).toBe(17);
    expect(charCount(composed)).toBe(17);
  });
});
