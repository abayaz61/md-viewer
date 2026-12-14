import { test, expect, docUrl, generatedUrl, httpUrl } from './helpers.js';

test.describe('rendering', () => {
  test('renders a Turkish UTF-8 file with slug ids and title', async ({ page }) => {
    await page.goto(docUrl('turkce.md'));
    await expect(page.locator('article.markdown-body h1')).toHaveText('Kurulum ve Çalıştırma');
    await expect(page.locator('article p').first()).toContainText('ğüşİıçö ĞÜŞÇÖ');
    await expect(page.locator('[id="kurulum-ve-çalıştırma"]')).toHaveCount(1);
    await expect(page).toHaveTitle('Kurulum ve Çalıştırma');
    expect(page.mdvErrors).toEqual([]);
  });

  test('leaves HTML pages whose URL ends in .md untouched', async ({ page }) => {
    await page.goto(httpUrl('html-page.md'));
    await expect(page.locator('h1')).toHaveText('Sahte');
    await page.waitForTimeout(500);
    await expect(page.locator('#mdv-toolbar')).toHaveCount(0);
  });

  test('renders plain-text markdown served over http in the test build', async ({ page }) => {
    await page.goto(httpUrl('turkce.md'));
    await expect(page.locator('article.markdown-body h1')).toHaveText('Kurulum ve Çalıştırma');
  });

  test('does not run script from the document', async ({ page }) => {
    await page.goto(docUrl('xss.md'));
    await expect(page.locator('article h1')).toHaveText('XSS denemesi');
    const link = page.locator('article a', { hasText: 'tıkla' });
    if (await link.count()) await link.click();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
  });

  test('renders a ~1 MB document in under 1.5 s (median of 3 loads)', async ({ page }) => {
    const times = [];
    for (let i = 0; i < 3; i++) {
      const start = Date.now();
      await page.goto(generatedUrl('orta.md'));
      await expect(page.locator('article.markdown-body h1')).toHaveText('Büyük Belge');
      times.push(Date.now() - start);
    }
    const median = times.sort((a, b) => a - b)[1];
    console.log(`orta.md render: ${times.join(', ')} ms (median ${median})`);
    expect(median).toBeLessThan(1500);
  });

  test('renders a 5 MB document and keeps the outline usable', async ({ page }) => {
    test.setTimeout(60_000);
    const start = Date.now();
    await page.goto(generatedUrl('buyuk.md'));
    await expect(page.locator('article.markdown-body h1')).toHaveText('Büyük Belge', { timeout: 30_000 });
    const elapsed = Date.now() - start;
    console.log(`buyuk.md render: ${elapsed} ms`);
    await page.locator('#mdv-toc a', { hasText: /^Bölüm 9000$/ }).click();
    await expect(page.locator('[id="bölüm-9000"]')).toBeInViewport();
  });
});

test.describe('outline', () => {
  test('lists every heading and navigates on click', async ({ page }) => {
    await page.goto(docUrl('turkce.md'));
    await expect(page.locator('article h1')).toBeVisible();
    const links = page.locator('#mdv-toc a');
    await expect(links).toHaveCount(await page.locator('article :is(h1,h2,h3,h4,h5,h6)').count());
    await links.filter({ hasText: 'Sık Sorulan Sorular' }).click();
    await expect.poll(() => page.evaluate(() => decodeURIComponent(location.hash))).toBe('#sık-sorulan-sorular');
    await expect(page.locator('[id="sık-sorulan-sorular"]')).toBeInViewport();
    await expect(links.filter({ hasText: 'Sık Sorulan Sorular' })).toHaveAttribute('aria-current', 'true');
  });

  test('highlights the section being read while scrolling', async ({ page }) => {
    await page.goto(docUrl('turkce.md'));
    await page.locator('[id="kullanım"]').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.getElementById('kullanım').scrollIntoView({ block: 'start' }));
    await expect(page.locator('#mdv-toc a[aria-current="true"]')).toHaveText('Kullanım');
  });

  test('marks the last heading when scrolled to the very bottom', async ({ page }) => {
    await page.goto(docUrl('short-end.md'));
    await expect(page.locator('article h1')).toBeVisible();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('#mdv-toc a[aria-current="true"]')).toHaveText('Son Bölüm');
  });

  test('keeps a clicked heading active even when the page cannot scroll it to the top', async ({ page }) => {
    await page.goto(docUrl('short-end.md'));
    await expect(page.locator('article h1')).toBeVisible();
    await page.locator('#mdv-toc a', { hasText: 'İkinci' }).click();
    await page.waitForTimeout(300);
    await expect(page.locator('#mdv-toc a[aria-current="true"]')).toHaveText('İkinci');
  });

  test('is hidden for a document without headings', async ({ page }) => {
    await page.goto(docUrl('no-headings.md'));
    await expect(page.locator('article p').first()).toContainText('Sadece metin');
    await expect(page.locator('#mdv-toc')).toBeHidden();
  });

  test('scrolls to the heading in the URL hash on load', async ({ page }) => {
    await page.goto(docUrl('turkce.md') + '#sık-sorulan-sorular');
    await expect(page.locator('[id="sık-sorulan-sorular"]')).toBeInViewport();
  });

  test('o toggles the outline', async ({ page }) => {
    await page.goto(docUrl('turkce.md'));
    await expect(page.locator('#mdv-toc')).toBeVisible();
    await page.keyboard.press('o');
    await expect(page.locator('#mdv-toc')).toBeHidden();
  });
});

test.describe('toolbar and modes', () => {
  test('t cycles system → light → dark and the choice survives a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(docUrl('turkce.md'));
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme-setting', 'system');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.keyboard.press('t');
    await expect(html).toHaveAttribute('data-theme-setting', 'light');
    await page.keyboard.press('t');
    await expect(html).toHaveAttribute('data-theme-setting', 'dark');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(200);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('system theme follows the OS colour scheme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(docUrl('turkce.md'));
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('r enables reading mode with a narrow column and no outline', async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(docUrl('turkce.md'));
    await expect(page.locator('article h1')).toBeVisible();
    await page.keyboard.press('r');
    await expect(page.locator('html')).toHaveClass(/mdv-reading/);
    await expect(page.locator('#mdv-toc')).toBeHidden();
    const width = await page.locator('article').evaluate((el) => el.getBoundingClientRect().width);
    expect(width).toBeLessThanOrEqual(720);
  });

  test('u shows the raw source', async ({ page }) => {
    await page.goto(docUrl('turkce.md'));
    await expect(page.locator('article h1')).toBeVisible();
    await page.keyboard.press('u');
    await expect(page.locator('#mdv-raw')).toBeVisible();
    await expect(page.locator('#mdv-raw')).toContainText('# Kurulum ve Çalıştırma');
    await expect(page.locator('article')).toBeHidden();
  });

  test('toolbar buttons carry accessible labels', async ({ page }) => {
    await page.goto(docUrl('turkce.md'));
    const buttons = page.locator('#mdv-toolbar button');
    expect(await buttons.count()).toBeGreaterThanOrEqual(6);
    for (const b of await buttons.all()) expect(await b.getAttribute('aria-label')).toBeTruthy();
  });

  test('? opens the shortcut help and Escape closes it', async ({ page }) => {
    await page.goto(docUrl('turkce.md'));
    await expect(page.locator('article h1')).toBeVisible();
    await page.keyboard.press('?');
    await expect(page.locator('#mdv-help')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mdv-help')).toBeHidden();
  });

  test('copy button copies the code block', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(docUrl('turkce.md'));
    const block = page.locator('.mdv-code').first();
    await block.hover();
    await block.locator('button.mdv-copy').click();
    await expect(block.locator('button.mdv-copy')).toHaveAttribute('data-state', 'copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("const selam = 'merhaba';");
  });
});
