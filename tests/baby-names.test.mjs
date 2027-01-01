import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COUNT, add, branchAt, bud, cut, float, nextBud, steps, title } from '../prototype/app/names/branch.mjs';
import { LOCALES, NAMES, WORDS } from '../prototype/app/names/words.mjs';

test('twelve flowers hang apart from each other, inside every shape of screen, and large enough for a finger', () => {
  for (const [w, h] of [[745, 820], [360, 360], [390, 420], [820, 560], [1400, 820]]) { const [x, y, cw, ch] = cut(w, h); assert.ok(x >= 0 && x + cw <= 1.0001 && y + ch <= 1.0001 && Math.abs(cw * 1.5 / ch - w / h) < 1e-9);
    const all = Array.from({ length: COUNT }, (_, i) => bud(i, w, h)); for (const b of all) { assert.ok(b.size >= 44); assert.ok(b.fx - b.size * .5 > -1 && b.fx + b.size * .5 < w + 1, `${w} ${b.fx}`); assert.ok(b.fy > b.y && b.fy + b.size < h * .64, `${w}x${h} ${b.fy + b.size}`); }
    all.forEach((a, i) => all.slice(i + 1).forEach((b, j) => assert.ok(Math.abs(a.fx - b.fx) >= a.size * .8 || Math.abs(a.fy - b.fy) >= a.size * .8, `${w}x${h}: ${i} and ${i + 1 + j}`))); }
  assert.ok(Math.abs(branchAt(.37) - .138) < 1e-9);
});
test('one flower floats in the middle and two beside each other, and a third sends the oldest away', () => {
  for (const [w, h] of [[745, 820], [360, 360]]) { assert.equal(float(0, 1, w, h).x, w / 2); const [a, b] = [float(0, 2, w, h), float(1, 2, w, h)]; assert.ok(b.x - a.x > a.size * 1.2 && a.x - a.size * .62 > 0 && a.y < h); }
  assert.deepEqual(add([], 3), [3]); assert.deepEqual(add([3], 5), [3, 5]); assert.deepEqual(add([3, 5], 8), [5, 8]); assert.deepEqual(add([3, 5], 5), [3, 5]);
  const met = new Set(); let last = -1, afloat = []; for (let i = 0; i < 12; i++) { last = nextBud(last, afloat); assert.ok(!afloat.includes(last)); afloat = add(afloat, last); met.add(last); } assert.equal(met.size, 12);
});
test('a flower opens in six steps', () => { assert.deepEqual(steps(0), [0, 1, 0]); assert.deepEqual(steps(1), [4, 5, 1]); assert.deepEqual(steps(.5), [2, 3, .5]); assert.equal(title(['zhāo', 'níng']), 'Zhāoníng'); });
test('twelve characters, each in its own line of the Book of Songs, with words in six languages', () => {
  assert.equal(NAMES.length, 12); assert.equal(new Set(NAMES.map(n => n.char)).size, 12); for (const n of NAMES) { assert.ok(n.line.includes(n.char), n.char); assert.ok(n.say && n.poem && n.no > 0 && n.no < 306); }
  assert.equal(LOCALES.length, 6); const shape = Object.keys(WORDS.en).sort(); for (const l of LOCALES) { const w = WORDS[l]; assert.deepEqual(Object.keys(l === 'zh-Hans' ? { ...w, lines: 0 } : w).sort(), shape, l); assert.equal(w.mean.length, 12); if (w.lines) assert.equal(w.lines.length, 12); assert.match(w.bud, /\{n\}/); }
  assert.doesNotMatch(JSON.stringify(WORDS.fr), / [?!:;]/); assert.doesNotMatch(JSON.stringify(WORDS), /[–—]/);
});
test('a name is a wish and no fate: nothing is counted, asked or ranked, and the page says so', () => {
  for (const l of LOCALES) { const { note, ...rest } = WORDS[l]; assert.doesNotMatch(JSON.stringify(rest), /吉|凶|五行|笔画|lucky|destiny|score|boy|girl|fortune|destino|destin\b|ดวง ชะตา/i, l); assert.ok(note.length > 60); } assert.match(WORDS.en.note, /not a fate/); assert.match(WORDS['zh-Hans'].note, /不是命运/);
});
const path = p => fileURLToPath(new URL('../prototype/' + p, import.meta.url)), source = p => readFileSync(path(p), 'utf8').replace(/\r\n/g, '\n');
test('which flowers were opened and what is typed are never stored, sent or put in an address', () => {
  const code = ['page', 'branch', 'scene'].map(f => source(`app/names/${f}.mjs`)).join('\n'); assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|cookie|fetch\(|sendBeacon|XMLHttp|history\.|location\./); assert.match(code, /clear\(\) \{ field\.value = ''/); assert.match(source('app/wishes.js'), /names\?\.then\(page => page\.clear\(\)\)/); assert.match(code, /autocomplete="off"/);
});
test('the branch is fetched only when it is opened, stays light, and its interface shows no green', () => {
  assert.match(source('app/wishes.js'), /import\("\.\/names\/page\.mjs"\)/); assert.doesNotMatch(source('app/index.html'), /names\/page\.mjs"/); const size = f => statSync(path(f)).size, all = d => readdirSync(path(d)).reduce((n, f) => n + size(`${d}/${f}`), 0);
  assert.ok(all('app/names') + ['han', 'kana', 'chars'].reduce((n, f) => n + size(`app/frame/fonts/naming-${f}.woff2`), 0) < 150 * 1024); assert.ok(all('assets/lake/names') < 600_000);
  for (const [, r, g, b] of (source('app/names/names.css') + source('app/names/page.mjs')).matchAll(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})\b/gi)) assert.ok(!(parseInt(g, 16) > parseInt(r, 16) + 8 && parseInt(g, 16) > parseInt(b, 16) + 8));
});
