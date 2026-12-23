import { expect, test } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';
import { stillPictures } from './koi-helpers.mjs';

test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
});

test('Today starts quietly with one navigation and a reachable check-in', async ({ page }) => {
  await withStaticServer(async base => {
    await page.goto(base + '/app/');
    await expect(page.locator('#zenMiniPlayer')).toBeHidden();
    await expect(page.locator('nav:visible')).toHaveCount(1);
    await expect(page.locator('.mood[aria-pressed=true]')).toBeInViewport();
    await page.locator('[data-mood="grateful"]').press('Enter');
    await expect(page.locator('[data-mood="grateful"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-mood="grateful"]')).toBeFocused();
    await page.locator('.nav-item[data-target="profile"]').click();
    await page.locator('#sub a[href*="page=settings"]').click();
    await page.locator('#albumChants').click();
    await expect(page.locator('#chantsDialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.locator('#readingSize [value=large]').check();
    await page.locator('#profileTheme [value=dark]').check();
    for (const target of ['today', 'profile', 'community', 'map']) {
      await page.locator('.nav-item[data-target="' + target + '"]').click();
      await expect(page.locator('#screen-' + target)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), target).toBeLessThanOrEqual(1);
    }
  });
});

test('water choices follow the selected language', async ({ page }) => {
  await withStaticServer(async base => {
    await page.goto(`${base}/app/?view=water`);
    const descriptions = page.locator('[data-water]');
    const english = await descriptions.allTextContents();
    for (const locale of ['zh-Hans', 'fr', 'es', 'th', 'ja']) {
      await page.locator('#languageSelect').selectOption(locale);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      const translated = await descriptions.allTextContents();
      expect(translated).toHaveLength(3);
      expect(translated.every((text, index) => text && text !== english[index])).toBe(true);
    }
  });
});

test('deed search has a recoverable empty state and Map opens the matching deed', async ({ page }) => {
  await stillPictures(page);
  await withStaticServer(async base => {
    await page.goto(`${base}/app/`);
    const nav = page.locator('.bottom-nav');
    await nav.locator('[data-target="map"]').click();
    await page.locator('#placeListMode').click();
    await page.locator('#openCatalog').click();
    const search = page.getByRole('searchbox', { name: 'Search deeds' });
    await search.fill('zz-no-matching-deed');
    await expect(page.getByText('No deeds match your search.')).toBeVisible();
    await expect(page.locator('#deedRitualPreview')).toBeHidden();
    await page.getByRole('button', { name: 'Clear search' }).click();
    await expect(search).toHaveValue('');
    await expect(search).toBeFocused();
    await expect(page.locator('.deed-item').first()).toBeVisible();

    await search.fill('zz-no-matching-deed');
    await nav.locator('[data-target="map"]').click();
    await page.locator('#spotActionBtn').click();
    await expect(page).toHaveURL(/\/play\/koi-release\//);
    await expect(page.locator('#whereFish')).toContainText('Kohaku');
    await page.locator('#back').click();
    await expect(page.locator('#deedSearchInput')).toHaveValue('');
    await expect(search).toBeHidden();
    await expect(page.locator('#spotActionBtn')).toBeVisible();
    await page.locator('#placeListMode').click();
    await page.locator('#openCatalog').press('Enter');
    await expect(search).toBeVisible();
    await expect(page.locator('#deedList [data-deed-id]')).toHaveCount(19);
  });
});

test('personal settings and local community draft are clearly labeled', async ({ page }) => {
  await withStaticServer(async base => {
    await page.goto(`${base}/app/`);
    const nav = page.locator('.bottom-nav');
    await nav.locator('[data-target="profile"]').click();
    await page.locator('#sub a[href*="page=privacy"]').click();
    await expect(page.getByRole('heading', { name: 'Privacy', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Merit progress' })).toBeHidden();
    await nav.locator('[data-target="community"]').click();
    await page.locator('#kindnessWall > summary').click();
    await expect(page.getByText('Posts in this preview stay on this device.')).toBeVisible();
    await expect(page.getByText('Illustrative preview')).toBeVisible();
  });
});
