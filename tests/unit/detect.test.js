import { describe, it, expect } from 'vitest';
import { isMarkdownUrl, isMarkdownDocument } from '../../src/content/detect.js';

describe('isMarkdownUrl', () => {
  it.each([
    ['file:///E:/a/README.md', true],
    ['file:///E:/a/README.MD', true],
    ['https://x.test/x.md?raw=1#h', true],
    ['https://x.test/notes.markdown', true],
    ['https://x.test/x.mdx', false],
    ['https://x.test/x.md.html', false],
    ['file:///E:/a/x.txt', false],
    ['https://x.test/md', false],
  ])('%s → %s', (url, expected) => {
    expect(isMarkdownUrl(url)).toBe(expected);
  });
});

function makeDoc(contentType, bodyHtml) {
  const doc = document.implementation.createHTMLDocument('');
  doc.body.innerHTML = bodyHtml;
  Object.defineProperty(doc, 'contentType', { value: contentType });
  return doc;
}

describe('isMarkdownDocument', () => {
  const url = 'file:///E:/a/README.md';

  it('returns the pre of a plain-text page', () => {
    const doc = makeDoc('text/plain', '<pre># H</pre>');
    expect(isMarkdownDocument(doc, url)?.textContent).toBe('# H');
  });
  it('accepts text/markdown', () => {
    expect(isMarkdownDocument(makeDoc('text/markdown', '<pre># H</pre>'), url)).not.toBeNull();
  });
  it('rejects HTML pages even when the URL ends in .md', () => {
    expect(isMarkdownDocument(makeDoc('text/html', '<pre># H</pre>'), url)).toBeNull();
  });
  it('rejects pages with two pre elements', () => {
    expect(isMarkdownDocument(makeDoc('text/plain', '<pre>a</pre><pre>b</pre>'), url)).toBeNull();
  });
  it('ignores empty sibling elements', () => {
    expect(isMarkdownDocument(makeDoc('text/plain', '<pre>a</pre><div></div>'), url)).not.toBeNull();
  });
  it('rejects pages with other visible text', () => {
    expect(isMarkdownDocument(makeDoc('text/plain', '<pre>a</pre><div>extra</div>'), url)).toBeNull();
  });
  it('rejects non-markdown URLs', () => {
    expect(isMarkdownDocument(makeDoc('text/plain', '<pre>a</pre>'), 'file:///E:/a/x.txt')).toBeNull();
  });
});
