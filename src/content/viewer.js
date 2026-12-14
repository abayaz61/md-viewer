import { h } from './dom.js';
import { t } from './i18n.js';
import { ICONS } from './icons.js';
import { renderMarkdown, assignHeadingIds } from './render.js';
import { createToc } from './toc.js';
import { enhanceCodeBlocks } from './code-blocks.js';
import { chunkBlocks } from './chunks.js';
import { bindShortcuts } from './shortcuts.js';
import { saveSettings } from '../shared/settings.js';

const THEME_ORDER = ['system', 'light', 'dark'];
const NARROW = '(max-width: 900px)';
const HUGE_SOURCE = 300_000; // chars; above this the document is chunked so off-screen parts skip style/layout
const CHUNK_SIZE = 40;
const asset = (p) => chrome.runtime.getURL(p);

function fileNameOf(url) {
  try {
    return decodeURIComponent(new URL(url).pathname.split('/').pop()) || url;
  } catch {
    return url;
  }
}

/**
 * Replaces the plain-text page with the viewer.
 * Resolves once the viewer stylesheet has loaded and the first render is done, so nothing is laid out unstyled.
 * @returns {Promise<{ update(source: string): void, applySettings(s: object): void, addEnhancer(fn: (article: HTMLElement, ctx: { theme: 'light'|'dark' }) => void): void, reloadButton(onClick: () => void): void }>}
 */
export async function mountViewer(doc, source, initialSettings) {
  const root = doc.documentElement;
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  const narrowQuery = matchMedia(NARROW);
  const fileName = fileNameOf(location.href);
  const enhancers = [];
  let settings = initialSettings;
  let current = source;
  let renderedKey = '';
  let mathCssAdded = false;

  // --- skeleton -----------------------------------------------------------
  const viewerCss = h('link', { rel: 'stylesheet', href: asset('styles/viewer.css') });
  const cssReady = new Promise((resolve) => {
    viewerCss.addEventListener('load', resolve, { once: true });
    viewerCss.addEventListener('error', resolve, { once: true });
  });
  const head = h('head', {},
    h('meta', { charset: 'utf-8' }),
    h('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }),
    h('meta', { name: 'color-scheme', content: 'light dark' }),
    h('title', {}, fileName),
    viewerCss,
    h('link', { rel: 'stylesheet', href: asset('styles/print.css'), media: 'print' }),
  );

  const button = (action, icon, label) =>
    h('button', { type: 'button', class: 'mdv-btn', 'data-action': action, 'aria-label': label, title: label, html: ICONS[icon] });

  const themeBtn = button('theme', 'system', '');
  const readingBtn = button('reading', 'reading', `${t('readingMode')} (r)`);
  const rawBtn = button('raw', 'raw', `${t('rawView')} (u)`);
  const toolbar = h('header', { id: 'mdv-toolbar', role: 'toolbar', 'aria-label': t('extName') },
    button('toc', 'toc', `${t('toggleToc')} (o)`),
    h('span', { class: 'mdv-filename', title: decodeURIComponent(location.href) }, fileName),
    h('span', { class: 'mdv-spacer' }),
    h('span', { class: 'mdv-extra' }),
    themeBtn, readingBtn, rawBtn,
    button('print', 'print', t('print')),
    button('settings', 'settings', t('settings')),
    button('help', 'help', `${t('shortcuts')} (?)`),
  );
  const extraSlot = toolbar.querySelector('.mdv-extra');
  const nav = h('nav', { id: 'mdv-toc', 'aria-label': t('tocTitle') });
  const article = h('article', { class: 'markdown-body' });
  const raw = h('pre', { id: 'mdv-raw' });
  const shortcutRows = [['t', 'shortcutTheme'], ['r', 'shortcutReading'], ['o', 'shortcutToc'], ['u', 'shortcutRaw'], ['?', 'shortcutHelp'], ['Esc', 'shortcutClose']];
  const help = h('div', { id: 'mdv-help', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('shortcuts'), hidden: true },
    h('div', { class: 'mdv-help-card' },
      h('h2', {}, t('shortcuts')),
      h('dl', {}, shortcutRows.map(([k, m]) => [h('dt', {}, h('kbd', {}, k)), h('dd', {}, t(m))])),
    ),
  );
  const backdrop = h('div', { id: 'mdv-backdrop' });
  const body = h('body', {}, toolbar, nav, backdrop, h('main', { id: 'mdv-content' }, article, raw), help);
  root.replaceChildren(head, body);

  const toc = createToc(nav, { onNavigate: () => root.classList.remove('mdv-toc-open') });

  // --- rendering ----------------------------------------------------------
  const resolvedTheme = () => (settings.theme === 'system' ? (darkQuery.matches ? 'dark' : 'light') : settings.theme);

  function runEnhancers() {
    for (const fn of enhancers) {
      try {
        fn(article, { theme: resolvedTheme() });
      } catch (e) {
        console.error('[mdv] enhancer failed', e);
      }
    }
  }

  function render() {
    const result = renderMarkdown(current, { frontMatter: settings.frontMatter, blockExternalImages: settings.blockExternalImages });
    const huge = current.length > HUGE_SOURCE;
    if (huge) chunkBlocks(result.fragment, CHUNK_SIZE);
    article.replaceChildren(result.fragment);
    root.classList.toggle('mdv-huge', huge);
    const headings = assignHeadingIds(article);
    for (const hd of headings) hd.el.prepend(h('a', { class: 'mdv-anchor', href: `#${hd.id}`, 'aria-hidden': 'true', tabindex: '-1' }));
    enhanceCodeBlocks(article);
    if (result.hasMath && !mathCssAdded) {
      head.append(h('link', { rel: 'stylesheet', href: asset('vendor/katex/katex.min.css') }));
      mathCssAdded = true;
    }
    if (root.classList.contains('mdv-raw-view')) raw.textContent = current;
    root.classList.toggle('mdv-no-toc', headings.length === 0);
    doc.title = headings.find((x) => x.level === 1)?.text || fileName;
    toc.render(headings);
    renderedKey = `${settings.frontMatter}|${settings.blockExternalImages}`;
    runEnhancers();
  }

  // --- settings -------------------------------------------------------------
  let appliedTheme = null; // last resolved theme, so an OS switch under "System" is noticed too
  function applySettings(next) {
    settings = next;
    const themeChanged = appliedTheme !== null && appliedTheme !== resolvedTheme();
    appliedTheme = resolvedTheme();
    root.dataset.themeSetting = settings.theme;
    root.dataset.theme = resolvedTheme();
    root.classList.toggle('mdv-reading', settings.readingMode);
    root.classList.toggle('mdv-toc-hidden', !settings.tocVisible);
    root.classList.toggle('mdv-serif', settings.fontFamily === 'serif');
    root.style.setProperty('--mdv-font-size', `${settings.fontSize}px`);
    root.style.setProperty('--mdv-line-height', String(settings.lineHeight));
    root.style.setProperty('--mdv-content-width', `${settings.contentWidth}px`);
    root.style.setProperty('--mdv-reading-width', `${settings.readingWidth}px`);
    const themeLabel = `${t('theme')}: ${t(`theme_${settings.theme}`)} (t)`;
    themeBtn.innerHTML = ICONS[settings.theme];
    themeBtn.setAttribute('aria-label', themeLabel);
    themeBtn.title = themeLabel;
    readingBtn.setAttribute('aria-pressed', String(settings.readingMode));
    if (`${settings.frontMatter}|${settings.blockExternalImages}` !== renderedKey) render();
    else if (themeChanged) runEnhancers();
    toc.refresh();
  }

  function change(patch) {
    applySettings({ ...settings, ...patch });
    saveSettings(patch).catch((e) => console.error('[mdv] settings not saved', e));
  }

  // --- actions --------------------------------------------------------------
  const actions = {
    toc() {
      if (narrowQuery.matches) root.classList.toggle('mdv-toc-open');
      else change({ tocVisible: !settings.tocVisible });
    },
    theme() {
      change({ theme: THEME_ORDER[(THEME_ORDER.indexOf(settings.theme) + 1) % THEME_ORDER.length] });
    },
    reading() {
      change({ readingMode: !settings.readingMode });
    },
    raw() {
      const on = root.classList.toggle('mdv-raw-view');
      if (on) raw.textContent = current;
      rawBtn.setAttribute('aria-pressed', String(on));
    },
    print() {
      window.print();
    },
    settings() {
      chrome.runtime.sendMessage({ type: 'mdv:openOptions' }).catch(() => {});
    },
    help() {
      help.hidden = !help.hidden;
    },
    close() {
      help.hidden = true;
      root.classList.remove('mdv-toc-open');
    },
  };

  toolbar.addEventListener('click', (e) => {
    const action = e.target.closest('button[data-action]')?.dataset.action;
    if (action) actions[action]();
  });
  help.addEventListener('click', (e) => { if (e.target === help) actions.close(); });
  backdrop.addEventListener('click', actions.close);
  bindShortcuts({ t: actions.theme, r: actions.reading, o: actions.toc, u: actions.raw, '?': actions.help, Escape: actions.close });
  darkQuery.addEventListener('change', () => { if (settings.theme === 'system') applySettings(settings); });

  // Reading mode: hide the toolbar while scrolling down, show it on scroll up or near the top edge.
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    root.classList.toggle('mdv-toolbar-away', settings.readingMode && y > lastY && y > 64);
    lastY = y;
  }, { passive: true });
  addEventListener('mousemove', (e) => { if (e.clientY < 56) root.classList.remove('mdv-toolbar-away'); }, { passive: true });

  await cssReady;
  applySettings(settings);
  if (!renderedKey) render();

  if (location.hash) {
    const target = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  }

  return {
    update(next) {
      current = next;
      render();
    },
    applySettings,
    addEnhancer(fn) {
      enhancers.push(fn);
      fn(article, { theme: resolvedTheme() });
    },
    reloadButton(onClick) {
      const b = button('reload', 'raw', t('reload'));
      b.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2v3h-3"/></svg>';
      b.addEventListener('click', onClick);
      extraSlot.append(b);
    },
  };
}
