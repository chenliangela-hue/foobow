import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PICTURES, ROWS, cut, pictureOf, pull, strokes } from '../prototype/app/sand/lines.mjs';
import { LOCALES, WORDS } from '../prototype/app/sand/words.mjs';

test('three lines, read from the bottom up, make every one of the eight pictures once', () => {
  const met = new Set(); for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) met.add(pictureOf([a, b, c])); assert.deepEqual([...met].sort(), [0, 1, 2, 3, 4, 5, 6, 7]); assert.equal(pictureOf([1]), -1);
  const at = id => PICTURES.find(p => p.id === id).lines.join(''); assert.equal(at('heaven'), '111'); assert.equal(at('earth'), '000'); assert.equal(at('thunder'), '100', 'movement begins below'); assert.equal(at('mountain'), '001', 'rest lies above'); assert.equal(at('water'), '010'); assert.equal(at('fire'), '101'); assert.equal(at('wind'), '011'); assert.equal(at('lake'), '110');
  assert.ok(ROWS[0] > ROWS[1] && ROWS[1] > ROWS[2], 'the first line is the lowest');
});
test('a pull through the middle is a whole line, two short ones make a broken line, and a touch is nothing', () => {
  assert.deepEqual(pull(null, .2, .8), { half: null, line: 1 }); assert.deepEqual(pull(null, .8, .2), { half: null, line: 1 }); assert.deepEqual(pull(null, .5, .51), { half: null, line: null }); assert.deepEqual(pull(null, .42, .58), { half: null, line: null });
  assert.deepEqual(pull(null, .2, .42), { half: 'left', line: null }); assert.deepEqual(pull('left', .25, .4), { half: 'left', line: null }); assert.deepEqual(pull('left', .6, .8), { half: null, line: 0 }); assert.deepEqual(pull('right', .2, .4), { half: null, line: 0 }); assert.deepEqual(pull('left', .2, .8), { half: null, line: 1 });
  assert.equal(strokes(1).length, 1); assert.equal(strokes(0).length, 2);
});
test('a painting is never stretched', () => { for (const [w, h] of [[745, 820], [390, 420], [360, 300], [1400, 820]]) { const [x, y, cw, ch] = cut(w, h); assert.ok(x >= 0 && y >= 0 && x + cw <= 1.0001 && y + ch <= 1.0001 && Math.abs(cw * 1.5 / ch - w / h) < 1e-9); } });
test('every picture has its words in six languages', () => {
  assert.equal(LOCALES.length, 6); const shape = Object.keys(WORDS.en).sort(); for (const l of LOCALES) { const w = WORDS[l]; assert.deepEqual(Object.keys(l === 'zh-Hans' ? { ...w, lines: 0 } : w).sort(), shape, l); assert.equal(w.steps.length, 3); for (const k of ['names', 'tells', 'asks', ...(w.lines ? ['lines'] : [])]) { assert.equal(w[k].length, 8, l + k); assert.equal(new Set(w[k]).size, 8); } }
  assert.doesNotMatch(JSON.stringify(WORDS.fr), / [?!:;]/); assert.doesNotMatch(JSON.stringify(WORDS), /[–—]/);
});
test('no picture is an answer or a sign of luck, chance draws nothing, and the page says so', () => {
  for (const l of LOCALES) { const { note, ...rest } = WORDS[l]; assert.doesNotMatch(JSON.stringify(rest), /吉|凶|运势|lucky|\bomens?\b|destiny|suerte|destino|présage|ดวงชะตา|運勢/i, l); assert.ok(note.length > 70); } assert.match(WORDS.en.note, /tells no future and decides nothing/); assert.match(WORDS['zh-Hans'].note, /不占吉凶/);
  for (const f of ['lines', 'page']) assert.doesNotMatch(readFileSync(new URL(`../prototype/app/sand/${f}.mjs`, import.meta.url), 'utf8'), /Math\.random|getRandomValues|\brandom\(/);
});
const path = p => fileURLToPath(new URL('../prototype/' + p, import.meta.url)), source = p => readFileSync(path(p), 'utf8').replace(/\r\n/g, '\n');
test('the picture and what is typed are never stored, sent or put in an address', () => {
  const code = ['page', 'lines', 'scene'].map(f => source(`app/sand/${f}.mjs`)).join('\n'); assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|cookie|fetch\(|sendBeacon|XMLHttp|history\.|location\./); assert.match(code, /clear\(\) \{ field\.value = ''/); assert.match(source('app/wishes.js'), /sand\?\.then\(page => page\.clear\(\)\)/); assert.match(code, /autocomplete="off"/);
});
test('the sand is fetched only when it is opened, stays light, and its interface shows no green', () => {
  assert.match(source('app/wishes.js'), /import\("\.\/sand\/page\.mjs"\)/); assert.doesNotMatch(source('app/index.html'), /sand\/page\.mjs"/); const size = f => statSync(path(f)).size, all = d => readdirSync(path(d)).map(f => size(`${d}/${f}`));
  assert.ok(all('app/sand').reduce((a, b) => a + b) + ['han', 'kana', 'chars'].reduce((n, f) => n + size(`app/frame/fonts/sand-${f}.woff2`), 0) < 150 * 1024); assert.equal(all('assets/lake/sand').length, 9); for (const s of all('assets/lake/sand')) assert.ok(s < 420_000);
  for (const [, r, g, b] of (source('app/sand/sand.css') + source('app/sand/page.mjs')).matchAll(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})\b/gi)) assert.ok(!(parseInt(g, 16) > parseInt(r, 16) + 8 && parseInt(g, 16) > parseInt(b, 16) + 8));
});
