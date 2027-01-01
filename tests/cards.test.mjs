// Cards over the water: the rules, the movement, the words, the card itself and its place in the site. (The server: cards-api.test.mjs. A real browser: browser/foobow.cards.spec.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import * as V from '../prototype/play/cards/src/visit.mjs';
import { createAct, advance, hang } from '../prototype/play/cards/src/act.mjs';
import { createEye } from '../prototype/play/cards/src/camera.mjs';
import { COPY, LOCALES } from '../prototype/play/cards/src/copy.mjs';
import * as C from '../prototype/app/picture-card.mjs';
import { nameOf } from '../prototype/app/nature-names.mjs';
import * as api from '../prototype/api/cards.mjs';
import * as site from '../prototype/app/frame/site.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { submenu, contentsMarkup } from '../prototype/app/frame/frame.mjs';
import * as frameWords from '../prototype/app/frame/words.mjs';
const read = f => readFile(new URL('../prototype/' + f, import.meta.url), 'utf8'), run = (v, ...e) => e.reduce(V.step, v), card = (i, more) => ({ id: 'c' + i, activity: 'lantern', sentence: i % 12, name: i % 16, month: '2026-12', mine: false, lit: false, ...more }), many = n => Array.from({ length: n }, (_, i) => card(i));

test('every moment waits for the visitor; only the hanging is timed, and it can be skipped', () => {
  let v = V.createVisit(); for (const e of ['skip', 'make', 'ask', 'hung', 'nonsense', undefined]) assert.equal(V.step(v, e), v); v = run(v, 'open', 'make'); for (let i = 0; i < 6000; i++) v = V.tick(v, 1 / 20); assert.equal(v.phase, 'make');
  assert.equal(run(v, 'leave').phase, 'look'); assert.equal(run(v, 'ask', 'refused').phase, 'make'); v = run(v, 'ask', 'hung'); assert.equal(v.phase, 'hanging'); assert.equal(V.step(v, 'skip').phase, 'look'); for (let i = 0; i < 120; i++) v = V.tick(v, .05); assert.equal(v.phase, 'look');
  for (const p of ['open', 'make', 'ask']) { v = V.createVisit(); for (const e of ['open', 'make', 'ask']) { v = V.step(v, e); if (e === p) break; } assert.equal(V.step(v, 'resting').phase, 'resting', 'the switch works from ' + p); } assert.equal(run(V.createVisit({ reduced: true }), 'open', 'make', 'ask', 'hung').phase, 'look', 'without movement at once');
});
test('the line: no card twice, no step beyond its ends, and a card that leaves does not lose the place', () => {
  let l = V.add(V.createLine(), many(12), true); l = V.add(l, [card(11), card(12)], false); assert.equal(l.cards.length, 13); assert.equal(V.move(l, -1), l); l = V.move(l, 99); assert.equal(l.at, 12); assert.equal(V.move(l, 1), l); l = V.move(l, -6); assert.equal(l.at, 6);
  assert.equal(V.without(l, 'c2').cards[5].id, 'c6'); assert.equal(V.without(l, 'c2').at, 5); assert.equal(V.without(l, 'c6').at, 6); assert.equal(V.without(l, 'none'), l); const one = V.without(V.add(V.createLine(), many(1), false), 'c0'); assert.deepEqual([one.cards.length, one.at], [0, 0]);
  assert.equal(V.first(l, card(3, { mine: true })).cards.filter(c => c.id === 'c3').length, 1); assert.equal(V.first(l, card(40)).at, 0); assert.ok(V.lit(l, 'c4').cards[4].lit); assert.ok(V.hungry(V.add(V.createLine(), many(3), true))); assert.ok(!V.hungry(l));
});
test('the movement comes to rest, never breaks, and stands still for those who ask for it', () => {
  for (const tall of [0, 1]) { let v = run(V.createVisit(), 'open'), l = V.add(V.createLine(), many(12), false), act = createAct({ tall }), eye = createEye(() => tall); const go = (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) { v = V.tick(v, dt); advance(act, v, l, dt); for (const x of [act.at, ...act.shown.flatMap(c => [c.x, c.y, c.z, c.a, c.f, c.heat, c.lamp.open]), ...Object.values(eye.pose(v, act, dt))]) assert.ok(Number.isFinite(x)); } };
    go(60); l = V.move(l, 3); go(20); assert.ok(act.shown.some(c => Math.abs(c.a) > .01), 'the cards swing when the line is pulled'); go(600); assert.ok(Math.abs(act.at - 3) < .001); assert.ok(act.shown.every(c => Math.abs(c.a) < .02)); go(20, .1); l = V.lit(l, 'c3'); go(240); assert.ok(act.shown.find(c => c.card.id === 'c3').lamp.open > .9); assert.ok(act.shown.find(c => c.card.id === 'c4').lamp.open < .3);
    v = run(v, 'make'); go(120); assert.ok(act.mine); l = V.first(l, card(50, { mine: true })); v = run(v, 'ask', 'hung'); go(400); assert.equal(v.phase, 'look'); assert.equal(act.mine, null); assert.equal(act.shown.find(c => c.s > -.5).card.id, 'c50'); }
  const act = createAct(), v = run(V.createVisit({ reduced: true }), 'open'), l = V.move(V.add(V.createLine(), many(5), false), 2); advance(act, v, l, 1e-6, { still: true }); const a = JSON.stringify(act.shown); advance(act, v, l, 1e-6, { still: true }); assert.deepEqual(JSON.parse(JSON.stringify(act.shown)).map(c => [c.x, c.y, c.z, c.a, c.f]), JSON.parse(a).map(c => [c.x, c.y, c.z, c.a, c.f])); assert.equal(act.at, 2); assert.ok(hang(-1, 0).x < -2, 'a passed card leaves the words free');
});
test('what can be hung up: finished visits, one for a month, the newest first, never what hangs already', () => {
  const row = (activity, date) => ({ activity, date }), rows = [row('breath', '2026-11-02'), row('lantern', '2026-12-24'), row('breath', '2026-12-01'), row('breath', '2026-12-20'), row('unknown', '2026-12-25')];
  assert.deepEqual(C.toShare(rows, [{ activity: 'lantern', month: '2026-12' }]), [{ activity: 'breath', month: '2026-12' }, { activity: 'breath', month: '2026-11' }]); assert.deepEqual(C.toShare([], []), []); assert.ok(C.toShare(rows).every(c => Object.keys(c).join() === 'activity,month'), 'the day stays at home');
});
test('scenes and sentences are the same lists everywhere: the page, the server, the database, the pictures', async () => {
  const sql = await readFile(new URL('../database/migrations/0007_picture_cards.sql', import.meta.url), 'utf8'), list = [...sql.match(/activity in \(([^)]+)\)/)[1].matchAll(/'([\w-]+)'/g)].map(m => m[1]); assert.deepEqual(Object.keys(C.SCENES), api.SCENES); assert.deepEqual(list, api.SCENES); assert.equal(C.SENTENCES.length, api.SENTENCES); assert.match(sql, new RegExp(`between 0 and ${api.SENTENCES - 1}\\)`));
  assert.deepEqual((await readdir(new URL('../prototype/play/cards/assets/scenes/', import.meta.url))).sort(), api.SCENES.map(s => s + '.webp').sort()); for (const s of ['toString', '__proto__', '']) assert.ok(!C.known({ activity: s, sentence: 1, month: '2026-12' })); assert.ok(C.known(card(1))); assert.ok(!C.known(card(1, { month: '2026-13' }))); assert.ok(!C.known(card(1, { sentence: 12 })));
});
test('every word in six languages; no counting, ranking or promises; the note says who can see the card', () => {
  const keys = Object.keys(COPY.en); assert.deepEqual(Object.keys(COPY).sort(), [...LOCALES].sort()); for (const l of LOCALES) { assert.deepEqual(Object.keys(COPY[l]), keys); assert.ok(Object.values(COPY[l]).every(s => typeof s === 'string' && s.trim()), l); assert.match(COPY[l].write, /\{contact\}/); assert.doesNotMatch(JSON.stringify(COPY[l]), /merit|karma|功德|mérite|mérito|follower|like[sd]?\b|rank/i); assert.match(COPY[l].preview, /Foobow/); }
  for (const r of [...C.SENTENCES, ...Object.values(C.SCENES)]) { assert.equal(r.length, 6); assert.ok(r.every(s => s.trim())); } assert.equal(new Set(C.SENTENCES.flat()).size, 72);
  for (const l of LOCALES) { const s = C.spoken(card(3), l); assert.ok(s.includes(C.sentenceOf(3, l)) && s.includes(nameOf(3, l)) && /20\d\d|25\d\d/.test(s)); assert.doesNotMatch(s, /undefined|\.\.|。\. /); }
});
test('sentences break between words, evenly, and never begin a line with a full stop', () => { for (const [i, l] of ['en', 'zh-Hans', 'fr', 'es', 'th', 'ja'].entries()) for (const row of C.SENTENCES) { const w = s => [...s].length * (i % 4 === 1 ? 62 : 28), out = C.lines(row[i], l, 640, w); assert.ok(out.length < 4, row[i]); assert.equal(out.join('').replace(/\s/g, ''), row[i].replace(/\s/g, '')); assert.ok(out.every(s => s && w(s) <= 640 && !/^[,.。、，！？…’”]/.test(s)), out.join(' | ')); } });
test('the pages stay out of every menu and address until the server opens them', () => {
  const page = '?view=community&page=cards', mine = '?view=profile&page=posts', all = l => contentsMarkup(l, g => '/play/' + g) + submenu({ view: 'community' }, l) + submenu({ view: 'profile' }, l); assert.doesNotMatch(all('en'), /page=cards|page=posts|\/play\/cards/); assert.equal(route.parse(page).page, 'stories'); assert.equal(route.parse(mine).page, 'album');
  try { site.setOpen('cards', true); for (const l of LOCALES) { assert.match(all(l), /page=cards/); assert.match(all(l), /page=posts/); assert.match(all(l), /\/play\/cards/); assert.ok(all(l).includes(frameWords.name('posts', l))); } assert.equal(route.address(route.parse(page)), page); assert.equal(route.address(route.parse(mine)), mine); assert.doesNotMatch(all('en'), /standings|seeds/); } finally { site.setOpen('cards', false); }
  assert.doesNotMatch(all('en'), /page=cards/);
});
test('the page asks nobody but our own server, and keeps nothing but the language', async () => {
  const src = (await Promise.all(['play/cards/src/main.mjs', 'app/my-cards.mjs', 'app/picture-card.mjs'].map(read))).join('\n'); assert.deepEqual([...new Set([...src.matchAll(/setItem\('([\w.]+)'/g)].map(m => m[1]))], ['foobow.locale.v1']); assert.doesNotMatch(src, /https?:\/\//); assert.deepEqual([...new Set([...src.matchAll(/fetch\(['"]([^'"]+)['"]/g)].map(m => m[1]))].sort(), ['/api/', '/api/cards']); assert.doesNotMatch(await read('play/cards/index.html'), /https?:\/\//);
});
