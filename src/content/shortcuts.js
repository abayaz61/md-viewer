/** Single-key shortcuts; ignored while typing or when a modifier is held. */
export function bindShortcuts(map) {
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const el = e.target;
    if (el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    // Shift+letter only matches an explicit upper-case binding (e.g. 'R'); Caps Lock letters fall back to lower case.
    const action = map[e.key] ?? (e.shiftKey ? undefined : map[e.key.toLowerCase()]);
    if (!action) return;
    e.preventDefault();
    action();
  });
}
