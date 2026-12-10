// Fragment negatywny: pobieranie pliku poza modułami eksportu i kopii.
export async function save(url: string): Promise<number> {
  return browser.downloads.download({ url });
}
