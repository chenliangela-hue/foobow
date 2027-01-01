import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createMist, wipe, step, open, GRID, SPOTS, spot, walk } from '../prototype/app/dream/mist.mjs';
import { WORDS, LOCALES, DREAMS, BOOKS } from '../prototype/app/dream/words.mjs';

const run = (mist, seconds, h = 1 / 60) => { for (let t = 0; t < seconds - 1e-9; t += h) step(mist, h); return mist; };
test('a hand opens the mist where it passes and nowhere else', () => {
  const m = createMist(); assert.equal(open(m, .5, .5), 0); for (let i = 0; i < 12; i++) wipe(m, .5, .5, .12, .3); assert.ok(open(m, .5, .5) > .8, String(open(m, .5, .5))); assert.ok(open(m, .05, .05) < .02);
});
test('the mist comes back slowly and by itself, and never more than it was', () => {
  const m = createMist(); for (let i = 0; i < 12; i++) wipe(m, .4, .6, .12, .3); const had = open(m, .4, .6); run(m, 2); assert.ok(open(m, .4, .6) > had * .6, 'still open after two seconds'); run(m, 60); assert.ok(open(m, .4, .6) < .03); for (const c of m.clear) assert.ok(c >= 0 && c <= 1);
});
test('slow devices see the same mist', () => {
  const a = createMist(), b = createMist(); for (const m of [a, b]) for (let i = 0; i < 8; i++) wipe(m, .3, .3, .15, .3, .4, .1); run(a, 4, 1 / 60); run(b, 4, 1 / 10); assert.ok(Math.abs(open(a, .3, .3) - open(b, .3, .3)) < .05); for (const m of [a, b]) for (const v of [...m.vx, ...m.vy]) assert.ok(Number.isFinite(v) && Math.abs(v) <= 1);
});
test('wiping at the edge or outside does no harm', () => { const m = createMist(); for (const p of [[0, 0], [1, 1], [-3, .5], [.5, 9], [NaN, .5]]) wipe(m, ...p, .1, .5, 9, -9); run(m, .5); assert.equal(m.clear.length, GRID * GRID); for (const c of m.clear) assert.ok(c >= 0 && c <= 1); });
test('eight dreams float apart from each other, inside the picture, on every shape of screen', () => {
  assert.equal(SPOTS.length, DREAMS.length);
  for (const [w, h] of [[745, 820], [390, 420], [360, 400], [360, 320], [820, 600], [1100, 820]]) {
    const all = DREAMS.map((_, i) => spot(i, w, h)); for (const a of all) { assert.ok(a.x - a.size * .38 > 0 && a.x + a.size * .38 < w, `${w} ${a.x}`); assert.ok(a.y - a.size * .38 > 0 && a.y + a.size * .38 < h, `${h} ${a.y}`); assert.ok(a.size >= 88, 'large enough for a finger'); }
    all.forEach((a, i) => all.forEach((b, j) => { if (j !== i && b.y > a.y && Math.abs(a.x - b.x) < a.size * .5) assert.ok(b.y - b.size * .37 >= a.y + a.size * .41 + 19, `${w}x${h}: the name under ${i} is covered by ${j}`); }));
    all.forEach((a, i) => all.slice(i + 1).forEach((b, j) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > (a.size + b.size) * .36, `${w}x${h}: ${i} and ${i + 1 + j}`)));
  }
});
test('the walk meets every dream once before one returns', () => { const met = []; let at = -1; for (let i = 0; i < 8; i++) met.push(at = walk(at, met)); assert.equal(new Set(met).size, 8); assert.notEqual(walk(at, met), at); assert.equal(walk(-1, [0, 1, 2]), 3); });

test('every dream has its old line, its story and one question in six languages', () => {
  assert.equal(LOCALES.length, 6); assert.equal(new Set(DREAMS.map(d => d.id)).size, 8); for (const d of DREAMS) assert.ok(d.line && d.book && d.ja); assert.equal(BOOKS.length, 8);
  for (const l of LOCALES) { const w = WORDS[l]; assert.deepEqual(Object.keys(w), Object.keys(WORDS.en), l); assert.equal(w.dreams.length, 8); for (const d of w.dreams) { assert.ok(d.name.length < 28, d.name); assert.ok(d.told && d.told.length < 150, l + d.told); assert.ok(d.ask && d.ask.length < 110, l + d.ask); if (l !== 'zh-Hans') assert.ok(d.line && d.line.length < 110, l + d.line); } }
  assert.doesNotMatch(JSON.stringify(WORDS.fr), / [?!:;]/); assert.doesNotMatch(JSON.stringify(WORDS), /[–—]/);
});
test('no dream is a sign of luck or harm, and the page says so', () => {
  for (const l of LOCALES) assert.doesNotMatch(JSON.stringify(WORDS[l].dreams), /吉|凶|预兆|lucky|\bomens?\b|présage|presagio|ลาง|予兆/i, l); assert.match(WORDS.en.note, /neither a sign nor a diagnosis/); assert.match(WORDS['zh-Hans'].note, /不断吉凶，也不作诊断/);
});

const at = path => fileURLToPath(new URL('../prototype/' + path, import.meta.url)), read = path => readFileSync(at(path), 'utf8').replace(/\r\n/g, '\n'), code = ['page', 'mist', 'scene'].map(f => read(`app/dream/${f}.mjs`)).join('\n'), css = read('app/dream/dream.css');
test('which dream was met and what is typed are never stored, sent or put in an address', () => {
  assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|cookie|fetch\(|sendBeacon|XMLHttp|history\.|location\./); assert.match(code, /clear\(\) \{ field\.value = ''/); assert.match(read('app/wishes.js'), /dreams\?\.then\(page => page\.clear\(\)\)/);
});
test('the page is fetched only when it is opened, stays light, and its interface shows no green', () => {
  assert.match(read('app/wishes.js'), /import\("\.\/dream\/page\.mjs"\)/); assert.doesNotMatch(read('app/index.html'), /dream\/page\.mjs"/); const size = f => statSync(at(f)).size;
  assert.ok(readdirSync(at('app/dream')).reduce((n, f) => n + size('app/dream/' + f), 0) + size('app/frame/fonts/dream-han.woff2') + size('app/frame/fonts/dream-kana.woff2') < 150 * 1024); assert.ok(readdirSync(at('assets/lake/dreams')).reduce((n, f) => n + size('assets/lake/dreams/' + f), 0) < 1_300_000);
  for (const [, r, g, b] of (css + code).matchAll(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})\b/gi)) assert.ok(!(parseInt(g, 16) > parseInt(r, 16) + 8 && parseInt(g, 16) > parseInt(b, 16) + 8));
});
test('the painting always shows its moon, its bed and its foot, whatever the shape of the screen', async () => {
  globalThis.matchMedia = () => ({ matches: true, addEventListener() {} }); const { cut, near } = await import('../prototype/app/dream/page.mjs');
  for (const [w, h] of [[745, 820], [390, 420], [390, 560], [1400, 800], [1800, 820]]) { const [x, y, cw, ch] = cut(w, h); assert.ok(x === 0 && Math.abs(y + ch - 1) < 1e-9 && cw <= 1 && ch <= 1); assert.ok(Math.abs(cw * 1.5 / ch - w / h) < 1e-9, 'not stretched'); assert.ok(cw > .2); const n = near(w, h); assert.ok(n.size <= w && n.y - n.size / 2 > 0 && n.y + n.size / 2 < h); }
});
