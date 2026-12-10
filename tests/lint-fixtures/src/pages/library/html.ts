// Fragment negatywny: surowy HTML i wykonywanie tekstu jako kodu poza bezpiecznym rendererem Markdowna (AGENTS).
export function show(element: HTMLElement, html: string): string {
  element.innerHTML = html;
  element.insertAdjacentHTML('beforeend', html);
  document.write(html);
  document.createRange().createContextualFragment(html);
  eval(html);
  new Function(html)();
  return element.outerHTML;
}
