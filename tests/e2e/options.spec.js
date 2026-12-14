import { test, expect, docUrl } from './helpers.js';

test('changing the theme in options updates an open document immediately', async ({ context, page, extensionId }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(docUrl('turkce.md'));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const options = await context.newPage();
  await options.goto(`chrome-extension://${extensionId}/options/options.html`);
  await options.locator('[data-setting="theme"]').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('font size slider changes the document text size', async ({ context, page, extensionId }) => {
  await page.goto(docUrl('turkce.md'));
  await expect(page.locator('article h1')).toBeVisible();
  const options = await context.newPage();
  await options.goto(`chrome-extension://${extensionId}/options/options.html`);
  await options.locator('[data-setting="fontSize"]').fill('20');
  await expect.poll(() => page.locator('article p').first().evaluate((el) => getComputedStyle(el).fontSize)).toBe('20px');
  await expect(options.locator('output[for="fontSize"]')).toHaveText('20 px');
});

test('options page shows saved values and the welcome guide on first install', async ({ context, extensionId }) => {
  const options = await context.newPage();
  await options.goto(`chrome-extension://${extensionId}/options/options.html?welcome=1`);
  await expect(options.locator('#welcome')).toBeVisible();
  await expect(options.locator('[data-setting="liveReload"]')).toBeChecked();
  await options.locator('[data-setting="readingMode"]').check();
  await options.reload();
  await expect(options.locator('[data-setting="readingMode"]')).toBeChecked();
  await expect(options.locator('#welcome')).toBeHidden();
});

test('popup reports file access and switches the theme', async ({ context, page, extensionId }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(docUrl('turkce.md'));
  await expect(page.locator('article h1')).toBeVisible();
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${extensionId}/popup/popup.html`);
  await expect(popup.locator('#file-access')).toHaveAttribute('data-state', 'granted');
  await popup.locator('button[data-theme-choice="dark"]').click();
  await expect(popup.locator('button[data-theme-choice="dark"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('ui pages have no untranslated message keys', async ({ context, extensionId }) => {
  for (const p of ['options/options.html', 'popup/popup.html']) {
    const ui = await context.newPage();
    await ui.goto(`chrome-extension://${extensionId}/${p}`);
    await expect(ui.locator('body')).not.toHaveText(/__MSG_|\bopt[A-Z]\w+|\bpopup[A-Z]\w+/);
  }
});

test('ui text uses the intended size and hidden buttons stay hidden', async ({ context, extensionId }) => {
  const options = await context.newPage();
  await options.goto(`chrome-extension://${extensionId}/options/options.html`);
  await expect(options.locator('#file-access')).toHaveAttribute('data-state', 'granted');
  expect(await options.locator('label[for="theme"]').evaluate((el) => getComputedStyle(el).fontSize)).toBe('14px');
  await expect(options.locator('#open-details')).toBeHidden();
});

test('first-run state: file access off shows the guide button that opens the extension details', async ({ context, extensionId }) => {
  await context.addInitScript(() => {
    if (globalThis.chrome?.extension) chrome.extension.isAllowedFileSchemeAccess = async () => false;
  });
  for (const p of ['popup/popup.html', 'options/options.html']) {
    const ui = await context.newPage();
    await ui.goto(`chrome-extension://${extensionId}/${p}`);
    await expect(ui.locator('#file-access')).toHaveAttribute('data-state', 'denied');
    await expect(ui.locator('#file-access-title')).toHaveText('Local files are not allowed yet');
    await expect(ui.locator('#file-access-hint')).toContainText('Allow access to file URLs');
    const button = ui.locator('#open-details');
    await expect(button).toBeVisible();
    const [tab] = await Promise.all([context.waitForEvent('page'), button.click()]);
    await expect.poll(() => tab.url()).toContain(`extensions/?id=${extensionId}`);
    await tab.close();
  }
});
