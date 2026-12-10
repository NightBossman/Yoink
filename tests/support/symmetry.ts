// Pomiar symetrii bloków oznaczonych atrybutem data-os (WG-16): każdy rząd zawartości bloku, traktowany jako grupa,
// ma po obu stronach osi marginesy różne o mniej niż pół piksela urządzenia. Rzędem jest grupa dzieci, które leżą
// obok siebie (np. przyciski wyśrodkowane razem), albo linia tekstu, gdy blok ma tekst wprost w sobie.
import type { Page } from '@playwright/test';

/** Rząd bloku, którego marginesy po obu stronach osi się różnią; odstępy w pikselach CSS. */
export interface SymmetryIssue {
  block: string;
  row: number;
  leftGap: number;
  rightGap: number;
}

/** Mierzy wszystkie bloki data-os na stronie i zwraca rzędy, które nie trzymają osi. */
export function measureSymmetry(page: Page): Promise<SymmetryIssue[]> {
  return page.evaluate(collectIssues);
}

// Funkcja trafia do strony jako tekst (page.evaluate), więc wszystko, czego używa, jest w jej wnętrzu.
function collectIssues(): SymmetryIssue[] {
  type Box = { left: number; right: number; top: number; bottom: number };
  const toBox = (rect: DOMRect): Box => ({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom });
  const visible = (rect: DOMRect): boolean => rect.width > 0 && rect.height > 0;
  const issues: SymmetryIssue[] = [];

  for (const block of document.querySelectorAll<HTMLElement>('[data-os]')) {
    const rect = block.getBoundingClientRect();
    const style = getComputedStyle(block);
    const contentLeft = rect.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
    const contentRight = rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
    const hasText = [...block.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
    const range = document.createRange();
    range.selectNodeContents(block);
    const rects = hasText
      ? [...range.getClientRects()]
      : [...block.children].map((child) => child.getBoundingClientRect());

    const boxes = rects.filter(visible).map(toBox);
    const rows: Box[] = [];
    for (const box of boxes.sort((a, b) => a.top - b.top)) {
      const row = rows.at(-1);
      if (row && box.top < row.bottom - 0.5) {
        row.left = Math.min(row.left, box.left);
        row.right = Math.max(row.right, box.right);
        row.bottom = Math.max(row.bottom, box.bottom);
      } else rows.push(box);
    }

    rows.forEach((row, index) => {
      const leftGap = row.left - contentLeft;
      const rightGap = contentRight - row.right;
      if (Math.abs(leftGap - rightGap) * devicePixelRatio >= 0.5)
        issues.push({ block: block.dataset.os || block.tagName.toLowerCase(), row: index, leftGap, rightGap });
    });
  }
  return issues;
}
