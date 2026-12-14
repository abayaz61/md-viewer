import { test, expect, generatedUrl, setSettings } from './helpers.js';
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve(import.meta.dirname, '.generated', 'live.md');
const filler = Array.from({ length: 60 }, (_, i) => `Satır ${i + 1}, kaydırma için dolgu metni.\n`).join('\n');
const doc = (extra = '') => `# Canlı\n\n${extra}${filler}\n## Hedef Bölüm\n\nHedef metni.\n\n${filler}`;

test.beforeEach(() => fs.writeFileSync(file, doc()));

test('re-renders when the file changes and keeps the reading position', async ({ page }) => {
  await page.goto(generatedUrl('live.md'));
  const target = page.locator('[id="hedef-bölüm"]');
  await expect(target).toBeAttached();
  await target.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(200);
  const before = await target.evaluate((el) => el.getBoundingClientRect().top);

  fs.writeFileSync(file, doc('## Yeni Bölüm\n\nYeni eklenen paragraf.\n\n'));
  await expect(page.locator('[id="yeni-bölüm"]')).toBeAttached({ timeout: 3000 });
  const after = await page.locator('[id="hedef-bölüm"]').evaluate((el) => el.getBoundingClientRect().top);
  expect(Math.abs(after - before)).toBeLessThanOrEqual(50);
  await expect(page.locator('#mdv-toc a', { hasText: 'Yeni Bölüm' })).toHaveCount(1);
});

test('does not re-render when live reload is turned off', async ({ page, context }) => {
  await setSettings(context, { liveReload: false });
  await page.goto(generatedUrl('live.md'));
  await expect(page.locator('article h1')).toHaveText('Canlı');
  fs.writeFileSync(file, doc('## Yeni Bölüm\n\n'));
  await page.waitForTimeout(2500);
  await expect(page.locator('[id="yeni-bölüm"]')).toHaveCount(0);
});
