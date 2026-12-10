// Odczyt i zapis rekordów magazynu `meta` z typem zależnym od klucza: suma „Od początku” i stan przebudowy.
// Zasady: DN-02, DN-05.
import type { MetaRecords } from './schema';

/** Klucz rekordu w `meta`. */
type MetaKey = keyof MetaRecords;

/** Magazyn `meta` w transakcji tylko do odczytu albo do zapisu. */
interface MetaReader {
  get(key: MetaKey): Promise<unknown>;
}

/** Magazyn `meta` w transakcji do zapisu. */
export interface MetaWriter extends MetaReader {
  put(value: MetaRecords[MetaKey], key: MetaKey): Promise<unknown>;
  delete(key: MetaKey): Promise<void>;
}

/** Rekord `meta` o podanym kluczu albo `undefined`, gdy go nie ma. */
export async function readMeta<Key extends MetaKey>(
  store: MetaReader,
  key: Key,
): Promise<MetaRecords[Key] | undefined> {
  return (await store.get(key)) as MetaRecords[Key] | undefined;
}

/** Zapisuje rekord `meta` pod podanym kluczem. */
export async function writeMeta<Key extends MetaKey>(
  store: MetaWriter,
  key: Key,
  value: MetaRecords[Key],
): Promise<void> {
  await store.put(value, key);
}

/** Usuwa rekord `meta` o podanym kluczu. */
export async function deleteMeta(store: MetaWriter, key: MetaKey): Promise<void> {
  await store.delete(key);
}
