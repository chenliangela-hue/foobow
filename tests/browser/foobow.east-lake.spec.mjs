import { test, expect } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';
import { readFile } from 'node:fs/promises';
import { stillPictures, phase, enterKoi, releaseKoi as release, diveKoi, surfaceKoi } from './koi-helpers.mjs';

test.beforeEach(async ({page}) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
});

async function shore(page, base) {
  await page.goto(base + '/app/?view=map&lang=en');
  await page.locator('[data-paint=lake]').click();
  await page.locator('#spotActionBtn').click();
  await expect(page).toHaveURL(/\/play\/koi-release\/\?lang=en&from=/);
  await phase(page, 'arrive');
  await expect(page.locator('#whereFish')).toContainText('Kohaku');
}

test('a legacy lake address replaces its history entry without a Back loop', async ({page}) => {
  await stillPictures(page);
  await withStaticServer(async base => {
    await page.goto(base + '/app/?view=map&place=temple&lang=ja');
    await page.goto(base + '/app/?view=deeds&place=lake&deed=release-fish&lang=ja');
    await expect(page).toHaveURL(/\/play\/koi-release\/\?lang=ja&from=/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await page.goBack();
    await expect(page).toHaveURL(/\/app\/\?view=map&place=temple&lang=ja$/);
    await expect(page.locator('[data-paint=temple]')).toHaveAttribute('aria-pressed', 'true');
    await page.goForward();
    await expect(page).toHaveURL(/\/play\/koi-release\/\?lang=ja&from=/);
  });
});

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
    await expect(page.locator('#lakeSong')).toHaveAttribute('aria-pressed','false');
    expect(requests.some(url => url.includes('/three/'))).toBe(false);
    await page.locator('#quietMomentsCta').click();
    await expect(page.locator('body')).toHaveClass(/dark/);
    await expect(page.locator('[data-paint=lake]')).toHaveAttribute('aria-pressed','true');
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
    await page.locator('#sub a[href*="page=settings"]').click();
    await expect(page.locator('#profileCollection [value=garden-v1]')).toBeChecked();
    await expect(page.locator('.album-cover')).toHaveAttribute('src',/stream\.webp$/);
    await page.locator('#profileCollection [value=lake-v1]').check();
    await expect(page.locator('.album-cover')).toHaveAttribute('src',/arrival\.webp$/);
    await expect(page.locator('body')).toHaveClass(/dark/);
    await page.locator('#profileCollection [value=garden-v1]').check();
    await page.route('**/stream.webp', r=>r.abort());
    await page.goto(base+'/?lang=en');
    await expect(page.locator('.hero .lake')).toHaveAttribute('src',/arrival\.webp$/);
    expect(await page.evaluate(()=>localStorage.getItem('foobow.visits.v1'))).toBe('[]');
  });
});

test('one virtual guest encounter, optional swim, local only, revisit and remove', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    await shore(page,base);
    await enterKoi(page);
    await page.keyboard.press('Escape');
    await phase(page, 'arrive');
    await expect(page.locator('#primary')).not.toContainText('Send it on its way');
    await release(page);
    const stored = () => page.evaluate(() => localStorage.getItem('foobow.visits.v1'));
    expect(await stored()).toBeNull();
    await expect(page.locator('#performRitual')).toBeHidden();
    await diveKoi(page);
    await page.keyboard.press('Escape');
    if (await page.locator('html').getAttribute('data-phase') === 'rise') await page.locator('#primary').click();
    await phase(page, 'shore');
    await expect(page.locator('#farewell')).toBeVisible();
    await page.locator('#keep').press('Enter');
    const [visit] = JSON.parse(await stored());
    expect(visit).toEqual({place:'lake',fish:'kohaku',activity:'release-fish',version:1,date:expect.stringMatching(/^\d{4}-\d\d-\d\d$/)});
    await expect(page.locator('#keep')).toBeDisabled();
    await page.locator('#map').click();
    await expect(page.locator('[data-paint=lake]')).toHaveAttribute('aria-pressed','true');
    await page.goto(base + '/app/?view=profile&lang=en');
    await expect(page.locator('#visits')).toContainText('Kohaku');
    await page.locator('[data-revisit]').click();
    expect(new URL(page.url()).searchParams.get('from')).toBe('/app/?view=profile');
    await release(page);
    await page.locator('#second').click();
    await phase(page, 'shore');
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect(JSON.parse(await stored())).toHaveLength(1);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/\/app\/\?view=profile$/);
    await expect.poll(()=>page.evaluate(()=>window.state?.deeds)).toBe(0);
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
    await page.locator('#sub a[href*="page=settings"]').click();
    const scores=page.locator('#soundtrack');
    const play=page.locator('#albumSong');
    await expect(scores.locator('input[type=radio]')).toHaveCount(3,{timeout:1800});
    await scores.locator('[value=bamboo-v1]').check();
    expect(await page.evaluate(()=>window.notesPlayed)).toEqual([]);
    await play.click();
    await expect.poll(()=>page.evaluate(()=>window.notesPlayed.length)).toBeGreaterThan(0);
    const first=await page.evaluate(()=>window.notesPlayed.splice(0)[0]);
    await scores.locator('[value=moon-v1]').check();
    await expect(play).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>page.evaluate(()=>window.notesPlayed.length)).toBeGreaterThan(0);
    expect(await page.evaluate(()=>window.notesPlayed[0])).not.toBe(first);
    await play.click();
    await page.reload();
    await expect(scores.locator('[value=moon-v1]')).toBeChecked();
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

for (const mode of ['still pictures', 'reduced motion']) test(`a touch before the lake has loaded still brings the koi, with ${mode}`, async ({ page }) => {
  test.setTimeout(120_000);
  const faults = []; let open; const loaded = new Promise(done => { open = done; });
  page.on('pageerror', error => faults.push(error.message));
  if (mode === 'still pictures') await stillPictures(page); else await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/koi-release\/assets\/vista\.webp/, async route => { await loaded; await route.continue(); });
  await withStaticServer(async base => {
    await page.goto(base + '/play/koi-release/?lang=en', { waitUntil: 'commit' });
    await enterKoi(page);
    await page.locator('#primary').press('Enter');
    open();
    await expect(page.locator('#primary')).toContainText('Send it on its way', { timeout: 45_000 });
    expect(faults).toEqual([]);
  });
});

test('opted-in lake sound softens underwater, returns to shore and can be stopped during the dive', async ({page})=>{
  test.setTimeout(180_000); // draws the real 3D scene, often without a graphics card
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(()=>{
    const create = AudioContext.prototype.createBiquadFilter;
    AudioContext.prototype.createBiquadFilter = function(...args) {
      const filter = create.apply(this,args);
      (window.testFilters ??= []).push(filter);
      return filter;
    };
  });
  await withStaticServer(async base=>{
    await shore(page,base);
    const cutoff = ()=>page.evaluate(()=>window.testFilters?.find(f=>f.type==='lowpass')?.frequency.value ?? 0);
    expect(await cutoff()).toBe(0);
    await page.locator('#sound').click();
    await expect.poll(cutoff,{timeout:2200}).toBeGreaterThan(10000);
    await release(page);
    await diveKoi(page);
    await expect.poll(cutoff).toBeLessThan(1500);
    await surfaceKoi(page);
    await expect.poll(cutoff).toBeGreaterThan(10000);
    // The rest is about the switch, not the scene: go on with still pictures.
    await page.locator('#lake').evaluate(c=>c.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
    await page.locator('#again').click();
    await release(page);
    await diveKoi(page);
    await page.locator('#sound').press('Enter');
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
    await expect(page.locator('#sound')).toBeFocused();
    await surfaceKoi(page);
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
    await page.locator('#again').click();
    await release(page);
    await diveKoi(page);
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
    await surfaceKoi(page);
  });
});

test('no storage or motion required, independent portrait, cancellation clears input',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>{
    Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};
  });
  await withStaticServer(async base=>{
    await shore(page,base);
    await page.goto(page.url()+'&still');
    await release(page);
    await page.locator('#second').click();
    await phase(page, 'shore');
    await expect(page.locator('html')).not.toHaveClass(/awake/);
    await expect(page.locator('#still')).toBeVisible();
    await page.locator('#keep').click();
    await expect(page.locator('#keepNote')).toContainText('Not saved');
    await page.locator('#card').click();
    await expect(page.locator('#cardImage')).toHaveAttribute('src',/^data:image\/png/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#card')).toBeFocused();
    await page.locator('#card').click();
    const [portrait]=await Promise.all([page.waitForEvent('download'),page.locator('#cardSave').click()]);
    const portraitBytes=await readFile(await portrait.path());
    expect([portraitBytes.readUInt32BE(16),portraitBytes.readUInt32BE(20)]).toEqual([1200,1600]);
    await page.keyboard.press('Escape');
    await page.locator('#map').click();
    await page.locator('#topNav [data-target=wishes]').click();
    // The app's editable card still clears cancelled private text.
    await page.locator('#wishCard').click();
    await page.locator('#cardCaption').fill('A little peace');
    await page.keyboard.press('Escape');
    await expect(page.locator('#wishCard')).toBeFocused();
    await page.locator('#wishCard').click();
    await expect(page.locator('#cardCaption')).toHaveValue('');
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#saveCard').click()]);
    const bytes=await readFile(await download.path());
    expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([1080,1350]);
    expect(bytes.includes('A little peace')).toBe(false);
    await expect.poll(()=>page.evaluate(()=>window.state?.deeds)).toBe(0);
  });
});

test('mainland preference survives reload, list and Baidu search agree without tile requests',async ({page})=>{
  const tiles=[];
  page.on('request',r=>{if(r.url().includes('tile.openstreetmap.org'))tiles.push(r.url())});
  await page.addInitScript(()=>localStorage.setItem('foobow.region','cn'));
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=map&layout=real&lang=zh-Hans');
    for (const [key,name] of [['hill','磨山'],['temple','归元寺'],['lake','东湖']]) {
      await page.locator('[data-paint='+key+']').press('Enter');
      const dest=new URL(await page.locator('#baiduPlace').getAttribute('href'));
      expect(dest.origin).toBe('https://map.baidu.com');
      expect(decodeURIComponent(dest.pathname)).toBe('/search/武汉'+name);
      expect(dest.search).toBe('');
      await expect(page.locator('#spotName')).toContainText(name);
    }
    expect(tiles).toHaveLength(0);
    await expect(page.locator('.water-frame')).toBeHidden();
    const address=page.url();
    await page.reload();
    await expect(page.locator('.atlas-map')).toHaveAttribute('data-mode','real');
    await expect(page.locator('.atlas-map')).toHaveAttribute('data-paper','baidu');
    await expect(page.locator('#mapModeOsmBtn')).toBeVisible();
    expect(tiles).toHaveLength(0);
    expect(page.url()).toBe(address);
    await page.selectOption('#region','world');
    await expect(page.locator('.atlas-map')).toHaveAttribute('data-mode','real');
    expect(page.url()).toBe(address);
    await expect.poll(()=>tiles.length).toBeGreaterThan(0);
  });
});
