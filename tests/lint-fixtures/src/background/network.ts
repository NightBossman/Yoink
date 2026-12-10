// Fragment negatywny: sieć i kod z internetu w kodzie dodatku (DN-12, AGENTS).
export * from 'https://example.test/kod.js';

export async function send(url: string): Promise<void> {
  await fetch(url);
  await window.fetch(url);
  navigator.sendBeacon(url);
  new XMLHttpRequest().open('GET', url);
  new WebSocket(url).close();
  new EventSource(url).close();
  await import('https://example.test/kod.js');
}
