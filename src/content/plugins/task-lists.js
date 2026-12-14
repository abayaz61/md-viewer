// GitHub-style task lists: "- [ ] x" / "- [x] x" become disabled checkboxes.
const MARKER = /^\[([ xX])\][ \t]+/;

export default function taskLists(md) {
  md.core.ruler.after('inline', 'mdv_task_lists', (state) => {
    const tokens = state.tokens;
    for (let i = 2; i < tokens.length; i++) {
      const inline = tokens[i];
      if (inline.type !== 'inline' || tokens[i - 1].type !== 'paragraph_open' || tokens[i - 2].type !== 'list_item_open') continue;
      const first = inline.children?.[0];
      const m = first?.type === 'text' ? MARKER.exec(first.content) : null;
      if (!m) continue;

      first.content = first.content.slice(m[0].length);
      const box = new state.Token('html_inline', '', 0);
      box.content = `<input class="task-list-item-checkbox" type="checkbox" disabled${m[1] === ' ' ? '' : ' checked'}> `;
      inline.children.unshift(box);
      tokens[i - 2].attrJoin('class', 'task-list-item');

      for (let j = i - 3, depth = 0; j >= 0; j--) {
        const t = tokens[j];
        if (t.type === 'bullet_list_close' || t.type === 'ordered_list_close') depth++;
        if (t.type === 'bullet_list_open' || t.type === 'ordered_list_open') {
          if (depth === 0) {
            if (!(t.attrGet('class') ?? '').includes('contains-task-list')) t.attrJoin('class', 'contains-task-list');
            break;
          }
          depth--;
        }
      }
    }
  });
}
