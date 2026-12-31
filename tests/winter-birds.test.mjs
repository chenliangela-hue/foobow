import test from 'node:test';
import assert from 'node:assert/strict';
import { createVisit, step, tick, isMoving, lengthOf, keepsake, MOST } from '../prototype/play/birds/src/visit.mjs';
import { createAct, advance, scatter, startle, posture, apart, CAST, HANDFUL, PERCHES, RIGHT } from '../prototype/play/birds/src/act.mjs';
const go = (v, ...events) => events.reduce(step, v), after = (v, s) => { for (let i = 0; i < s * 10; i++) v = tick(v, .1); return v; };

test('from the gate to the farewell, and every choice waits for the visitor', () => {
  let v = createVisit(); assert.equal(after(v, 90).phase, 'arrive'); v = go(v, 'enter'); assert.ok(isMoving(v)); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'feed'); assert.equal(after(v, 200).phase, 'feed');
  v = go(v, 'scatter', 'scatter', 'back'); assert.equal(v.phase, 'hush'); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'rest'); assert.equal(after(v, 300).phase, 'rest', 'nobody is sent away');
  v = go(v, 'leave'); assert.equal(v.phase, 'settle'); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'shore'); assert.equal(go(v, 'again').phase, 'arrive');
});
test('a little seed is enough, and there is an end to it', () => {
  let v = go(createVisit(), 'enter', 'skip'); assert.equal(go(v, 'back').phase, 'feed', 'no birds come to an empty table'); v = go(v, 'scatter'); assert.equal(v.handfuls, 1); assert.equal(go(v, 'back').phase, 'hush');
  for (let i = 0; i < 9; i++) v = go(v, 'scatter'); assert.equal(v.handfuls, MOST); assert.ok(MOST <= 5); assert.equal(v.phase, 'feed', 'even then the visitor decides when to step back');
});
test('pausing holds everything, wrong or unknown events change nothing', () => {
  let v = go(createVisit(), 'enter', 'pause'); const t = v.t; assert.equal(after(v, 9).t, t); assert.equal(go(v, 'skip'), v); v = go(v, 'resume'); assert.ok(after(v, 1).t > t);
  for (const e of ['scatter', 'back', 'leave', 'nonsense', '']) assert.equal(step(createVisit(), e).phase, 'arrive'); for (const dt of [NaN, -1, 0, Infinity]) assert.equal(tick(v, dt), v);
});
test('with reduced motion nothing passes by itself', () => {
  const v = go(createVisit({ reduced: true }), 'enter'); assert.equal(v.phase, 'feed'); assert.equal(go(v, 'scatter', 'back').phase, 'rest'); assert.equal(go(v, 'scatter', 'back', 'leave').phase, 'shore');
});
test('the keepsake is the day and the place, nothing about the visitor', () => {
  assert.deepEqual(keepsake(new Date(2026, 11, 29, 12)), { place: 'lake', activity: 'winter-birds', version: 1, date: '2026-12-29' });
});

// Plays a visit: `each` sees every picture of it.
function play(v, act, seconds, each = () => {}, dt = 1 / 30) { for (let i = 0; i < seconds / dt; i++) { v = tick(v, dt); advance(act, v, dt); each(v, act); } return v; }
const fed = (n = 3, seed = 7) => { let v = go(createVisit(), 'enter', 'skip'); const act = createAct(seed); advance(act, v, .01); for (let i = 0; i < n; i++) { v = go(v, 'scatter'); scatter(act, i); v = play(v, act, 1); } return { v, act }; };

test('seed falls where the hand was, and stays on the table', () => {
  const act = createAct(); const p = scatter(act, 0, { u: .4, v: .3 }); assert.equal(act.grains.length, HANDFUL); const mid = act.grains.reduce((n, g) => n + g.u, 0) / HANDFUL; assert.ok(Math.abs(mid - p.u) < .08);
  scatter(act, 1, { u: 9, v: -9 }); for (const g of act.grains) assert.ok(Math.abs(g.u) <= .86 && g.v >= 0 && g.v <= 1); assert.equal(act.events.filter(e => e.kind === 'seed').length, 2);
});
test('no bird comes while the visitor stands at the table', () => { const { v, act } = fed(); play(v, act, 60, (v, a) => assert.ok(a.birds.every(b => !b.here))); });
test('they come one after another, look first from the branch, and in the end all are there', () => {
  let { v, act } = fed(); v = go(v, 'back'); const first = {}, branch = new Set(); v = play(v, act, lengthOf(v) + 6, (v, a) => { for (const b of a.birds) { if (b.here) first[b.i] ??= a.clock; if (b.at.branch !== undefined) { assert.ok(b.at.branch < PERCHES); branch.add(b.i); } } });
  const order = Object.values(first); assert.equal(order.length, CAST.length); for (let i = 1; i < order.length; i++) assert.ok(order[i] - order[i - 1] > 2); assert.ok(branch.has(0)); assert.equal(v.phase, 'rest'); assert.ok(act.birds.every(b => b.here));
});
test('they eat, keep a little distance, never share a perch, and never leave the table by foot', () => {
  for (const seed of [1, 7, 42]) { let { v, act } = fed(4, seed); v = go(v, 'back'); let pecks = 0, close = 0, seen = 0; play(v, act, 90, (v, a) => { pecks += a.events.filter(e => e.kind === 'peck').length; const down = a.birds.filter(b => b.here && b.at.u !== undefined && b.doing !== 'fly');
      for (const b of down) { assert.ok(Math.abs(b.at.u) <= .86 && b.at.v >= .06 && b.at.v <= .94); for (const o of down) if (o.i > b.i) { seen++; if (apart(o.at, b.at) < .06) close++; } } const up = a.birds.filter(b => b.at.branch !== undefined).map(b => b.at.branch); assert.equal(new Set(up).size, up.length); });
    assert.ok(pecks > 60, String(pecks)); assert.ok(close / seen < .02, String(close / seen)); assert.ok(act.grains.some(g => g.eaten)); assert.ok(act.grains.filter(g => !g.eaten).length >= 9, 'the table is never quite empty'); }
});
test('a touch sends the nearest up to the branch, and they come back by themselves', () => {
  let { v, act } = fed(); v = play(go(v, 'back'), act, 45); const b = act.birds.find(b => b.at.u !== undefined && b.size < 1.5 && b.doing !== 'fly'), n = startle(act, b.at); assert.ok(n > 0); play(v, act, 25); assert.ok(act.birds.filter(b => b.here && b.at.u !== undefined).length >= 4);
});
test('at the end they fly into the light, and the first sparrow stays', () => {
  let { v, act } = fed(); v = play(go(v, 'back'), act, 40); v = go(v, 'leave'); v = play(v, act, lengthOf(v) + 1); assert.equal(v.phase, 'shore'); assert.deepEqual(act.birds.filter(b => b.here).map(b => b.i), [0]); assert.ok(act.day > .95); play(v, act, 60); assert.ok(act.birds[0].here);
});
test('on a wide screen the one who stays keeps to the right of the last words', () => {
  for (const seed of [2, 7, 11]) { let { v, act } = fed(3, seed); v = play(go(v, 'back'), act, 40); v = play(go(v, 'leave'), act, lengthOf(v) + 14); play(v, act, 60, (v, a) => assert.ok(a.birds[0].at.u > RIGHT, String(a.birds[0].at.u))); }
  let { v, act } = fed(); v = go(v, 'back', 'skip'); advance(act, v, .01); v = go(v, 'leave', 'skip'); advance(act, v, .01); assert.ok(act.birds[0].at.u > RIGHT);
});
test('on a phone the one who stays sits on the branch, above the last words', () => {
  for (const seed of [2, 7, 11]) { let { v, act } = fed(3, seed); act.upright = true; v = play(go(v, 'back'), act, 40); v = go(v, 'leave'); v = play(v, act, lengthOf(v) + 1); assert.equal(v.phase, 'shore'); const left = act.birds.filter(b => b.here); assert.deepEqual(left.map(b => b.i), [0]); assert.ok(left[0].at.branch !== undefined); play(v, act, 40); assert.ok(act.birds[0].at.branch !== undefined, 'and it stays there'); }
  const act = createAct(); act.upright = true; let v = go(createVisit({ reduced: true }), 'enter', 'scatter'); scatter(act, 0); advance(act, v, 1e-6); v = go(v, 'back'); advance(act, v, 1e-6); v = go(v, 'leave'); advance(act, v, 1e-6); assert.deepEqual(act.birds.filter(b => b.here).map(b => b.at), [{ branch: PERCHES - 1 }]);
});
test('whoever skips the waiting, or wants no motion, finds them already there', () => {
  let { v, act } = fed(); v = go(v, 'back', 'skip'); advance(act, v, 1 / 60); assert.ok(act.birds.every(b => b.here));
  v = go(createVisit({ reduced: true }), 'enter', 'scatter'); const a = createAct(); scatter(a, 0); advance(a, v, 1e-6); assert.ok(a.grains.every(g => !(g.wait > 0))); v = go(v, 'back'); advance(a, v, 1e-6); const was = JSON.stringify(a.birds); assert.ok(a.birds.every(b => b.here)); advance(a, v, 5); assert.equal(JSON.stringify(a.birds), was); v = go(v, 'leave'); advance(a, v, 1e-6); assert.deepEqual(a.birds.filter(b => b.here).map(b => b.i), [0]);
});
test('every posture is one of the painted ones', () => { let { v, act } = fed(); const seen = new Set(); v = play(go(v, 'back'), act, 40, (v, a) => a.birds.filter(b => b.here).forEach(b => { const p = posture(b); seen.add(p.pose); assert.ok(p.way >= 0 && p.way <= 1 && p.lift >= 0 && p.lift <= 1); })); assert.deepEqual([...seen].sort(), ['down', 'look', 'peck', 'stand', 'up']); });
