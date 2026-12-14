/**
 * Groups a fragment's top-level nodes into <div class="mdv-chunk"> containers of `size` elements.
 * With `content-visibility: auto` on the chunks, the browser skips style and layout of off-screen
 * chunks — this is what keeps multi-megabyte documents responsive.
 */
export function chunkBlocks(fragment, size) {
  const nodes = [...fragment.childNodes];
  let chunk = null;
  let count = 0;
  for (const node of nodes) {
    if (!chunk || (node.nodeType === Node.ELEMENT_NODE && count === size)) {
      chunk = document.createElement('div');
      chunk.className = 'mdv-chunk';
      fragment.append(chunk);
      count = 0;
    }
    chunk.append(node);
    if (node.nodeType === Node.ELEMENT_NODE) count++;
  }
}
