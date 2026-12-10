// Fragment negatywny: teksty wpisane na sztywno w kodzie poza src/i18n/ (PL-01).
export const STATUS = 'Zgarnięto';

export function label(element: HTMLElement, count: number): object {
  element.textContent = 'Gotowe';
  element.title = `${String(count)} wycinków`;
  return { id: 'capture', title: 'Zgarnij', contexts: ['selection'] };
}
