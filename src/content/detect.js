import { MD_EXTENSIONS } from '../shared/constants.js';

const TEXT_TYPES = new Set(['text/plain', 'text/markdown', 'text/x-markdown']);
const EXT_RE = new RegExp(`\\.(?:${MD_EXTENSIONS.join('|')})$`, 'i');

export function isMarkdownUrl(url) {
  try {
    return EXT_RE.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

/** Returns the browser's plain-text <pre> when this page is a raw Markdown file, otherwise null. */
export function isMarkdownDocument(doc, url) {
  if (!isMarkdownUrl(url) || !TEXT_TYPES.has(doc.contentType)) return null;
  const body = doc.body;
  if (!body) return null;
  const pres = body.querySelectorAll('pre');
  if (pres.length !== 1) return null;
  const pre = pres[0];
  const others = [...body.children].filter((el) => el !== pre && el.textContent.trim() !== '');
  return others.length === 0 ? pre : null;
}
