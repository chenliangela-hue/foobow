import { expect, test } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';

test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
});

test('gallery lists only the new puzzles and retired URLs return to the gallery', async ({ page }) => {
  await withStaticServer(async baseUrl => {
    await page.goto(baseUrl);
    await page.getByRole('link', { name: 'Browse games' }).press('Enter');
    await expect(page.locator('#games-gallery-title')).toBeFocused();
    const tiles = page.locator('.games-gallery .game-tile');
    await expect(tiles).toHaveCount(3);
    await expect(tiles.first()).toBeEnabled();
    await page.locator('.games-gallery').screenshot({ path: test.info().outputPath('gallery.png') });
    await page.keyboard.press('Tab');
    await expect(tiles.first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'After the Rain' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tiles.first()).toBeFocused();
    for (const retired of ['play/lamp', 'play/courtyard', 'sanctuary', 'sanctuary/dive', 'review']) {
      await page.goto(`${baseUrl}/${retired}/`);
      await expect(page).toHaveURL(/\/app\/\?view=rituals$/);
    }
  });
});

test('After the Rain routes water and starts another puzzle with a distinct layout', async ({ page }) => {
  await withStaticServer(async baseUrl => {
    await page.goto(`${baseUrl}/app/?view=rituals`);
    await page.getByRole('button', { name: /After the Rain/ }).press('Enter');
    const cells = page.locator('.puzzle-board button');
    for (const index of [4, 5, 1, 2, 6, 7]) {
      for (let turn = 0; turn < 3 - index % 2; turn += 1) await cells.nth(index).press('Enter');
    }
    await expect(page.getByRole('dialog').getByRole('status')).toHaveText('The pond is flowing.');
    await expect(page.locator('.puzzle-board .wet')).toHaveCount(6);
    await expect(cells.nth(7)).toHaveClass(/water-edge/);
    await page.getByRole('button', { name: 'New board' }).click();
    await expect(cells.nth(8)).toHaveAccessibleName(/Spring/);
    await expect(page.locator('.water-edge')).toHaveCount(0);
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('spring');
  });
});

test('The Herbarium handles a mismatch, matches every pair and resets', async ({ page }) => {
  await withStaticServer(async baseUrl => {
    await page.addInitScript(() => { Math.random = () => .999; });
    await page.goto(`${baseUrl}/app/?view=rituals`);
    await page.getByRole('button', { name: /The Herbarium/ }).click();
    const cells = page.locator('.puzzle-board button');
    await cells.nth(0).click();
    await cells.nth(1).click();
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('Try another pair');
    await page.waitForTimeout(1200);
    await expect(cells.first()).toHaveAccessibleName('Clover, tile 1');
    await expect(page.locator('.revealed')).toHaveCount(2);
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('Try another pair');
    for (let index = 0; index < 6; index += 1) {
      await cells.nth(index).click();
      await expect(page.locator('.revealed:not(.matched)')).toHaveCount(1);
      await cells.nth(index + 6).click();
    }
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('Collection complete');
    await expect(page.locator('.puzzle-board button.matched svg')).toHaveCount(12);
    await expect(page.locator('.puzzle-board')).not.toContainText('undefined');
    await page.getByRole('button', { name: 'New board' }).click();
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('0 of 6 pairs');
  });
});

test('Courtyard Mosaic handles invalid placement, undo and completion', async ({ page }) => {
  await withStaticServer(async baseUrl => {
    await page.goto(`${baseUrl}/app/?view=rituals`);
    await page.getByRole('button', { name: /Courtyard Mosaic/ }).click();
    const cells = page.locator('.puzzle-board button');
    await expect(cells.first()).toHaveClass(/anchor/);
    await expect(cells.nth(3)).not.toHaveClass(/anchor/);
    await cells.nth(3).click();
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('does not fit');
    await cells.nth(0).click();
    await page.getByRole('button', { name: 'Undo last piece' }).click();
    await expect(cells.nth(0)).toHaveAccessibleName(/empty/);
    await expect(cells.first()).toHaveClass(/anchor/);
    for (const index of [0, 3, 8, 10]) await cells.nth(index).click();
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('mosaic is complete');
    await expect(page.locator('.puzzle-board .anchor')).toHaveCount(0);
    await expect(cells.last()).toHaveCSS('background-image', /mosaic\.webp/);
    await expect(page.getByRole('dialog')).toBeInViewport();
    await page.getByRole('dialog').screenshot({ path: test.info().outputPath('mosaic.png') });
  });
});

test('arrow keys navigate each board without playing or wrapping', async ({ page }) => {
  await withStaticServer(async base => {
    await page.goto(base + '/app/?view=rituals');
    const cells = page.locator('.puzzle-board button');
    for (const game of ['stream','herbarium','mosaic']) {
      await page.locator('[data-quiet-puzzle="' + game + '"]').click();
      const before = await page.locator('.puzzle-status').textContent();
      await cells.nth(5).press('ArrowRight');
      await expect(cells.nth(6)).toBeFocused();
      await page.keyboard.press('ArrowUp');
      await expect(cells.nth(2)).toBeFocused();
      await page.keyboard.press('ArrowUp');
      await expect(cells.nth(2)).toBeFocused();
      await cells.nth(7).press('ArrowRight');
      await expect(cells.nth(7)).toBeFocused();
      await cells.nth(4).press('ArrowDown');
      await expect(cells.nth(game === 'stream' ? 4 : 8)).toBeFocused();
      await expect(page.locator('.puzzle-status')).toHaveText(before);
      await page.keyboard.press('Tab');
      await expect(cells.nth(game === 'stream' ? 5 : 9)).toBeFocused();
      await page.keyboard.press('Escape');
    }
  });
});

test('solving offers the next world without leaving the dialog', async ({ page }) => {
  await withStaticServer(async base => {
    await page.goto(base + '/app/?view=rituals');
    const tile = page.locator('[data-quiet-puzzle="mosaic"]');
    await tile.click();
    const next = page.locator('#puzzleNext');
    await expect(next).toBeHidden();
    const cells = page.locator('.puzzle-board button');
    for (const index of [0,3,8,10]) await cells.nth(index).click();
    await expect(next).toHaveAccessibleName(/After the Rain/);
    await cells.nth(10).press('Tab');
    await expect(next).toBeFocused();
    await page.locator('#puzzleUndo').click();
    await expect(next).toBeHidden();
    await cells.nth(10).click();
    await next.press('Enter');
    await expect(page.locator('#puzzleTitle')).toHaveText('After the Rain');
    await expect(page.locator('#puzzleTitle')).toBeFocused();
    await expect(next).toBeHidden();
    await expect(cells.nth(4)).toHaveAccessibleName(/Spring/);
    await page.keyboard.press('Escape');
    await expect(tile).toBeFocused();
  });
});

test('short screens keep the tray and actions in view without a jump on completion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await withStaticServer(async base => {
    await page.goto(base + '/app/?view=rituals');
    await page.locator('[data-quiet-puzzle="mosaic"]').click();
    const dialog = page.locator('#quietPuzzle');
    await expect.poll(() => dialog.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0);
    const music = dialog.locator('[data-lake-song]');
    await music.click();
    await expect(music).toHaveAttribute('aria-pressed', 'true');
    expect(await dialog.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0);
    const board = dialog.locator('.puzzle-board');
    const initial = await board.boundingBox();
    for (const index of [0, 3, 8, 10]) await board.locator('button').nth(index).click();
    expect(await board.boundingBox()).toEqual(initial);
    await page.locator('#puzzleUndo').click();
    await expect(board.locator('.anchor')).toHaveCount(1);
    await expect(board.locator('button').last()).toHaveCSS('background-image', 'none');
  });
});

test('each localized board stays playable without motion and returns focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    await page.goto(base + '/app/?view=rituals');
    const dialog = page.locator('#quietPuzzle');
    for (const lang of ['zh-Hans', 'fr', 'es', 'th', 'ja', 'en']) {
      await page.locator('#languageSelect').selectOption(lang);
      for (const game of ['stream', 'herbarium', 'mosaic']) {
        const tile = page.locator('[data-quiet-puzzle="' + game + '"]');
        await tile.press('Enter');
        await expect(dialog).toHaveAttribute('lang', lang);
        await expect(dialog.locator('h2')).toBeFocused();
        await expect(dialog.locator('h2')).toHaveText(await tile.locator('strong').textContent());
        const following = {stream:'herbarium',herbarium:'mosaic',mosaic:'stream'}[game];
        await expect(dialog.locator('#puzzleNext')).toContainText(await page.locator('[data-quiet-puzzle="' + following + '"] strong').textContent());
        await expect(dialog.locator('#puzzleNext')).toBeHidden();
        const cell = dialog.locator('.puzzle-board button:enabled').first();
        await cell.press('Space');
        await expect(dialog.getByRole('status')).not.toBeEmpty();
        expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
        await expect(dialog.locator('canvas')).toHaveCount(0);
        await page.keyboard.press('Escape');
        await expect(tile).toBeFocused();
      }
    }
  });
});

test('a blocked scene leaves a complete mosaic and replay available', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await withStaticServer(async base => {
    await page.goto(base + '/app/?view=rituals');
    await page.locator('[data-quiet-puzzle="mosaic"]').click();
    const cells = page.locator('.puzzle-board button');
    await cells.first().focus();
    await expect(page.locator('.puzzle-board .fits')).toHaveCount(4);
    for (const index of [0, 3, 8, 10]) await cells.nth(index).press('Enter');
    await expect(page.locator('#quietPuzzle')).toHaveAttribute('data-solved', '');
    await page.locator('#puzzleRestart').press('Enter');
    await expect(page.locator('#quietPuzzle')).not.toHaveAttribute('data-solved');
  });
});
