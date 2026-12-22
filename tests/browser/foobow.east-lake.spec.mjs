import { test, expect } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({page}) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
});

async function shore(page, base) {
  await page.goto(base + '/app/?view=map&lang=en');
  await page.locator('[data-visit=lake]').click();
  await page.locator('#spotActionBtn').click();
  await expect(page.locator('#ritualTitle')).toContainText('Kohaku');
  await expect(page.locator('#dive')).toHaveCount(0);
}

async function release(page) {
  const action = page.locator('[data-deed-action]');
  await action.press('Enter');
  await expect(action).toContainText('Release');
  await action.press('Space');
  await expect(page.locator('#dive')).toBeVisible();
  await expect(page.locator('#dive')).toBeFocused();
}

test('the landing landscape can be pinned without sound or an early 3D download', async ({page}) => {
  const requests = [];
  page.on('request', r => requests.push(r.url()));
  await withStaticServer(async base => {
    await page.goto(base + '/?lang=zh-Hans');
    await page.locator('#landscapeButton').click({timeout:4000});
    await page.selectOption('#cadence','fixed');
    await page.selectOption('#season','summer');
    await page.selectOption('#appearance','dark');
    await page.locator('#applyLandscape').click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-season','summer');
    await expect(page.locator('html')).toHaveAttribute('data-light','dark');
    await expect(page.locator('#headerEnter')).toHaveAttribute('aria-pressed','false');
    expect(requests.some(url => url.includes('/three/'))).toBe(false);
    await page.locator('#quietMomentsCta').click();
    await expect(page.locator('body')).toHaveClass(/dark/);
    await expect(page.locator('[data-visit=lake]')).toHaveAttribute('aria-pressed','true');
  });
});

test('scene collections preview, cancel and recover independently from theme and visits', async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/?lang=en');
    await page.evaluate(()=>{
      localStorage.setItem('foobow.appearance.v1',JSON.stringify({cadence:'fixed',season:'spring',mode:'dark',collection:'../missing'}));
      localStorage.setItem('foobow.visits.v1','[]');
    });
    await page.reload();
    await page.locator('#landscapeButton').click();
    await expect(page.locator('#collection')).toHaveValue('lake-v1',{timeout:1800});
    await page.selectOption('#collection','garden-v1');
    await expect(page.locator('#landscapePreview')).toHaveAttribute('src',/stream\.webp$/);
    await page.locator('#cancelLandscape').click();
    await expect(page.locator('.hero .lake')).toHaveAttribute('src',/arrival\.webp$/);
    await page.locator('#landscapeButton').click();
    await page.selectOption('#collection','garden-v1');
    await page.locator('#applyLandscape').click();
    await page.reload();
    await expect(page.locator('.hero .lake')).toHaveAttribute('src',/stream\.webp$/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#profileCollection')).toHaveValue('garden-v1');
    await expect(page.locator('.album-cover')).toHaveAttribute('src',/stream\.webp$/);
    await page.selectOption('#profileCollection','lake-v1');
    await expect(page.locator('.album-cover')).toHaveAttribute('src',/arrival\.webp$/);
    await expect(page.locator('body')).toHaveClass(/dark/);
    await page.selectOption('#profileCollection','garden-v1');
    await page.route('**/stream.webp', r=>r.abort());
    await page.goto(base+'/?lang=en');
    await expect(page.locator('.hero .lake')).toHaveAttribute('src',/arrival\.webp$/);
    expect(await page.evaluate(()=>localStorage.getItem('foobow.visits.v1'))).toBe('[]');
  });
});

test('one virtual guest encounter, optional swim, local only, revisit and remove', async ({page}) => {
  await withStaticServer(async base => {
    await shore(page,base);
    const action = page.locator('[data-deed-action]');
    await action.press('Enter');
    await page.locator('[data-deed-reset]').click();
    await expect(action).not.toContainText('Release');
    await release(page);
    const stored = () => page.evaluate(() => localStorage.getItem('foobow.visits.v1'));
    expect(await stored()).toBeNull();
    await expect(page.locator('#performRitual')).toBeHidden();
    await page.locator('#dive').click();
    await expect(page.locator('#swim')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#dive')).toBeFocused();
    await page.locator('#keepVisit').click();
    const [visit] = JSON.parse(await stored());
    expect(visit).toEqual({place:'lake',fish:'kohaku',activity:'release-fish',version:1,date:expect.stringMatching(/^\d{4}-\d\d-\d\d$/)});
    await expect(page.locator('#keepVisit')).toBeDisabled();
    await page.locator('#returnMap').click();
    await expect(page.locator('[data-visit=lake]')).toHaveAttribute('aria-pressed','true');
    await page.goto(base + '/app/?view=profile&lang=en');
    await page.locator('[data-revisit]').click();
    await release(page);
    await expect(page.locator('#keepVisit')).toBeDisabled();
    expect(JSON.parse(await stored())).toHaveLength(1);
    expect(await page.evaluate(()=>window.state.deeds)).toBe(0);
    await page.locator('nav [data-target=profile]').first().click();
    await page.locator('[data-forget]').click();
    await expect(page.locator('[data-revisit]')).toHaveCount(0);
    await page.reload();
    expect(await stored()).toBeNull();
  });
});

test('changing a score is quiet by default and preserves the visitor’s sound choice',async ({page})=>{
  await page.addInitScript(()=>{
    window.notesPlayed=[];
    const start=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(...args){
      window.notesPlayed.push(this.frequency.value);
      return start.apply(this,args);
    };
  });
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=profile&lang=en');
    const scores=page.locator('#soundtrack');
    const play=page.locator('#albumSong');
    await expect(scores.locator('option')).toHaveCount(3,{timeout:1800});
    await scores.selectOption('bamboo-v1');
    expect(await page.evaluate(()=>window.notesPlayed)).toEqual([]);
    await play.click();
    await expect.poll(()=>page.evaluate(()=>window.notesPlayed.length)).toBeGreaterThan(0);
    const first=await page.evaluate(()=>window.notesPlayed.splice(0)[0]);
    await scores.selectOption('moon-v1');
    await expect(play).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>page.evaluate(()=>window.notesPlayed.length)).toBeGreaterThan(0);
    expect(await page.evaluate(()=>window.notesPlayed[0])).not.toBe(first);
    await play.click();
    await page.reload();
    await expect(scores).toHaveValue('moon-v1');
    await expect(play).toHaveAttribute('aria-pressed','false');
    await page.goto(base+'/?lang=en');
    await page.locator('#landscapeButton').click();
    await expect(scores).toHaveValue('moon-v1');
    await scores.selectOption('lake-v1');
    await page.locator('#cancelLandscape').click();
    await page.locator('#landscapeButton').click();
    await expect(scores).toHaveValue('moon-v1');
    expect(await page.evaluate(()=>window.notesPlayed)).toEqual([]);
  });
});

test('opted-in music softens underwater, returns to shore and can be stopped during the dive', async ({page})=>{
  await page.addInitScript(()=>{
    const create = AudioContext.prototype.createBiquadFilter;
    AudioContext.prototype.createBiquadFilter = function(...args) {
      const filter = create.apply(this,args);
      window.testCutoff = filter.frequency;
      return filter;
    };
  });
  await withStaticServer(async base=>{
    await shore(page,base);
    const cutoff = ()=>page.evaluate(()=>window.testCutoff?.value ?? 0);
    expect(await cutoff()).toBe(0);
    await page.locator('#lakeSong').click();
    await expect.poll(cutoff,{timeout:2200}).toBeGreaterThan(10000);
    await release(page);
    await page.locator('#dive').click();
    await expect.poll(cutoff).toBeLessThan(1500);
    await page.locator('#surface').click();
    await expect.poll(cutoff).toBeGreaterThan(10000);
    await page.locator('#dive').click();
    await page.locator('#swimMute').press('Enter');
    await expect(page.locator('#swimMute')).toBeHidden();
    await expect(page.locator('#surface')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#lakeSong')).toHaveAttribute('aria-pressed','false');
    await page.locator('#dive').click();
    await expect(page.locator('#swimMute')).toBeHidden();
    await page.keyboard.press('Escape');
  });
});

test('no storage or motion required, independent portrait, cancellation clears input',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>{
    Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};
  });
  await withStaticServer(async base=>{
    await shore(page,base);
    await page.locator('[data-deed-stage]').click();
    await page.locator('[data-deed-action]').click();
    await expect(page.locator('[data-deed-stage] canvas')).toHaveCount(0);
    await page.locator('#keepVisit').click();
    await expect(page.locator('#keepResult')).toContainText('could not');
    await page.locator('#makeCard').click();
    await page.locator('#cardCaption').fill('A little peace');
    await page.keyboard.press('Escape');
    await expect(page.locator('#makeCard')).toBeFocused();
    await page.locator('#makeCard').click();
    await expect(page.locator('#cardCaption')).toHaveValue('');
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#saveCard').click()]);
    const bytes=await readFile(await download.path());
    expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([1080,1350]);
    expect(bytes.includes('A little peace')).toBe(false);
    expect(await page.evaluate(()=>window.state.deeds)).toBe(0);
  });
});

test('mainland preference survives reload, list and Baidu search agree without tile requests',async ({page})=>{
  const tiles=[];
  page.on('request',r=>{if(r.url().includes('tile.openstreetmap.org'))tiles.push(r.url())});
  await page.addInitScript(()=>localStorage.setItem('foobow.region','cn'));
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=map&lang=zh-Hans');
    for (const [key,name] of [['hill','磨山'],['temple','归元寺'],['lake','东湖']]) {
      await page.locator('[data-visit='+key+']').press('Enter');
      const dest=new URL(await page.locator('#baiduPlace').getAttribute('href'));
      expect(dest.origin).toBe('https://map.baidu.com');
      expect(decodeURIComponent(dest.pathname)).toBe('/search/武汉'+name);
      expect(dest.search).toBe('');
      await expect(page.locator('#spotName')).toContainText(name);
    }
    expect(tiles).toHaveLength(0);
    await expect(page.locator('.water-frame')).toBeHidden();
  });
});
