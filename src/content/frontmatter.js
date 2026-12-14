// YAML front matter: flat "key: value" lines become a table; anything nested stays raw.
const BLOCK = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const FLAT_LINE = /^([A-Za-z0-9_\-. ]+):\s*(.*)$/;

export function parseFrontMatter(src) {
  const m = BLOCK.exec(src);
  if (!m) return { data: null, raw: null, body: src };
  const raw = m[1].replace(/\r\n/g, '\n');
  const body = src.slice(m[0].length);
  const lines = raw.split('\n').filter((l) => l.trim() !== '');
  const pairs = [];
  for (const line of lines) {
    const kv = FLAT_LINE.exec(line);
    if (!kv || kv[2] === '' || /^\s/.test(line)) return { data: null, raw, body };
    pairs.push([kv[1].trim(), kv[2].trim().replace(/^(["'])(.*)\1$/, '$2')]);
  }
  return { data: pairs, raw, body };
}
