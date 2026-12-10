// Losowanie z ziarnem dla generatora danych testowych: algorytm SFC32 na liczbach 32-bitowych daje ten sam ciąg dla
// tego samego ziarna na każdym komputerze, więc skala testowa jest zawsze identyczna co do wycinka (TE-06).

/** Źródło liczb losowych z ziarnem. */
export interface Random {
  /** Liczba z przedziału [0, 1). */
  next(): number;
  /** Liczba całkowita z przedziału [min, max]. */
  int(min: number, max: number): number;
  /** Prawda z prawdopodobieństwem `probability`. */
  chance(probability: number): boolean;
  /** Losowy element niepustej listy. */
  pick<Item>(items: readonly Item[]): Item;
  /** Identyfikator w kształcie UUID w wersji 4, jak z `crypto.randomUUID()`. */
  uuid(): string;
}

const UINT32 = 2 ** 32;
const WARM_UP_ROUNDS = 15;

/** Tworzy źródło liczb losowych z ziarnem `seed`. */
export function createRandom(seed: number): Random {
  let a = 0x9e3779b9;
  let b = 0x243f6a88;
  let c = 0xb7e15162;
  let d = seed | 0;
  const nextUint32 = (): number => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < WARM_UP_ROUNDS; i += 1) nextUint32();

  const next = (): number => nextUint32() / UINT32;
  const hex = (): string => nextUint32().toString(16).padStart(8, '0');
  return {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    chance: (probability) => next() < probability,
    pick: (items) => {
      const item = items[Math.floor(next() * items.length)];
      if (item === undefined) throw new RangeError('Losowanie z pustej listy');
      return item;
    },
    uuid: () => {
      const digits = hex() + hex() + hex() + hex();
      const variant = '89ab'.charAt(nextUint32() % 4);
      return `${digits.slice(0, 8)}-${digits.slice(8, 12)}-4${digits.slice(13, 16)}-${variant}${digits.slice(17, 20)}-${digits.slice(20)}`;
    },
  };
}
