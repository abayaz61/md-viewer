import { test, expect, docUrl, httpUrl, setSettings } from './helpers.js';

test.describe('mermaid', () => {
  test('renders diagrams, isolates a broken one, and keeps the rest', async ({ page }) => {
    await page.goto(docUrl('diagram.md'));
    await expect(page.locator('.mermaid-diagram svg')).toHaveCount(2, { timeout: 15_000 });
    await expect(page.locator('.mermaid-error')).toHaveCount(1);
    await expect(page.locator('.mermaid-error pre')).toContainText('this is not valid');
    await expect(page.locator('pre.mermaid-src')).toHaveCount(0);
    expect(page.mdvErrors).toEqual([]);
  });

  test('re-renders diagrams for the new theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(docUrl('diagram.md'));
    const first = page.locator('.mermaid-diagram').first();
    await expect(first).toHaveAttribute('data-mermaid-theme', 'default', { timeout: 15_000 });
    await page.keyboard.press('t'); // light
    await page.keyboard.press('t'); // dark
    await expect(first).toHaveAttribute('data-mermaid-theme', 'dark');
    await expect(first.locator('svg')).toHaveCount(1);
  });

  test('does not load mermaid for documents without diagrams', async ({ page }) => {
    const requests = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto(docUrl('math.md'));
    await expect(page.locator('article h1')).toBeVisible();
    await page.waitForTimeout(300);
    expect(requests.some((u) => u.includes('mermaid'))).toBe(false);
  });
});

test.describe('math', () => {
  test('renders formulas with KaTeX fonts and shows errors inline', async ({ page }) => {
    await page.goto(docUrl('math.md'));
    await expect(page.locator('.katex').first()).toBeVisible();
    await expect(page.locator('.katex-display')).toHaveCount(1);
    const fontsOk = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('16px KaTeX_Main');
    });
    expect(fontsOk).toBe(true);
    await expect(page.locator('article')).toContainText('burada');
  });
});

test.describe('external images', () => {
  test('are blocked when the setting is on, and load on request', async ({ page, context }) => {
    await setSettings(context, { blockExternalImages: true });
    const pixelRequests = [];
    page.on('request', (r) => { if (r.url() === httpUrl('pixel.png')) pixelRequests.push(r.url()); });
    await page.goto(docUrl('images.md'));
    const placeholder = page.locator('button.mdv-blocked-img');
    await expect(placeholder).toHaveCount(1);
    await expect(placeholder).toContainText('localhost:41793');
    await page.waitForTimeout(300);
    expect(pixelRequests).toEqual([]);
    await expect(page.locator('img[alt="yerel"]')).toHaveJSProperty('complete', true);
    await placeholder.click();
    await expect(page.locator('img[alt="piksel"]')).toHaveAttribute('src', httpUrl('pixel.png'));
    await expect.poll(() => pixelRequests.length).toBe(1);
  });

  test('load normally by default', async ({ page }) => {
    await page.goto(docUrl('images.md'));
    await expect(page.locator('img[alt="piksel"]')).toHaveAttribute('src', httpUrl('pixel.png'));
    await expect(page.locator('button.mdv-blocked-img')).toHaveCount(0);
  });
});
