import { h } from './dom.js';
import { t } from './i18n.js';

let mermaidModule;
let currentTheme;
let generation = 0;
let ids = 0;

function loadMermaid() {
  mermaidModule ??= import(chrome.runtime.getURL('lazy/mermaid.mjs')).then((m) => m.default);
  return mermaidModule;
}

/**
 * Renders every Mermaid block under root (first `pre.mermaid-src`, later the rendered containers again
 * for a theme change). Mermaid is only downloaded when a document has a diagram. A broken diagram is
 * replaced by an error box with its source; the others still render.
 */
export async function renderMermaid(root, theme) {
  const blocks = [...root.querySelectorAll('pre.mermaid-src, .mermaid-diagram, .mermaid-error')];
  if (!blocks.length) return;
  const mermaidTheme = theme === 'dark' ? 'dark' : 'default';
  const run = ++generation;
  const mermaid = await loadMermaid();
  if (run !== generation) return;
  if (currentTheme !== mermaidTheme) {
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: mermaidTheme, fontFamily: 'inherit' });
    currentTheme = mermaidTheme;
  }

  for (const block of blocks) {
    if (run !== generation) return;
    if (!block.isConnected || block.dataset.mermaidTheme === mermaidTheme) continue;
    const source = block.dataset.source ?? block.textContent;
    const id = `mdv-mermaid-${++ids}`;
    let next;
    try {
      const { svg } = await mermaid.render(id, source);
      next = h('div', { class: 'mermaid-diagram', role: 'img', html: svg });
    } catch (e) {
      next = h('div', { class: 'mermaid-error', role: 'note' }, h('strong', {}, t('mermaidError')), ' ', String(e?.message ?? e).split('\n')[0], h('pre', {}, source));
    } finally {
      document.getElementById(id)?.remove();
      document.getElementById(`d${id}`)?.remove();
    }
    next.dataset.source = source;
    next.dataset.mermaidTheme = mermaidTheme;
    if (block.isConnected && run === generation) block.replaceWith(next);
  }
}
