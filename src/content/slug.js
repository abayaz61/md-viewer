// GitHub-compatible heading slugs (same rules as github-slugger), Unicode letters kept.
const DISALLOWED = /[^\p{L}\p{M}\p{N}\p{Pc} -]/gu;

export function createSlugger() {
  const seen = new Map();
  return {
    slug(text) {
      const base = String(text).trim().toLowerCase().replace(DISALLOWED, '').replace(/ /g, '-');
      let candidate = base;
      let n = seen.get(base) ?? 0;
      while (seen.has(candidate)) candidate = `${base}-${++n}`;
      seen.set(base, n);
      seen.set(candidate, seen.get(candidate) ?? 0);
      return candidate;
    },
    /** Marks an id as taken, so a heading with the same slug gets a -1 suffix. */
    reserve(id) {
      if (!seen.has(id)) seen.set(id, 0);
    },
    reset() {
      seen.clear();
    },
  };
}
