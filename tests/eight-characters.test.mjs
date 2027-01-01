import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STEMS, BRANCHES, KINDS, ELEMENT, counts, named, step, hourOf, FIRST, LAST, within } from '../prototype/app/pillars/counts.mjs';

// `at` takes a clock in China (UTC+8), and `read` names the moment as it is on that clock, whatever computer runs the test.
const CHINA = 8 * 60, at = text => Date.parse(text + '+08:00'), read = (text, zone = CHINA) => { const c = counts(at(text), zone); return KINDS.map(k => named(c[k]).text).join(' '); };

test('sixty names: ten stems and twelve branches walk side by side', () => {
  assert.equal(STEMS.length, 10); assert.equal(BRANCHES.length, 12); assert.equal(new Set(Array.from({ length: 60 }, (_, n) => named(n).text)).size, 60);
  assert.equal(named(0).text, '甲子'); assert.equal(named(59).text, '癸亥'); assert.equal(named(60).text, '甲子'); assert.equal(named(-1).text, '癸亥');
  assert.deepEqual([0, 3, 4, 7, 9].map(ELEMENT), ['wood', 'fire', 'earth', 'metal', 'water']);
});
test('well known moments carry their four names', () => {
  assert.equal(read('1949-10-01T15:00'), '己丑 癸酉 甲子 壬申');
  assert.match(read('1949-01-09T12:00'), /己亥 庚午$/); // as printed in a Korean almanac: 1949-01-09 is 己亥
  assert.equal(read('2026-04-20T10:00'), '丙午 壬辰 甲子 己巳'); // 27960 days, 466 rounds of sixty, after the first
  assert.equal(read('2000-01-01T12:00'), '己卯 丙子 戊午 戊午');
  assert.equal(read('2024-02-10T12:00'), '甲辰 丙寅 甲辰 庚午'); // new year's day of the year of the dragon
});
test('the year and the month turn with the sun, not at new year', () => {
  // The start of spring 2024 was on 4 February at 16:27 in China.
  assert.match(read('2024-02-04T15:30'), /^癸卯 乙丑 /); assert.match(read('2024-02-04T17:30'), /^甲辰 丙寅 /);
  assert.match(read('2026-12-31T22:00'), /^丙午 庚子 /); assert.match(read('2027-01-20T12:00'), /^丙午 辛丑 /);
  // The old rule for the first month of a year: "in years of 甲 and 己 it begins with 丙".
  for (const [year, first] of [[2024, '丙寅'], [2025, '戊寅'], [2026, '庚寅'], [2027, '壬寅'], [2028, '甲寅'], [2029, '丙寅']]) assert.equal(read(`${year}-02-20T12:00`).split(' ')[1], first);
});
test('the day begins with the hour of the rat, at eleven at night, and a clock elsewhere has its own day and hour', () => {
  assert.match(read('1949-10-01T22:59'), /甲子 乙亥$/); assert.match(read('1949-10-01T23:00'), /乙丑 丙子$/); assert.match(read('1949-10-02T00:59'), /乙丑 丙子$/); assert.match(read('1949-10-02T01:00'), /乙丑 丁丑$/);
  assert.match(read('1949-10-01T15:00', 0), /甲子 戊辰$/); // the same moment is seven in the morning in London
  assert.deepEqual([0, 1, 2, 11].map(hourOf), [[23, 1], [1, 3], [3, 5], [21, 23]]);
});
test('turning one lantern moves it by exactly one name, and the hour on the clock stays', () => {
  for (const text of ['2026-12-31T22:10', '2024-02-04T17:30', '2024-02-29T06:00', '2025-03-05T12:00', '1999-08-07T23:30']) for (const kind of KINDS) for (const n of [-1, 1]) {
    const t = at(text), to = step(t, kind, n, () => CHINA), a = counts(t, CHINA), b = counts(to, CHINA); assert.equal(b[kind] - a[kind], n, `${text} ${kind} ${n}`);
    if (kind !== 'hour') assert.equal(((b.hour - a.hour) % 12 + 12) % 12, 0, `${text} ${kind}: the same hour`);
  }
});
test('the lanterns stay within two hundred years', () => { assert.ok(FIRST < at('1901-01-01T00:00') && LAST > at('2099-01-01T00:00')); assert.equal(within(FIRST - 1), FIRST); assert.equal(within(LAST + 1), LAST); assert.equal(step(LAST, 'year', 1, () => CHINA), LAST); });

const { WORDS, LOCALES, LINES } = await import('../prototype/app/pillars/words.mjs');
test('every stem, branch and lantern has its words in six languages', () => {
  assert.equal(LOCALES.length, 6); assert.equal(LINES.length, 10); const shape = Object.keys(WORDS.en).sort();
  for (const l of LOCALES) { const w = WORDS[l]; assert.deepEqual(Object.keys(l === 'zh-Hans' ? { ...w, lines: 0 } : w).sort(), shape, l); assert.equal(w.stems.length, 10); assert.equal(w.branches.length, 12); for (const k of ['kinds', 'lamps', 'tells', 'asks']) assert.equal(w[k].length, 4); if (w.lines) assert.equal(w.lines.length, 10); assert.ok(w.intro.length < 200, l); }
  assert.doesNotMatch(JSON.stringify(WORDS.fr), / [?!:;]/); assert.doesNotMatch(JSON.stringify(WORDS), /[–—]/);
});
test('the names judge nobody and foretell nothing, and the page says so', () => {
  for (const l of LOCALES) { const { note, ...rest } = WORDS[l]; assert.doesNotMatch(JSON.stringify(rest), /吉|凶|命运|運勢|lucky|destiny|personality|destin|destino|suerte|ดวงชะตา/i, l); assert.ok(note.length > 100); }
  assert.match(WORDS.en.note, /only tells the names/); assert.match(WORDS['zh-Hans'].note, /不论命运/);
});

const path = p => fileURLToPath(new URL('../prototype/' + p, import.meta.url)), source = p => readFileSync(path(p), 'utf8').replace(/\r\n/g, '\n'), code = ['page', 'counts', 'scene'].map(f => source(`app/pillars/${f}.mjs`)).join('\n'), css = source('app/pillars/pillars.css');
test('a moment that was looked at is never stored, sent or put in an address, and leaving forgets it', () => {
  assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|cookie|fetch\(|sendBeacon|XMLHttp|history\.|location\./); assert.match(code, /clear\(\) \{ field\.value = ''; field\.setCustomValidity\(''\); moment = null;/); assert.match(source('app/wishes.js'), /pillars\?\.then\(page => page\.clear\(\)\)/); assert.match(code, /autocomplete="off"/);
});
test('the lanterns are fetched only when they are opened, stay light, and their interface shows no green', () => {
  assert.match(source('app/wishes.js'), /import\("\.\/pillars\/page\.mjs"\)/); assert.doesNotMatch(source('app/index.html'), /pillars\/page\.mjs"/); const size = f => statSync(path(f)).size, all = d => readdirSync(path(d)).reduce((n, f) => n + size(`${d}/${f}`), 0);
  assert.ok(all('app/pillars') + size('app/frame/fonts/pillar-han.woff2') + size('app/frame/fonts/pillar-kana.woff2') + size('app/frame/fonts/pillar-names.woff2') < 150 * 1024); assert.ok(all('assets/lake/pillars') < 1_000_000);
  for (const [, r, g, b] of (css + code).matchAll(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})\b/gi)) assert.ok(!(parseInt(g, 16) > parseInt(r, 16) + 8 && parseInt(g, 16) > parseInt(b, 16) + 8));
});
test('four lanterns hang beside each other on every screen, and the chosen one is the largest', async () => {
  globalThis.matchMedia = () => ({ matches: true, addEventListener() {} }); const { cut, hang, whirl } = await import('../prototype/app/pillars/page.mjs');
  for (const [w, h] of [[745, 820], [360, 300], [390, 420], [820, 560], [1400, 820]]) { const [x, y, cw, ch] = cut(w, h); assert.ok(x >= 0 && y >= 0 && x + cw <= 1.0001 && y + ch <= 1.0001 && Math.abs(cw * 1.5 / ch - w / h) < 1e-9);
    for (const c of [-1, 0, 1, 2, 3]) { const l = hang(w, h, c); l.forEach((a, i) => { assert.ok(a.x - a.silk * .65 > 0 && a.x + a.silk * .65 < w, `${w}x${h} ${c} ${i}`); if (i) assert.ok(a.x - l[i - 1].x > (a.silk + l[i - 1].silk) * .5); if (c >= 0) assert.equal(a.silk === Math.max(...l.map(b => b.silk)), i === c); }); } }
  assert.equal(whirl(10, 12), 10); for (const [a, b] of [[5, 2000], [2000, 5], [3, 123]]) { const s = whirl(a, b); assert.ok(Math.abs(b - s) <= 60 && Math.sign(b - s) === Math.sign(b - a)); assert.equal(((s - a) % 60 + 60) % 60, 0, 'it starts with the same name'); }
});
