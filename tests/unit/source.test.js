import { describe, it, expect, beforeEach } from 'vitest';
import { pickSource } from '../../src/content/source.js';

describe('pickSource', () => {
  let calls;
  beforeEach(() => {
    calls = 0;
    globalThis.chrome = { runtime: { sendMessage: async () => { calls++; return { ok: true, text: 'from-sw' }; } } };
  });

  it('uses the page text when the browser decoded it as UTF-8', async () => {
    expect(await pickSource('file:///a.md', 'UTF-8', 'from-page')).toBe('from-page');
    expect(calls).toBe(0);
  });
  it('re-reads a local file through the service worker when the page encoding is not UTF-8', async () => {
    expect(await pickSource('file:///a.md', 'windows-1254', 'bozuk')).toBe('from-sw');
  });
  it('falls back to the page text when the service worker cannot read', async () => {
    globalThis.chrome.runtime.sendMessage = async () => ({ ok: false });
    expect(await pickSource('file:///a.md', 'windows-1254', 'page')).toBe('page');
  });
  it('never asks the service worker for web pages', async () => {
    expect(await pickSource('https://x.test/a.md', 'windows-1252', 'page')).toBe('page');
    expect(calls).toBe(0);
  });
});

describe('readSource line endings', () => {
  it('normalizes CRLF so the text matches what the page shows', async () => {
    globalThis.chrome = { runtime: { sendMessage: async () => ({ ok: true, text: 'a\r\nb\rc' }) } };
    const { readSource } = await import('../../src/content/source.js');
    expect(await readSource('file:///a.md')).toBe('a\nb\nc');
  });
});
