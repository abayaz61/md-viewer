/** Turns a flat heading list into a tree; a skipped level hangs off the nearest shallower heading. */
export function buildTocTree(headings) {
  const roots = [];
  const stack = [];
  for (const { level, text, id } of headings) {
    const node = { level, text, id, children: [] };
    while (stack.length && stack.at(-1).level >= level) stack.pop();
    (stack.length ? stack.at(-1).children : roots).push(node);
    stack.push(node);
  }
  return roots;
}
