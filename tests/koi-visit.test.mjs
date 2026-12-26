import test from 'node:test';
import assert from 'node:assert/strict';
import { createVisit, step, tick, DURATION, isMoving, keepsake } from '../prototype/play/koi-release/src/visit.mjs';

const run = (v, ...events) => events.reduce(step, v);
const settle = v => { for (let i = 0; i < 400; i++) v = tick(v, 1 / 30); return v; };

test('a visit starts on the shore and waits as long as the visitor likes', () => {
  const v = settle(createVisit());
  assert.equal(v.phase, 'arrive');
});

test('the whole journey: approach, meet, release, dive, swim, rise, shore', () => {
  let v = run(createVisit(), 'enter');
  assert.equal(v.phase, 'approach');
  v = settle(v); assert.equal(v.phase, 'meet');
  v = settle(v); assert.equal(v.phase, 'meet', 'meeting never times out');
  assert.equal(run(v, 'release').phase, 'meet', 'nothing to release before the koi has come');
  v = run(v, 'ripple'); assert.equal(v.bond, 'called');
  v = run(v, 'near'); assert.equal(v.bond, 'near');
  v = run(v, 'release'); assert.equal(v.phase, 'release');
  v = settle(v); assert.equal(v.phase, 'choose');
  v = settle(v); assert.equal(v.phase, 'choose', 'the choice never times out');
  v = settle(run(v, 'dive')); assert.equal(v.phase, 'swim');
  v = settle(v); assert.equal(v.phase, 'swim', 'swimming never times out');
  v = settle(run(v, 'surface')); assert.equal(v.phase, 'shore');
  assert.equal(v.dived, true);
});

test('staying on the bank is a complete visit too', () => {
  let v = settle(run(createVisit(), 'enter'));
  v = settle(run(v, 'ripple', 'near', 'release'));
  v = run(v, 'stay');
  assert.equal(v.phase, 'shore');
  assert.equal(v.dived, false);
});

test('transition lengths stay inside the approved ranges', () => {
  const between = (x, a, b) => assert.ok(x >= a && x <= b, `${x} not in ${a}-${b}`);
  between(DURATION.approach, 1.6, 2.2);
  between(DURATION.dive, 1.4, 1.8);
  between(DURATION.rise, 1.2, 1.6);
});

test('any moving passage can be skipped, a waiting state cannot', () => {
  let v = run(createVisit(), 'enter');
  assert.equal(isMoving(v), true);
  v = run(v, 'skip'); assert.equal(v.phase, 'meet');
  assert.equal(run(v, 'skip').phase, 'meet');
});

test('pause holds every clock and blocks the water, resume continues', () => {
  let v = run(createVisit(), 'enter', 'pause');
  const t = v.t;
  v = settle(v);
  assert.equal(v.phase, 'approach'); assert.equal(v.t, t);
  assert.equal(run(v, 'ripple').bond, v.bond);
  v = settle(run(v, 'resume')); assert.equal(v.phase, 'meet');
});

test('reduced motion replaces every passage with a cut', () => {
  let v = run(createVisit({ reduced: true }), 'enter');
  assert.equal(v.phase, 'meet');
  v = run(v, 'ripple', 'near', 'release'); assert.equal(v.phase, 'choose');
  v = run(v, 'dive'); assert.equal(v.phase, 'swim');
  v = run(v, 'surface'); assert.equal(v.phase, 'shore');
});

test('back always leads somewhere calm and restart forgets the koi', () => {
  let v = settle(run(createVisit(), 'enter'));
  assert.equal(run(v, 'back').phase, 'arrive');
  v = settle(run(v, 'ripple', 'near', 'release', 'dive', 'skip', 'dive'));
  assert.equal(v.phase, 'swim');
  assert.equal(run(v, 'back').phase, 'rise', 'back from the water is the way up');
  v = run(settle(run(v, 'back')), 'again');
  assert.equal(v.phase, 'arrive'); assert.equal(v.bond, 'away'); assert.equal(v.dived, false);
});

test('unknown events and hostile time steps change nothing', () => {
  const v = run(createVisit(), 'enter');
  assert.deepEqual(step(v, 'nonsense'), v);
  assert.deepEqual(tick(v, NaN), v);
  assert.deepEqual(tick(v, -4), v);
  assert.equal(tick(v, Infinity), v);
  assert.equal(tick(v, 60).phase, 'approach', 'a sleeping tab never jumps the visitor ahead');
});

test('the fish must come to the visitor before release, even on repeated input', () => {
  const v = run(createVisit(), 'enter', 'skip');
  assert.equal(run(v, 'near', 'release', 'dive'), v);
  const waiting = settle(run(v, 'ripple', 'ripple', 'release'));
  assert.equal(waiting.phase, 'meet');
  assert.equal(waiting.bond, 'called');
  assert.equal(run(waiting, 'near', 'release', 'release').phase, 'release');
});

test('letting go while paused cannot leave forward movement held on resume or return', () => {
  const diving = run(createVisit(), 'enter', 'skip', 'ripple', 'near', 'release', 'skip', 'dive');
  const moving = run(diving, 'skip', 'forward');
  assert.equal(moving.forward, true);
  const paused = run(moving, 'pause', 'drift');
  assert.equal(run(paused, 'resume').forward, false);
  assert.equal(run(moving, 'back').forward, false);
  assert.equal(run(paused, 'back', 'skip', 'again').phase, 'arrive');
});

test('a keepsake is only the local day and the four virtual visit identifiers', () => {
  assert.deepEqual(keepsake(new Date(2026, 0, 8, 23, 59)), {
    place: 'lake', activity: 'release-fish', fish: 'kohaku', version: 1, date: '2026-01-08'
  });
});
