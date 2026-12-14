// Builds the extension and writes release/md-viewer-<browser>-<version>.zip for Chromium and Firefox.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createZip } from './lib/zip.mjs';

const root = path.resolve(import.meta.dirname, '..');
execFileSync(process.execPath, [path.join(root, 'scripts', 'build.mjs')], { stdio: 'inherit' });

const { version } = JSON.parse(fs.readFileSync(path.join(root, 'src', 'manifest.base.json'), 'utf8'));
const releaseDir = path.join(root, 'release');
fs.mkdirSync(releaseDir, { recursive: true });

function listFiles(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(full, base) : [path.relative(base, full).split(path.sep).join('/')];
  }).sort();
}

for (const target of ['chromium', 'firefox']) {
  const dir = path.join(root, 'dist', target);
  const files = listFiles(dir).map((name) => ({ name, data: fs.readFileSync(path.join(dir, name)) }));
  if (files.some((f) => /\.pem$|^keys\//.test(f.name))) throw new Error('private key material found in the package');
  const out = path.join(releaseDir, `md-viewer-${target}-${version}.zip`);
  fs.writeFileSync(out, createZip(files));
  console.log(`${path.relative(root, out)}  (${files.length} dosya, ${(fs.statSync(out).size / 1024 / 1024).toFixed(2)} MB)`);
}
