import { describe, it, expect } from 'vitest';
import { parseFrontMatter } from '../../src/content/frontmatter.js';

describe('parseFrontMatter', () => {
  it('parses flat key/value pairs and returns the remaining body', () => {
    const r = parseFrontMatter('---\ntitle: X\ntags: a, b\n---\n# H');
    expect(r.data).toEqual([['title', 'X'], ['tags', 'a, b']]);
    expect(r.body).toBe('# H');
  });
  it('returns the source untouched when there is no front matter', () => {
    expect(parseFrontMatter('# H\ntext')).toEqual({ data: null, raw: null, body: '# H\ntext' });
  });
  it('ignores an unterminated block', () => {
    const src = '---\ntitle: X\n# H';
    expect(parseFrontMatter(src)).toEqual({ data: null, raw: null, body: src });
  });
  it('keeps nested YAML as raw text without a table', () => {
    const r = parseFrontMatter('---\na:\n  b: 1\n---\nbody');
    expect(r.data).toBeNull();
    expect(r.raw).toBe('a:\n  b: 1');
    expect(r.body).toBe('body');
  });
  it('accepts CRLF line endings', () => {
    const r = parseFrontMatter('---\r\ntitle: X\r\n---\r\n# H');
    expect(r.data).toEqual([['title', 'X']]);
    expect(r.body).toBe('# H');
  });
});
