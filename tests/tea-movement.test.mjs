import test from 'node:test';
import assert from 'node:assert/strict';
import { createVisit, step, tick, FULL as RULE } from '../prototype/play/tea/src/visit.mjs';
import { createAct, advance, formAt, TELL, FULL } from '../prototype/play/tea/src/act.mjs';
import { LAYOUTS, layoutFor, cropOf } from '../prototype/play/tea/src/place.mjs';

const live = (v, act, seconds, dt = 1 / 30, seen = () => {}) => { for (let i = 0; i < seconds / dt; i++) { v = tick(v, dt); advance(act, v, dt); seen(v, act); } return v; };

test('tea runs only from a pot that leans, and stops when the hand lets go', () => {
  assert.equal(FULL, RULE); const act = createAct(); let v = step(createVisit(), 'enter'); v = live(v, act, 1); assert.ok(act.run < .01 && act.tilt < .01);
  v = live(step(v, 'hold'), act, 2, 1 / 30, (_, a) => a.run > .3 && assert.ok(a.tilt > .6)); assert.ok(act.run > .9 && act.level > .1 && act.level < FULL);
  v = live(step(v, 'let'), act, 1.5); assert.ok(act.run < .01 && act.tilt < .05); assert.ok(Math.abs(act.level - v.level) < 1e-9);
});
test('each memory gathers in the steam and lets go before the next cup', () => {
  const act = createAct(); let v = step(createVisit(), 'enter'); const seen = [];
  for (let cup = 0; cup < 3; cup++) { let top = 0, told = 0; v = live(step(v, 'pour'), act, 5.2, 1 / 30, (_, a) => { told += a.events.filter(e => e.kind === 'memory').length; }); assert.equal(v.phase, 'tell'); while (v.phase === 'tell') v = live(v, act, 1 / 30, 1 / 30, (x, a) => { if (x.phase === 'tell') { assert.equal(a.memory, cup); top = Math.max(top, a.form); told += a.events.filter(e => e.kind === 'memory').length; } }); assert.ok(top > .99 && act.form < .05); assert.equal(told, 1); seen.push(cup); }
  assert.deepEqual(seen, [0, 1, 2]); assert.equal(v.phase, 'rest'); assert.equal(formAt(0), 0); assert.ok(formAt(TELL.fade[0]) > .99);
});
test('the sun comes only after the last memory, and the rain ends with it', () => {
  const act = createAct(); let v = { ...createVisit(), phase: 'rest', cup: 2 }; v = live(v, act, 2); assert.ok(act.sun < .001 && act.rain > .99); let was = 0;
  v = live(step(v, 'leave'), act, 12.2, 1 / 30, (_, a) => { assert.ok(a.sun >= was - 1e-6); was = a.sun; }); assert.equal(v.phase, 'shore'); assert.ok(act.sun > .99 && act.rain < .01);
});
test('with reduced motion every moment stands at once', () => {
  const act = createAct(); let v = step(step(createVisit({ reduced: true }), 'enter'), 'pour'); advance(act, v, 1e-6); assert.equal(v.phase, 'tell'); assert.equal(act.form, 1); assert.equal(act.sip, 1); assert.equal(act.run, 0);
  v = { ...v, phase: 'shore' }; advance(act, v, 1e-6); assert.equal(act.sun, 1); assert.equal(act.rain, 0);
});
test('cup, pot, his hands and the memory are inside the window of every screen', () => {
  for (const [w, h] of [[1440, 900], [1280, 720], [1024, 768], [844, 390], [768, 1024], [414, 896], [390, 844], [360, 740]]) { const L = LAYOUTS[layoutFor(w / h)], c = cropOf(w, h, L.size, L.at), ratio = L.size[0] / L.size[1], inside = (x, y, name) => { const u = (x - c[0]) / c[2], v = (y - c[1]) / c[3]; assert.ok(u > 0 && u < 1 && v > 0 && v < 1, `${name} at ${w}x${h}: ${u.toFixed(2)}, ${v.toFixed(2)}`); };
    inside(L.rest[0] - L.pot * .41, L.rest[1], 'pot'); inside(L.cup[0], L.cup[1], 'cup'); inside(L.his[0], L.his[1], 'his cup'); inside(L.steam[0] - L.tall / ratio * .36, L.steam[1], 'memory'); inside(L.steam[0], L.steam[1] - L.tall * .38, 'top of the memory'); }
});
