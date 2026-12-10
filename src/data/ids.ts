// Identyfikatory wycinków i wpisów dziennika: UUID z `crypto.randomUUID()`, a w testach źródło podstawione, żeby wynik
// był powtarzalny (TE-06). Poza tym plikiem nic w dodatku nie losuje identyfikatorów (D-0048). Zasady: DN-03, DN-04.

/** Źródło kolejnych identyfikatorów. */
type IdSource = () => string;

const randomIds: IdSource = () => crypto.randomUUID();

let source = randomIds;

/** Nowy identyfikator wycinka albo wpisu dziennika. */
export function newId(): string {
  return source();
}

/** Podstawia źródło identyfikatorów, a `null` przywraca losowe; używa tego wyłącznie tests/support/ids.ts. */
export function setIdSource(replacement: IdSource | null): void {
  source = replacement ?? randomIds;
}
