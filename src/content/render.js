// Markdown source -> sanitized HTML string. Pure apart from DOMPurify's need for a DOM.
import MarkdownIt from 'markdown-it';
import footnote from 'markdown-it-footnote';
import alerts from 'markdown-it-github-alerts';
import katexPlugin from '@vscode/markdown-it-katex';
import hljs from 'highlight.js/lib/common';
import DOMPurify from 'dompurify';
import taskLists from './plugins/task-lists.js';
import { parseFrontMatter } from './frontmatter.js';
import { createSlugger } from './slug.js';

const PURIFY = {
  USE_PROFILES: { html: true, mathMl: true, svg: true },
  FORBID_TAGS: ['style', 'form', 'button', 'textarea', 'select', 'option'],
  FORBID_ATTR: ['autofocus'],
  RETURN_DOM_FRAGMENT: true,
};
// Ids and classes of the viewer's own chrome; document HTML may not use them (it could restyle or cover the UI).
export const RESERVED_IDS = ['mdv-toolbar', 'mdv-toc', 'mdv-content', 'mdv-raw', 'mdv-help', 'mdv-backdrop'];
const VIEWER_PREFIX = /^mdv-/i;

// Inline styles: only what Markdown alignment and KaTeX layout need. No url(), no fixed/absolute positioning.
const STYLE_PROPS = new Set([
  'color', 'background-color', 'text-align', 'vertical-align', 'font-weight', 'font-style',
  'height', 'width', 'min-width', 'max-width', 'top', 'bottom', 'left', 'position',
  'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'padding-left', 'padding-right',
  'border', 'border-color', 'border-style', 'border-width', 'border-top-width', 'border-right-width', 'border-bottom-width',
]);
export function filterStyle(value) {
  return value
    .split(';')
    .map((d) => d.trim())
    .filter((d) => {
      const i = d.indexOf(':');
      if (i < 1) return false;
      const prop = d.slice(0, i).trim().toLowerCase();
      const val = d.slice(i + 1).trim().toLowerCase();
      if (!STYLE_PROPS.has(prop) || /url\(|expression|\\|@import/.test(val)) return false;
      return prop !== 'position' || val === 'relative' || val === 'static';
    })
    .join(';');
}

DOMPurify.addHook('uponSanitizeAttribute', (node, data) => {
  const name = data.attrName;
  if (name === 'id' || name === 'name') {
    if (VIEWER_PREFIX.test(data.attrValue)) data.keepAttr = false;
  } else if (name === 'class') {
    data.attrValue = data.attrValue.split(/\s+/).filter((c) => c && !VIEWER_PREFIX.test(c)).join(' ');
    if (!data.attrValue) data.keepAttr = false;
  } else if (name === 'style') {
    data.attrValue = filterStyle(data.attrValue);
    if (!data.attrValue) data.keepAttr = false;
  }
});

// Attributes through which an element fetches an image or media; <a href> is a link, not a fetch.
const FETCH_ATTRS = ['src', 'srcset', 'poster', 'background', 'href', 'xlink:href'];
const LINK_TAGS = new Set(['a', 'area']);

function isExternal(url) {
  try {
    const u = new URL(url.trim(), location.href);
    return u.origin !== location.origin && u.protocol !== 'data:' && u.protocol !== 'blob:';
  } catch {
    return false;
  }
}
const srcsetUrls = (v) => v.split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean);

let md;

// GitHub alert titles in the browser's UI language (English when i18n is unavailable, e.g. in tests).
function alertTitles() {
  const msg = (key, fallback) => globalThis.chrome?.i18n?.getMessage(key) || fallback;
  return {
    note: msg('alertNote', 'Note'),
    tip: msg('alertTip', 'Tip'),
    important: msg('alertImportant', 'Important'),
    warning: msg('alertWarning', 'Warning'),
    caution: msg('alertCaution', 'Caution'),
  };
}
function parser() {
  if (md) return md;
  md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: false,
    highlight(code, lang) {
      if (!lang || !hljs.getLanguage(lang)) return '';
      const html = hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
      return `<pre><code class="hljs language-${md.utils.escapeHtml(lang)}">${html}</code></pre>`;
    },
  })
    .use(footnote)
    .use(alerts, { titles: alertTitles() })
    .use(katexPlugin.default ?? katexPlugin, { throwOnError: false })
    .use(taskLists);

  const fence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const lang = tokens[idx].info.trim().split(/\s+/)[0].toLowerCase();
    if (lang === 'mermaid') {
      env.hasMermaid = true;
      return `<pre class="mermaid-src">${md.utils.escapeHtml(tokens[idx].content)}</pre>\n`;
    }
    return fence(tokens, idx, options, env, self);
  };
  return md;
}

function frontMatterHtml(fm, mode) {
  if (mode !== 'table' || (!fm.data && !fm.raw)) return '';
  const esc = parser().utils.escapeHtml;
  if (!fm.data) return `<pre class="front-matter-raw"><code>${esc(fm.raw)}</code></pre>\n`;
  const rows = fm.data.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
  return `<table class="front-matter"><tbody>${rows}</tbody></table>\n`;
}

function postProcess(fragment, { blockExternalImages }) {
  fragment.querySelectorAll('input').forEach((el) => {
    if (el.getAttribute('type') !== 'checkbox') el.remove();
  });
  if (!blockExternalImages) return;
  for (const el of fragment.querySelectorAll('*')) {
    const tag = el.localName.toLowerCase();
    for (const attr of FETCH_ATTRS) {
      if ((attr === 'href' && LINK_TAGS.has(tag)) || !el.hasAttribute(attr)) continue;
      const value = el.getAttribute(attr);
      const external = attr === 'srcset' ? srcsetUrls(value).some(isExternal) : isExternal(value);
      if (!external) continue;
      // An <img> keeps its address so the viewer can offer a "load image" button; anything else is dropped.
      if (tag === 'img' && attr === 'src') el.setAttribute('data-blocked-src', value);
      el.removeAttribute(attr);
    }
  }
}

/**
 * @param {string} src
 * @param {{ frontMatter: 'hide'|'table', blockExternalImages: boolean }} opts
 * @returns {{ fragment: DocumentFragment, html: string, hasMath: boolean, hasMermaid: boolean }}
 * `html` is serialized lazily; the viewer inserts `fragment` directly to avoid a second parse.
 */
export function renderMarkdown(src, opts) {
  const fm = parseFrontMatter(src);
  const env = { hasMermaid: false };
  const raw = frontMatterHtml(fm, opts.frontMatter) + parser().render(fm.body, env);
  const fragment = DOMPurify.sanitize(raw, PURIFY);
  postProcess(fragment, opts);
  let html;
  return {
    fragment,
    get html() {
      if (html === undefined) {
        const holder = document.createElement('div');
        holder.append(fragment.cloneNode(true));
        html = holder.innerHTML;
      }
      return html;
    },
    hasMath: fragment.querySelector('.katex') !== null,
    hasMermaid: env.hasMermaid,
  };
}

/** Visible heading text: KaTeX's hidden MathML copy is left out. */
function headingText(el) {
  const copy = el.cloneNode(true);
  copy.querySelectorAll('.katex-mathml, .mdv-anchor').forEach((n) => n.remove());
  return copy.textContent.replace(/\s+/g, ' ').trim();
}

/** Gives each heading under root a unique GitHub-style id. Runs after sanitizing, so DOMPurify never sees the ids. */
export function assignHeadingIds(root) {
  const slugger = createSlugger();
  const headings = [...root.querySelectorAll('h1, h2, h3, h4, h5, h6')];
  for (const id of RESERVED_IDS) slugger.reserve(id);
  root.querySelectorAll('[id]').forEach((el) => {
    if (!headings.includes(el)) slugger.reserve(el.id);
  });
  return headings.map((el) => {
    const text = headingText(el);
    const id = slugger.slug(text);
    el.id = id;
    return { level: Number(el.tagName[1]), text, id, el };
  });
}
