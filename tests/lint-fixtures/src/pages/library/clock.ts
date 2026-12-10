// Fragment negatywny: odczyt zegara poza modułem czasu (AGENTS, DN-11); typ Date i znacznik pomiaru są dozwolone.
export function stamp(previous: Date): number {
  performance.mark('yoink-start');
  const now = Date.now();
  const created = new Date();
  const precise = performance.now();
  const viaWindow = window.Date.now();
  return now + created.getTime() + precise + viaWindow + previous.getTime();
}
