const ANCHOR_LINE = 80; // px below the top of the viewport (toolbar + margin)

const headingsOf = (root) => [...root.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter((h) => h.id);
const absoluteTop = (el) => el.getBoundingClientRect().top + window.scrollY;

/** Remembers where the reader is: the last heading above the reading line and how far into its section. */
export function captureScrollAnchor(root, scrollY) {
  let anchor = null;
  for (const h of headingsOf(root)) {
    const top = absoluteTop(h);
    if (top <= scrollY + ANCHOR_LINE) anchor = { id: h.id, top };
    else break;
  }
  return anchor ? { id: anchor.id, offset: scrollY - anchor.top, scrollY } : { id: null, offset: scrollY, scrollY };
}

/** Scrolls back to the captured spot in re-rendered content; uses the old absolute position if the heading is gone. */
export function restoreScrollAnchor(anchor, root) {
  const el = anchor.id ? root.querySelector(`[id="${CSS.escape(anchor.id)}"]`) : null;
  window.scrollTo(0, el ? absoluteTop(el) + anchor.offset : anchor.scrollY);
}

/**
 * Polls `readSource` while the tab is visible and calls `onChange(text)` when the text changed.
 * Overlapping reads are skipped; a null result (read failed) is ignored. Returns a stop function.
 */
export function startLiveReload(readSource, onChange, { initial, intervalMs = 1000, isVisible = () => document.visibilityState === 'visible' } = {}) {
  let last = initial;
  let busy = false;
  let emptyOnce = false; // editors often truncate a file before writing it: trust an empty read only twice in a row
  const timer = setInterval(async () => {
    if (busy || !isVisible()) return;
    busy = true;
    try {
      const text = await readSource();
      if (text === '' && last !== '' && !emptyOnce) {
        emptyOnce = true;
        return;
      }
      emptyOnce = false;
      if (text != null && text !== last) {
        last = text;
        onChange(text);
      }
    } finally {
      busy = false;
    }
  }, intervalMs);
  return () => clearInterval(timer);
}
