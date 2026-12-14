import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createZip } from '../../scripts/lib/zip.mjs';

// Only bsdtar reads ZIP (Windows ships it as System32\\tar.exe; GNU tar from Git Bash cannot).
const TAR = process.platform === 'win32' ? path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe') : 'bsdtar';

function tarAvailable() {
  try {
    return execFileSync(TAR, ['--version'], { encoding: 'utf8' }).includes('bsdtar');
  } catch {
    return false;
  }
}

describe('createZip', () => {
  it('writes an empty archive as a bare 22-byte end-of-central-directory record', () => {
    const zip = createZip([]);
    expect(zip.length).toBe(22);
    expect(zip.readUInt32LE(0)).toBe(0x06054b50);
  });

  it.skipIf(!tarAvailable())('produces an archive that tar can list and extract byte for byte', () => {
    const files = [
      { name: 'manifest.json', data: Buffer.from('{"a":1}\n') },
      { name: 'icons/tr.txt', data: Buffer.from('Türkçe içerik '.repeat(200)) },
    ];
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdv-zip-'));
    const zipPath = path.join(dir, 'a.zip');
    fs.writeFileSync(zipPath, createZip(files));
    const listed = execFileSync(TAR, ['-tf', zipPath], { encoding: 'utf8' }).trim().split(/\r?\n/).sort();
    expect(listed).toEqual(['icons/tr.txt', 'manifest.json']);
    const out = path.join(dir, 'out');
    fs.mkdirSync(out);
    execFileSync(TAR, ['-xf', zipPath, '-C', out]);
    for (const f of files) expect(fs.readFileSync(path.join(out, f.name))).toEqual(f.data);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('stores names as UTF-8 and flags them so (general purpose bit 11)', () => {
    const zip = createZip([{ name: 'ğüş.txt', data: Buffer.from('x') }]);
    expect(zip.readUInt16LE(6) & 0x0800).toBe(0x0800);
    const nameLength = zip.readUInt16LE(26);
    expect(zip.subarray(30, 30 + nameLength).toString('utf8')).toBe('ğüş.txt');
  });

  it('compresses repetitive content', () => {
    const data = Buffer.alloc(100_000, 'a');
    expect(createZip([{ name: 'a.txt', data }]).length).toBeLessThan(2_000);
  });
});
