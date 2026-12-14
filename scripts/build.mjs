// Builds dist/chromium and dist/firefox (and dist/chromium-test with --test) from src/.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { matchPatterns } from '../src/shared/constants.js';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'src');
const isTest = process.argv.includes('--test');
const TEST_ORIGIN = 'http://localhost:41793';

const targets = [
  { name: 'chromium', browser: 'chromium' },
  { name: 'firefox', browser: 'firefox' },
  ...(isTest ? [{ name: 'chromium-test', browser: 'chromium', test: true }] : []),
];

const entries = [
  { in: 'content/main.js', out: 'content.js', format: 'iife' },
  { in: 'background/sw.js', out: 'background/sw.js', format: 'esm' },
  { in: 'popup/popup.js', out: 'popup/popup.js', format: 'esm' },
  { in: 'options/options.js', out: 'options/options.js', format: 'esm' },
];

const copies = [
  ['_locales', '_locales'],
  ['styles', 'styles'],
  ['popup/popup.html', 'popup/popup.html'],
  ['popup/popup.css', 'popup/popup.css'],
  ['options/options.html', 'options/options.html'],
  ['options/options.css', 'options/options.css'],
  ...[16, 32, 48, 128].map((s) => [`icons/icon-${s}.png`, `icons/icon-${s}.png`]),
];

function manifestFor(target) {
  const m = JSON.parse(fs.readFileSync(path.join(src, 'manifest.base.json'), 'utf8'));
  const matches = matchPatterns(['file']);
  if (target.test) matches.push(...matchPatterns(['http']).map((p) => p.replace('http://*', TEST_ORIGIN)));
  m.content_scripts[0].matches = matches;
  if (target.browser === 'firefox') {
    delete m.key;
    m.background = { scripts: ['background/sw.js'], type: 'module' };
    m.browser_specific_settings = {
      gecko: { id: '{05158b20-9cbe-48fe-aa78-826981a6afbe}', strict_min_version: '128.0', data_collection_permissions: { required: ['none'] } },
    };
  }
  return m;
}

function referencedFiles(m) {
  const files = new Set(Object.values(m.icons ?? {}));
  Object.values(m.action?.default_icon ?? {}).forEach((f) => files.add(f));
  if (m.action?.default_popup) files.add(m.action.default_popup);
  if (m.options_ui?.page) files.add(m.options_ui.page);
  if (m.background?.service_worker) files.add(m.background.service_worker);
  (m.background?.scripts ?? []).forEach((f) => files.add(f));
  m.content_scripts.forEach((cs) => [...(cs.js ?? []), ...(cs.css ?? [])].forEach((f) => files.add(f)));
  return [...files];
}

for (const target of targets) {
  const out = path.join(root, 'dist', target.name);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  await Promise.all(entries.map((e) => esbuild.build({
    entryPoints: [path.join(src, e.in)],
    outfile: path.join(out, e.out),
    bundle: true,
    format: e.format,
    target: ['chrome120', 'firefox128'],
    minify: !target.test,
    sourcemap: false,
    legalComments: 'external',
    logLevel: 'warning',
  })));

  // Mermaid is split into chunks: Firefox's add-on linter refuses single files over ~5 MB.
  await esbuild.build({
    entryPoints: { mermaid: path.join(src, 'lazy/mermaid.js') },
    outdir: path.join(out, 'lazy'),
    bundle: true,
    splitting: true,
    format: 'esm',
    outExtension: { '.js': '.mjs' },
    chunkNames: 'chunks/[name]-[hash]',
    target: ['chrome120', 'firefox128'],
    minify: !target.test,
    legalComments: 'external',
    logLevel: 'warning',
  });

  for (const [from, to] of copies) {
    const s = path.join(src, from);
    if (!fs.existsSync(s)) continue;
    fs.cpSync(s, path.join(out, to), { recursive: true });
  }
  const katex = path.join(root, 'node_modules', 'katex', 'dist');
  fs.mkdirSync(path.join(out, 'vendor', 'katex'), { recursive: true });
  fs.copyFileSync(path.join(katex, 'katex.min.css'), path.join(out, 'vendor', 'katex', 'katex.min.css'));
  fs.cpSync(path.join(katex, 'fonts'), path.join(out, 'vendor', 'katex', 'fonts'), {
    recursive: true,
    filter: (f) => fs.statSync(f).isDirectory() || f.endsWith('.woff2'),
  });

  const manifest = manifestFor(target);
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  const missing = referencedFiles(manifest).filter((f) => !fs.existsSync(path.join(out, f)));
  if (missing.length) {
    console.error(`[${target.name}] manifestin referans verdiği dosyalar eksik:`, missing);
    process.exit(1);
  }
  console.log(`[${target.name}] ${path.relative(root, out)} hazır`);
}
