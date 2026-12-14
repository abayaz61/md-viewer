import { test, expect, docUrl } from './helpers.js';

test('renders files with an upper-case .MD extension', async ({ page }) => {
  await page.goto(docUrl('BUYUK-HARF.MD'));
  await expect(page.locator('article h1')).toHaveText('Büyük Harf');
});

test('mermaid follows an OS colour-scheme change while the theme is System', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(docUrl('diagram.md'));
  const first = page.locator('.mermaid-diagram').first();
  await expect(first).toHaveAttribute('data-mermaid-theme', 'default', { timeout: 15_000 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(first).toHaveAttribute('data-mermaid-theme', 'dark');
});

test('printing a dark-themed page uses light, readable colours', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(docUrl('diagram.md'));
  await expect(page.locator('.mermaid-diagram svg').first()).toBeVisible({ timeout: 15_000 });
  await page.goto(docUrl('turkce.md'));
  await expect(page.locator('article h1')).toBeVisible();
  await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
  const colors = await page.evaluate(() => {
    const style = (sel, prop) => getComputedStyle(document.querySelector(sel))[prop];
    return { body: style('body', 'backgroundColor'), string: style('.hljs-string', 'color'), link: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() };
  });
  expect(colors.body).toBe('rgb(255, 255, 255)');
  expect(colors.string).toBe('rgb(10, 48, 105)');
  expect(colors.link).toBe('#0969da');
});

test('dark mermaid diagrams are inverted for print', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(docUrl('diagram.md'));
  const first = page.locator('.mermaid-diagram').first();
  await expect(first).toHaveAttribute('data-mermaid-theme', 'dark', { timeout: 15_000 });
  await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
  expect(await first.evaluate((el) => getComputedStyle(el).filter)).toContain('invert');
});

test('dragging a settings slider does not flood synced storage', async ({ context, extensionId }) => {
  const options = await context.newPage();
  await options.goto(`chrome-extension://${extensionId}/options/options.html`);
  await expect(options.locator('output[for="fontSize"]')).toHaveText('16 px');
  const writes = await options.evaluate(async () => {
    let count = 0;
    const original = chrome.storage.sync.set.bind(chrome.storage.sync);
    chrome.storage.sync.set = (...args) => { count++; return original(...args); };
    const slider = document.querySelector('[data-setting="fontSize"]');
    for (let v = 12; v <= 28; v++) {
      slider.value = String(v);
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    }
    slider.value = '22';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    slider.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 800));
    return count;
  });
  expect(writes).toBeLessThanOrEqual(2);
  await expect(options.locator('output[for="fontSize"]')).toHaveText('22 px');
  const stored = await options.evaluate(async () => (await chrome.storage.sync.get('settings')).settings.fontSize);
  expect(stored).toBe(22);
});
