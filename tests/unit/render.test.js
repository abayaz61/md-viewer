import { describe, it, expect } from 'vitest';
import { renderMarkdown, assignHeadingIds } from '../../src/content/render.js';

const opts = { frontMatter: 'hide', blockExternalImages: false };
const dom = (src, o = opts) => {
  const el = document.createElement('div');
  el.innerHTML = renderMarkdown(src, o).html;
  return el;
};

describe('renderMarkdown — GFM', () => {
  it('renders tables, strikethrough and bare links', () => {
    const el = dom('| a | b |\n|---|---|\n| 1 | 2 |\n\n~~x~~ https://example.com');
    expect(el.querySelector('table')).not.toBeNull();
    expect(el.querySelector('s')?.textContent).toBe('x');
    expect(el.querySelector('a[href="https://example.com"]')).not.toBeNull();
  });
  it('renders task lists as disabled checkboxes', () => {
    const el = dom('- [x] bitti\n- [ ] yapılacak');
    const boxes = el.querySelectorAll('li.task-list-item input[type=checkbox][disabled]');
    expect(boxes).toHaveLength(2);
    expect(boxes[0].checked).toBe(true);
    expect(boxes[1].checked).toBe(false);
  });
  it('renders footnotes', () => {
    expect(dom('Metin[^1]\n\n[^1]: Not').querySelector('section.footnotes')).not.toBeNull();
  });
  it('renders GitHub alerts', () => {
    expect(dom('> [!WARNING]\n> dikkat').querySelector('.markdown-alert.markdown-alert-warning')).not.toBeNull();
  });
  it('keeps inline details/summary HTML', () => {
    expect(dom('<details><summary>a</summary>b</details>').querySelector('details summary')).not.toBeNull();
  });
});

describe('renderMarkdown — math and code', () => {
  it('renders inline math with KaTeX and reports hasMath', () => {
    const r = renderMarkdown('Formül $a^2$', opts);
    expect(r.hasMath).toBe(true);
    expect(r.html).toContain('class="katex"');
  });
  it('reports hasMath false for plain text with a dollar amount', () => {
    expect(renderMarkdown('Fiyat 5 $ civarı', opts).hasMath).toBe(false);
  });
  it('does not throw on invalid math', () => {
    expect(() => renderMarkdown('$\\frac{$', opts)).not.toThrow();
  });
  it('keeps mermaid source unhighlighted and reports hasMermaid', () => {
    const r = renderMarkdown('```mermaid\ngraph TD; A-->B\n```', opts);
    expect(r.hasMermaid).toBe(true);
    const el = dom('```mermaid\ngraph TD; A-->B\n```');
    const pre = el.querySelector('pre.mermaid-src');
    expect(pre.textContent.trim()).toBe('graph TD; A-->B');
    expect(pre.querySelector('.hljs-keyword, span')).toBeNull();
  });
  it('highlights known languages', () => {
    const el = dom('```js\nconst a = 1;\n```');
    expect(el.querySelector('code.hljs.language-js span[class^="hljs-"]')).not.toBeNull();
  });
  it('escapes unknown languages without throwing', () => {
    const el = dom('```nope\n<b>x</b>\n```');
    expect(el.querySelector('code').textContent.trim()).toBe('<b>x</b>');
    expect(el.querySelector('code b')).toBeNull();
  });
});

describe('renderMarkdown — sanitizing', () => {
  it('removes event handler attributes', () => {
    expect(dom('<img src=x onerror=alert(1)>').querySelector('img').getAttribute('onerror')).toBeNull();
  });
  it('removes script tags', () => {
    expect(dom('<script>alert(1)</script>').querySelector('script')).toBeNull();
  });
  it('removes javascript: links', () => {
    const href = dom('[x](javascript:alert(1))').querySelector('a')?.getAttribute('href') ?? '';
    expect(href.toLowerCase()).not.toContain('javascript:');
  });
  it('removes iframes', () => {
    expect(dom('<iframe src="https://example.com"></iframe>').querySelector('iframe')).toBeNull();
  });
  it('drops non-checkbox inputs', () => {
    expect(dom('<input type="text" value="x">').querySelector('input')).toBeNull();
  });
});

describe('renderMarkdown — options', () => {
  it('moves external image URLs to data-blocked-src when blocking', () => {
    const el = dom('![a](https://x.test/y.png) ![b](./a.png)', { ...opts, blockExternalImages: true });
    const [ext, rel] = el.querySelectorAll('img');
    expect(ext.getAttribute('src')).toBeNull();
    expect(ext.getAttribute('data-blocked-src')).toBe('https://x.test/y.png');
    expect(rel.getAttribute('src')).toBe('./a.png');
  });
  it('renders front matter as a table when asked', () => {
    const el = dom('---\ntitle: X\n---\n# H', { ...opts, frontMatter: 'table' });
    expect(el.querySelector('table.front-matter td')?.textContent).toBe('X');
  });
  it('hides front matter by default', () => {
    const el = dom('---\ntitle: Gizli\n---\n# H');
    expect(el.textContent).not.toContain('Gizli');
  });
});

describe('assignHeadingIds', () => {
  it('assigns unique slug ids and returns the outline', () => {
    const el = dom('# Giriş\n## API\n## API\n### Ayrıntı');
    const hs = assignHeadingIds(el);
    expect(hs.map((h) => [h.level, h.id])).toEqual([[1, 'giriş'], [2, 'api'], [2, 'api-1'], [3, 'ayrıntı']]);
    expect(el.querySelector('#api-1')?.tagName).toBe('H2');
    expect(hs[0].text).toBe('Giriş');
  });
});

describe('renderMarkdown — fragment output', () => {
  it('returns a sanitized DocumentFragment matching the html string', () => {
    const r = renderMarkdown('# A\n\n<img src=x onerror=alert(1)>', opts);
    expect(r.fragment).toBeInstanceOf(DocumentFragment);
    expect(r.fragment.querySelector('h1').textContent).toBe('A');
    expect(r.fragment.querySelector('img').getAttribute('onerror')).toBeNull();
    const holder = document.createElement('div');
    holder.append(r.fragment.cloneNode(true));
    expect(holder.innerHTML).toBe(r.html);
  });
});

describe('renderMarkdown — alert titles', () => {
  it('uses English titles when no browser i18n is available', () => {
    expect(dom('> [!TIP]\n> x').querySelector('.markdown-alert-title').textContent.trim()).toBe('Tip');
  });
});

describe('review fixes — viewer id/class isolation', () => {
  it('strips mdv- ids and classes from document HTML', () => {
    const el = dom('<div id="mdv-help" class="mdv-reading keep">x</div>');
    const div = el.querySelector('div');
    expect(div.getAttribute('id')).toBeNull();
    expect(div.getAttribute('class')).toBe('keep');
  });
  it('never gives a heading an id reserved by the viewer', () => {
    const el = dom('## MDV Help\n\n## MDV Toc');
    expect(assignHeadingIds(el).map((h) => h.id)).toEqual(['mdv-help-1', 'mdv-toc-1']);
  });
  it('does not duplicate ids already present in the document HTML', () => {
    const el = dom('<a id="giriş"></a>\n\n# Giriş');
    expect(assignHeadingIds(el)[0].id).toBe('giriş-1');
  });
  it('uses heading text without KaTeX MathML annotations', () => {
    const el = dom('# Formül $x^2$');
    const [h] = assignHeadingIds(el);
    expect(h.text).toBe('Formül x2');
  });
});

describe('review fixes — style attribute', () => {
  it('drops layout-hijacking and url() declarations', () => {
    const el = dom('<div style="position:fixed;inset:0;z-index:99;background:url(https://x.test/p.png)">x</div>');
    expect(el.querySelector('div').getAttribute('style') ?? '').toBe('');
  });
  it('keeps table column alignment', () => {
    const el = dom('| a |\n|--:|\n| 1 |');
    expect(el.querySelector('th').getAttribute('style')).toMatch(/text-align:\s*right/);
  });
  it('keeps KaTeX sizing styles', () => {
    expect(dom('$\\frac{1}{2}$').querySelector('.katex [style*="height"]')).not.toBeNull();
  });
  it('keeps simple colours', () => {
    expect(dom('<span style="color: #c00">r</span>').querySelector('span').getAttribute('style')).toMatch(/color/);
  });
});

describe('review fixes — external images fully blocked', () => {
  const block = { ...opts, blockExternalImages: true };
  const cases = [
    ['srcset next to a local src', '<img src="./a.png" srcset="https://x.test/a.png 2x">', (el) => el.querySelector('img').getAttribute('srcset')],
    ['picture source', '<picture><source srcset="https://x.test/a.webp"><img src="./a.png"></picture>', (el) => el.querySelector('source')?.getAttribute('srcset') ?? null],
    ['video poster', '<video poster="https://x.test/p.png"></video>', (el) => el.querySelector('video')?.getAttribute('poster') ?? null],
    ['svg image', '<svg><image href="https://x.test/p.png"></image></svg>', (el) => el.querySelector('image')?.getAttribute('href') ?? null],
    ['table background', '<table><tr><td background="https://x.test/p.png">x</td></tr></table>', (el) => el.querySelector('td').getAttribute('background')],
  ];
  it.each(cases)('removes external URL: %s', (_, html, pick) => {
    expect(pick(dom(html, block))).toBeNull();
  });
  it('treats backslash URLs as external', () => {
    const img = dom('<img src="https:\\\\x.test/p.png">', block).querySelector('img');
    expect(img.getAttribute('src')).toBeNull();
    expect(img.getAttribute('data-blocked-src')).not.toBeNull();
  });
  it('keeps same-origin relative images', () => {
    expect(dom('<img src="img/a.png" srcset="img/a@2x.png 2x">', block).querySelector('img').getAttribute('srcset')).toBe('img/a@2x.png 2x');
  });
});
