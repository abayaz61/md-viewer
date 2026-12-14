import { h } from './dom.js';
import { t } from './i18n.js';
import { buildTocTree } from './toc-model.js';

const ACTIVE_LINE = 80; // px from the top of the viewport (toolbar + margin)

/** Outline panel: nested heading links, current-section highlight, click-to-scroll. */
export function createToc(nav, { onNavigate } = {}) {
  let headings = [];
  let links = new Map();
  let activeId = null;
  let frame = 0;
  let pinned = false; // a clicked link stays current until the user scrolls by hand

  function setActive(id) {
    if (id === activeId) return;
    links.get(activeId)?.removeAttribute('aria-current');
    activeId = id;
    const link = links.get(id);
    if (!link) return;
    link.setAttribute('aria-current', 'true');
    const box = nav.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    if (r.top < box.top || r.bottom > box.bottom) link.scrollIntoView({ block: 'nearest' });
  }

  function update() {
    frame = 0;
    if (!headings.length || pinned) return;
    // At the very bottom the last sections can never reach the top line: the last heading is current.
    const doc = document.documentElement;
    if (scrollY > 0 && innerHeight + scrollY >= doc.scrollHeight - 2) {
      setActive(headings.at(-1).id);
      return;
    }
    // Headings are in document order, so their tops are sorted: binary-search the last one above the line.
    let lo = 0;
    let hi = headings.length - 1;
    let found = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (headings[mid].el.getBoundingClientRect().top <= ACTIVE_LINE) {
        found = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    setActive(headings[found].id);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function list(nodes) {
    return h('ol', {}, nodes.map((n) => {
      const a = h('a', { href: `#${n.id}`, class: `mdv-toc-l${n.level}` }, n.text);
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById(n.id);
        if (!target) return;
        history.pushState(null, '', `#${n.id}`);
        target.scrollIntoView({ block: 'start' });
        setActive(n.id);
        pinned = true;
        onNavigate?.();
      });
      links.set(n.id, a);
      return h('li', {}, a, n.children.length ? list(n.children) : null);
    }));
  }

  const unpin = () => {
    pinned = false;
  };
  for (const type of ['wheel', 'touchstart', 'keydown', 'mousedown']) window.addEventListener(type, unpin, { passive: true, capture: true });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });

  return {
    render(newHeadings) {
      headings = newHeadings;
      links = new Map();
      activeId = null;
      nav.replaceChildren(h('div', { class: 'mdv-toc-title' }, t('tocTitle')), list(buildTocTree(headings)));
      schedule();
    },
    setActive,
    refresh: schedule,
  };
}
