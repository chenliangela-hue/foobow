import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const base = new URL('../prototype/play/', import.meta.url), at = f => new URL(f, base);
const play = f => import(at(f).href), file = f => readFileSync(at(f), 'utf8');
const { createVisit, step, tick, isMoving, lengthOf, nextSound, allHeard, keepsake, COUNT } = await play('listen/src/visit.mjs');
const { createAct, advance, stir, turn, face, found, reached, toward, inBoat, OAR } = await play('listen/src/act.mjs'), { poseFor } = await play('listen/src/camera.mjs'), { SOUNDS, TURN, BOAT, HALF, FRONT, DECK, reeds, reedy } = await play('listen/src/place.mjs'), { between } = await play('listen/src/sound.mjs');
const rows = file('listen/src/copy.mjs').split('\n').filter(l => /^  \w+: +\[/.test(l)).map(l => [l.match(/^  (\w+)/)[1], Function('return ' + l.slice(l.indexOf('[')).replace(/,\s*$/, ''))()]);
const go = (v, ...e) => e.reduce(step, v), after = (v, s, dt = 1 / 30) => { for (let i = 0; i < Math.round(s / dt); i++) v = tick(v, dt); return v; };
// what the page does: time passes, and a look that rests on a sound opens it
const live = (v, a, s, dt = 1 / 30) => { const seen = []; for (let i = 0; i < Math.round(s / dt); i++) { v = tick(v, dt); advance(a, v, dt); seen.push(...a.events); const n = found(a, v); if (n !== null) v = step(v, 'hear:' + n); } return [v, seen]; };
const start = () => { const v = go(createVisit(), 'enter', 'skip'); return [v, createAct(v)]; };

test('every state waits for the visitor, and only passages move on', () => {
  let v = createVisit(); assert.equal(after(v, 90).phase, 'arrive'); v = go(v, 'enter'); assert.ok(isMoving(v)); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'listen'); assert.equal(after(v, 200).phase, 'listen');
  for (let i = 0; i < COUNT; i++) v = go(v, 'hear'); assert.ok(allHeard(v)); assert.equal(after(v, 200).phase, 'listen', 'even then the light waits for the visitor'); v = go(v, 'wait'); assert.equal(v.phase, 'dawn'); v = after(v, lengthOf(v) + .1); assert.equal(v.phase, 'rest'); assert.equal(after(v, 200).phase, 'rest');
  v = after(go(v, 'sit'), 25); assert.equal(v.phase, 'shore'); assert.equal(after(v, 200).phase, 'shore'); v = go(v, 'again'); assert.equal(v.phase, 'arrive'); assert.ok(!v.heard.some(Boolean));
});
test('sounds are heard in any order, each once, and a wrong name changes nothing', () => {
  let v = go(createVisit(), 'enter', 'skip', 'hear:2'); assert.deepEqual(v.heard, [false, false, true]); assert.equal(v.last, 2); assert.equal(go(v, 'hear:2'), v); assert.equal(nextSound(v), 0);
  for (const bad of ['hear:3', 'hear:9', 'hear:', 'hear:-1', 'hear:x', 'sit', 'dawn']) assert.equal(go(v, bad), v, bad); assert.equal(go(createVisit(), 'hear').phase, 'arrive');
  const p = go(createVisit(), 'enter', 'skip'); assert.equal(go(p, 'enough'), p, 'one sound is asked for'); assert.equal(go(v, 'enough').phase, 'dawn', 'and one is enough');
});
test('nothing opens until the visitor turns their head', () => {
  let [v, a] = start(); [v] = live(v, a, 60); assert.deepEqual(v.heard, [false, false, false]); assert.deepEqual(a.open, [0, 0, 0]);
  turn(a, -.05); [v] = live(v, a, 3); assert.deepEqual(v.heard, [false, true, false], 'the smallest movement is enough');
});
test('a look that rests on a sound opens it; one that only passes by does not', () => {
  for (const [by, n] of [[-1.0, 0], [.92, 2], [-9, 0], [9, 2]]) { let [v, a] = start(); a.hand = true; turn(a, by); [v] = live(v, a, 4); assert.equal(v.last, n, `turned by ${by}`); assert.ok(Math.abs(a.look) <= TURN + 1e-6); assert.ok(a.open[n] > .2); }
  let [v, a] = start(); a.hand = true; a.look = a.goal = .45; turn(a, 0); for (let i = 0; i < 28; i++) { turn(a, -.045); [v] = live(v, a, 1 / 30); } assert.ok(!v.heard[1], 'passed by'); assert.equal(reached(.5), null);
  assert.ok(toward(SOUNDS[1].at, 1) === 1 && toward(SOUNDS[1].at, 0) === 0);
});
test('the button turns the head to a sound within a few calm seconds', () => {
  for (const n of [0, 1, 2]) { let [v, a] = start(), top = 0, was = 0; face(a, n); for (let i = 0; i < 150; i++) { [v] = live(v, a, 1 / 30); top = Math.max(top, Math.abs(a.look - was) * 30); was = a.look; } assert.equal(v.last, n); assert.ok(Math.abs(a.look - SOUNDS[n].at) < .12); assert.ok(top < .7, `${top.toFixed(2)} radians a second`); }
});
test('each sound brings some light, and the sun comes only at the end', () => {
  let [v, a] = start(), was = a.day; for (const n of [1, 0, 2]) { face(a, n); [v] = live(v, a, 14); assert.ok(a.day > was + .08); assert.equal(a.sun, 0); was = a.day; } assert.ok(was < .6);
  v = go(v, 'wait'); let seen; [v, seen] = live(v, a, 18); assert.equal(v.phase, 'rest'); assert.ok(a.sun > .99 && a.day > .99 && a.all > .99); assert.ok(a.flying.some(Boolean)); assert.ok(seen.some(e => e.kind === 'bell')); assert.ok(seen.some(e => e.kind === 'drop'));
  let [w, b] = start(); face(b, 2); [w] = live(w, b, 8); w = go(w, 'enough'); [w] = live(w, b, 18); assert.deepEqual(b.open.map(o => o > .99), [true, true, true], 'whoever stops early sees everything too'); assert.equal(w.heard.filter(Boolean).length, 1);
});
test('the wind stays within bounds, the bell swings and comes to rest, rings do not pile up', () => {
  let [v, a] = start(), top = 0, swing = 0; face(a, 1); for (let i = 0; i < 3000; i++) { [v] = live(v, a, 1 / 30); if (i % 40 === 0) stir(a, 0, -3); top = Math.max(top, a.wind); swing = Math.max(swing, Math.abs(a.bell[0]), Math.abs(a.bell[1])); assert.ok(a.rings.length <= 14); for (const x of [a.wind, a.look, a.day, ...a.bell, ...a.rings.flat()]) assert.ok(Number.isFinite(x)); } assert.ok(top > .6 && top < 1.6); assert.ok(swing > .12 && swing < .8, swing.toFixed(2)); assert.ok(Math.abs(a.bell[0]) < .25);
});
test('pause holds everything, and without motion each step is already done', () => {
  let v = go(createVisit(), 'enter', 'pause'); assert.equal(tick(v, .05), v); assert.equal(go(v, 'skip'), v); assert.equal(go(v, 'resume').paused, false);
  v = go(createVisit({ reduced: true }), 'enter'); assert.equal(v.phase, 'listen'); const a = createAct(v); face(a, 0); v = go(v, 'hear:0'); advance(a, v, 1e-6); assert.equal(a.open[0], 1); assert.ok(Math.abs(a.look - SOUNDS[0].at) < .01); v = go(v, 'enough'); assert.equal(v.phase, 'rest'); advance(a, v, 1e-6); assert.equal(a.sun, 1); assert.equal(go(v, 'sit').phase, 'shore');
});
test('the eye never jumps, and never leaves the jetty', () => {
  for (const aspect of [1.6, .46]) { let v = go(createVisit(), 'enter'), a = createAct(v), was = null, pace = 0, spin = 0; const dt = 1 / 30; let n = 0;
    for (let i = 0; i < 110 / dt; i++) { if (v.phase === 'listen' && i % 270 === 0) { if (n < 3) face(a, [0, 2, 1][n++]); else v = go(v, 'wait'); } if (v.phase === 'rest' && v.t > 6) v = go(v, 'sit'); [v] = live(v, a, dt); const p = poseFor(v, aspect, a); for (const k of ['x', 'y', 'z', 'pitch', 'yaw', 'fov']) assert.ok(Number.isFinite(p[k]), k); assert.ok(Math.abs(p.x) < HALF - .1 && p.z > FRONT + .2 && p.y > DECK + .7, `${v.phase} ${p.x.toFixed(2)} ${p.z.toFixed(2)}`);
      if (was) { pace = Math.max(pace, Math.hypot(p.x - was.x, p.y - was.y, p.z - was.z) / dt); spin = Math.max(spin, Math.abs(p.yaw - was.yaw) / dt * 57.3); } was = p; }
    assert.equal(v.phase, 'shore'); assert.ok(pace < 1.6, `${pace.toFixed(2)} metres a second`); assert.ok(spin < 48, `${spin.toFixed(0)} degrees a second`); }
});
test('the place: reeds stand beside the water, the jetty and the boat are free', () => {
  const { near, mid } = reeds(); assert.ok(near.length > 150 && mid.length > 1200); for (const [x, z, h] of [...near, ...mid]) { assert.ok(reedy(x, z) > 0); assert.ok(h > 1.2 && h < 3.4); assert.ok(!(Math.abs(x) < HALF + .25 && z > FRONT - .25), 'not on the jetty'); }
  const tip = inBoat([BOAT.x, 0, BOAT.z, BOAT.turn], OAR); assert.ok(tip[1] > .1 && tip[1] < .6); assert.ok(reedy(tip[0], tip[2]) < 0, 'drops fall on open water');
});
test('a voice moves across the ears when the head turns', () => {
  const [w, , r] = SOUNDS.map(s => s.at); assert.ok(between(w, 0).pan < -.6 && between(r, 0).pan > .6); assert.ok(Math.abs(between(w, w).pan) < 1e-9); assert.ok(between(r, w).open < between(r, r).open); for (let l = -TURN; l <= TURN; l += .1) assert.ok(Math.abs(between(w, l).pan) <= .86);
});
test('the album learns that somebody was here, and nothing else', () => {
  assert.deepEqual(keepsake(new Date(2026, 11, 27)), { place: 'lake', activity: 'listen-to-water', version: 1, date: '2026-12-27' }); assert.doesNotMatch(file('listen/src/main.mjs'), /fetch\(|sendBeacon|XMLHttpRequest|getUserMedia/);
});
test('six languages say everything, without scores or merit, and every line that is asked for exists', () => {
  assert.ok(rows.length >= 23); for (const [k, r] of rows) { assert.equal(r.length, 6, k); assert.ok(r.every(s => s.trim()), k); assert.equal(new Set(r.slice(1, 5)).size, 4, k); }
  assert.doesNotMatch(rows.flatMap(r => r[1]).join(' '), /功德|积分|得分|merit|score|points|streak|karma/i); const keys = new Set(rows.map(r => r[0])); for (let i = 0; i < COUNT; i++) assert.ok(keys.has('heard' + i)); for (const k of ['first', 'dawn', 'rest', 'wish', 'hear', 'enough', 'wait', 'hush', 'sit', 'gone', 'goneNote']) assert.ok(keys.has(k), k);
});
