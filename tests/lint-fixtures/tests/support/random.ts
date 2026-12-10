// Fragment negatywny: losowanie w narzędziach testów poza generatorem danych testowych (TE-06).
export const shuffle = (items: string[]): string[] => items.toSorted(() => Math.random() - 0.5);
