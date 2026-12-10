// Fragment negatywny: własna pętla klatek poza harmonogramem animacji (AGENTS, WD-05).
export function loop(step: () => void): void {
  const id = requestAnimationFrame(step);
  cancelAnimationFrame(id);
  window.requestAnimationFrame(step);
}
