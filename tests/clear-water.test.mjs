import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const base = new URL('../prototype/play/', import.meta.url), at = f => new URL(f, base);
const play = f => import(at(f).href), file = f => readFileSync(at(f), 'utf8');
const { createVisit, step, tick, isMoving, lengthOf, nextThing, allLifted, keepsake, COUNT } = await play('shore/src/visit.mjs');
const { createAct, advance, stir } = await play('shore/src/act.mjs'), { poseFor } = await play('shore/src/camera.mjs'), { THINGS } = await play('shore/src/place.mjs');
const rows = file('shore/src/copy.mjs').split('\n').filter(l => /^  \w+: +\[/.test(l)).map(l => [l.match(/^  (\w+)/)[1], Function('return ' + l.slice(l.indexOf('[')).replace(/,\s*$/, ''))()]);
const go = (v, ...e) => e.reduce(step, v), after = (v, s, dt = 1 / 30) => { for (let i = 0; i < Math.round(s / dt); i++) v = tick(v, dt); return v; }, live = (v, a, s, dt = 1 / 30) => { const seen = []; for (let i = 0; i < Math.round(s / dt); i++) { v = tick(v, dt); advance(a, v, dt); seen.push(...a.events); } return [v, seen]; };

test('every state waits for the visitor, and only passages move on', () => {
  let v = createVisit(); assert.equal(after(v, 90).phase, 'arrive'); v = go(v, 'enter'); assert.ok(isMoving(v)); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'pick'); assert.equal(after(v, 200).phase, 'pick'); assert.ok(!after(v, 200).lifted.some(Boolean));
  for (let i = 0; i < COUNT; i++) v = go(v, 'lift'); assert.equal(v.phase, 'clear'); assert.ok(allLifted(v)); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'rest'); assert.equal(after(v, 200).phase, 'rest');
  v = go(v, 'board'); assert.equal(v.phase, 'ride'); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'shore'); assert.equal(after(v, 200).phase, 'shore'); v = go(v, 'again'); assert.equal(v.phase, 'arrive'); assert.ok(!v.lifted.some(Boolean));
});
test('things leave the water in any order, each once, and a wrong name changes nothing', () => {
  let v = go(createVisit(), 'enter', 'skip', 'lift:3'); assert.deepEqual(v.lifted, [false, false, false, true, false]); assert.equal(v.last, 3); assert.equal(go(v, 'lift:3'), v); assert.equal(nextThing(v), 0);
  for (const bad of ['lift:9', 'lift:5', 'lift:', 'lift:-1', 'lift:x', 'lift:1.5', 'board', 'again!']) assert.equal(go(v, bad), v, bad);
  assert.equal(go(createVisit(), 'lift').phase, 'arrive');
});
test('whoever stops early has done enough: the rest is gathered too, and the morning comes', () => {
  const p = go(createVisit(), 'enter', 'skip'); assert.equal(go(p, 'enough'), p);
  let v = go(p, 'lift:1'), a = createAct(v), seen; [v] = live(v, a, 4); v = go(v, 'enough'); assert.equal(v.phase, 'clear'); [v, seen] = live(v, a, 18); assert.equal(v.phase, 'rest');
  assert.deepEqual(seen.filter(e => e.kind === 'lift').map(e => e.thing).sort(), [0, 2, 3, 4]); assert.equal(seen.filter(e => e.kind === 'basket').length, 4); assert.equal(a.sky, 1);
});
test('pause holds everything, and without motion each step is already done', () => {
  let v = go(createVisit(), 'enter', 'pause'); assert.equal(tick(v, .05), v); assert.equal(go(v, 'skip'), v); assert.equal(go(v, 'resume').paused, false);
  v = createVisit({ reduced: true }); v = go(v, 'enter'); assert.equal(v.phase, 'pick'); for (let i = 0; i < COUNT; i++) v = go(v, 'lift'); assert.equal(v.phase, 'rest'); const a = createAct(v); advance(a, v, 1e-6); assert.equal(a.sky, 1); assert.equal(a.flying, null); assert.equal(go(v, 'board').phase, 'shore');
});
test('a lift is answered at once by a ring and by clear water, and a hand can hold the thing up', () => {
  let v = go(createVisit(), 'enter', 'skip'), a = createAct(v); [v] = live(v, a, 1); assert.ok(a.pools.every(p => p[2] === 0)); v = go(v, 'lift:2'); a.held = 2; [v] = live(v, a, .5); assert.ok(a.pools[2][2] > .2); assert.ok(a.rings.length > 0);
  const [, held] = live(v, a, 8); assert.ok(!held.some(e => e.kind === 'basket')); a.held = null; const [, gone] = live(v, a, 6); assert.ok(gone.some(e => e.kind === 'basket' && e.thing === 2));
  const n = a.stirred.length; stir(a, 0, -2); assert.equal(a.stirred.length, n + 1); for (let i = 0; i < 60; i++) stir(a, 0, -2); advance(a, v, .01); assert.ok(a.rings.length <= 14);
});
test('the eye never jumps, and no bird flies through it', () => {
  for (const aspect of [1.6, .46]) { let v = go(createVisit(), 'enter'), a = createAct(v), was = null; const dt = 1 / 30; for (let i = 0; i < 90 / dt; i++) { if (v.phase === 'pick') v = go(v, 'lift'); if (v.phase === 'rest') v = go(v, 'board'); v = tick(v, dt); advance(a, v, dt); const p = poseFor(v, aspect); for (const k of ['x', 'y', 'z', 'pitch', 'yaw', 'fov']) assert.ok(Number.isFinite(p[k]), k); if (was && was.phase === v.phase) assert.ok(Math.hypot(p.x - was.p.x, p.y - was.p.y, p.z - was.p.z) < .2, `${v.phase} ${v.t}`); was = { p, phase: v.phase };
    for (const b of a.flying || []) if (b) { const dx = b.at[0] - p.x, dy = b.at[1] - p.y, dz = b.at[2] - p.z, ahead = -dz * Math.cos(p.yaw) - dx * Math.sin(p.yaw); if (ahead > 0) assert.ok(Math.hypot(dx, dy, dz) > 1.6, `${aspect} ${v.phase} ${v.t.toFixed(1)} ${Math.hypot(dx, dy, dz).toFixed(2)}`); } } assert.equal(v.phase, 'shore'); }
});
test('the album learns that somebody was here, and nothing else', () => {
  const k = keepsake(new Date(2026, 11, 26)); assert.deepEqual(k, { place: 'lake', activity: 'clear-water', version: 1, date: '2026-12-26' });
  assert.doesNotMatch(file('shore/src/main.mjs'), /fetch\(|sendBeacon|XMLHttpRequest/);
});
test('six languages say everything, without scores or merit, and every line that is asked for exists', () => {
  assert.ok(rows.length >= 23); for (const [k, r] of rows) { assert.equal(r.length, 6, k); assert.ok(r.every(s => s.trim()), k); assert.equal(new Set(r.slice(1, 5)).size, 4, k); }
  assert.doesNotMatch(rows.flatMap(r => r[1]).join(' '), /功德|积分|得分|merit|score|points|streak|karma/i); const keys = new Set(rows.map(r => r[0])); for (let i = 0; i < THINGS.length; i++) assert.ok(keys.has('took' + i)); for (const k of ['first', 'clear', 'rest', 'wish', 'lift', 'enough', 'board', 'gone', 'goneNote']) assert.ok(keys.has(k), k);
});
test('the ride is gentle: no quick turns, no hurry, and never through a tree', async () => {
  const { boatAt } = await play('shore/src/act.mjs'), { trees } = await play('shore/src/place.mjs'), wood = trees(), dt = 1 / 24, D = 180 / Math.PI; let close = 9;
  for (const aspect of [1.6, .46]) { let v = { ...go(createVisit(), 'enter', 'skip', 'lift', 'lift', 'lift', 'lift', 'lift', 'skip', 'board'), clock: 40 }, was = null, top = [0, 0, 0]; while (v.phase === 'ride') { const p = poseFor(v, aspect), b = boatAt(v); if (was) { top[0] = Math.max(top[0], Math.abs(p.yaw - was.p.yaw) / dt * D); top[1] = Math.max(top[1], Math.hypot(b[0] - was.b[0], b[2] - was.b[2]) / dt); top[2] = Math.max(top[2], Math.abs(b[3] - was.b[3]) / dt * D); } for (const t of wood) close = Math.min(close, Math.hypot(t.x - b[0], t.z - b[2])); was = { p, b }; v = tick(v, dt); }
    assert.ok(top[0] < 9, `eye turns ${top[0].toFixed(1)} a second`); assert.ok(top[1] < 3.4, `${top[1].toFixed(2)} metres a second`); assert.ok(top[2] < 14, `boat turns ${top[2].toFixed(1)}`); }
  assert.ok(close > 1.25, `a trunk at ${close.toFixed(2)}`);
});
