export const MD_EXTENSIONS = ['md', 'markdown', 'mdown', 'mkd', 'mkdn'];

// Match patterns compare paths case-sensitively, so README.MD needs its own pattern.
const caseVariants = (ext) => [...new Set([ext, ext.toUpperCase(), ext[0].toUpperCase() + ext.slice(1)])];

/** Content-script match patterns for the given URL schemes ('file', 'http', 'https'). */
export function matchPatterns(schemes) {
  const exts = MD_EXTENSIONS.flatMap(caseVariants);
  return schemes.flatMap((scheme) =>
    scheme === 'file'
      ? exts.map((ext) => `file:///*.${ext}`)
      : exts.flatMap((ext) => [`${scheme}://*/*.${ext}`, `${scheme}://*/*.${ext}?*`]),
  );
}
