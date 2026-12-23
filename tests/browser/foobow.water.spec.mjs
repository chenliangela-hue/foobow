import { expect, test } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';

test.beforeEach(async ({page}) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
});

test('old game links lead to map deeds without a separate games or deeds tab', async ({page}) => {
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=rituals');
    await expect(page.locator('#screen-map')).toBeVisible();
    await expect(page.locator('nav [data-target=blessings], nav [data-target=deeds], [data-quiet-puzzle]')).toHaveCount(0);
    await page.locator('[data-spot-id=toronto-crosswalk]').first().click();
    await expect(page.locator('#spotActionBtn')).toContainText('Help elder');
    await page.locator('#spotActionBtn').click();
    await expect(page.locator('[data-deed-scene=elder-crosswalk]')).toBeVisible();
    await page.locator('#returnMap').click();
    await expect(page.locator('#spotName')).toHaveText('Toronto crosswalk');
  });
});

test('release in a chosen sea, restart and return without silent rewards', async ({page}) => {
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=map');
    await page.locator('#mapModeOsmBtn').click();
    await page.locator('[data-water=sea]').click();
    await expect(page.locator('#spotKind')).toHaveText('Sea');
    const site=await page.locator('#spotName').textContent();
    await page.locator('#spotActionBtn').click();
    await expect(page.locator('#deedPlace')).toHaveText(site);
    const stage=page.locator('[data-deed-stage]');
    await expect(stage.locator('[data-seabed]')).toBeVisible();
    await expect(page.locator('[data-deed-action]')).toContainText('sea bream');
    await expect(page.locator('#ritualDesc')).toContainText('Pagrus major');
    const hint = page.locator('[data-deed-hint]');
    const first = await hint.textContent();
    await stage.click();
    await expect(hint).not.toHaveText(first);
    const second = await hint.textContent();
    const action=page.locator('[data-deed-action]');
    await action.press('Enter');
    await expect(hint).not.toHaveText(second);
    await action.press('Space');
    await expect(page.locator('#performRitual')).toBeEnabled();
    expect(await page.evaluate(()=>window.state.deeds)).toBe(0);
    await page.locator('[data-deed-reset]').click();
    await expect(page.locator('#performRitual')).toBeHidden();
    await page.locator('#returnMap').click();
    await expect(page.locator('[data-water=sea]')).toHaveAttribute('aria-pressed','true');
  });
});

test('a river remains playable when 3D is unavailable', async ({page}) => {
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
      return kind === 'webgl2' ? null : native.call(this,kind,...args);
    };
  });
  await withStaticServer(async base => {
    await page.goto(base+'/app/');
    await page.locator('#beginKindness').click();
    await page.locator('[data-water=river]').click();
    await expect(page.locator('#waterHelp')).toContainText('unavailable');
    await page.locator('#spotActionBtn').click();
    await expect(page.locator('[data-riverbed]')).toBeVisible();
    for (let i=0;i<3;i++) await page.locator('[data-deed-action]').press('Enter');
    await expect(page.locator('[data-water-koi]')).toHaveCount(3);
    await expect(page.locator('[data-deed-stage] canvas')).toHaveCount(0);
    await page.locator('#dive').click();
    await expect(page.locator('#swim [role=status]')).toContainText('Still underwater');
    await expect(page.locator('#swim canvas')).toHaveCount(0);
    await page.locator('#surface').click();
    await expect(page.locator('#performRitual')).toBeEnabled();
  });
});

test('a blue point sets the release site and a land tap cannot launch a release', async ({page}) => {
  await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({
    contentType: 'image/svg+xml', headers: {'access-control-allow-origin':'*'},
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><path fill="#aad3df" d="M0 0h128v256H0z"/><path fill="#feeec9" d="M128 0h128v256H128z"/></svg>'
  }));
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=water');
    const tiles=page.locator('#waterTiles');
    await page.waitForFunction(()=>document.querySelector('#waterTiles img')?.naturalWidth);
    const x=await tiles.evaluate(el=> (el.firstElementChild.offsetLeft+256)%256);
    // The tiles repeat every 256 px. On a wide screen the third column is clear of the place card.
    const point=offset=>({position:{x:(page.viewportSize().width>900?512:0)+(x+offset)%256,y:99}});
    await tiles.click(point(180));
    await expect(page.locator('#spotActionBtn')).toBeDisabled();
    await tiles.click(point(60));
    await expect(page.locator('#spotActionBtn')).toBeEnabled();
    await expect(page.locator('[data-water][aria-pressed=true]')).toHaveCount(0);
    const selection=await page.locator('#spotName').textContent();
    await page.locator('#spotActionBtn').click();
    await expect(page.locator('#deedPlace')).toHaveText(selection);
    expect(await page.evaluate(text=>JSON.stringify(localStorage).includes(text),selection)).toBe(false);
  });
});
