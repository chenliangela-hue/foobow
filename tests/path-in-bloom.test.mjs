import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const base = new URL('../prototype/play/', import.meta.url), at = f => new URL(f, base);
const play = f => import(at(f).href), file = f => readFileSync(at(f), 'utf8');
const { createVisit, step, tick, isMoving, lengthOf, nextThing, allLifted, keepsake, COUNT } = await play('blossom/src/visit.mjs');
const { createAct, advance, stir } = await play('blossom/src/act.mjs'), { poseFor } = await play('blossom/src/camera.mjs'), { THINGS, trees, lane, land, ground, HALF, END, LAKE } = await play('blossom/src/place.mjs');
const rows = file('blossom/src/copy.mjs').split('\n').filter(l => /^  \w+: +\[/.test(l)).map(l => [l.match(/^  (\w+)/)[1], Function('return ' + l.slice(l.indexOf('[')).replace(/,\s*$/, ''))()]);
const go = (v, ...e) => e.reduce(step, v), after = (v, s, dt = 1 / 30) => { for (let i = 0; i < Math.round(s / dt); i++) v = tick(v, dt); return v; }, live = (v, a, s, dt = 1 / 30) => { const seen = []; for (let i = 0; i < Math.round(s / dt); i++) { v = tick(v, dt); advance(a, v, dt); seen.push(...a.events); } return [v, seen]; };
const all = ['lift', 'lift', 'lift', 'lift', 'lift'];

test('every state waits for the visitor, and only passages move on', () => {
  let v = createVisit(); assert.equal(after(v, 90).phase, 'arrive'); v = go(v, 'enter'); assert.ok(isMoving(v)); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'pick'); assert.equal(after(v, 200).phase, 'pick'); assert.ok(!after(v, 200).lifted.some(Boolean));
  for (let i = 0; i < COUNT; i++) v = go(v, 'lift'); assert.equal(v.phase, 'bloom'); assert.ok(allLifted(v)); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'rest'); assert.equal(after(v, 200).phase, 'rest');
  v = go(v, 'walk'); assert.equal(v.phase, 'walk'); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'shore'); assert.equal(after(v, 200).phase, 'shore'); v = go(v, 'again'); assert.equal(v.phase, 'arrive'); assert.ok(!v.lifted.some(Boolean));
});
test('things are picked up in any order, each once, and a wrong name changes nothing', () => {
  let v = go(createVisit(), 'enter', 'skip', 'lift:3'); assert.deepEqual(v.lifted, [false, false, false, true, false]); assert.equal(v.last, 3); assert.equal(go(v, 'lift:3'), v); assert.equal(nextThing(v), 0);
  for (const bad of ['lift:9', 'lift:5', 'lift:', 'lift:-1', 'lift:x', 'lift:1.5', 'walk', 'again!']) assert.equal(go(v, bad), v, bad);
  assert.equal(go(createVisit(), 'lift').phase, 'arrive');
});
test('whoever stops early has done enough: the rest is gathered too, and the whole path flowers', () => {
  const p = go(createVisit(), 'enter', 'skip'); assert.equal(go(p, 'enough'), p);
  let v = go(p, 'lift:1'), a = createAct(v), seen; [v] = live(v, a, 4); v = go(v, 'enough'); assert.equal(v.phase, 'bloom'); [v, seen] = live(v, a, 16); assert.equal(v.phase, 'rest');
  assert.deepEqual(seen.filter(e => e.kind === 'lift').map(e => e.thing).sort(), [0, 2, 3, 4]); assert.equal(seen.filter(e => e.kind === 'basket').length, 4); assert.equal(a.sky, 1); assert.equal(a.five.filter(Boolean).length, 5);
});
test('pause holds everything, and without motion each step is already done', () => {
  let v = go(createVisit(), 'enter', 'pause'); assert.equal(tick(v, .05), v); assert.equal(go(v, 'skip'), v); assert.equal(go(v, 'resume').paused, false);
  v = createVisit({ reduced: true }); v = go(v, 'enter'); assert.equal(v.phase, 'pick'); for (let i = 0; i < COUNT; i++) v = go(v, 'lift'); assert.equal(v.phase, 'rest'); const a = createAct(v); advance(a, v, 1e-6); assert.equal(a.sky, 1); assert.equal(go(v, 'walk').phase, 'shore');
});
test('each thing brings the spring to its own place, and one petal comes down there', () => {
  let v = go(createVisit(), 'enter', 'skip'), a = createAct(v); [v] = live(v, a, 1); assert.ok(a.pools.every(p => p[2] === 0)); assert.ok(a.five.every(p => !p)); assert.equal(a.sky, 0);
  v = go(v, 'lift:2'); a.held = 2; [v] = live(v, a, 1.2); assert.ok(a.pools[2][2] > .8, 'answered within a moment'); assert.deepEqual(a.pools.map(p => p[2] > 0), [false, false, true, false, false, false]);
  const [, held] = live(v, a, 8); assert.ok(!held.some(e => e.kind === 'basket')); a.held = null; const [, gone] = live(v, a, 6); assert.ok(gone.some(e => e.kind === 'basket' && e.thing === 2));
  assert.deepEqual(a.five.map(Boolean), [false, false, true, false, false]); assert.ok(Math.hypot(a.five[2][0] - THINGS[2].at[0], a.five[2][2] - THINGS[2].at[1]) < .5); assert.ok(a.five[2][1] < .05, 'it lies on the stone');
  const w = a.wind; stir(a, 0, -2); advance(a, v, .1); assert.ok(a.wind > w + .1, 'a hand in the air is a breath of wind'); for (let i = 0; i < 60; i++) stir(a, 0, -2); advance(a, v, .01); assert.ok(a.wind < 2 && a.rings.length <= 6);
});
test('the five petals go ahead of the visitor and become one flower on the lake', () => {
  for (const aspect of [1.6, .46]) { let v = go(createVisit(), 'enter', 'skip', ...all, 'skip', 'walk'), a = createAct(v), was = null, top = 0, near = 9; const dt = 1 / 30;
    for (let i = 0; i < 70 / dt; i++) { v = tick(v, dt); advance(a, v, dt); const p = poseFor(v, aspect); a.five.forEach((f, k) => { assert.ok(f.every(Number.isFinite)); if (was) top = Math.max(top, Math.hypot(f[0] - was[k][0], f[1] - was[k][1], f[2] - was[k][2]) / dt); near = Math.min(near, Math.hypot(f[0] - p.x, f[1] - p.y, f[2] - p.z)); }); was = a.five.map(f => [...f]); }
    assert.equal(v.phase, 'shore'); assert.ok(top < 7, `${top.toFixed(1)} metres a second`); assert.ok(near > .9, `${near.toFixed(2)} from the eye`);
    const c = [0, 2].map(k => a.five.reduce((s, f) => s + f[k], 0) / 5); for (const f of a.five) { assert.ok(Math.abs(Math.hypot(f[0] - c[0], f[2] - c[1]) - a.five[0][5] * .95) < .06); assert.ok(Math.abs(f[1] - LAKE) < .03); } assert.ok(land(...c) < -.2, 'on the water'); }
});
test('the eye never jumps and never goes through a tree', () => {
  const wood = trees(); for (const aspect of [1.6, .46]) { let v = go(createVisit(), 'enter'), was = null, close = 9, turn = 0, pace = 0; const dt = 1 / 30; for (let i = 0; i < 80 / dt; i++) { if (v.phase === 'pick') v = go(v, 'lift'); if (v.phase === 'rest') v = go(v, 'walk'); v = tick(v, dt); const p = poseFor(v, aspect); for (const k of ['x', 'y', 'z', 'pitch', 'yaw', 'fov']) assert.ok(Number.isFinite(p[k]), k); assert.ok(p.y - Math.max(ground(p.x, p.z), LAKE) > .5, `${v.phase} ${v.t}`);
      if (was) { pace = Math.max(pace, Math.hypot(p.x - was.x, p.y - was.y, p.z - was.z) / dt); turn = Math.max(turn, Math.abs(p.yaw - was.yaw) / dt * 57.3, Math.abs(p.pitch - was.pitch) / dt * 57.3); } was = p; for (const t of wood) close = Math.min(close, Math.hypot(t.x - p.x, t.z - p.z)); }
    assert.equal(v.phase, 'shore'); assert.ok(pace < 2.6, `${pace.toFixed(2)} metres a second`); assert.ok(turn < 9, `${turn.toFixed(1)} degrees a second`); assert.ok(close > 1.6, `a trunk at ${close.toFixed(2)}`); }
});
test('the place: trees beside the path and on dry land, things on the stones, the lake beyond', () => {
  for (const t of trees()) { assert.ok(Math.abs(t.x - lane(t.z)) > HALF + .9, 'beside the path'); assert.ok(land(t.x, t.z) > 0 || Math.abs(t.x - lane(t.z)) < 6, 'on land'); }
  for (const { at: [x, z] } of THINGS) { assert.ok(Math.abs(x - lane(z)) < HALF - .1); assert.ok(ground(x, z) < .01); } assert.ok(ground(0, END - 3) < LAKE - .5); assert.ok(ground(20, -20) < LAKE - .5);
});
test('the album learns that somebody was here, and nothing else', () => {
  const k = keepsake(new Date(2026, 11, 26)); assert.deepEqual(k, { place: 'lake', activity: 'path-in-bloom', version: 1, date: '2026-12-26' });
  assert.doesNotMatch(file('blossom/src/main.mjs'), /fetch\(|sendBeacon|XMLHttpRequest/);
});
test('six languages say everything, without scores or merit, and every line that is asked for exists', () => {
  assert.ok(rows.length >= 23); for (const [k, r] of rows) { assert.equal(r.length, 6, k); assert.ok(r.every(s => s.trim()), k); assert.equal(new Set(r.slice(1, 5)).size, 4, k); }
  assert.doesNotMatch(rows.flatMap(r => r[1]).join(' '), /功德|积分|得分|merit|score|points|streak|karma/i); const keys = new Set(rows.map(r => r[0])); for (let i = 0; i < THINGS.length; i++) assert.ok(keys.has('took' + i)); for (const k of ['first', 'bloom', 'rest', 'wish', 'lift', 'enough', 'walk', 'gone', 'goneNote']) assert.ok(keys.has(k), k);
});
test('whenever the visitor decides, the next passage begins exactly where the eye was', () => {
  for (const aspect of [1.6, .46]) for (const wait of [3.7, 17, 41]) { let v = after(createVisit(), wait); const same = (a, b, name) => { for (const k of ['x', 'y', 'z', 'pitch', 'yaw', 'fov', 'focus', 'blur']) assert.ok(Math.abs(a[k] - b[k]) < .002, `${name} ${k} ${a[k]} ${b[k]}`); };
    for (const e of ['enter', ...all, 'walk', null]) { const a = poseFor(v, aspect), was = v.phase; if (e) v = go(v, e); same(a, poseFor(v, aspect), `${was} ${e}`); if (isMoving(v)) { while (lengthOf(v) - v.t > .02) v = tick(v, .01); while (lengthOf(v) - v.t > .003) v = tick(v, .001); const b = poseFor(v, aspect), end = v.phase; while (v.phase === end) v = tick(v, .001); same(b, poseFor(v, aspect), `end of ${end}`); v = after(v, wait); } } }
});
test('without motion the flower is already whole when the visitor reaches the lake', () => {
  const v = go(createVisit({ reduced: true }), 'enter', ...all, 'walk'), a = createAct(v); advance(a, v, 1e-6); assert.equal(v.phase, 'shore'); const c = [0, 2].map(k => a.five.reduce((s, f) => s + f[k], 0) / 5);
  for (const f of a.five) { assert.ok(Math.abs(Math.hypot(f[0] - c[0], f[2] - c[1]) - f[5] * .95) < .02); assert.ok(Math.abs(f[1] - LAKE) < .03); }
});
