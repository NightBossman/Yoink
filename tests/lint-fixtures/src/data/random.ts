// Fragment negatywny: losowanie poza generatorem identyfikatorów i generatorem danych testowych (TE-06).
const { random } = Math;

export const pick = (): number => Math.random() + random();
