import { describe, it, expect } from 'vitest';
import { chunkBlocks } from '../../src/content/chunks.js';

function fragmentOf(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  return t.content;
}

describe('chunkBlocks', () => {
  it('groups top-level elements into div.mdv-chunk containers of the given size', () => {
    const f = fragmentOf('<h1>a</h1>\n<p>1</p>\n<p>2</p>\n<h2>b</h2>\n<p>3</p>\n');
    chunkBlocks(f, 2);
    const chunks = [...f.children];
    expect(chunks.every((c) => c.matches('div.mdv-chunk'))).toBe(true);
    expect(chunks.map((c) => c.children.length)).toEqual([2, 2, 1]);
  });
  it('keeps document order and content', () => {
    const f = fragmentOf('<h1>a</h1><p>1</p><p>2</p>');
    const before = f.textContent;
    chunkBlocks(f, 2);
    expect(f.textContent).toBe(before);
    expect([...f.querySelectorAll('h1, p')].map((e) => e.textContent)).toEqual(['a', '1', '2']);
  });
  it('leaves an empty fragment empty', () => {
    const f = fragmentOf('');
    chunkBlocks(f, 10);
    expect(f.childNodes).toHaveLength(0);
  });
});
