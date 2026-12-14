import { expect, test } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';

// Use the actual app entry point and module graph, not the file:// fallback.
async function catalog(page, check, query = '') {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
  await withStaticServer(async base => {
    await page.goto(base + '/app/?view=deeds' + query);
    await expect(page.locator('#screen-deeds')).toBeVisible();
    await check();
  });
  expect(errors).toEqual([]);
}

const scene = (page, id) => page.locator(`[data-deed-scene="${id}"]`);
const item = (page, id) => page.locator(`#deedList [data-deed-id="${id}"]`);
const history = page => page.evaluate(() => {
  const { karma, deeds, activity, lightsReleased } = window.state;
  return { karma, deeds, activity, lightsReleased };
});

async function touchOrClick(target, hasTouch, position) {
  if (hasTouch) await target.tap({ position });
  else await target.click({ position });
}

test('动物 → 寒冬雪中施食 scatters seed, feeds birds and restarts without recording', async ({ page, hasTouch }) => {
  await catalog(page, async () => {
    const before = await history(page);
    await page.locator('#languageSelect').selectOption('zh-Hans');
    const animals = page.locator('#deedCategoryRow').getByRole('button', { name: '动物' });
    await touchOrClick(animals, hasTouch);
    await expect(animals).toHaveAttribute('aria-pressed', 'true');
    const birds = page.locator('#deedList').getByRole('button', { name: /寒冬雪中施食/ });
    await touchOrClick(birds, hasTouch);
    await expect(birds).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#ritualTitle')).toHaveText('寒冬雪中施食');
    await expect(page.locator('#ritualTitle')).toBeFocused();
    const winter = scene(page, 'winter-birds');
    const scatter = winter.getByRole('button', { name: '撒下谷粒' });
    const record = page.locator('#performRitual');
    await expect(scatter).toBeVisible();
    await expect(winter.locator('[data-winter-bird]')).toHaveCount(3);
    await expect(page.locator('[data-water-koi], #koiTouchTarget, .koi-main')).toHaveCount(0);
    await expect(page.locator('#deedRitualPreview')).not.toContainText(/执行仪式|水面|锦鲤/);
    await expect(record).toBeHidden();

    // Read immediately after one physical gesture: no start gate, timer or second tap.
    await touchOrClick(winter.locator('[data-deed-stage]'), hasTouch);
    expect(await winter.getAttribute('data-count')).toBe('1');
    await expect(winter.locator('[data-winter-seeds]')).toBeVisible();
    await expect(winter.locator('[data-winter-bird][data-fed]')).toHaveCount(1);
    await expect(winter.getByRole('status')).toContainText('两只小鸟');
    await scatter.press('Enter');
    await expect(winter.locator('[data-winter-seeds]')).toHaveCount(2);
    await expect(record).toBeHidden();
    await scatter.press('Space');
    await expect(winter.locator('[data-winter-bird][data-fed]')).toHaveCount(3);
    await expect(winter).toHaveAttribute('data-complete', 'true');
    await expect(record).toBeVisible();
    expect(await history(page)).toEqual(before);

    const restart = winter.locator('[data-deed-reset]');
    await restart.press('Enter');
    await expect(restart).toBeFocused();
    await expect(winter.locator('[data-winter-seeds], [data-fed]')).toHaveCount(0);
    await expect(winter).toHaveAttribute('data-count', '0');
    await expect(record).toBeHidden();
    await scatter.press('Space');
    await expect(winter).toHaveAttribute('data-count', '1');
    await page.reload();
    expect(await history(page)).toEqual(before);
    await expect(winter).toHaveAttribute('data-count', '0');
  });
});

test('localized search, empty state and paging stay inside the active category', async ({ page }) => {
  await catalog(page, async () => {
    const winter = scene(page, 'winter-birds');
    const search = page.getByRole('searchbox', { name: '搜索善举' });
    await expect(winter).toBeVisible();
    await expect(page.locator('#deedCategoryRow [aria-pressed="true"]')).toHaveText('动物');
    await search.fill('寒冬');
    await expect(page.locator('#deedList [data-deed-id]')).toHaveCount(1);
    await expect(item(page, 'winter-birds')).toHaveAttribute('aria-pressed', 'true');
    await search.fill('找不到这项善举');
    await expect(page.getByText('没有符合搜索条件的善举。')).toBeVisible();
    await expect(page.locator('#deedRitualPreview')).toBeHidden();
    await page.getByRole('button', { name: '清除搜索' }).click();
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('');
    await expect(page.locator('#deedList [data-deed-id]')).toHaveCount(4);
    await expect(winter).toBeVisible();
    const next = page.locator('#nextDeed');
    await next.press('Enter');
    await expect(next).toBeFocused();
    await expect(scene(page, 'release-fish')).toBeVisible();
    await expect(item(page, 'release-fish')).toHaveAttribute('aria-pressed', 'true');
    await expect(winter).toHaveCount(0);
    await page.locator('#previousDeed').press('Space');
    await expect(winter).toBeVisible();
    await expect(page.locator('#deedList [aria-pressed="true"]')).toHaveCount(1);
  }, '&deed=winter-birds&lang=zh-Hans');
});

test('reduced motion preserves visible feedback and localized actions in all six languages', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await catalog(page, async () => {
    const winter = scene(page, 'winter-birds');
    const labels = new Set();
    const hints = new Set();
    const titles = new Set();
    for (const locale of ['fr', 'es', 'th', 'ja', 'zh-Hans', 'en']) {
      await page.locator('#languageSelect').selectOption(locale);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      const action = winter.locator('[data-deed-action]');
      await expect(action).toHaveAccessibleName(/\S/);
      titles.add(await page.locator('#ritualTitle').innerText());
      labels.add(await action.innerText());
      hints.add(await winter.locator('[data-deed-hint]').innerText());
      await action.press('Enter');
      await expect(winter.locator('[data-winter-seeds]')).toBeVisible();
      await expect(winter.locator('[data-fed]')).toBeVisible();
      expect(await winter.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
      await winter.locator('[data-deed-reset]').press('Space');
      await expect(winter).toHaveAttribute('data-count', '0');
    }
    expect(labels.size).toBe(6);
    expect(hints.size).toBe(6);
    expect(titles.size).toBe(6);
    await item(page, 'release-fish').press('Enter');
    const pond = scene(page, 'release-fish');
    await pond.getByRole('button', { name: 'Release a koi' }).press('Enter');
    await expect(pond.locator('[data-water-koi]')).toBeVisible();
    await expect(pond.locator('[data-water-ripple]')).toHaveCount(0);
  }, '&deed=winter-birds');
});

test('other scenes have distinct touch targets, keyboard completion and no shared progress', async ({ page, hasTouch }) => {
  await catalog(page, async () => {
    const before = await history(page);
    // First hit in the illustration's 360 × 330 viewBox, then the equivalent native control.
    for (const [id, x, y, total] of [
      ['shelter-day', 160, 240, 3],
      ['walk-neighbour-dog', 152, 269, 4],
      ['coastline-cleanup', 58, 201, 5],
      ['anonymous-blessing', 180, 256, 3],
      ['elder-crosswalk', 44, 99, 4],
    ]) {
      await item(page, id).press('Enter');
      const game = scene(page, id);
      const stage = game.locator('[data-deed-stage]');
      const action = game.locator('[data-deed-action]');
      await expect(game).toHaveAttribute('data-count', '0');
      await expect(page.locator('#performRitual')).toBeHidden();
      const box = await stage.boundingBox();
      await touchOrClick(stage, hasTouch, { x: x * box.width / 360, y: y * box.height / 330 });
      await expect(game).toHaveAttribute('data-count', '1');
      for (let i = 2; i <= total; i++) {
        await action.press('Enter');
        await expect(game).toHaveAttribute('data-count', String(i));
      }
      await expect(game).toHaveAttribute('data-complete', 'true');
      await expect(page.locator('#performRitual')).toBeVisible();
      expect(await history(page)).toEqual(before);
    }
    await item(page, 'read-aloud').press('Enter');
    await expect(page.locator('#ritualTitle')).toHaveText('Read aloud to a child');
    await expect(page.locator('[data-deed-scene]')).toHaveCount(0);
    await expect(page.locator('#performRitual')).toBeEnabled();
    expect(await history(page)).toEqual(before);
  });
});

test('an unavailable scene keeps the selected idea and never substitutes a pond', async ({ page }) => {
  await page.route('**/deed-scenes.mjs', route => route.abort());
  await catalog(page, async () => {
    const before = await history(page);
    await expect(page.locator('#ritualTitle')).toHaveText('Feed the winter birds');
    await expect(page.locator('#deedNotice')).toContainText('The scene is unavailable.');
    await expect(page.locator('[data-deed-scene], #koiTouchTarget')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Record a symbolic deed' })).toBeEnabled();
    expect(await history(page)).toEqual(before);
  }, '&deed=winter-birds');
});

test('French controls reflow at 320 CSS pixels with 200% root text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 690 });
  await catalog(page, async () => {
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect(page.locator('html')).toHaveCSS('font-size', '32px');
    const action = scene(page, 'winter-birds').getByRole('button', { name: 'Disperser des graines' });
    await expect(action).toBeVisible();
    const overflow = () => page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const selectors = '.deed-toolbar, #deedSearchInput, #deedRitualPreview, #ritualTitle, [data-deed-hint], [data-deed-stage], .deed-actions button, #performRitual';
      return [...document.querySelectorAll(selectors)].filter(el => {
        const box = el.getBoundingClientRect();
        return box.width && (box.x < -1 || box.right > width + 1 || el.scrollWidth > el.clientWidth + 1);
      }).map(el => el.id || el.outerHTML.slice(0, 65));
    });
    expect(await overflow()).toEqual([]);
    for (let i = 1; i <= 3; i++) {
      await action.press('Space');
      await expect(scene(page, 'winter-birds')).toHaveAttribute('data-count', String(i));
    }
    await expect(page.locator('#performRitual')).toBeVisible();
    expect(await overflow()).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }, '&deed=winter-birds&lang=fr');
});
