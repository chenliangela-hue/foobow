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
    await page.locator('.nav-item[data-target="map"]').click();
    await page.locator('#spotActionBtn').click();
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await page.locator('.nav-item[data-target="today"]').click();
    await play.click();
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await expect(play).toHaveAttribute('aria-pressed', 'false');
  });
});

test('landscape navigation and private reflections survive a return without leaking inputs',async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/?lang=zh-Hans');
    await expect(page.locator('#langSelect')).toHaveValue('zh-Hans');
    await expect(page.locator('#siteNav a')).toHaveCount(5);
    await expect(page.locator('[data-lake-song]')).toHaveAttribute('aria-pressed','false');
    await page.locator('#siteNav a').nth(2).click();
    await expect(page.locator('#screen-wishes')).toBeVisible();
    await expect(page.locator('#languageSelect')).toHaveValue('zh-Hans');
    const field=page.locator('#privateWish');
    await field.fill('private-visit-only');
    await page.locator('#reflect').click();
    await expect(page.locator('#wishReply')).not.toBeEmpty();
    await page.locator('[data-target=profile]').first().click();
    await page.locator('nav [data-target=wishes]').click();
    await expect(field).toHaveValue('');
    expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage,location.href]))).not.toContain('private-visit-only');
  });
});

test('landscape places keep a usable list even without a mainland browser key', async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=map');
    await expect(page.locator('[data-marker]')).toHaveCount(3);
    for (const marker of await page.locator('[data-marker]').all()) {
      await expect(marker).toBeVisible();
      expect(await marker.evaluate(element=>{
        const point=element.getBoundingClientRect();
        const map=element.closest('.water-frame').getBoundingClientRect();
        return point.left >= map.left && point.right <= map.right;
      })).toBe(true);
    }
    await page.locator('[data-marker=temple]').press('Enter');
    await expect(page.locator('#spotName')).toContainText('Guiyuan');
    await page.selectOption('#region','cn');
    await expect(page.locator('#regionStatus')).toContainText('Baidu');
    await expect(page.locator('#waterTiles img')).toHaveCount(0);
    await page.locator('[data-visit=lake]').click();
    await page.locator('#spotActionBtn').click();
    await expect(page.locator('#deedPlace')).toContainText('East Lake');
    await page.locator('#returnMap').click();
    await expect(page.locator('[data-visit=lake]')).toHaveAttribute('aria-pressed','true');
  });
});

test('landscape underwater view opens after release, pauses and returns without credit', async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=water');
    await page.locator('#spotActionBtn').click();
    const dive=page.locator('#dive');
    await expect(dive).toBeHidden();
    for(let i=0;i<3;i++)await page.locator('[data-deed-action]').press('Enter');
    await dive.click();
    await expect(page.locator('#swim')).toBeVisible();
    await expect(page.locator('#swim')).toContainText('Cyprinus rubrofuscus');
    const pause = page.locator('#swimPause');
    await expect(page.locator('#swim [role=status]')).not.toContainText('Entering');
    if (await pause.isVisible()) {
      await page.keyboard.press('ArrowLeft');
      await pause.click();
      await expect(pause).toHaveText('Resume');
      await pause.click();
      await expect(pause).toHaveText('Pause');
      await page.locator('#swim canvas').evaluate(c=>c.dispatchEvent(new Event('webglcontextlost')));
      await expect(page.locator('#swim [role=status]')).toContainText('Still underwater');
    }
    await page.keyboard.press('Escape');
    await expect(dive).toBeFocused();
    await expect(page.locator('#performRitual')).toBeEnabled();
    expect(await page.evaluate(()=>window.state.deeds)).toBe(0);
    await page.locator('[data-deed-reset]').click();
    await expect(dive).toBeHidden();
    await page.emulateMedia({reducedMotion:'reduce'});
    for (let i=0;i<3;i++) await page.locator('[data-deed-action]').click();
    await dive.click();
    await expect(page.locator('#swim [role=status]')).toContainText('Still underwater');
    await expect(page.locator('#swim canvas')).toHaveCount(0);
    await page.locator('#surface').click();
    expect(await page.evaluate(()=>window.state.deeds)).toBe(0);
  });
});
