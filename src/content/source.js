/**
 * Reads the raw bytes of a local file through the service worker and decodes them as UTF-8,
 * so the result never depends on the browser's encoding guess. Returns null when unavailable.
 */
export async function readSource(url) {
  if (!url.startsWith('file:')) return null;
  try {
    const res = await chrome.runtime.sendMessage({ type: 'mdv:read', url });
    return res?.ok ? res.text.replace(/\r\n?/g, '\n') : null;
  } catch {
    return null;
  }
}

/**
 * Chooses the document text: the page's own text when the browser decoded it as UTF-8 (no extra read),
 * otherwise the raw file re-decoded as UTF-8 through the service worker, falling back to the page text.
 */
export async function pickSource(url, characterSet, pageText) {
  if (/^utf-?8$/i.test(characterSet)) return pageText;
  return (await readSource(url)) ?? pageText;
}
