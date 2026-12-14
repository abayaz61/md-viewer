import { h } from './dom.js';
import { t } from './i18n.js';
import { ICONS } from './icons.js';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = h('textarea', { style: 'position:fixed;opacity:0' });
    area.value = text;
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/** Wraps each code block in a container with a copy button. */
export function enhanceCodeBlocks(root) {
  root.querySelectorAll('pre > code').forEach((code) => {
    const pre = code.parentElement;
    if (pre.parentElement?.classList.contains('mdv-code')) return;
    const button = h('button', { type: 'button', class: 'mdv-copy', 'aria-label': t('copy'), title: t('copy'), html: ICONS.copy });
    button.addEventListener('click', async () => {
      if (!(await copyText(code.textContent))) return;
      button.dataset.state = 'copied';
      button.innerHTML = ICONS.check;
      button.setAttribute('aria-label', t('copied'));
      setTimeout(() => {
        delete button.dataset.state;
        button.innerHTML = ICONS.copy;
        button.setAttribute('aria-label', t('copy'));
      }, 1500);
    });
    const wrap = h('div', { class: 'mdv-code' });
    pre.replaceWith(wrap);
    wrap.append(pre, button);
  });
}
