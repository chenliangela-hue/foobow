import { test, expect } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';
import { dailyChoice } from '../../apps/api/src/daily.mjs';

test.beforeEach(async ({page}) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
});

test('the six moods match the API and a place can override the suggestion', async ({page}) => {
  await withStaticServer(async base => {
    await page.goto(base + '/app/');
    await expect(page.locator('[data-place]')).toHaveCount(4);
    for (const mood of ['calm','grateful','heavy','anxious','lonely','hopeful']) {
      await page.locator('[data-mood="' + mood + '"]').press('Enter');
      await expect(page.locator('[data-place][aria-pressed=true]')).toHaveAttribute('data-place', dailyChoice(mood).slug);
    }
    await page.locator('[data-place="elder-crosswalk"]').click();
    await page.locator('#beginKindness').click();
    await expect(page.locator('[data-deed-scene="elder-crosswalk"]')).toBeVisible();
  });
});

test('Today fits doubled text in every supported language', async ({page}) => {
  await withStaticServer(async base => {
    await page.goto(base + '/app/');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const locales = await page.locator('#languageSelect option').evaluateAll(items => items.map(item => item.value));
    for (const locale of locales) {
      await page.locator('#languageSelect').selectOption(locale);
      await expect(page.locator('#recommendedDeed')).not.toBeEmpty();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), locale).toBe(true);
    }
  });
});

test('daily credit is separate from play, explicit recording and reflection', async ({page}) => {
  await withStaticServer(async base => {
    await page.goto(base + '/app/');
    const stats = () => page.evaluate(() => [window.state.karma, window.state.deeds, window.state.journal]);
    const [karma, deeds] = await stats();
    await page.locator('[data-mood="heavy"]').click();
    await page.locator('#completeDaily').click();
    await page.reload();
    await expect(page.locator('#completeDaily')).toBeDisabled();
    await page.locator('#completeDaily').dispatchEvent('click');
    await page.locator('#beginKindness').click();
    const lantern = page.locator('[data-deed-scene="anonymous-blessing"]');
    for (let i=0; i<3; i++) await lantern.locator('[data-deed-action]').press('Enter');
    expect(await stats()).toEqual([karma+4, deeds, '']);
    await page.locator('#performRitual').click();
    await page.locator('#reflectToday').click();
    await expect(page.locator('#journalEntry')).toBeFocused();
    expect(await stats()).toEqual([karma+9, deeds+1, '']);
    await page.locator('#journalEntry').fill('A pause');
    await page.reload();
    await expect(page.locator('#journalEntry')).toHaveValue('A pause');
  });
});

test('blocked storage and missing Web Audio still allow quiet play', async ({page}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Unavailable', 'QuotaExceededError'); };
    window.AudioContext = window.webkitAudioContext = undefined;
  });
  await withStaticServer(async base => {
    await page.goto(base + '/app/');
    await expect(page.locator('#lakeSong')).toBeDisabled();
    await page.locator('[data-mood="grateful"]').click();
    await expect(page.locator('#storageNotice')).toBeVisible();
    await page.locator('#beginKindness').click();
    await expect(page.locator('[data-deed-scene="elder-crosswalk"]')).toBeVisible();
  });
});

test('music waits for consent and pauses when the page leaves', async ({page}) => {
  await withStaticServer(async base => {
    await page.goto(base + '/app/');
    const play = page.locator('#lakeSong');
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#lakeVolume').press('ArrowRight');
    await expect(page.locator('#lakeVolume')).toHaveValue('25');
    await page.locator('.nav-item[data-target="blessings"]').click();
    await page.locator('[data-quiet-puzzle="stream"]').click();
    const puzzleSong = page.locator('#quietPuzzle [data-lake-song]');
    await expect(puzzleSong).toHaveAttribute('aria-pressed', 'true');
    await puzzleSong.click();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await puzzleSong.click();
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await expect(play).toHaveAttribute('aria-pressed', 'false');
  });
});
