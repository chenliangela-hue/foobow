import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { sun, moon, reach, stretch, move, moonShape, seasonOf, TERMS, DAY } from '../prototype/app/year/sky.mjs';

const minutes = (a, b) => Math.abs(a - Date.parse(b)) / 60000;
// Published moments of the equinoxes and solstices (US Naval Observatory), in universal time.
const TURNS = [[0, '2024-03-20T03:06Z'], [90, '2024-06-20T20:51Z'], [180, '2024-09-22T12:44Z'], [270, '2024-12-21T09:20Z'], [0, '2025-03-20T09:01Z'], [90, '2025-06-21T02:42Z'], [180, '2025-09-22T18:19Z'], [270, '2025-12-21T15:03Z'], [0, '2026-03-20T14:46Z'], [90, '2026-06-21T08:24Z'], [180, '2026-09-23T00:05Z'], [270, '2026-12-21T20:50Z']];
test('the sun reaches the equinoxes and solstices when the almanacs say so', () => {
  for (const [angle, when] of TURNS) assert.ok(minutes(reach(angle, Date.parse(when) + 3 * DAY), when) < 25, `${when} ${new Date(reach(angle, Date.parse(when))).toISOString()}`);
});
test('the moon is new at a solar eclipse and full at a lunar eclipse', () => {
  for (const when of ['2024-04-08T18:21Z', '2026-08-12T17:37Z', '2026-02-17T12:01Z']) { const d = moonShape(Date.parse(when)).angle; assert.ok(Math.min(d, 360 - d) < 1, when + d); }
  for (const when of ['2025-03-14T06:55Z', '2026-03-03T11:38Z', '2025-09-07T18:09Z']) assert.ok(Math.abs(moonShape(Date.parse(when)).angle - 180) < 1, when);
  assert.equal(moonShape(Date.parse('2026-02-17T12:01Z')).name, 0); assert.equal(moonShape(Date.parse('2026-03-03T11:38Z')).name, 4);
});
test('twenty-four solar terms and seventy-two short seasons follow each other without a gap', () => {
  assert.equal(TERMS.length, 24); assert.equal(new Set(TERMS).size, 24);
  let t = Date.parse('2026-02-04T12:00Z'), seen = []; let s = stretch(t); assert.equal(s.term, 0); assert.equal(s.part, 0);
  for (let i = 0; i < 72; i++) { seen.push(s.term * 3 + s.part); const length = (s.to - s.from) / DAY; assert.ok(length > 4.7 && length < 5.5, String(length)); const next = stretch(s.to + 60000); assert.ok(Math.abs(next.from - s.to) < 2000); s = next; }
  assert.deepEqual(seen, Array.from({ length: 72 }, (_, i) => i)); assert.equal(s.term, 0);
});
test('the days of the terms are those of the printed Chinese calendar', () => {
  // Hong Kong Observatory, dates in China: winter solstice 22 Dec 2026, minor cold 5 Jan 2027, start of spring 4 Feb 2027, clear and bright 5 Apr 2027
  const day = t => new Date(t + 8 * 3600000).toISOString().slice(0, 10);
  assert.equal(day(reach(270, Date.parse('2026-12-29'))), '2026-12-22'); assert.equal(day(reach(285, Date.parse('2027-01-08'))), '2027-01-05'); assert.equal(day(reach(315, Date.parse('2027-02-08'))), '2027-02-04'); assert.equal(day(reach(15, Date.parse('2027-04-08'))), '2027-04-05');
});
test('one can go from one short season to the next, and always comes back', () => {
  const now = Date.parse('2026-12-29T17:00Z'), here = stretch(now); assert.equal(here.term, 21); assert.equal(here.part, 1);
  const on = move(now, 1), back = move(on, -1); assert.equal(stretch(on).part, 2); assert.equal(stretch(back).part, 1); assert.equal(stretch(move(now, 3)).term, 22); assert.equal(stretch(move(now, -72)).term, 21);
});
test('the four seasons begin where the calendar begins them', () => { assert.deepEqual([0, 5, 6, 11, 12, 17, 18, 23].map(seasonOf), ['spring', 'spring', 'summer', 'summer', 'autumn', 'autumn', 'winter', 'winter']); });

import { WORDS, LOCALES, PLACES } from '../prototype/app/year/words.mjs';
import { everyPage } from '../prototype/app/frame/site.mjs';
const at = file => fileURLToPath(new URL('../prototype/app/' + file, import.meta.url)), read = file => readFileSync(at(file), 'utf8');
test('every term has a name, three signs and one kindness in six languages', () => {
  assert.equal(LOCALES.length, 6); const keys = Object.keys(WORDS.en);
  for (const l of LOCALES) {
    const w = WORDS[l]; assert.deepEqual(Object.keys(w), keys, l); assert.equal(w.moon.length, 8); assert.equal(new Set(w.moon).size, 8, l); assert.equal(w.terms.length, 24, l); assert.equal(new Set(w.terms.map(x => x.name)).size, 24, l);
    assert.equal(new Set(w.terms.flatMap(x => x.signs)).size, 72, l + ' signs'); assert.equal(new Set(w.terms.map(x => x.act)).size, 24, l);
    for (const x of w.terms) for (const s of [x.name, ...x.signs, x.act]) assert.ok(s && s.length < 110, l + x.name);
  }
  assert.deepEqual(WORDS['zh-Hans'].terms.map(x => x.name), TERMS); for (const x of WORDS['zh-Hans'].terms) for (const s of x.signs) assert.equal(s.split('·').length, 2, s);
  assert.doesNotMatch(JSON.stringify(WORDS.fr), / [?!:;]/); assert.doesNotMatch(JSON.stringify(WORDS), /[–—]/);
});
test('each term leads to a page that is open', () => { assert.equal(PLACES.length, 24); const open = new Map([...everyPage()].map(({ page }) => [page.id, page.status])); for (const id of PLACES) assert.equal(open.get(id), 'ready', id); });
test('nothing predicts a fortune', () => { const all = LOCALES.map(l => JSON.stringify(WORDS[l].terms)).join(); assert.doesNotMatch(all, /吉|凶|运势|lucky|fortune|suerte|chance|ดวงดี|運勢/i); });

const code = ['page.mjs', 'sky.mjs'].map(f => read('year/' + f)).join('\n'), css = read('year/year.css');
test('the rim is a true picture of the year', async () => {
  globalThis.matchMedia = () => ({ matches: true, addEventListener() {} }); const { spot, longitudeAt, moonPath } = await import('../prototype/app/year/page.mjs');
  const near = (a, b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < .1, a + ' ' + b);
  near(spot(90, 100), [0, -100]); near(spot(270, 100), [0, 100]); near(spot(0, 100), [-100, 0]); near(spot(180, 100), [100, 0]);
  for (let a = 0; a < 360; a += 7) { const back = longitudeAt(...spot(a, 400)); assert.ok(Math.abs(((back - a + 540) % 360) - 180) < .1, a + ' ' + back); }
  // a growing half moon is lit on the right, a shrinking one on the left; a full moon is a whole disc
  assert.match(moonPath(90, 10), /^M0 -10A10 10 0 0 1 0 10/); assert.match(moonPath(270, 10), /^M0 -10A10 10 0 0 0 0 10/); assert.match(moonPath(179, 10), /0 0 1 0 10A10\.00 10 0 0 1 0 -10Z$/); assert.match(moonPath(3, 10), /0 0 1 0 10A9\.99 10 0 0 0 0 -10Z$/);
});
test('nothing typed or shown is stored, sent or put in an address, and no place is asked for', () => {
  assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|cookie|fetch\(|sendBeacon|XMLHttp|history\.|geolocation/); assert.match(code, /clear\(\) \{ field\.value = ''/); assert.match(read('wishes.js'), /year\?\.then\(page => page\.clear\(\)\)/);
});
test('the page is fetched only when it is opened, stays light, and shows no green', () => {
  assert.match(read('wishes.js'), /import\("\.\/year\/page\.mjs"\)/); assert.doesNotMatch(read('index.html'), /year\/page\.mjs"/);
  const size = readdirSync(at('year')).reduce((n, f) => n + statSync(at('year/' + f)).size, 0) + ['rim', 'han', 'kana'].reduce((n, f) => n + statSync(at(`frame/fonts/year-${f}.woff2`)).size, 0); assert.ok(size < 200 * 1024, String(size));
  for (const [, r, g, b] of (css + code).matchAll(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})\b/gi)) assert.ok(!(parseInt(g, 16) > parseInt(r, 16) + 8 && parseInt(g, 16) > parseInt(b, 16) + 8));
  for (const season of ['spring', 'summer', 'autumn', 'winter']) for (const n of ['', '-night']) assert.ok(existsSync(fileURLToPath(new URL(`../prototype/assets/lake/year/${season}${n}.webp`, import.meta.url))));
});
test('every Chinese and Japanese character has its letter in a file of the site', () => {
  const inFace = (text, name) => [...text.matchAll(/@font-face \{[^}]*\}/g)].filter(([f]) => f.includes(`"${name}"`)).flatMap(([f]) => (f.match(/U\+[\dA-F]+/g) || []).map(x => parseInt(x.slice(2), 16))), rim = new Set(inFace(css, 'Year Rim'));
  for (const c of TERMS.join('') + WORDS.ja.terms.map(x => x.name).join('')) assert.ok(rim.has(c.codePointAt(0)), c); assert.ok(inFace(css, 'Year Han').length > 200); assert.ok(inFace(css, 'Year Kana').length > 100);
});
