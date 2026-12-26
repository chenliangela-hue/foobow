import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createVisit, step, tick, isMoving, lengthOf, nextDoor, allLit, keepsake, DOORS } from '../prototype/play/street/src/visit.mjs';
import { ROOMS, doorOf, deedAddress, homeOf } from '../prototype/play/street/src/doors.mjs';
import { createAct, advance, lampAt } from '../prototype/play/street/src/act.mjs';
import { poseFor } from '../prototype/play/street/src/camera.mjs';
import { COPY, LOCALES } from '../prototype/play/street/src/copy.mjs';
import { HALF, middle } from '../prototype/play/street/src/place.mjs';

const go = (v, ...events) => events.reduce((s, e) => step(s, e), v);
const after = (v, seconds, dt = 1 / 30) => { for (let i = 0; i < Math.round(seconds / dt); i++) v = tick(v, dt); return v; };
const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('the lane waits at every door, for as long as the visitor likes', () => {
  let v = createVisit(); assert.equal(v.phase, 'arrive'); assert.equal(after(v, 90).phase, 'arrive');
  v = go(v, 'enter'); assert.equal(v.phase, 'approach'); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'door'); assert.equal(v.door, 0);
  assert.equal(after(v, 120).phase, 'door'); assert.deepEqual(after(v, 120).lit, [false, false, false, false, false]);
  v = go(v, 'light'); assert.equal(v.phase, 'bloom'); assert.equal(v.lit[0], true); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'choose'); assert.equal(after(v, 120).phase, 'choose');
});
test('the next door is one whose lamp is still out, and a door that is lit is only visited again', () => {
  let v = go(createVisit(), 'enter', 'skip', 'light', 'skip'); assert.equal(nextDoor(v), 1);
  v = go(v, 'next'); assert.equal(v.phase, 'walk'); assert.equal(v.from, 0); assert.equal(v.door, 1); v = go(v, 'skip'); assert.equal(v.phase, 'door');
  assert.equal(go(v, 'next').door, 2);                                 // nobody has to light a lamp to go on
  v = go(v, 'light', 'skip', 'door:0'); assert.equal(v.door, 0); assert.equal(go(v, 'skip').phase, 'choose');
  assert.equal(go(v, 'skip', 'next').door, 2);
  assert.equal(go(v, 'skip', 'door:0').phase, 'choose'); for (const bad of ['door:5', 'door:-1', 'door:x', 'door:', 'door:1.5']) assert.equal(go(v, 'skip', bad).door, 0, bad);
});
test('after the last lamp there is no next door, and the lane can be seen from any lit door', () => {
  let v = go(createVisit(), 'enter', 'skip'); for (let i = 0; i < DOORS; i++) { v = go(v, 'light', 'skip'); if (i < DOORS - 1) v = go(v, 'next', 'skip'); }
  assert.ok(allLit(v)); assert.equal(nextDoor(v), null); assert.equal(go(v, 'next'), v);
  assert.equal(go(createVisit(), 'enter', 'skip', 'whole').phase, 'door');
  v = go(createVisit(), 'enter', 'skip', 'light', 'skip', 'whole'); assert.equal(v.phase, 'stroll'); v = go(v, 'skip'); assert.equal(v.phase, 'rest'); assert.equal(after(v, 100).phase, 'rest'); assert.ok(!allLit(v));
  v = go(v, 'leave'); assert.equal(v.phase, 'home'); v = go(v, 'skip'); assert.equal(v.phase, 'shore'); assert.equal(after(v, 100).phase, 'shore'); v = go(v, 'again'); assert.equal(v.phase, 'arrive'); assert.ok(!v.lit.some(Boolean));
});
test('a visitor who comes back from a deed stands at that door again, with its lamp lit', () => {
  const v = createVisit({ door: 3 }); assert.equal(v.phase, 'choose'); assert.equal(v.door, 3); assert.deepEqual(v.lit, [false, false, false, true, false]);
  for (const door of [undefined, null, -1, 5, 1.5, NaN]) assert.equal(createVisit({ door }).phase, 'arrive');
});
test('pause holds everything, and without motion every passage is already over', () => {
  let v = go(createVisit(), 'enter', 'pause'); assert.equal(after(v, 60).phase, 'approach'); assert.equal(go(v, 'skip').phase, 'approach'); assert.equal(go(v, 'resume', 'skip').phase, 'door');
  v = go(createVisit({ reduced: true }), 'enter'); assert.equal(v.phase, 'door'); v = go(v, 'light'); assert.equal(v.phase, 'choose'); assert.equal(go(v, 'next').phase, 'door'); assert.equal(go(v, 'whole').phase, 'rest'); assert.equal(go(v, 'whole', 'leave').phase, 'shore');
  assert.equal(tick(v, NaN), v); assert.equal(tick(v, -1), v);
});
test('nothing is counted, timed or lost', () => {
  const v = go(createVisit(), 'enter', 'skip', 'light', 'skip'); assert.deepEqual(Object.keys(v).sort(), ['been', 'clock', 'door', 'from', 'left', 'lit', 'paused', 'phase', 'reduced', 't']);
  assert.equal(go(v, 'light'), v); assert.equal(go(v, 'enter'), v); assert.equal(go(v, 'nonsense'), v); assert.equal(go(v, 'leave'), v);
  assert.deepEqual(keepsake(new Date(2026, 11, 5)), { place: 'street', activity: 'five-lamps', version: 1, date: '2026-12-05' });
});

test('every door holds deeds of one kind that the site has, each deed once', () => {
  assert.deepEqual(ROOMS.map(r => r.id), ['elders', 'learning', 'community', 'animals', 'environment']);
  const data = file('prototype/app/data.js'), all = ROOMS.flatMap(r => r.deeds); assert.equal(all.length, 13); assert.equal(new Set(all).size, 13);
  for (const r of ROOMS) for (const d of r.deeds) assert.match(data, new RegExp(`id: "${d}"[^}]*?categoryKey: "${r.id}"`), d);
  assert.equal(doorOf('animals'), 3); assert.equal(doorOf('toString'), null); assert.equal(doorOf(null), null);
});
test('a deed opens at the address it always had, in the visitor’s language, and says only which deed it is', () => {
  const u = new URL(deedAddress('call-elder', 'ja'), 'https://x.test/play/street/'); assert.equal(u.pathname, '/app/'); assert.deepEqual([...u.searchParams], [['view', 'deeds'], ['deed', 'call-elder'], ['place', 'street'], ['lang', 'ja']]);
  const back = homeOf('?lang=fr&from=%2Fapp%2F%3Fview%3Dmap&debug', 3, 'th'); const q = new URLSearchParams(back); assert.equal(q.get('door'), 'animals'); assert.equal(q.get('from'), '/app/?view=map'); assert.equal(q.get('lang'), 'th');
});
test('the words are complete in six languages, and a deed is called what the site calls it', () => {
  const keys = Object.keys(COPY['zh-Hans']); for (const l of LOCALES) { for (const k of keys) assert.ok(COPY[l][k]?.length, `${l} ${k}`); }
  const app = ['i18n.js', 'data.js', 'app.js'].map(f => file('prototype/app/' + f)).join('\n'), order = ['en', 'zh-Hans', 'fr', 'es', 'th', 'ja'];
  for (const d of ROOMS.flatMap(r => r.deeds)) { const names = [...app.matchAll(new RegExp(`"?deed_title_${d.replaceAll('-', '_')}"?\\s*:\\s*"([^"]*)"`, 'g'))].map(m => m[1]); assert.equal(names.length, 6, d); order.forEach((l, i) => assert.equal(COPY[l]['deed:' + d], names[i], `${l} ${d}`)); }
  for (const [id, tag] of Object.entries({ elders: 'tagElders', learning: 'tagLearning', community: 'tagCommunity', animals: 'tagAnimals', environment: 'tagEnvironment' })) { const names = [...app.matchAll(new RegExp(`"?${tag}"?\\s*:\\s*"([^"]*)"`, 'g'))].map(m => m[1]); order.forEach((l, i) => assert.equal(COPY[l]['kind:' + id], names[i], `${l} ${id}`)); }
  for (const l of LOCALES) assert.doesNotMatch(Object.values(COPY[l]).join(' '), /merit|karma|功德|业障|mérite|mérito|บุญ|功徳/i, l);
});

test('a lamp comes up softly: it hesitates once and never flashes', () => {
  let turns = 0, was = 0, up = true; for (let s = 0; s <= 6; s += .02) { const v = lampAt(s); assert.ok(v >= 0 && v <= 1.0001); assert.ok(Math.abs(v - was) / .02 < 1.4); if (v < was - 1e-6 && up) { turns++; up = false; } if (v > was + 1e-6) up = true; was = v; } assert.equal(turns, 1); assert.ok(lampAt(6) > .999); assert.equal(lampAt(-1), 0);
});
test('the flowers open after the lamp, and the neighbours light the lamps that are left', () => {
  let v = go(createVisit(), 'enter', 'skip'), act = createAct(v); const run = s => { for (let i = 0; i < s * 30; i++) { v = tick(v, 1 / 30); advance(act, v, 1 / 30); } };
  run(1); assert.equal(act.lamps[0], 0); v = go(v, 'light'); run(2.2); assert.ok(act.lamps[0] > .4); assert.ok(act.blooms[0] < .02); run(12); assert.ok(act.blooms[0] > .95); assert.equal(act.lamps[1], 0);
  v = go(v, 'skip', 'whole', 'skip'); run(24); assert.ok(act.lamps.every(l => l > .99)); assert.ok(act.blooms.every(l => l > .95)); assert.ok(act.all > .99); assert.deepEqual(v.lit, [true, false, false, false, false]);
  v = go(v, 'leave', 'skip', 'again'); act = createAct(v); assert.ok(act.lamps.every(l => l === 0));
  for (const door of [0, 2]) { const w = go(createVisit({ reduced: true }), 'enter', ...(door ? ['door:2'] : []), 'light'), a = createAct(w); assert.equal(a.lamps[door], 1); assert.equal(a.blooms[door], 1); }
});
test('the eye walks inside the lane, turns gently and never jumps between two states', () => {
  for (const aspect of [.46, .75, 1.33, 1.6, 2.2]) { let v = createVisit(), was = poseFor(v, aspect), fastest = 0;
    const run = s => { for (let i = 0; i < s * 30; i++) { v = tick(v, 1 / 30); look(); } }, look = () => { const p = poseFor(v, aspect), m = Math.hypot(p.x - was.x, p.y - was.y, p.z - was.z); for (const k in p) assert.ok(Number.isFinite(p[k]), k); assert.ok(m < .16, `${v.phase} ${v.door} moves ${m.toFixed(3)} at ${aspect}`); let turn = Math.abs(p.yaw - was.yaw); assert.ok(turn < .05, `${v.phase} ${v.door} turns ${turn.toFixed(3)} at ${aspect}`); fastest = Math.max(fastest, m); assert.ok(Math.abs(p.x - middle(-p.z)) < HALF - .35, `${v.phase} ${v.door} leaves the lane at ${aspect}`); assert.ok(p.y > .45 && p.y < 2.2); was = p; };
    v = go(v, 'enter'); look(); run(lengthOf(v) + .1); for (let i = 0; i < DOORS; i++) { v = go(v, 'light'); look(); run(lengthOf(v) + .1); assert.equal(v.phase, 'choose'); if (i < DOORS - 1) { v = go(v, 'next'); look(); run(lengthOf(v) + .1); } }
    v = go(v, 'door:1'); look(); run(lengthOf(v) + .1); v = go(v, 'whole'); look(); run(lengthOf(v) + .1); v = go(v, 'leave'); look(); run(lengthOf(v) + 1); assert.equal(v.phase, 'shore'); }
});
test('the visit brings its own font, no working pages and nothing from elsewhere', () => {
  const root = new URL('../prototype/play/street/', import.meta.url), all = readdirSync(root, { recursive: true }).map(String); assert.ok(!all.some(f => /look|show/.test(f)));
  for (const f of all.filter(f => /\.(mjs|css|html)$/.test(f))) assert.doesNotMatch(file('prototype/play/street/' + f.replaceAll('\\', '/')), /https?:\/\/(?!www\.w3\.org)/, f);
  assert.match(file('prototype/play/street/index.html'), /lang="zh-Hans"/);
});
