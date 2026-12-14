import { describe, it, expect } from 'vitest';
import { MD_EXTENSIONS, matchPatterns } from '../../src/shared/constants.js';

describe('matchPatterns', () => {
  it('lists the supported extensions', () => {
    expect(MD_EXTENSIONS).toEqual(['md', 'markdown', 'mdown', 'mkd', 'mkdn']);
  });

  it('builds file patterns per extension in lower, upper and capitalized case (match patterns are case-sensitive)', () => {
    const p = matchPatterns(['file']);
    expect(p).toContain('file:///*.md');
    expect(p).toContain('file:///*.MD');
    expect(p).toContain('file:///*.Md');
    expect(p).toContain('file:///*.MARKDOWN');
    expect(p).toContain('file:///*.Markdown');
    expect(p).toHaveLength(15);
    expect(new Set(p).size).toBe(p.length);
  });

  it('builds host-wildcard patterns for web schemes, including a query-string variant', () => {
    const p = matchPatterns(['https']);
    expect(p).toContain('https://*/*.md');
    expect(p).toContain('https://*/*.MD?*');
    expect(p).toHaveLength(30);
  });
});
