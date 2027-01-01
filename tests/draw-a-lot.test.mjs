import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LOTS, createBag, createTube, push, step, STICKS } from '../prototype/app/lot/draw.mjs';

const shaken = (tube, seconds, force = 1) => { for (let t = 0; t < seconds && !tube.out; t += 1 / 60) { push(tube, Math.sin(t * 24) * force, 1 / 60); step(tube, 1 / 60); } return tube; };

test('there are twelve lots, each with its own couplet of two lines of five characters', () => {
  assert.equal(LOTS.length, 12); assert.equal(new Set(LOTS.map(l => l.id)).size, 12);
  for (const l of LOTS) { assert.equal(l.lines.length, 2); for (const line of l.lines) assert.equal([...line].length, 5, line); assert.ok(l.poem && l.poet); }
});
test('every lot comes once before one comes again, and never twice in a row', () => {
  for (let seed = 1; seed < 40; seed++) {
    let s = seed; const bag = createBag(() => (s = (s * 16807) % 2147483647) / 2147483647), seen = Array.from({ length: 36 }, () => bag.next());
    for (let i = 0; i < 36; i += 12) assert.equal(new Set(seen.slice(i, i + 12)).size, 12); for (let i = 1; i < 36; i++) assert.notEqual(seen[i], seen[i - 1]);
  }
});
test('a resting tube keeps its lots, a shaken one lets exactly one go', () => {
  const still = createTube(); for (let i = 0; i < 1200; i++) step(still, 1 / 60); assert.equal(still.out, false); assert.ok(Math.abs(still.lean) < 1e-3);
  const tube = shaken(createTube(), 8); assert.equal(tube.out, true); let before = tube.sticks[tube.chosen].up, most = 0; for (let n = 0; n < 60; n++) { step(tube, 1 / 60); const up = tube.sticks[tube.chosen].up; most = Math.max(most, Math.abs(up - before)); before = up; } assert.ok(most < .06, 'the lot never jumps: ' + most); assert.equal(tube.sticks.length, STICKS); assert.equal(tube.sticks.filter(s => s.up > .9).length, 1);
});
test('a gentle hand is enough, it only takes a little longer, and nobody is hurried', () => {
  const time = force => { const t = createTube(); let n = 0; while (!t.out && n < 3000) { push(t, Math.sin(n / 60 * 24) * force, 1 / 60); step(t, 1 / 60); n++; } return n / 60; };
  const strong = time(1), gentle = time(.3); assert.ok(strong > .9 && strong < 3.5, String(strong)); assert.ok(gentle > strong && gentle < 12, String(gentle));
});
test('a pause does not take away what was shaken, and slow frames change nothing', () => {
  const tube = createTube(); for (let n = 0; n < 40; n++) { push(tube, Math.sin(n / 60 * 24), 1 / 60); step(tube, 1 / 60); } const had = tube.risen; assert.ok(had > 0); for (let n = 0; n < 600; n++) step(tube, 1 / 60); assert.ok(tube.risen >= had - 1e-9); assert.equal(tube.out, false);
  const slow = createTube(); for (let n = 0; n < 200 && !slow.out; n++) { push(slow, Math.sin(n / 8 * 24), 1 / 8); step(slow, 1 / 8); } assert.equal(slow.out, true); for (const s of slow.sticks) assert.ok(Number.isFinite(s.up) && Number.isFinite(s.lean)); assert.ok(Math.abs(slow.lean) < .6);
});
import { WORDS, LOCALES, POEMS_JA } from '../prototype/app/lot/words.mjs';
test('every lot has a name, its couplet and one question in six languages', () => {
  assert.equal(LOCALES.length, 6); const keys = Object.keys(WORDS.en);
  for (const l of LOCALES) {
    const w = WORDS[l]; assert.deepEqual(Object.keys(w), keys, l); assert.deepEqual(Object.keys(w.poets), Object.keys(WORDS.en.poets)); assert.equal(w.lots.length, 12, l); assert.equal(new Set(w.lots.map(x => x.name)).size, 12, l); assert.equal(new Set(w.lots.map(x => x.ask)).size, 12, l);
    for (const x of w.lots) { assert.ok(x.name && x.name.length < 28, l + x.name); assert.ok(x.ask && x.ask.length < 90, l + x.ask); if (l !== 'zh-Hans') for (const line of x.lines) assert.ok(line && line.length < 48, l + line); }
    for (const x of LOTS) assert.ok(w.poets[x.poet], x.poet);
  }
  assert.doesNotMatch(JSON.stringify(WORDS.fr), / [?!:;]/); assert.doesNotMatch(JSON.stringify(WORDS), /[–—]/);
});
test('no lot promises luck or warns of harm', () => { for (const l of LOCALES) assert.doesNotMatch(JSON.stringify(WORDS[l].lots), /吉|凶|运势|大运|lucky|fortune|suerte|chance|malheur|ดวงดี|โชค|運勢/i, l); });
test('the Japanese titles follow the same order', () => { assert.equal(POEMS_JA.length, 12); LOTS.forEach((l, i) => assert.equal([...POEMS_JA[i]].length, [...l.poem].length, l.poem)); });

const at = path => fileURLToPath(new URL('../prototype/' + path, import.meta.url)), read = path => readFileSync(at(path), 'utf8').replace(/\r\n/g, '\n'), code = ['page', 'draw', 'paint'].map(f => read(`app/lot/${f}.mjs`)).join('\n'), css = read('app/lot/lot.css');
test('which lot came and what is typed are never stored, sent or put in an address', () => {
  assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|cookie|fetch\(|sendBeacon|XMLHttp|history\.|location\./); assert.match(code, /clear\(\) \{ field\.value = ''/); assert.match(read('app/wishes.js'), /tube\?\.then\(page => page\.clear\(\)\)/);
});
test('the page is fetched only when it is opened, stays light, and shows no green', () => {
  assert.match(read('app/wishes.js'), /import\("\.\/lot\/page\.mjs"\)/); assert.doesNotMatch(read('app/index.html'), /lot\/page\.mjs"/);
  const size = f => statSync(at(f)).size, all = readdirSync(at('app/lot')).reduce((n, f) => n + size('app/lot/' + f), 0) + size('app/frame/fonts/lot-han.woff2') + size('app/frame/fonts/lot-kana.woff2'); assert.ok(all < 150 * 1024, String(all));
  for (const [, r, g, b] of (css + code).matchAll(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})\b/gi)) assert.ok(!(parseInt(g, 16) > parseInt(r, 16) + 8 && parseInt(g, 16) > parseInt(b, 16) + 8));
});
test('every lot has its painting, and everything seen before the draw is small', () => {
  const size = f => statSync(at(`assets/lake/lots/${f}.webp`)).size; for (const l of LOTS) assert.ok(size(l.id) > 40_000 && size(l.id) < 300_000, l.id); assert.ok(['tube', 'tube-night', 'lot', 'rod', 'roller', 'silk', 'maps'].reduce((n, f) => n + size(f), 0) < 600_000); assert.equal(readdirSync(at('assets/lake/lots')).length, 19);
});
test('the letters for Chinese and Japanese are in files of the site', () => {
  const inFace = name => [...css.matchAll(/@font-face \{[^}]*\}/g)].filter(([f]) => f.includes(`"${name}"`)).flatMap(([f]) => f.match(/U\+[\dA-F]+/g) || []); assert.ok(inFace('Lot Han').length > 100); assert.ok(inFace('Lot Kana').length > 100); for (const f of ['han', 'kana']) assert.ok(existsSync(at(`app/frame/fonts/lot-${f}.woff2`)));
});

import { AIR, drift } from '../prototype/app/lot/paint.mjs';
test('what floats in a painting is calm, stays inside and is the same for the same moment', () => {
  assert.deepEqual(Object.keys(AIR).sort(), LOTS.map(l => l.id).sort());
  for (const { id } of LOTS) { assert.deepEqual(drift(id, 12.5), drift(id, 12.5)); for (let t = 0; t < 60; t += .5) for (const d of drift(id, t)) { assert.ok(d.seen >= 0 && d.seen <= 1, id); if (d.y < -.06 || d.y > 1.06) assert.ok(d.seen < 1e-6, id); } }
  for (const { id } of LOTS) { const a = drift(id, 30), b = drift(id, 30 + 1 / 60); a.forEach((d, i) => { if (d.seen > .02 && b[i].seen > .02 && Math.abs(d.x - b[i].x) < .5) assert.ok(Math.hypot(d.x - b[i].x, d.y - b[i].y) < .02, id); }); }
});
