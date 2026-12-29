import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile, stat } from 'node:fs/promises';
import { drift, cropOf, AIR } from '../prototype/assets/lake/shore.mjs';

const read = file => readFile(new URL('../prototype/' + file, import.meta.url), 'utf8');
async function appearance({ day = '2026-12-29T10:00:00', dark = false, saved } = {}) {
  const store = new Map(saved ? [['foobow.appearance.v1', JSON.stringify(saved)]] : []);
  class Then extends Date { constructor(...a) { super(...(a.length ? a : [day])); } }
  const context = vm.createContext({ Date:Then, Event, matchMedia:() => ({ matches:dark }), localStorage:{ getItem:k => store.get(k) ?? null, setItem:(k, v) => store.set(k, v) }, document:{ dispatchEvent() {} } });
  vm.runInContext(await read('appearance.js') + ';globalThis.look = lakeAppearance;', context); return Object.assign(context.look, { store });
}

test('the shore follows the year, and night has a painting of its own', async () => {
  for (const [day, season] of [['2026-03-01', 'spring'], ['2026-06-15', 'summer'], ['2026-09-30', 'autumn'], ['2026-12-29', 'winter'], ['2027-02-28', 'winter']]) for (const dark of [false, true]) {
    const s = (await appearance({ day:day + 'T10:00:00', dark })).resolve(); assert.deepEqual([s.collection, s.season, s.light, s.art], ['year-v1', season, dark ? 'dark' : 'light', `year/${season}${dark ? '-night' : ''}`]);
  }
});
test('weekly brings the next season every Monday; a fixed season stays', async () => {
  const at = async (day, more) => (await appearance({ day:day + 'T10:00:00', saved:{ collection:'year-v1', cadence:'weekly', season:'spring', mode:'light', ...more } })).resolve().season;
  const four = await Promise.all(['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28'].map(d => at(d))); assert.equal(new Set(four).size, 4); assert.equal(await at('2026-12-13'), four[0], 'Sunday still belongs to the week');
  assert.equal(await at('2026-12-14', { cadence:'fixed', season:'autumn' }), 'autumn');
});
test('whoever chose the older paintings keeps them; what is unknown shows the four seasons', async () => {
  for (const [collection, art] of [['lake-v1', 'dawn'], ['garden-v1', 'village']]) assert.equal((await appearance({ saved:{ collection, cadence:'fixed', season:'summer', mode:'dark' } })).resolve().art, art);
  assert.equal((await appearance({ saved:{ collection:'../missing', cadence:'fixed', season:'summer', mode:'dark' } })).resolve().art, 'year/summer-night');
});
test('the new collection has a name in six languages, and all eight paintings are there and light', async () => {
  const { lists, seasons } = await appearance(); assert.deepEqual(Object.keys(lists.collection.get('year-v1').name).sort(), ['en', 'es', 'fr', 'ja', 'th', 'zh-Hans']);
  for (const s of seasons) for (const n of ['', '-night']) { const { size } = await stat(new URL(`../prototype/assets/lake/year/${s}${n}.webp`, import.meta.url)); assert.ok(size > 40_000 && size < 330_000, `${s}${n}: ${size}`); }
});
test('a picture that does not arrive gives way to the first painting, by day and by night', async () => {
  const look = await appearance(), img = { dataset:{}, getAttribute() { return this.src; } }, frame = { dataset:{} };
  look.paint(img, frame, look.resolve({ cadence:'fixed', season:'winter', mode:'dark', collection:'year-v1' })); assert.equal(img.src, 'assets/lake/year/winter-night.webp'); assert.equal(frame.dataset.collection, 'year-v1');
  img.onerror(); assert.equal(img.src, 'assets/lake/arrival.webp'); assert.equal(frame.dataset.collection, 'lake-v1', 'so that the night filter of the older paintings applies');
});
test('what floats in the air belongs to the season, stays few, and never flickers at the edges', () => {
  for (const season of Object.keys(AIR)) {
    const a = drift(season, 40, 0), b = drift(season, 40 + 1 / 30, 0); assert.ok(a.length > 12 && a.length <= 140); assert.deepEqual(drift(season, 40, 0), a, 'the same moment, the same picture');
    a.forEach((o, i) => { assert.ok(o.seen >= 0 && o.seen <= 1 && o.size > 2 && o.size < 42); if (Math.abs(o.x - b[i].x) > .5 || Math.abs(o.y - b[i].y) > .5) assert.ok(Math.min(o.seen, b[i].seen) < .12 || o.x < 0 || o.x > 1 || b[i].x < 0 || b[i].x > 1, 'it starts again out of sight'); else assert.ok(Math.hypot(o.x - b[i].x, o.y - b[i].y) < .02); });
  }
  assert.ok(drift('winter', 3).length > 3 * drift('autumn', 3).length); assert.deepEqual(drift('monsoon', 1), []);
});
test('the layer shows exactly the part of the painting that the page shows', () => {
  assert.deepEqual(cropOf({ width:1600, height:900 }, { width:1600, height:900 }, { x:.78, y:.62 }), [0, 0, 1, 1]);
  const [x, y, w, h] = cropOf({ width:400, height:900 }, { width:1600, height:900 }, { x:.8, y:1 }); assert.deepEqual([w, h, y], [.25, 1, 0]); assert.ok(Math.abs(x - .6) < 1e-9);
});
test('the layer waits for the page, and stays away when somebody wants stillness or saves data', async () => {
  const js = await read('landscape.js'); assert.match(js, /prefers-reduced-motion/); assert.match(js, /saveData/); assert.match(js, /import\("\.\/assets\/lake\/shore\.mjs"\)/); assert.doesNotMatch(await read('index.html'), /shore\.mjs/);
});
