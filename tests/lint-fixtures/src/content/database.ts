// Fragment negatywny: warstwa danych w skrypcie na stronie; typy są dozwolone (RZ-03, HAK-047).
import { createConnection } from '@/data/connection';
import type { SnippetRecord } from '@/data/schema';

export const connection = createConnection();
export const later = import('../data/transaction');
export type Record = SnippetRecord;
