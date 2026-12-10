// Podstawiane identyfikatory w testach: kolejka identyfikatorów podanych z góry zamiast losowych, żeby zapis przez
// warstwę danych dał rekordy znane testowi (TE-06). Jedyne miejsce testów, które podstawia źródło identyfikatorów.
import { setIdSource } from '@/data/ids';

const queue: string[] = [];

/** Podstawia kolejkę identyfikatorów; pobranie z pustej kolejki to błąd testu, a nie losowy identyfikator. */
export function installIdQueue(): void {
  queue.length = 0;
  setIdSource(() => {
    const id = queue.shift();
    if (id === undefined) throw new Error('Kolejka identyfikatorów testu jest pusta');
    return id;
  });
}

/** Dokłada identyfikatory na koniec kolejki, w kolejności, w jakiej warstwa danych je pobierze. */
export function queueIds(...ids: string[]): void {
  queue.push(...ids);
}

/** Przywraca losowe identyfikatory. */
export function restoreRandomIds(): void {
  queue.length = 0;
  setIdSource(null);
}
