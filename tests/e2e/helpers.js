import { test as base, chromium, expect } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';

// MDV_DIST=chromium runs the suite against the minified production build (file:// tests only).
const extPath = path.resolve(import.meta.dirname, '..', '..', 'dist', process.env.MDV_DIST ?? 'chromium-test');

export const test = base.extend({
  context: async ({}, use) => {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mdv-e2e-'));
    const context = await chromium.launchPersistentContext(profile, {
      channel: 'chromium',
      headless: true,
      args: [`--disable-extensions-except=${extPath}`, `--load-extension=${extPath}`],
    });
    await use(context);
    await context.close();
    fs.rmSync(profile, { recursive: true, force: true });
  },
  extensionId: async ({ context }, use) => {
    let [sw] = context.serviceWorkers();
    if (!sw) sw = await context.waitForEvent('serviceworker');
    await use(new URL(sw.url()).host);
  },
  page: async ({ context, extensionId }, use) => {
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' && m.text().includes('[mdv]')) errors.push(m.text()); });
    page.mdvErrors = errors;
    await use(page);
  },
});

export { expect };

/** Writes settings through the extension's service worker before a page loads. */
export async function setSettings(context, patch) {
  let [sw] = context.serviceWorkers();
  if (!sw) sw = await context.waitForEvent('serviceworker');
  await sw.evaluate(async (p) => {
    const { settings = {} } = await chrome.storage.sync.get('settings');
    await chrome.storage.sync.set({ settings: { ...settings, ...p } });
  }, patch);
}

export const docUrl = (name) => pathToFileURL(path.resolve(import.meta.dirname, 'docs', name)).href;
export const generatedUrl = (name) => pathToFileURL(path.resolve(import.meta.dirname, '.generated', name)).href;
export const httpUrl = (name) => `http://localhost:41793/${name}`;
