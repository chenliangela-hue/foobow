import test from 'node:test';
import assert from 'node:assert/strict';
import { createKoi, swim, notice, depart, WAVE_SPEED } from '../prototype/play/koi-release/src/koi-brain.mjs';

const dist = (k, p) => Math.hypot(k.x - p.x, k.z - p.z);
function live(k, seconds, each = () => {}) {
  for (let i = 0; i < seconds * 60; i++) { swim(k, 1 / 60); each(k, i / 60); }
  return k;
}

test('the koi notices only after the ripple has travelled to it', () => {
  const k = createKoi({ x: 3, z: -2 });
  notice(k, { x: 0, z: 0 });
  const travel = Math.hypot(3, 2) / WAVE_SPEED;
  live(k, travel * .8); assert.notEqual(k.mood, 'curious');
  live(k, travel * .4); assert.equal(k.mood, 'curious');
});

test('it comes to the ripple, slows down and lingers', () => {
  const k = createKoi({ x: 3, z: -2 }), at = { x: .2, z: .1 };
  notice(k, at);
  live(k, 9);
  assert.ok(dist(k, at) < 1.0, `still ${dist(k, at).toFixed(2)} away`);
  assert.equal(k.mood, 'near');
  live(k, 20);
  assert.ok(dist(k, at) < 1.3, 'it stays without a countdown');
});

test('motion is continuous: no jumps, no snapping turns, never out of the water', () => {
  const k = createKoi({ x: -3, z: -3 });
  let px = k.x, pz = k.z, ph = k.heading;
  notice(k, { x: 1, z: .4 });
  live(k, 6, (f, t) => {
    if (t > 3 && t < 3.02) notice(f, { x: -1.4, z: .5 });
    assert.ok(Math.hypot(f.x - px, f.z - pz) < .06, 'jumped');
    const turn = Math.abs(Math.atan2(Math.sin(f.heading - ph), Math.cos(f.heading - ph)));
    assert.ok(turn < .08, 'snapped ' + turn);
    assert.ok(f.y < -.05 && f.y > -1.6, 'left the water ' + f.y);
    px = f.x; pz = f.z; ph = f.heading;
  });
});

test('release is one strong sweep that settles into a glide', () => {
  const k = createKoi({ x: 0, z: 0 });
  depart(k, { x: -6, z: -16 });
  const speeds = [];
  live(k, 4, f => speeds.push(f.speed));
  const peak = Math.max(...speeds), at = speeds.indexOf(peak) / 60;
  assert.ok(peak > 1.6 && at < 1.4, `peak ${peak} at ${at}`);
  assert.ok(speeds.at(-1) < peak * .8, 'coasts after the burst');
  assert.ok(k.z < -3, 'it has gone toward open water');
});

test('a dropped frame or a broken clock cannot corrupt it', () => {
  const k = createKoi({ x: 0, z: 0 });
  for (const dt of [NaN, -1, 0, 30, Infinity]) swim(k, dt);
  for (const v of [k.x, k.y, k.z, k.heading, k.speed, k.phase]) assert.ok(Number.isFinite(v));
});
