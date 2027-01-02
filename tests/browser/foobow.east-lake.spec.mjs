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

test('one shore, four seasons: each has its own day and night, and stillness is respected', async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const requests=[];page.on('request',r=>requests.push(r.url()));
  await withStaticServer(async base=>{
    await page.goto(base+'/?lang=en');
    for (const season of ['spring','summer','autumn','winter']) for (const light of ['light','dark']) {
      await page.locator('#landscapeButton').click();
      await page.selectOption('#cadence','fixed');
      await page.selectOption('#season',season);
      await page.selectOption('#appearance',light);
      const name=new RegExp('year/'+season+(light==='dark'?'-night':'')+'\\.webp$');
      await expect(page.locator('#landscapePreview')).toHaveAttribute('src',name);
      await page.locator('#applyLandscape').click();
      await expect(page.locator('.hero .lake')).toHaveAttribute('src',name);
      expect(await page.locator('.hero .lake').evaluate(async i=>{await i.decode();return i.naturalWidth;})).toBe(1680);
    }
    await expect(page.locator('.hero .live')).toHaveCount(0);
    expect(requests.some(url=>url.includes('shore.mjs'))).toBe(false);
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
    await expect(page.locator('#collection')).toHaveValue('year-v1',{timeout:1800});
    await page.selectOption('#collection','garden-v1');
    await expect(page.locator('#landscapePreview')).toHaveAttribute('src',/stream\.webp$/);
    await page.locator('#cancelLandscape').click();
    await expect(page.locator('.hero .lake')).toHaveAttribute('src',/year\/spring-night\.webp$/);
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
    // The button on a wish leads to the card page; the way back is one step.
    await page.locator('#wishCard').click();
    await expect(page).toHaveURL(/view=wishes&page=card/);
    await expect(page.locator('#cardPageTitle')).toBeFocused();
    await page.goBack();
    await expect(page.locator('#wishCard')).toBeVisible();
    // The app's editable card under a story still clears cancelled private text.
    await page.goto(base+'/app/?view=community&page=stories&lang=en');
    await page.locator('#storyGreeting').click();
    await page.locator('#cardCaption').fill('A little peace');
    await page.keyboard.press('Escape');
    await expect(page.locator('#storyGreeting')).toBeFocused();
    await page.locator('#storyGreeting').click();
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
    for (const [key,name] of [['hill','磨山'],['temple','归元寺'],['street','昙华林'],['river','汉口江边'],['lake','东湖']]) {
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

test('the hill: plant a maple, keep it, find it again from the album, and return where it was opened', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=map&place=hill&layout=list&lang=en');
    await page.locator('[data-visit=hill] .press').click();
    await expect(page).toHaveURL(/\/play\/planting\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Come up the hill');
    for (const next of ['choose', 'settle', 'settle', 'settle', 'water', 'rest', 'shore']) await press(next);
    await expect(page.locator('#farewell')).toContainText('A virtual planting');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'hill', activity: 'plant-maple', version: 1, spot: [0, 0] }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=map&place=hill&layout=list/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('Mo Hill · Plant a maple');
    await page.locator('#visits [data-revisit]').click();
    await expect(page.locator('#welcome')).toContainText('The maple you planted is still here');
    await press('water');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
    // An old bookmark of the tree deed opens the hill.
    await page.goto(base+'/app/?view=deeds&place=hill&deed=plant-tree&lang=en');
    await expect(page).toHaveURL(/\/play\/planting\//);
  });
});

test('a maple card waits for its own picture, and never shows a koi when the picture is missing', async ({page}) => {
  // The koi's red patch: a colour the landscape does not have at this spot.
  const patch = () => page.locator('#postcard canvas').evaluate(c => [...c.getContext('2d').getImageData(317, 1086, 1, 1).data].slice(0, 3).join());
  const open = async row => {
    await page.evaluate(v => localStorage.setItem('foobow.visits.v1', JSON.stringify([v])), row);
    await page.reload();
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#postcard')).toBeVisible();
  };
  const maple = { place: 'hill', activity: 'plant-maple', version: 1, date: '2026-12-23', spot: [0, 0] };
  await withStaticServer(async base => {
    let release; const held = new Promise(done => { release = done; });
    await page.route('**/planting/assets/still-rest.webp', async route => { await held; await route.continue(); });
    await page.goto(base+'/app/?view=profile&lang=en');
    await open(maple);
    await expect(page.locator('#saveCard')).toBeDisabled();
    release();
    await expect(page.locator('#saveCard')).toBeEnabled();
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#saveCard').click()]);
    expect(file.suggestedFilename()).toBe('Foobow.png');
    await page.unroute('**/planting/assets/still-rest.webp');
    await page.route('**/planting/assets/still-rest.webp', route => route.abort());
    await open(maple);
    await expect(page.locator('#saveCard')).toBeEnabled();
    const without = await patch();
    await open({ place: 'lake', activity: 'release-fish', fish: 'kohaku', version: 1, date: '2026-12-23' });
    expect(await patch()).toBe('200,82,50');
    expect(without).not.toBe('200,82,50');
  });
});

test('the temple: choose a cushion, sit, keep it, find it again from the album, and return where it was opened', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=map&place=temple&layout=list&lang=en');
    await expect(page.locator('[data-visit=temple]')).toContainText('imagined');
    await page.locator('[data-visit=temple] .press').click();
    await expect(page).toHaveURL(/\/play\/cushion\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Step inside');
    await press('choose');
    await press('breathe');
    await page.locator('#second').click();
    await phase(page, 'rest');
    await press('shore');
    await expect(page.locator('#farewell')).toContainText('An imagined hall');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'temple', activity: 'sit-awhile', version: 1, seat: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=map&place=temple&layout=list/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('Guiyuan Temple · Sit awhile');
    await page.locator('#visits [data-revisit]').click();
    await expect(page.locator('#welcome')).toContainText('The cushion you sat on is still here');
    await press('choose');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    // Its card waits for its own picture.
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the wooden fish: open it from Wishes, knock, keep it, find it again from the album, and return where it was opened', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.locator('#privateWish').fill('test-only words');
    await page.locator('#sub').getByRole('link', { name: 'Wooden fish' }).click();
    await expect(page).toHaveURL(/view=wishes&page=muyu/);
    await expect(page).toHaveTitle('Wooden fish · Foobow');
    await expect(page.locator('#wishIntro')).toContainText('imagined');
    await expect(page.locator('#privateWish')).toBeHidden();
    // The way in is in sight without scrolling, above the bar of a phone.
    const door = page.locator('#wishVisit'), seen = await door.evaluate(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.bottom - 3) === e; });
    expect(seen).toBe(true);
    await door.click();
    await expect(page).toHaveURL(/\/play\/woodfish\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Come to the table');
    await press('choose');
    await press('play');
    await page.locator('#primary').click();
    await page.locator('#second').click();
    await phase(page, 'rest');
    await press('shore');
    await expect(page.locator('#farewell')).toContainText('An imagined room');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'quiet', activity: 'wooden-fish', version: 1, fish: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=wishes&page=muyu/);
    await expect(page.locator('#wishes-title')).toHaveText('Wooden fish');
    await page.locator('#sub').getByRole('link', { name: 'A blessing' }).click();
    await expect(page.locator('#privateWish')).toHaveValue('');
    await expect(page.locator('#wishVisit')).toBeHidden();
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('The rain room · Wooden fish');
    await page.locator('#visits [data-revisit]').click();
    await expect(page.locator('#welcome')).toContainText('The wooden fish you played is still here');
    await press('choose');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    // Its card waits for its own picture.
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the incense: open it from Wishes, let the clouds gather, keep it, find it again from the album, and return where it was opened', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.locator('#privateWish').fill('test-only words');
    await page.locator('#sub').getByRole('link', { name: 'Incense' }).click();
    await expect(page).toHaveURL(/view=wishes&page=incense/);
    await expect(page).toHaveTitle('Incense · Foobow');
    await expect(page.locator('#wishIntro')).toContainText('imagined');
    await expect(page.locator('#privateWish')).toBeHidden();
    // The way in is in sight without scrolling, above the bar of a phone.
    const door = page.locator('#wishVisit'), seen = await door.evaluate(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.bottom - 3) === e; });
    expect(seen).toBe(true);
    await door.click();
    await expect(page).toHaveURL(/\/play\/incense\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Sit at the table');
    await press('choose');
    await press('play');
    for (let breath = 0; breath < 4; breath++) await page.locator('#primary').click();
    await phase(page, 'rest');
    await press('shore');
    await expect(page.locator('#farewell')).toContainText('An imagined room');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'quiet', activity: 'incense', version: 1, incense: 0 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=wishes&page=incense/);
    await expect(page.locator('#wishes-title')).toHaveText('Incense');
    await page.locator('#sub').getByRole('link', { name: 'A blessing' }).click();
    await expect(page.locator('#privateWish')).toHaveValue('');
    await expect(page.locator('#wishVisit')).toBeHidden();
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('The night study · Incense');
    await page.locator('#visits [data-revisit]').click();
    await expect(page.locator('#welcome')).toContainText('The scent of your last visit still lingers here');
    await press('choose');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    // Its card waits for its own picture.
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the breath visit: open it from Wishes, breathe until the boat floats, keep it, find it again from the album, and return where it was opened', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.locator('#privateWish').fill('test-only words');
    await page.locator('#sub').getByRole('link', { name: 'Breathing' }).click();
    await expect(page).toHaveURL(/view=wishes&page=breath/);
    await expect(page).toHaveTitle('Breathing · Foobow');
    await expect(page.locator('#wishIntro')).toContainText('imagined');
    await expect(page.locator('#privateWish')).toBeHidden();
    // The way in is in sight without scrolling, above the bar of a phone.
    const door = page.locator('#wishVisit'), seen = await door.evaluate(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.bottom - 3) === e; });
    expect(seen).toBe(true);
    await door.click();
    await expect(page).toHaveURL(/\/play\/breath\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Walk to the water');
    await press('play');
    await expect(page.locator('#primary')).toHaveText('Take one breath');
    for (let breath = 0; breath < 4; breath++) await page.locator('#primary').click();
    await phase(page, 'rest');
    // The last breath never steps into the boat as well: for half a second the button waits.
    await page.waitForTimeout(600);
    await press('shore');
    await expect(page.locator('#farewell')).toContainText('An imagined sea');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'quiet', activity: 'breath', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=wishes&page=breath/);
    await expect(page.locator('#wishes-title')).toHaveText('Breathing');
    await page.locator('#sub').getByRole('link', { name: 'A blessing' }).click();
    await expect(page.locator('#privateWish')).toHaveValue('');
    await expect(page.locator('#wishVisit')).toBeHidden();
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('The blue bay · Breathing');
    await page.locator('#visits [data-revisit]').click();
    await expect(page.locator('#welcome')).toContainText('The sea remembers you, and the lamp is still lit');
    await press('play');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    // Its card waits for its own picture.
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the stream pebbles: open them from Wishes, set every stone, let the moon come, keep it, find it again from the album, and return where it was opened', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.locator('#privateWish').fill('test-only words');
    await page.locator('#sub').getByRole('link', { name: 'Stream pebbles' }).click();
    await expect(page).toHaveURL(/view=wishes&page=pebbles/);
    await expect(page).toHaveTitle('Stream pebbles · Foobow');
    await expect(page.locator('#wishIntro')).toContainText('imagined');
    await expect(page.locator('#privateWish')).toBeHidden();
    // The way in is in sight without scrolling, above the bar of a phone.
    const door = page.locator('#wishVisit'), seen = await door.evaluate(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.bottom - 3) === e; });
    expect(seen).toBe(true);
    await door.click();
    await expect(page).toHaveURL(/\/play\/pebbles\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Walk to the stream');
    await press('play');
    await expect(page.locator('#primary')).toHaveText('Set a stone');
    // On the rock or in the water: both are right, in any order.
    for (const way of ['#primary', '#second', '#primary', '#primary', '#second']) await page.locator(way).click();
    await phase(page, 'rest');
    // The last stone never calls the moon as well: for half a second the button waits.
    await page.waitForTimeout(600);
    await press('shore');
    await expect(page.locator('#farewell')).toContainText('An imagined stream');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'quiet', activity: 'pebbles', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=wishes&page=pebbles/);
    await expect(page.locator('#wishes-title')).toHaveText('Stream pebbles');
    await page.locator('#sub').getByRole('link', { name: 'A blessing' }).click();
    await expect(page.locator('#privateWish')).toHaveValue('');
    await expect(page.locator('#wishVisit')).toBeHidden();
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('The autumn stream · Stream pebbles');
    await page.locator('#visits [data-revisit]').click();
    await expect(page.locator('#welcome')).toContainText('The stones are back in the stream, waiting for your hand');
    await press('play');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    // Its card waits for its own picture.
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the prayer wheel: open it from Wishes, turn it by hand and by wind, wait for the light, keep it, find it again from the album, and return where it was opened', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.locator('#privateWish').fill('test-only words');
    await page.locator('#sub').getByRole('link', { name: 'Prayer wheel' }).click();
    await expect(page).toHaveURL(/view=wishes&page=wheel/);
    await expect(page).toHaveTitle('Prayer wheel · Foobow');
    await expect(page.locator('#wishIntro')).toContainText('imagined');
    await expect(page.locator('#privateWish')).toBeHidden();
    // The way in is in sight without scrolling, above the bar of a phone.
    const door = page.locator('#wishVisit'), seen = await door.evaluate(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.bottom - 3) === e; });
    expect(seen).toBe(true);
    await door.click();
    await expect(page).toHaveURL(/\/play\/wheel\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Walk to the wheel');
    await press('play');
    await expect(page.locator('#primary')).toHaveText('Turn the wheel');
    // A hand and the wind count the same.
    for (const way of ['#primary', '#second', '#primary', '#second']) await page.locator(way).click();
    await phase(page, 'rest');
    // The last turn never calls the sun as well: for a moment the button waits.
    await page.waitForTimeout(800);
    await press('shore');
    await expect(page.locator('#farewell')).toContainText('An imagined mountain');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'quiet', activity: 'wheel', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=wishes&page=wheel/);
    await expect(page.locator('#wishes-title')).toHaveText('Prayer wheel');
    await page.locator('#sub').getByRole('link', { name: 'A blessing' }).click();
    await expect(page.locator('#privateWish')).toHaveValue('');
    await expect(page.locator('#wishVisit')).toBeHidden();
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('The pavilion below the snow · Prayer wheel');
    await page.locator('#visits [data-revisit]').click();
    await expect(page.locator('#welcome')).toContainText('The wind has kept it turning for you');
    await press('play');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    // Its card waits for its own picture.
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the sky lantern: open it from Wishes, light it, let it go, send one more, rise with it, keep it, find it again from the album, and return where it was opened', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.locator('#privateWish').fill('test-only words');
    await page.locator('#sub').getByRole('link', { name: 'Sky lantern' }).click();
    await expect(page).toHaveURL(/view=wishes&page=lantern/);
    await expect(page).toHaveTitle('Sky lantern · Foobow');
    await expect(page.locator('#wishIntro')).toContainText('imagined');
    await expect(page.locator('#privateWish')).toBeHidden();
    // The way in is in sight without scrolling, above the bar of a phone.
    const door = page.locator('#wishVisit'), seen = await door.evaluate(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.bottom - 3) === e; });
    expect(seen).toBe(true);
    await door.click();
    await expect(page).toHaveURL(/\/play\/lantern\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Walk to the lantern');
    await press('play');
    await expect(page.locator('#primary')).toHaveText('Light it');
    await page.locator('#primary').click();
    await expect(page.locator('#primary')).toHaveText('Let it go');
    await press('rest');
    await expect(page.locator('#second')).toHaveText('Send one more');
    // Letting go never also leaves the shore: for a moment the button waits.
    await page.waitForTimeout(800);
    await page.locator('#second').click();
    await phase(page, 'rest');
    await press('shore');
    await expect(page.locator('#farewell')).toContainText('An imagined lake');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'quiet', activity: 'lantern', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=wishes&page=lantern/);
    await expect(page.locator('#wishes-title')).toHaveText('Sky lantern');
    await page.locator('#sub').getByRole('link', { name: 'A blessing' }).click();
    await expect(page.locator('#privateWish')).toHaveValue('');
    await expect(page.locator('#wishVisit')).toBeHidden();
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('The landing among the hills · Sky lantern');
    await page.locator('#visits [data-revisit]').click();
    await expect(page.locator('#welcome')).toContainText('By the water, another lantern is waiting for you');
    await press('play');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    // Its card waits for its own picture.
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the old street: open it from the map, light two doors, open a deed and come back to its door, keep it, find it again from the album', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async (id, next) => { await page.waitForTimeout(800); await page.locator(id).click(); await phase(page, next); };
    await page.goto(base+'/app/?view=map&lang=en');
    await page.locator('#sub').getByRole('link', { name: 'Streets' }).click();
    await expect(page).toHaveURL(/view=map&setting=street/);
    await expect(page.locator('[data-paint]:visible')).toHaveCount(1);
    await expect(page.locator('#spotName')).toContainText('Tanhualin');
    await page.locator('#spotActionBtn').click();
    await expect(page).toHaveURL(/\/play\/street\/\?lang=en&from=/);
    await press('#primary', 'door');
    await press('#primary', 'choose');
    // The name of the door takes the focus, and its deeds are ordinary links.
    await expect(page.locator('#dName')).toBeFocused();
    await expect(page.locator('#dList a')).toHaveCount(4);
    // Another door by its name, with the keyboard.
    await page.waitForTimeout(800);
    await page.locator('#doors button').nth(4).press('Enter');
    await phase(page, 'door');
    await press('#primary', 'choose');
    await page.locator('[data-deed=unplug-devices]').press('Enter');
    await expect(page).toHaveURL(/view=deeds&deed=unplug-devices/);
    await page.goBack();
    // Back at the same door, its lamp still lit, and nothing written down.
    await phase(page, 'choose');
    await expect(page.locator('#doors [aria-current]')).toHaveClass(/lit/);
    await expect(page.locator('#dList a')).toHaveCount(1);
    expect(await stored()).toEqual([]);
    await press('#whole', 'rest');
    await press('#primary', 'shore');
    await expect(page.locator('#farewell')).toContainText('An imagined lane');
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'street', activity: 'five-lamps', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=map&place=street&setting=street|view=map&setting=street&place=street/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('Tanhualin · Light a lamp');
    await page.locator('#visits [data-revisit]').click();
    await press('#primary', 'door');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    // Its card waits for its own picture.
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the deeds of the lake and the temple: their lines on the cards lead to their visits, and the old addresses still open the deeds', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const here = id => page.locator(`[data-deed-here="${id}"]:visible`);
    await page.goto(base+'/app/?view=map&place=lake&lang=en');
    await expect(page.locator('#spotDeeds a')).toHaveText(['Clean a coastline', 'Pick up five pieces of litter', 'Feed the winter birds']);
    // Every deed on the map has grown into a visit of its own. By mouse or touch, by keyboard, and back to the filter.
    const bells = /\/play\/bells\/\?lang=en&from=/;
    await page.goto(base+'/app/?view=map&setting=temple&lang=en');
    await expect(page.locator('#spotDeeds [data-deed-here]')).toHaveText(['Anonymous blessing']);
    await expect(page.locator('#spotDeeds [data-also-visit]')).toHaveText(['Wooden fish', 'Incense']);
    await here('anonymous-blessing').click();
    await expect(page).toHaveURL(bells);
    await page.goBack();
    await expect(page).toHaveURL(/view=map&setting=temple/);
    await expect(page.locator('#spotName')).toHaveText('Guiyuan Temple');
    await here('anonymous-blessing').press('Enter');
    await expect(page).toHaveURL(bells);
    // The other two places have no line of deeds on their card; old addresses still open the full page.
    for (const place of ['hill', 'street']) { await page.goto(base+'/app/?lang=en&view=map&place='+place); await expect(page.locator('#spotName')).not.toBeEmpty(); await expect(page.locator('#spotDeeds [data-deed-here]')).toHaveCount(0); }
    for (const id of ['coastline-cleanup', 'litter-five', 'winter-birds', 'anonymous-blessing']) {
      await page.goto(base+'/app/?lang=en&view=deeds&deed='+id);
      await expect(page.locator('#deedList [data-deed-id='+id+']')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#deedList')).toBeVisible();
      await expect(page.locator('#deedPlace')).toHaveText('');
    }
    expect(await page.evaluate(() => localStorage.getItem('foobow.visits.v1'))).toBeNull();
  });
});

test('clear water: every way in, five things lifted by hand and keyboard, keep it, find it again from the album, and the old deed still there', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async (id, next) => { await page.waitForTimeout(800); await page.locator(id).click(); await phase(page, next); };
    const line = () => page.locator('[data-deed-here="coastline-cleanup"]:visible'), visit = /\/play\/shore\/\?lang=en&from=/;
    // From the card of the lake, and back to the same line.
    await page.goto(base+'/app/?view=map&place=lake&lang=en');
    await line().click();
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText(/\S/);
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=map&place=lake/);
    // From the list, with the keyboard, back to the list.
    await page.goto(base+'/app/?view=map&layout=list&lang=en');
    await line().press('Enter');
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText(/\S/); // the page listens now
    await page.locator('#back').click();
    await expect(page).toHaveURL(/layout=list/);
    await expect(page.locator('#placeList')).toBeVisible();
    // From the contents page, also the one on the landing page.
    for (const start of ['/app/?view=wishes&lang=en', '/']) {
      await page.goto(base+start);
      if (start === '/') await page.locator('#languageSelect').selectOption('en');
      await page.locator('#contentsOpen').click();
      await page.locator('#contentsList').getByRole('link', { name: 'Clean a coastline' }).click();
      await expect(page).toHaveURL(visit);
    }
    // The old address with the lake leads to the visit and leaves no step behind for Back.
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.goto(base+'/app/?view=deeds&place=lake&deed=coastline-cleanup&lang=en');
    await expect(page).toHaveURL(visit);
    await phase(page, 'arrive');
    await page.goBack();
    await expect(page).toHaveURL(/view=wishes/);
    // The old address alone still opens the page of the deed, with the way to the water on it.
    await page.goto(base+'/app/?view=deeds&deed=coastline-cleanup&lang=en');
    await expect(page.locator('[data-deed-scene="coastline-cleanup"]')).toBeVisible();
    await expect(page.locator('#deedVisit')).toHaveText('Walk to the water · Clear water');
    await page.locator('#nextDeed').click();
    await expect(page.locator('#deedVisit')).toBeHidden();
    await page.locator('#previousDeed').click();
    await page.locator('#deedVisit').click();
    await expect(page).toHaveURL(visit);
    // The visit: a hand on the water, then the button, then the keyboard.
    await press('#primary', 'pick');
    await expect(page.locator('#second')).toBeHidden();
    await page.waitForTimeout(800);
    await page.locator('#scene').click({ position: { x: 180, y: 420 } });
    await expect(page.locator('#second')).toBeVisible();
    for (let n = 0; n < 3; n++) { await page.waitForTimeout(100); await page.locator('#primary').click(); }
    await phase(page, 'pick');
    await page.locator('#primary').press('Enter');
    await phase(page, 'rest');
    await press('#primary', 'shore');
    await expect(page.locator('#farewell')).toContainText('An imagined bay');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'lake', activity: 'clear-water', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=deeds&deed=coastline-cleanup/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('East Lake · Clear water');
    await page.locator('#visits [data-revisit]').click();
    // One thing is enough.
    await press('#primary', 'pick');
    await page.waitForTimeout(800);
    await page.locator('#primary').click();
    await press('#second', 'rest');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the path in bloom: every way in, five things picked up by hand and keyboard, keep it, find it again from the album, and the old deed still there', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async (id, next) => { await page.waitForTimeout(800); await page.locator(id).click(); await phase(page, next); };
    const line = () => page.locator('[data-deed-here="litter-five"]:visible'), visit = /\/play\/blossom\/\?lang=en&from=/;
    // From the card of the lake, and back to the same line.
    await page.goto(base+'/app/?view=map&place=lake&lang=en');
    await line().click();
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText(/\S/);
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=map&place=lake/);
    // From the list, with the keyboard, back to the list.
    await page.goto(base+'/app/?view=map&layout=list&lang=en');
    await line().press('Enter');
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText(/\S/); // the page listens now
    await page.locator('#back').click();
    await expect(page).toHaveURL(/layout=list/);
    await expect(page.locator('#placeList')).toBeVisible();
    // From the contents page, also the one on the landing page.
    for (const start of ['/app/?view=wishes&lang=en', '/']) {
      await page.goto(base+start);
      if (start === '/') await page.locator('#languageSelect').selectOption('en');
      await page.locator('#contentsOpen').click();
      await page.locator('#contentsList').getByRole('link', { name: 'Pick up five pieces of litter' }).click();
      await expect(page).toHaveURL(visit);
    }
    // The old address with the lake leads to the visit and leaves no step behind for Back.
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.goto(base+'/app/?view=deeds&place=lake&deed=litter-five&lang=en');
    await expect(page).toHaveURL(visit);
    await phase(page, 'arrive');
    await page.goBack();
    await expect(page).toHaveURL(/view=wishes/);
    // The old address alone still opens the page of the deed, with the way to the path on it.
    await page.goto(base+'/app/?view=deeds&deed=litter-five&lang=en');
    await expect(page.locator('#ritualTitle')).toHaveText('Pick up five pieces of litter');
    await expect(page.locator('#deedVisit')).toHaveText('Step onto the path · The path in bloom');
    await page.locator('#previousDeed').click();
    await expect(page.locator('#deedVisit')).toBeHidden();
    await page.locator('#nextDeed').click();
    await page.locator('#deedVisit').click();
    await expect(page).toHaveURL(visit);
    // The visit: a hand on the path, then the button, then the keyboard.
    await press('#primary', 'pick');
    await expect(page.locator('#second')).toBeHidden();
    await page.waitForTimeout(800);
    await page.locator('#scene').click({ position: { x: 180, y: 420 } });
    await expect(page.locator('#second')).toBeVisible();
    for (let n = 0; n < 3; n++) { await page.waitForTimeout(100); await page.locator('#primary').click(); }
    await phase(page, 'pick');
    await page.locator('#primary').press('Enter');
    await phase(page, 'rest');
    await press('#primary', 'shore');
    await expect(page.locator('#farewell')).toContainText('An imagined path');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'lake', activity: 'path-in-bloom', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=deeds&deed=litter-five/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('East Lake · The path in bloom');
    await page.locator('#visits [data-revisit]').click();
    // One thing is enough.
    await press('#primary', 'pick');
    await page.waitForTimeout(800);
    await page.locator('#primary').click();
    await press('#second', 'rest');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('guests in the snow: every way in, seed scattered by hand and keyboard, the birds left in peace, keep it, find it again from the album, and the old deed still there', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async (id, next) => { await page.waitForTimeout(800); await page.locator(id).click(); await phase(page, next); };
    const line = () => page.locator('[data-deed-here="winter-birds"]:visible'), visit = /\/play\/birds\/\?lang=en&from=/;
    // From the card of the lake, and back to the same line.
    await page.goto(base+'/app/?view=map&place=lake&lang=en');
    await line().click();
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText(/\S/);
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=map&place=lake/);
    // From the list, with the keyboard, back to the list.
    await page.goto(base+'/app/?view=map&layout=list&lang=en');
    await line().press('Enter');
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText(/\S/); // the page listens now
    await page.locator('#back').click();
    await expect(page).toHaveURL(/layout=list/);
    await expect(page.locator('#placeList')).toBeVisible();
    // From the contents page, also the one on the landing page.
    for (const start of ['/app/?view=wishes&lang=en', '/']) {
      await page.goto(base+start);
      if (start === '/') await page.locator('#languageSelect').selectOption('en');
      await page.locator('#contentsOpen').click();
      await page.locator('#contentsList').getByRole('link', { name: 'Feed the winter birds' }).click();
      await expect(page).toHaveURL(visit);
    }
    // The old address with the lake leads to the visit and leaves no step behind for Back.
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.goto(base+'/app/?view=deeds&place=lake&deed=winter-birds&lang=en');
    await expect(page).toHaveURL(visit);
    await phase(page, 'arrive');
    await page.goBack();
    await expect(page).toHaveURL(/view=wishes/);
    // The old address alone still opens the page of the deed, with the way to the table on it.
    await page.goto(base+'/app/?view=deeds&deed=winter-birds&lang=en');
    await expect(page.locator('#ritualTitle')).toHaveText('Feed the winter birds');
    await expect(page.locator('#deedVisit')).toHaveText('Walk up to the table · Guests in the snow');
    await page.locator('#previousDeed').click();
    await expect(page.locator('#deedVisit')).toBeHidden();
    await page.locator('#nextDeed').click();
    await page.locator('#deedVisit').click();
    await expect(page).toHaveURL(visit);
    // The visit: by keyboard and by button. The fifth handful is the last.
    await press('#primary', 'feed');
    await expect(page.locator('#primary')).toHaveText('Scatter a little');
    await expect(page.locator('#second')).toBeHidden();
    await page.waitForTimeout(800);
    await page.locator('#primary').press('Enter');
    await expect(page.locator('#second')).toBeVisible();
    for (let n = 0; n < 4; n++) { await page.waitForTimeout(100); await page.locator('#second').click(); }
    await expect(page.locator('#second')).toBeHidden();
    await phase(page, 'feed');
    await press('#primary', 'rest');
    await press('#primary', 'shore');
    await expect(page.locator('#farewell')).toContainText('An imagined table');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'lake', activity: 'winter-birds', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=deeds&deed=winter-birds/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('East Lake · Guests in the snow');
    await page.locator('#visits [data-revisit]').click();
    // One handful is enough.
    await press('#primary', 'feed');
    await page.waitForTimeout(800);
    await page.locator('#primary').click();
    await press('#primary', 'rest');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('bells under the eaves: every way in, three bells turned by hand and keyboard, the wind, keep it, find it again from the album, and the old deed still there', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async (id, next) => { await page.waitForTimeout(800); await page.locator(id).click(); await phase(page, next); };
    const line = () => page.locator('[data-deed-here="anonymous-blessing"]:visible'), visit = /\/play\/bells\/\?lang=en&from=/;
    // From the card of the temple, and back to the same line.
    await page.goto(base+'/app/?view=map&place=temple&lang=en');
    await line().click();
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText(/\S/);
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=map&place=temple/);
    // From the list, with the keyboard, back to the list.
    await page.goto(base+'/app/?view=map&layout=list&lang=en');
    await line().press('Enter');
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText(/\S/); // the page listens now
    await page.locator('#back').click();
    await expect(page).toHaveURL(/layout=list/);
    await expect(page.locator('#placeList')).toBeVisible();
    // From the contents page, also the one on the landing page.
    for (const start of ['/app/?view=wishes&lang=en', '/']) {
      await page.goto(base+start);
      if (start === '/') await page.locator('#languageSelect').selectOption('en');
      await page.locator('#contentsOpen').click();
      await page.locator('#contentsList').getByRole('link', { name: 'Anonymous blessing' }).click();
      await expect(page).toHaveURL(visit);
    }
    // The old address with the temple leads to the visit and leaves no step behind for Back.
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.goto(base+'/app/?view=deeds&place=temple&deed=anonymous-blessing&lang=en');
    await expect(page).toHaveURL(visit);
    await phase(page, 'arrive');
    await page.goBack();
    await expect(page).toHaveURL(/view=wishes/);
    // The old address alone still opens the page of the deed, with the way to the bells on it.
    await page.goto(base+'/app/?view=deeds&deed=anonymous-blessing&lang=en');
    await expect(page.locator('#ritualTitle')).toHaveText('Anonymous blessing');
    await expect(page.locator('#deedVisit')).toHaveText('Step under the eaves · Bells under the eaves');
    await page.locator('#previousDeed').click();
    await expect(page.locator('#deedVisit')).toBeHidden();
    await page.locator('#nextDeed').click();
    await page.locator('#deedVisit').click();
    await expect(page).toHaveURL(visit);
    // The visit: one bell by hand, one with the keyboard, one with the button below. A bell that faces the wind stays as it is.
    await press('#primary', 'hang');
    const bell = name => page.getByRole('button', { name }), line_ = page.locator('#line');
    await expect(line_).toHaveText('Touch a bell to turn its fish towards the valley');
    await page.waitForTimeout(800);
    await bell('Middle bell').click();
    await expect(line_).toHaveText('May somebody be met with gentleness today');
    await expect(bell('Middle bell: faces the wind')).toBeVisible();
    await bell('Middle bell').click({ force: true });
    await expect(line_).toHaveText('May somebody be met with gentleness today');
    await bell('Left bell').press('Enter');
    await expect(line_).toHaveText('A little further, and it will face the wind');
    await bell('Left bell').press(' ');
    await expect(line_).toHaveText('May whoever walks at night see a light ahead');
    await phase(page, 'hang');
    for (let n = 0; n < 3; n++) { await page.waitForTimeout(100); await page.locator('#primary').click(); }
    await phase(page, 'rest');
    await press('#primary', 'shore');
    await expect(page.locator('#farewell')).toContainText('These wishes were not sent to anybody');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'temple', activity: 'anonymous-blessing', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=deeds&deed=anonymous-blessing/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('Guiyuan Temple · Bells under the eaves');
    await page.locator('#visits [data-revisit]').click();
    await phase(page, 'arrive');
    await expect(page.locator('#primary')).toHaveText(/\S/); // the page listens now
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the old ferry: from the map, the list and the contents page, rowed over with the button and the keyboard, kept, found again and removed', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const visit = /\/play\/ferry\/\?lang=en&from=/, stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async (id, next) => { await page.waitForTimeout(800); await page.locator(id).click(); await phase(page, next); };
    // The filter for rivers leaves one pin. Its card leads to the ferry, and to one quiet alternative that comes back here.
    await page.goto(base+'/app/?view=map&lang=en');
    await page.locator('#sub').getByRole('link', { name: 'Rivers' }).click();
    await expect(page).toHaveURL(/view=map&setting=river/);
    await expect(page.locator('[data-paint]:visible')).toHaveCount(1);
    await expect(page.locator('#spotName')).toHaveText('Hankou riverside');
    await page.locator('#spotDeeds [data-also-visit=lantern]').click();
    await expect(page).toHaveURL(/\/play\/lantern\//);
    await page.goBack();
    await expect(page.locator('#spotName')).toHaveText('Hankou riverside');
    await page.locator('#spotActionBtn').click();
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toHaveText('Untie the boat');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/place=river/);
    // From the contents page.
    await page.goto(base+'/app/?view=wishes&lang=en');
    await page.locator('#contentsOpen').click();
    await page.locator('#contentsList').getByRole('link', { name: 'The old ferry' }).click();
    await expect(page).toHaveURL(visit);
    // From the list, and then over the river: by button, by arrow keys, by touch of the water.
    await page.goto(base+'/app/?view=map&layout=list&setting=river&lang=en');
    await page.getByRole('button', { name: 'Row her across' }).click();
    await expect(page).toHaveURL(visit);
    await press('#primary', 'cross');
    await expect(page.locator('#line')).toHaveText('Push the oar gently to one side, then back again');
    await page.waitForTimeout(800);
    await page.locator('#primary').click();
    await expect(page.locator('#line')).toHaveText('“No hurry. Take your time”');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#line')).toHaveText('“My daughter will be lighting the stove about now”');
    await page.mouse.click(300, 300);
    await expect(page.locator('#line')).toHaveText('“Look, it is getting light”');
    await phase(page, 'cross');
    await page.locator('#primary').press('Enter');
    await phase(page, 'ashore');
    await expect(page.locator('#line')).toHaveText('She has left a persimmon for you in the boat');
    await press('#primary', 'shore');
    await expect(page.locator('#farewell')).toContainText('An imagined ferry');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'river', activity: 'old-ferry', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/layout=list/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('Hankou riverside · The old ferry');
    await page.locator('#visits [data-revisit]').click();
    await phase(page, 'arrive');
    await expect(page.locator('#primary')).toHaveText(/\S/); // the page listens now
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('a pot of tea', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.waitForTimeout(800); await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=map&place=street&lang=en');
    await page.locator('#spotDeeds [data-also-visit=tea]').click();
    await expect(page).toHaveURL(/\/play\/tea\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toHaveText('Sit down');
    await press('pour');
    const memories = ['When I was small, I sailed paper boats down this lane in the rain.', 'Later she sat behind me on the bicycle and held one umbrella over us both.', 'She is gone now. The magnolia still flowers every year.'];
    for (let cup = 0; cup < 3; cup++) {
      await press('tell');
      await expect(page.locator('html')).toHaveAttribute('data-cup', String(cup));
      await expect(page.locator('#line')).toHaveText(memories[cup]);
      await expect(page.locator('#still')).toHaveAttribute('src', 'assets/still-'+['boat','ride','branch'][cup]+'.webp');
      await press(cup === 2 ? 'rest' : 'pour');
    }
    await expect(page.locator('#line')).toHaveText('Thank you for listening.');
    await press('settle');
    await press('shore');
    await expect(page.locator('#farewell')).toContainText('With somebody listening, the tea stays warm.');
    await expect(page.locator('#farewell')).toContainText('An imagined tea house');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{place:'street',activity:'pot-of-tea',version:1}]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=map&place=street/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('Tanhualin \u00b7 A pot of tea');
    await page.locator('#visits [data-revisit]').click();
    await phase(page, 'arrive');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
  });
});

test('the mended kite', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.waitForTimeout(800); await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=map&place=hill&layout=list&lang=en');
    await page.locator('.place-list').getByRole('link', { name: 'The mended kite' }).click();
    await expect(page).toHaveURL(/\/play\/kite\/\?lang=en&from=/);
    await expect(page.locator('html')).toHaveClass(/light/);
    await expect(page.locator('#primary')).toHaveText('Sit beside the child');
    await press('mend');
    for (const [i, label] of ['Add the plum blossom','Add the cloud','Add the little fish'].entries()) {
      await expect(page.locator('#primary')).toHaveText(label);
      await page.waitForTimeout(800);
      await page.locator('#primary').press(i === 1 ? 'Space' : 'Enter');
      await expect(page.locator('html')).toHaveAttribute('data-mended', String(i+1));
    }
    await phase(page, 'lift');
    await expect(page.locator('#still')).toHaveAttribute('src', 'assets/still-lift.webp');
    await expect(page.locator('#line')).toHaveText('Here is the wind. Let go.');
    await press('fly');
    await expect(page.locator('#primary')).toHaveText('Let it circle');
    await press('fly');
    await page.locator('#scene').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('#second')).toHaveText('Give the child the string');
    await page.locator('#second').click();
    await phase(page, 'settle');
    await expect(page.locator('#line')).toHaveText('Look, light comes through where it was torn.');
    await press('shore');
    await expect(page.locator('html')).not.toHaveClass(/light/);
    await expect(page.locator('#still')).toHaveAttribute('src', 'assets/still-shore.webp');
    await expect(page.locator('#farewell')).toContainText('The light finds the mended places first.');
    await expect(page.locator('#farewell')).toContainText('An imagined hill top');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{place:'hill',activity:'mended-kite',version:1}]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=map&place=hill&layout=list/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('Mo Hill \u00b7 The mended kite');
    await page.locator('#visits [data-revisit]').click();
    await phase(page, 'arrive');
    await expect(page.locator('#welcome')).toContainText('The wind is up. The child has brought the kite again.');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
  });
});

test('the paper crane', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async next => { await page.waitForTimeout(800); await page.locator('#primary').click(); await phase(page, next); };
    await page.goto(base+'/app/?view=map&place=river&layout=list&lang=en');
    await page.locator('.place-list').getByRole('link', { name: 'The paper crane' }).click();
    await expect(page).toHaveURL(/\/play\/crane\/\?lang=en&from=/);
    await expect(page.locator('html')).not.toHaveClass(/light/);
    await expect(page.locator('#primary')).toHaveText('Sit by the window');
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
    await press('fold');
    await expect(page.locator('#second')).toBeHidden();
    await expect(page.locator('#primary')).toHaveText('Make the first fold');
    await press('fold');
    await expect(page.locator('html')).toHaveAttribute('data-folded','1');
    await expect(page.locator('#still')).toHaveAttribute('src','assets/still-half.webp');
    await expect(page.locator('#second')).toHaveText('Open it again');
    await page.locator('#second').click();
    await expect(page.locator('html')).toHaveAttribute('data-folded','0');
    await expect(page.locator('#still')).toHaveAttribute('src','assets/still-sheet.webp');
    for (const [i,label] of ['Make the first fold','Fold it once more','Fold the wings'].entries()) {
      await expect(page.locator('#primary')).toHaveText(label);
      await page.waitForTimeout(800);
      await page.locator('#primary').press(i===1 ? 'Space' : 'Enter');
      await expect(page.locator('html')).toHaveAttribute('data-folded',String(i+1));
    }
    await phase(page,'wake');
    await expect(page.locator('#still')).toHaveAttribute('src','assets/still-crane.webp');
    await expect(page.locator('#line')).toHaveText('Go, and look in for me.');
    await press('fly');
    await expect(page.locator('#primary')).toHaveText('Circle the moon');
    await press('fly');
    await page.locator('#scene').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('#second')).toHaveText('Fly to the window');
    await page.locator('#second').click();
    await phase(page,'settle');
    await expect(page.locator('#line')).toHaveText('They are all there. The light grows soft.');
    await press('shore');
    await expect(page.locator('html')).not.toHaveClass(/light/);
    await expect(page.locator('#still')).toHaveAttribute('src','assets/still-shore.webp');
    await expect(page.locator('#farewell')).toContainText('With somebody thinking of you, the night is not so long.');
    await expect(page.locator('#farewell')).toContainText('An imagined study');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date,...row})=>row)).toEqual([{place:'river',activity:'paper-crane',version:1}]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=map&place=river&layout=list/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('Hankou riverside \u00b7 The paper crane');
    await page.locator('#visits [data-revisit]').click();
    await phase(page,'arrive');
    await expect(page.locator('#welcome')).toContainText('Tonight a window across the river is lit again.');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
  });
});

test('listening to the water: every way in, three sounds by hand, by button and by keyboard, the album and the ways back', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const visit = /\/play\/listen\/\?lang=en/, stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    const press = async (id, next) => { await page.waitForTimeout(800); await page.locator(id).click(); if (next) await phase(page, next); };
    // From the card on the map, and back to it.
    await page.goto(base+'/app/?view=map&place=lake&lang=en');
    await expect(page.locator('#spotListenBtn')).toHaveText('Listen to the water');
    await page.locator('#spotListenBtn').click();
    await expect(page).toHaveURL(visit);
    await expect(page.locator('#primary')).toContainText('Enter with sound');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=map&place=lake/);
    // Another place does not offer it.
    await page.goto(base+'/app/?view=map&place=hill&lang=en');
    await expect(page.locator('#spotListenBtn')).toBeHidden();
    // From the list of places, which it finds again.
    await page.goto(base+'/app/?view=map&place=lake&layout=list&lang=en');
    await page.locator('.place-list').getByRole('button', { name: 'Listen to the water' }).click();
    await expect(page).toHaveURL(visit);
    // Quietly in, then the button, then the keyboard. One sound is enough, but all three can be heard.
    await press('#second', 'listen');
    await expect(page.locator('#second')).toBeHidden();
    await press('#primary');
    await expect(page.locator('#second')).toHaveText('Enough. Wait for the light');
    await press('#primary');
    await page.waitForTimeout(800);
    await page.locator('#primary').press('Enter');
    await expect(page.locator('#primary')).toContainText('Wait for the light');
    await expect(page.locator('#second')).toBeHidden();
    await press('#primary', 'rest');
    await press('#primary', 'shore');
    await expect(page.locator('#farewell')).toContainText('An imagined shore');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'lake', activity: 'listen-to-water', version: 1 }]);
    await page.locator('#map').click();
    await expect(page).toHaveURL(/view=map&place=lake&layout=list/);
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('East Lake · Listen to the water');
    await page.locator('#visits [data-revisit]').click();
    await press('#second', 'listen');
    await press('#primary');
    await press('#second', 'rest');
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=profile/);
    expect(await stored()).toHaveLength(1);
    await page.locator('#visits .keep-text').first().click();
    await expect(page.locator('#saveCard')).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});

test('the turning year: today first, then through the year by button, key, rim and sun, and nothing left behind', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime(new Date('2026-12-29T12:00:00Z'));
  const asked = []; page.on('request', r => asked.push(r.url()));
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&lang=en');
    await expect(page.locator('#yearRoom')).toBeHidden();
    expect(asked.some(url => url.includes('year/page.mjs'))).toBe(false);
    await page.goto(base+'/app/?view=wishes&page=almanac&lang=en');
    const title = page.locator('#yearTitle span'), ring = page.getByRole('slider', { name: 'The year in twenty-four solar terms' });
    await expect(title).toHaveText('Winter Solstice');
    await expect(page.locator('.year-when')).toHaveText('Today · December 29');
    await expect(page.locator('.year-moon')).toContainText('Last quarter moon · Lunar calendar: month 11, day 21');
    await expect(page.locator('.year-shore')).toHaveAttribute('src', /year\/winter\.webp$/);
    await expect(page.locator('#privateWish')).toBeHidden();
    await page.getByRole('button', { name: 'Five days later' }).click();
    await expect(page.locator('.year-sign .plain')).toHaveText('Springs begin to move under the ground.');
    await expect(page.locator('#yearRoom output')).toContainText('Springs begin to move');
    await ring.focus();
    await page.keyboard.press('ArrowRight');
    await expect(title).toHaveText('Minor Cold');
    await expect(ring).toHaveAttribute('aria-valuetext', 'Minor Cold. Geese think of their home in the north.');
    await expect(page.locator('.year-act a')).toHaveAttribute('href', /\/play\/birds\/.*page%3Dalmanac/);
    await page.keyboard.press('PageUp');
    await expect(title).toHaveText('Major Cold');
    // Touch the rim: the name of a term is the way to it, and the painting follows.
    await page.locator('.term').nth(9).click();
    await expect(title).toHaveText('Summer Solstice');
    await expect(page.locator('.year-shore')).toHaveAttribute('src', /year\/summer\.webp$/);
    // Take the sun and carry it a quarter of the year on.
    const box = await page.locator('.year-gate').boundingBox(), sun = await page.locator('.sun .disc').boundingBox(), at = a => [box.x + box.width*(.5 + .443*Math.cos(a)), box.y + box.height*(.5 + .443*Math.sin(a))];
    await page.mouse.move(sun.x + sun.width/2, sun.y + sun.height/2);
    await page.mouse.down();
    for (let a = -1.5; a <= .14; a += .1) await page.mouse.move(...at(a));
    await page.mouse.up();
    await expect(title).toHaveText('Autumn Equinox');
    await expect(page.locator('.year-when')).toContainText('2027');
    // Words are for this moment only.
    await page.locator('.year-line input').fill('a secret line');
    const kept = await page.evaluate(() => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + JSON.stringify(history.state));
    expect(kept).not.toContain('secret'); expect(kept).not.toContain('2027');
    await page.getByRole('button', { name: 'Back to today' }).click();
    await expect(title).toHaveText('Winter Solstice');
    await page.locator('#topNav [data-target=map]').click();
    await page.goBack();
    await expect(title).toHaveText('Winter Solstice');
    await expect(page.locator('.year-line input')).toHaveValue('');
    expect(await page.locator('.year-view .live').count()).toBe(0);
    for (const [locale, name] of [['zh-Hans','冬至'],['fr','Solstice d’hiver'],['es','Solsticio de invierno'],['th','เหมายัน'],['ja','冬至']]) {
      await page.goto(base+'/app/?view=wishes&page=almanac&lang='+locale);
      await expect(title).toHaveText(name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test('should the turning year not arrive, the lunar calendar is still a slip of paper', async ({page}) => {
  await page.route('**/year/page.mjs', route => route.abort());
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&page=almanac&lang=en');
    await expect(page.locator('#yearRoom')).toBeHidden();
    await page.locator('#reflect').click();
    await expect(page.locator('#wishReply')).toContainText('Lunar calendar: month');
  });
});

test('draw a lot: shake by hand or button, a scroll with its couplet, and nothing left behind', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const asked = []; page.on('request', r => asked.push(r.url()));
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&lang=en');
    await expect(page.locator('#lotRoom')).toBeHidden();
    expect(asked.some(url => url.includes('lot/page.mjs'))).toBe(false);
    await page.goto(base+'/app/?view=wishes&page=lot&lang=en');
    const room = page.locator('#lotRoom'), title = page.locator('#lotTitle'), shake = page.getByRole('button', { name: 'Shake the tube' });
    await expect(title).toHaveText('Draw a lot');
    await expect(page.locator('#privateWish')).toBeHidden();
    await expect(shake).toBeInViewport();
    await shake.click();
    await expect(room).toHaveClass(/told/);
    await expect(title).toBeFocused();
    const first = await title.textContent();
    await expect(page.locator('.lot-picture p > span').first()).toHaveText(/^\p{Script=Han}{5}$/u);
    await expect(page.locator('.lot-painting')).toHaveClass(/shown/);
    await expect(page.locator('#lotRoom output')).toContainText(first);
    await expect(page.locator('.lot-ask p')).toHaveText(/\?$/);
    // Words are for this moment only, and no address or store knows which lot came.
    await page.locator('#lotRoom input').fill('a secret line');
    const kept = await page.evaluate(() => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + JSON.stringify(history.state));
    expect(kept).not.toContain('secret'); expect(kept).not.toContain(first);
    await page.keyboard.press('Shift+Tab');
    await page.getByRole('button', { name: 'Draw another' }).press('Enter');
    await expect(title).not.toHaveText(first);
    await expect(page.locator('#lotRoom input')).toHaveValue('');
    await page.getByRole('button', { name: 'Put it back' }).click();
    await expect(title).toHaveText('Draw a lot');
    await expect(shake).toBeFocused();
    await shake.click();
    await expect(room).toHaveClass(/told/);
    await page.locator('#topNav [data-target=map]').click();
    await page.goBack();
    await expect(title).toHaveText('Draw a lot');
    for (const [locale, name] of [['zh-Hans','求灵签'],['fr','Tirer un billet'],['es','Sacar una suerte'],['th','เสี่ยงเซียมซี'],['ja','おみくじ']]) {
      await page.goto(base+'/app/?view=wishes&page=lot&lang='+locale);
      await expect(title).toHaveText(name);
      await page.locator('[data-lot=shake]').click();
      await expect(room).toHaveClass(/told/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test('draw a lot by hand: the tube is taken and shaken until one lot comes out', async ({page}) => {
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&page=lot&lang=en');
    await expect(page.locator('.lot-tube')).toHaveClass(/comes/);
    const room = page.locator('#lotRoom'), box = await page.locator('.lot-stage').boundingBox(), x = box.x + box.width/2, y = box.y + box.height*.65;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await expect(room).toHaveClass(/shaking/);
    for (let i = 0; i < 400 && await room.getAttribute('data-phase') === 'tube'; i++) await page.mouse.move(x + (i % 2 ? 45 : -45), y);
    await page.mouse.up();
    await expect(room).toHaveAttribute('data-phase', 'lot', { timeout: 10000 });
    await expect(page.locator('#lotTitle')).not.toHaveText('Draw a lot');
    await expect(page.locator('.lot-verse')).toBeVisible();
  });
});

test('should the lots not arrive, a slip of paper is still drawn', async ({page}) => {
  await page.route('**/lot/page.mjs', route => route.abort());
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&page=lot&lang=en');
    await expect(page.locator('#lotRoom')).toBeHidden();
    await page.locator('#reflect').click();
    await expect(page.locator('#wishReply')).not.toBeEmpty();
  });
});

test('dream reflection: meet old dreams by touch, button and key, and nothing left behind', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const asked = []; page.on('request', r => asked.push(r.url()));
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&lang=en');
    await expect(page.locator('#dreamRoom')).toBeHidden();
    expect(asked.some(url => url.includes('dream/page.mjs'))).toBe(false);
    await page.goto(base+'/app/?view=wishes&page=dream&lang=en');
    const title = page.locator('#dreamTitle'), next = page.getByRole('button', { name: 'Walk to the next dream' });
    await expect(title).toHaveText('Dream reflection');
    await expect(page.locator('#privateWish')).toBeHidden();
    await expect(next).toBeInViewport();
    await page.getByRole('button', { name: 'A flowering brush' }).click();
    await expect(title).toHaveText('A flowering brush');
    await expect(title).toBeFocused();
    await expect(page.locator('#dreamRoom output')).toContainText('Li Bai was still a boy');
    // Words are for this moment only, and no address or store knows which dream it was.
    await page.locator('#dreamRoom input').fill('a secret line');
    const kept = await page.evaluate(() => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + JSON.stringify(history.state));
    expect(kept).not.toContain('secret'); expect(kept).not.toContain('brush');
    // The button walks through all the others before one comes back.
    const met = new Set(['A flowering brush']);
    for (let i = 0; i < 7; i++) { await next.press('Enter'); met.add(await title.textContent()); }
    expect(met.size).toBe(8);
    await expect(page.locator('#dreamRoom input')).toHaveValue('');
    await page.getByRole('button', { name: 'Back into the mist' }).click();
    await expect(title).toHaveText('Dream reflection');
    await page.getByRole('button', { name: 'Becoming a butterfly' }).focus();
    await page.keyboard.press('Enter');
    await expect(title).toHaveText('Becoming a butterfly');
    await page.locator('#topNav [data-target=map]').click();
    await page.goBack();
    await expect(title).toHaveText('Dream reflection');
    for (const [locale, name] of [['zh-Hans','周公解梦'],['fr','Souvenir de rêve'],['es','Recuerdo de un sueño'],['th','ทบทวนความฝัน'],['ja','夢の余韻']]) {
      await page.goto(base+'/app/?view=wishes&page=dream&lang='+locale);
      await expect(title).toHaveText(name);
      await page.locator('[data-dream=next]').click();
      await expect(title).not.toHaveText(name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test('should the dreams not arrive, a slip of paper is still there', async ({page}) => {
  await page.route('**/dream/page.mjs', route => route.abort());
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&page=dream&lang=en');
    await expect(page.locator('#dreamRoom')).toBeHidden();
    await page.locator('#reflect').click();
    await expect(page.locator('#wishReply')).not.toBeEmpty();
  });
});

test('eight characters: the present first, another moment by choice, and nothing left behind', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime(new Date('2026-04-20T10:00:00'));
  const asked = []; page.on('request', r => asked.push(r.url()));
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&lang=en');
    await expect(page.locator('#pillarRoom')).toBeHidden();
    expect(asked.some(url => url.includes('pillars/page.mjs'))).toBe(false);
    await page.goto(base+'/app/?view=wishes&page=bazi&lang=en');
    const title = page.locator('#pillarTitle'), names = page.locator('.pillar-eight b'), field = page.locator('#pillarRoom input');
    await expect(title).toHaveText('Eight characters');
    await expect(page.locator('#privateWish')).toBeHidden();
    await expect(names).toHaveText(['丙午', '壬辰', '甲子', '己巳']);
    await page.getByRole('button', { name: /^Day/ }).click();
    await expect(title).toHaveText('The day');
    await expect(page.locator('.pillar-told')).toContainText('a tall tree · wood');
    await expect(page.locator('.pillar-told')).toContainText('rat');
    await page.getByRole('button', { name: 'One on' }).press('Enter');
    await expect(names.nth(2)).toHaveText('乙丑');
    await expect(names.nth(0)).toHaveText('丙午');
    await page.getByRole('button', { name: 'Back to this moment' }).click();
    await expect(names.nth(2)).toHaveText('甲子');
    await page.getByRole('button', { name: 'See all four' }).click();
    await expect(title).toHaveText('Eight characters');
    // Another moment: it is read here and forgotten on leaving.
    await page.getByText('Look at another moment').click();
    await field.fill('1949-10-01T15:00');
    await expect(names).toHaveText(['己丑', '癸酉', '甲子', '壬申']);
    const kept = await page.evaluate(() => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + JSON.stringify(history.state));
    expect(kept).not.toContain('1949'); expect(asked.some(url => url.includes('1949'))).toBe(false);
    await page.locator('#topNav [data-target=map]').click();
    await page.goBack();
    await expect(field).toHaveValue('');
    await expect(names).toHaveText(['丙午', '壬辰', '甲子', '己巳']);
    for (const [locale, name] of [['zh-Hans','求八字'],['fr','Huit caractères'],['es','Ocho caracteres'],['th','อักษรแปดตัว'],['ja','四柱推命']]) {
      await page.goto(base+'/app/?view=wishes&page=bazi&lang='+locale);
      await expect(title).toHaveText(name);
      for (let i = 0; i < 4; i++) await page.locator('.pillar-eight button').nth(i).click();
      await expect(title).not.toHaveText(name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test('a lantern turns under the hand, and should the lanterns not arrive, a slip of paper is still there', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime(new Date('2026-04-20T10:00:00'));
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&page=bazi&lang=en');
    const names = page.locator('.pillar-eight b'), lamp = page.locator('.pillar-lamp').nth(2);
    await expect(names.nth(2)).toHaveText('甲子');
    const r = await lamp.boundingBox(), x = r.x + r.width * .7, y = r.y + r.height * .5;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x - r.width * .55, y, { steps: 5 }); await page.mouse.up();
    await expect(names.nth(2)).toHaveText('乙丑');
    await expect(page.locator('#pillarTitle')).toHaveText('Eight characters');
    await lamp.click();
    await expect(page.locator('#pillarTitle')).toHaveText('The day');
    await page.route('**/pillars/page.mjs', route => route.abort());
    await page.goto(base+'/app/?view=wishes&page=bazi&lang=en');
    await expect(page.locator('#pillarRoom')).toBeHidden();
    await page.locator('#reflect').click();
    await expect(page.locator('#wishReply')).not.toBeEmpty();
  });
});

test('baby names: two flowers make a name, and nothing is asked, kept or sent', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const asked = []; page.on('request', r => asked.push(r.url()));
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&lang=en');
    await expect(page.locator('#namesRoom')).toBeHidden();
    expect(asked.some(url => url.includes('names/page.mjs'))).toBe(false);
    await page.goto(base+'/app/?view=wishes&page=names&lang=en');
    const title = page.locator('#namesTitle'), field = page.locator('#namesRoom input');
    await expect(title).toHaveText('Baby names');
    await expect(page.locator('#privateWish')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open one' })).toBeInViewport();
    await page.getByRole('button', { name: 'Bud 5', exact: true }).click();
    await expect(title).toHaveText('昭 Zhāo');
    await expect(title).toBeFocused();
    await expect(page.locator('.names-told')).toContainText('river of stars');
    await page.getByRole('button', { name: 'Bud 9', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(title).toHaveText('昭宁 Zhāoníng');
    await expect(page.locator('#namesRoom output')).toContainText('shining, at peace');
    await page.getByRole('button', { name: 'Change the order' }).click();
    await expect(title).toHaveText('宁昭 Níngzhāo');
    await field.fill('a secret wish');
    const kept = await page.evaluate(() => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + JSON.stringify(history.state));
    expect(kept).not.toContain('secret'); expect(kept).not.toContain('昭');
    // A third flower sends the oldest away.
    await page.getByRole('button', { name: 'Open another' }).click();
    await expect(title).toHaveText(/^昭. /);
    await page.getByRole('button', { name: 'Let them drift away' }).click();
    await expect(title).toHaveText('Baby names');
    await expect(field).toHaveValue('');
    await page.getByRole('button', { name: 'Bud 1', exact: true }).click();
    await page.locator('#topNav [data-target=map]').click();
    await page.goBack();
    await expect(title).toHaveText('Baby names');
    for (const [locale, name] of [['zh-Hans','宝宝起名'],['fr','Prénoms'],['es','Nombres'],['th','ตั้งชื่อลูก'],['ja','名づけ']]) {
      await page.goto(base+'/app/?view=wishes&page=names&lang='+locale);
      await expect(title).toHaveText(name);
      for (let i = 0; i < 2; i++) await page.locator('[data-names=next]').click();
      await expect(page.locator('.names-told li:visible')).toHaveCount(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test('should the branch not arrive, a slip of paper is still there', async ({page}) => {
  await page.route('**/names/page.mjs', route => route.abort());
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&page=names&lang=en');
    await expect(page.locator('#namesRoom')).toBeHidden();
    await page.locator('#reflect').click();
    await expect(page.locator('#wishReply')).not.toBeEmpty();
  });
});

test('symbols: three lines in the sand make a picture, by hand or by button, and nothing is kept', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const asked = []; page.on('request', r => asked.push(r.url()));
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&lang=en');
    await expect(page.locator('#sandRoom')).toBeHidden();
    expect(asked.some(url => url.includes('sand/page.mjs'))).toBe(false);
    await page.goto(base+'/app/?view=wishes&page=symbols&lang=en');
    const title = page.locator('#sandTitle'), field = page.locator('#sandRoom input'), step = page.locator('.sand-step');
    const whole = page.getByRole('button', { name: 'A whole line' }), broken = page.getByRole('button', { name: 'A broken line' }), smooth = page.getByRole('button', { name: 'Smooth the sand' });
    await expect(title).toHaveText('Symbols');
    await expect(page.locator('#privateWish')).toBeHidden();
    await expect(step).toHaveText('The first line, at the bottom');
    expect(asked.some(url => url.includes('/sand/wind.webp'))).toBe(false);
    // By hand: two short strokes are a broken line, one from side to side is a whole one.
    const pull = async (x0, x1, y) => { await page.locator('.sand-stage').scrollIntoViewIfNeeded(); const r = await page.locator('.sand-stage').boundingBox(), at = x => [r.x + r.width * x, r.y + r.height * y]; await page.mouse.move(...at(x0)); await page.mouse.down(); await page.mouse.move(...at((x0 + x1) / 2), { steps: 4 }); await page.mouse.move(...at(x1), { steps: 4 }); await page.mouse.up(); };
    await pull(.25, .42, .7);
    await expect(step).toHaveText('The first line, at the bottom');
    await pull(.6, .76, .7);
    await expect(step).toHaveText('The second line, in the middle');
    await pull(.25, .75, .5);
    await expect(step).toHaveText('The third line, at the top');
    // By keyboard: the last one.
    await whole.focus();
    await page.keyboard.press('Enter');
    await expect(title).toHaveText('巽 Wind');
    await expect(title).toBeFocused();
    await expect(page.locator('.sand-told')).toContainText('Wind following wind.');
    await expect(page.locator('#sandRoom output')).toContainText('Wind');
    await field.fill('a secret wish');
    const kept = await page.evaluate(() => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + JSON.stringify(history.state));
    expect(kept).not.toContain('secret'); expect(kept).not.toMatch(/wind/i);
    await smooth.click();
    await expect(title).toHaveText('Symbols');
    await expect(field).toHaveValue('');
    await expect(whole).toBeFocused();
    await page.getByRole('button', { name: 'Mountain' }).click();
    await expect(title).toHaveText('艮 Mountain');
    await page.locator('#topNav [data-target=map]').click();
    await page.goBack();
    await expect(title).toHaveText('Symbols');
    for (const [locale, name, sky] of [['zh-Hans','占卜','乾 天'],['fr','Symboles','乾 Ciel'],['es','Símbolos','乾 Cielo'],['th','สัญลักษณ์','乾 ท้องฟ้า'],['ja','象徴','乾 天']]) {
      await page.goto(base+'/app/?view=wishes&page=symbols&lang='+locale);
      await expect(title).toHaveText(name);
      for (let i = 0; i < 3; i++) await page.locator('[data-sand="1"]').click();
      await expect(title).toHaveText(sky);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test('should the sand not arrive, a slip of paper is still there', async ({page}) => {
  await page.route('**/sand/page.mjs', route => route.abort());
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&page=symbols&lang=en');
    await expect(page.locator('#sandRoom')).toBeHidden();
    await page.locator('#reflect').click();
    await expect(page.locator('#wishReply')).not.toBeEmpty();
  });
});

test('a blessing: a lamp for a wish, for thanks or in remembrance, and nothing is kept', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&lang=en');
    const field = page.locator('#privateWish'), reply = page.locator('#wishReply'), room = page.locator('.wish-room').first(), kind = name => page.getByRole('button', { name, exact: true });
    await expect(page.locator('#wishes-title')).toHaveText('Light a lamp for someone');
    await expect(kind('A wish')).toHaveAttribute('aria-pressed', 'true');
    await kind('Remembrance').focus();
    await page.keyboard.press('Enter');
    await expect(kind('Remembrance')).toHaveAttribute('aria-pressed', 'true');
    await expect(kind('A wish')).toHaveAttribute('aria-pressed', 'false');
    await expect(field).toHaveAttribute('placeholder', 'I remember…');
    await field.fill('a secret name');
    // Touching the lamp lights it, and touching it again never clears what was written.
    await page.locator('.wish-picture').click({ position: { x: 190, y: 190 } });
    await expect(room).toHaveClass(/lit/);
    await expect(reply).toContainText('The light remembers with you.');
    await page.locator('.wish-picture').click({ position: { x: 190, y: 190 } });
    await expect(field).toHaveValue('a secret name');
    const kept = await page.evaluate(() => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + JSON.stringify(history.state));
    expect(kept).not.toContain('secret'); expect(kept).not.toMatch(/remembrance/i);
    // Another kind of lamp waits to be lit again; the words stay until somebody clears them.
    await kind('Thanks').click();
    await expect(room).not.toHaveClass(/lit/);
    await expect(field).toHaveValue('a secret name');
    await page.getByRole('button', { name: 'Light the lamp' }).click();
    await expect(reply).toContainText('Some kindness stays warm for years.');
    await page.getByRole('button', { name: 'Let it rest' }).click();
    await expect(room).not.toHaveClass(/lit/);
    await expect(field).toHaveValue('');
    await page.goto(base+'/app/?view=wishes&page=kindness&lang=en');
    await expect(page.locator('#lampKinds')).toBeHidden();
    for (const locale of ['zh-Hans','fr','es','th','ja']) {
      await page.goto(base+'/app/?view=wishes&page=bless&lang='+locale);
      await page.locator('#lampThanks').click();
      await page.locator('#reflect').click();
      await expect(reply).not.toBeEmpty();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test('should the living study not arrive, its two paintings are still there', async ({page}) => {
  await page.route('**/lamp/page.mjs', route => route.abort());
  await withStaticServer(async base => {
    await page.goto(base+'/app/?view=wishes&lang=en');
    await expect.poll(() => page.locator('.wish-night').first().evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true);
    await page.locator('#reflect').click();
    await expect(page.locator('#wishReply')).toContainText('The lamp is lit.');
    await expect(page.locator('.wish-lit')).toHaveCSS('opacity', '1');
  });
});

test('the heart card: a line, a view, the seal and a picture to keep, and nothing left behind', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const secret = 'Thank you for the soup, dear neighbour.';
    await page.goto(base+'/app/?view=wishes&lang=en');
    await expect(page.locator('#cardRoom')).toBeHidden();
    await page.goto(base+'/app/?view=wishes&page=card&lang=en');
    await expect(page.getByRole('heading', { name: 'A card for someone' })).toBeVisible();
    await expect(page.locator('#privateWish')).toBeHidden();
    const press = page.getByRole('button', { name: 'Press the seal' }), line = page.locator('#cardLine');
    await expect(press).toBeEnabled();
    await line.fill('write to me@home.org');
    await expect(press).toBeDisabled();
    await expect(page.locator('#cardRoom output')).toContainText('remove contact details');
    await line.fill(secret);
    await expect(press).toBeEnabled();
    // The views are one group: a click, then the arrow keys.
    await page.locator('#cardRoom label:has(input[value=blossom])').click();
    await expect(page.locator('#cardRoom input[value=blossom]')).toBeChecked();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#cardRoom input[value=lantern]')).toBeChecked();
    await expect(page.locator('#cardRoom canvas')).toHaveAttribute('aria-label', /Sky lantern\. Thank you for the soup/);
    await expect(press).toBeEnabled();
    await line.press('Enter');
    const save = page.getByRole('button', { name: 'Save the picture' });
    await expect(save).toBeFocused();
    await expect(page.locator('.card-table')).toBeInViewport();
    // Red seal, dark picture, pale paper: the card is really painted.
    const [seal, night, paper] = await page.locator('#cardRoom canvas').evaluate(c => { const g = c.getContext('2d'); const k = c.width/1080; return [[916,1190],[520,680],[520,1290]].map(([x,y]) => { const d = g.getImageData(Math.round(x*k),Math.round(y*k),Math.round(58*k),Math.round(26*k)).data; return [0,1,2].map(i => d.filter((_,j) => j%4 === i).reduce((a,b) => a+b)/(d.length/4)); }); });
    expect(seal[0]).toBeGreaterThan(seal[1] * 1.6);
    expect(night[2]).toBeLessThan(140);
    expect(paper[0]).toBeGreaterThan(215);
    const [file] = await Promise.all([page.waitForEvent('download'), save.click()]);
    expect(file.suggestedFilename()).toBe('Foobow.png');
    await page.getByRole('button', { name: 'Change it' }).click();
    await expect(line).toBeFocused();
    await expect(line).toHaveValue(secret);
    const kept = await page.evaluate(() => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + JSON.stringify(history.state));
    expect(kept).not.toContain('soup');
    // Another wish, then back: the line is gone.
    await page.evaluate(() => document.querySelector('a[href*="page=bless"], a[href*="view=wishes"]').click());
    await expect(page.locator('#cardRoom')).toBeHidden();
    await page.goBack();
    await expect(line).toBeVisible();
    await expect(line).toHaveValue('');
  });
});

test('the letter from the clouds: the way in from Community, a letter sent, the same letter opened by a friend, and the ways back', async ({page}) => {
  await stillPictures(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withStaticServer(async base => {
    const press = async (id, next) => { await page.waitForTimeout(800); await page.locator(id).click(); if (next) await phase(page, next); };
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1') || '[]'));
    // The stories stay first; the letter is one step to the side.
    await page.goto(base+'/app/?view=community&lang=en');
    await expect(page.locator('#talesShelf')).toBeVisible();
    await page.locator('#sub').getByRole('link', { name: 'Send a blessing' }).click();
    await expect(page).toHaveURL(/view=community&page=send/);
    await expect(page).toHaveTitle('Send a blessing · Foobow');
    await expect(page.locator('#talesShelf')).toBeHidden();
    await expect(page.locator('#kindnessWall')).toBeHidden();
    await page.goBack();
    await expect(page.locator('#talesShelf')).toBeVisible();
    await page.goForward();
    await page.locator('#letterWay').click();
    await expect(page).toHaveURL(/\/play\/letter\/\?lang=en/);
    // Chosen by button and by keyboard, folded, let go.
    await press('#second', 'choose');
    await page.waitForTimeout(800);
    await page.locator('#next').click();
    await expect(page.locator('#words')).toHaveText('May you sleep in peace tonight');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#words')).toHaveText('May a lamp stay lit in your heart');
    await press('#primary', 'ready');
    await press('#primary', 'shore');
    await expect(page.locator('#quote')).toHaveText('May a lamp stay lit in your heart');
    const link = await page.locator('#link').inputValue();
    expect(link).toBe(base+'/play/letter/?letter=lamp');
    expect(await stored()).toEqual([]);
    await page.locator('#keep').click();
    await expect(page.locator('#keep')).toBeDisabled();
    expect((await stored()).map(({date, ...row}) => row)).toEqual([{ place: 'cloud-tower', activity: 'send-a-blessing', version: 1 }]);
    await page.locator('#back').click();
    await expect(page).toHaveURL(/view=community&page=send/);
    // The friend: a window of their own with nothing but the link, in another language. Then their own turn to write.
    const friend = await page.context().newPage(), sent = [];
    await stillPictures(friend);
    await friend.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
    await friend.emulateMedia({ reducedMotion: 'reduce' });
    friend.on('request', request => sent.push(request));
    await friend.goto(link);
    const answer = async (id, next) => { await friend.waitForTimeout(800); await friend.locator(id).click(); await phase(friend, next); };
    await friend.locator('#lang').selectOption('fr');
    await expect(friend.locator('#title')).toHaveText('Une lettre des nuages');
    await answer('#second', 'landed');
    await answer('#primary', 'read');
    await expect(friend.locator('#words')).toHaveText('Qu’une lampe reste allumée en ton cœur');
    // Opening it reports nothing: files are fetched from this site, and nothing is handed over.
    expect(sent.filter(request => request.method() !== 'GET' || request.postData() || !request.url().startsWith(base+'/')).map(request => request.url())).toEqual([]);
    expect(sent.filter(request => request.url().includes('lamp')).map(request => request.url())).toEqual([link]);
    await answer('#primary', 'choose');
    await friend.locator('#back').click();
    await expect(friend).toHaveURL(/\/app\/\?view=community&lang=fr/);
    await friend.close();
    // The album knows it, leads back to it and lets it go.
    await page.goto(base+'/app/?view=profile&lang=en');
    await expect(page.locator('#visits h3')).toHaveText('The cloud tower · A letter from the clouds');
    await page.locator('#visits [data-revisit]').click();
    await expect(page).toHaveURL(/\/play\/letter\/\?lang=en&from=/);
    await expect(page.locator('#primary')).toContainText('Write a letter');
    await page.locator('#back').click();
    await page.locator('#visits [data-forget]').click();
    expect(await stored()).toEqual([]);
  });
});
