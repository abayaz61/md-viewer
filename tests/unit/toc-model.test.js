import { describe, it, expect } from 'vitest';
import { buildTocTree } from '../../src/content/toc-model.js';

const h = (level, id) => ({ level, text: id, id });
const shape = (nodes) => nodes.map((n) => [n.id, shape(n.children)]);

describe('buildTocTree', () => {
  it('nests by level', () => {
    expect(shape(buildTocTree([h(1, 'a'), h(2, 'b'), h(3, 'c'), h(2, 'd')]))).toEqual([['a', [['b', [['c', []]]], ['d', []]]]]);
  });
  it('keeps a document that starts at h3 at the root', () => {
    expect(shape(buildTocTree([h(3, 'a'), h(3, 'b')]))).toEqual([['a', []], ['b', []]]);
  });
  it('attaches skipped levels to the nearest parent', () => {
    expect(shape(buildTocTree([h(1, 'a'), h(3, 'b')]))).toEqual([['a', [['b', []]]]]);
  });
  it('returns [] for no headings', () => {
    expect(buildTocTree([])).toEqual([]);
  });
  it('starts a new root branch when a higher level appears', () => {
    expect(shape(buildTocTree([h(2, 'a'), h(3, 'b'), h(1, 'c')]))).toEqual([['a', [['b', []]]], ['c', []]]);
  });
});
