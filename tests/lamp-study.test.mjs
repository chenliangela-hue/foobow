import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { FLAME, LAMP, LONG, MOON, PANES, POND, SHAPE, cut, light } from '../prototype/app/lamp/room.mjs';

const at = p => new URL('../prototype/' + p, import.meta.url), source = p => readFileSync(at(p), 'utf8').replace(/\r\n/g, '\n');

test('the lamp stays in the picture on every screen, and the painting is never stretched', () => {
  for (const [w, h] of [[930, 820], [600, 820], [390, 280], [360, 240], [820, 360], [1400, 820]]) {
    const [x, y, cw, ch] = cut(w, h);
    assert.ok(x >= 0 && y >= 0 && x + cw <= 1.0001 && y + ch <= 1.0001, `${w} x ${h}`);
    assert.ok(Math.abs(cw * SHAPE / ch - w / h) < 1e-9);
    assert.ok(LAMP[0] - .08 > x && LAMP[0] + .08 < x + cw && FLAME[1] - .03 > y && LAMP[1] + .04 < y + ch, `${w} x ${h} shows the lamp`);
  }
});
test('first the flame, then the room, then the rain ends and the garden is there; resting, all of it goes back', () => {
  assert.deepEqual(light(0), { flame: 0, room: 0, rain: 1, garden: 0 });
  assert.deepEqual(light(LONG), { flame: 1, room: 1, rain: 0, garden: 1 });
  const one = light(1.5); assert.equal(one.flame, 1); assert.ok(one.room > .2 && one.room < 1); assert.equal(one.rain, 1); assert.equal(one.garden, 0);
  for (let s = 0; s < LONG; s += .1) { const a = light(s), b = light(s + .1); assert.ok(b.flame >= a.flame && b.room >= a.room && b.rain <= a.rain && b.garden >= a.garden); }
});
test('the moon and the pond lie behind the glass, and the lamp stands in the room', () => {
  const inside = ([x, y]) => PANES.some(([l, t, r, b]) => x > l && x < r && y > t && y < b);
  assert.ok(inside(MOON)); assert.ok(inside([.5, POND])); assert.ok(!inside(LAMP)); assert.ok(!inside(FLAME));
});
test('the study knows nothing of what is written, keeps nothing and sends nothing', () => {
  const code = ['page', 'room', 'scene'].map(f => source(`app/lamp/${f}.mjs`)).join('\n');
  assert.doesNotMatch(code, /privateWish|\.value\b|localStorage|sessionStorage|indexedDB|cookie|fetch\(|sendBeacon|XMLHttp|history\.|location\./);
});
test('the paper slip of "Ask for kindness" lies in front of the living study', () => {
  const css = source('app/wishes.css');
  assert.match(css, /\.wish-slip \{ position: absolute; z-index: 1;/); assert.doesNotMatch(css.match(/\.wish-picture canvas \{[^}]*\}/)[0], /z-index/); assert.match(css, /\.wish-picture \{[^}]*isolation: isolate/);
});
test('the living study is fetched only when it is seen, and stays light', () => {
  assert.match(source('app/wishes.js'), /import\("\.\/lamp\/page\.mjs"\)/); assert.doesNotMatch(source('app/index.html'), /lamp\/page\.mjs"/);
  const sizes = d => readdirSync(at(d)).map(f => statSync(at(`${d}/${f}`)).size);
  assert.equal(sizes('assets/lake/lamp').length, 2); for (const s of sizes('assets/lake/lamp')) assert.ok(s < 420_000);
  assert.ok(sizes('app/lamp').reduce((a, b) => a + b) < 30 * 1024);
});
test('a wish, thanks or remembrance: each has its own words in six languages', () => {
  const lamps = [...source('app/wishes.js').matchAll(/lamp:(\{title:.*?\]\})/g)].map(m => Function(`return ${m[1]}`)());
  assert.equal(lamps.length, 6);
  for (const l of lamps) { for (const [k, n] of [['kinds', 3], ['hints', 3], ['says', 2]]) { assert.equal(l[k].length, n); assert.equal(new Set(l[k]).size, n); } assert.doesNotMatch(JSON.stringify(l), /merit|karma|功德|业|luck|heaven/i); }
});
