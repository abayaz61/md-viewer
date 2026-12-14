import { h } from './dom.js';
import { t } from './i18n.js';

/** Replaces images whose URL was held back by the sanitizer with a "load image" button. */
export function showBlockedImages(root) {
  root.querySelectorAll('img[data-blocked-src]').forEach((img) => {
    if (img.previousElementSibling?.classList.contains('mdv-blocked-img')) return;
    const src = img.dataset.blockedSrc;
    let host = src;
    try {
      host = new URL(src, location.href).host;
    } catch {
      // keep the raw value
    }
    const button = h('button', { type: 'button', class: 'mdv-blocked-img', title: src }, `${t('loadImage')}: ${host}`);
    button.addEventListener('click', () => {
      img.src = src;
      img.removeAttribute('data-blocked-src');
      img.hidden = false;
      button.remove();
    });
    img.hidden = true;
    img.before(button);
  });
}
