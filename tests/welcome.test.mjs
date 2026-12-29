// The rules of signing in by lamplight: what waits, what passes, and what each number does to the lamps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createVisit, step, tick, digits, isMoving } from '../prototype/play/welcome/src/visit.mjs';
import { createAct, advance, row, SIX } from '../prototype/play/welcome/src/act.mjs';
import { posesFor, createEye } from '../prototype/play/welcome/src/camera.mjs';
import { COPY, LOCALES } from '../prototype/play/welcome/src/copy.mjs';
import { COUNT, nameOf, sealOf } from '../prototype/app/nature-names.mjs';
const walk = (v, ...events) => events.reduce((v, e) => Array.isArray(e) ? step(v, ...e) : step(v, e), v), wait = (v, s) => { for (let i = 0; i < s * 20; i++) v = tick(v, .05); return v; };

test('a newcomer: address, letter, code, lamps, name, home', () => {
  let v = walk(createVisit(), 'guest', 'send'); assert.equal(v.phase, 'sending');
  v = wait(v, 60); assert.equal(v.phase, 'sending', 'no lamp arrives before the letter is on its way'); assert.equal(walk(v, 'skip').phase, 'sending');
  v = step(v, 'sent'); assert.equal(v.phase, 'code'); v = walk(v, 'ask'); assert.equal(v.phase, 'asking'); assert.equal(wait(v, 60).phase, 'asking');
  v = step(v, 'right', { named:false }); assert.ok(isMoving(v)); v = wait(v, 6); assert.equal(v.phase, 'name'); assert.equal(wait(v, 600).phase, 'name'); assert.equal(walk(v, 'take').phase, 'home');
});
test('somebody with a name goes home at once, and may choose another', () => {
  assert.equal(step(createVisit(), 'known', { named:true }).phase, 'home'); assert.equal(step(createVisit(), 'known', { named:false }).phase, 'name');
  const v = walk(createVisit(), 'guest', 'send', 'sent', 'skip', 'ask', ['right', { named:true }], 'skip'); assert.equal(v.phase, 'home'); assert.equal(walk(v, 'rename', 'take').phase, 'home'); assert.equal(walk(v, 'guest').phase, 'mail');
});
test('a refusal leads back, never into a corner', () => {
  const v = walk(createVisit(), 'guest', 'send'); assert.equal(step(v, 'refused').phase, 'mail');
  const c = walk(v, 'sent', 'skip'); assert.equal(walk(c, 'other').phase, 'mail'); assert.equal(walk(c, 'ask', 'wrong').phase, 'code'); assert.equal(walk(c, 'ask', 'refused').phase, 'code');
  assert.equal(walk(createVisit(), 'closed', 'send').phase, 'closed'); for (const e of ['take', 'right', 'ask', 'sent', 'nonsense']) assert.equal(walk(createVisit(), 'guest', e).phase, 'mail', e);
});
test('with reduced motion nothing has to be waited for', () => {
  const v = walk(createVisit({ reduced:true }), 'guest', 'send'); assert.equal(v.phase, 'sending'); const c = step(v, 'sent'); assert.equal(c.phase, 'code'); assert.equal(walk(c, 'ask', ['right', {}]).phase, 'name');
});
test('a code may be typed or pasted in many ways', () => { for (const [a, b] of [['271828', '271828'], [' 271 828 ', '271828'], ['271-828', '271828'], ['２７１８２８', '271828'], ['Foobow 271828999', '271828'], ['', ''], [null, ''], ['abc', '']]) assert.equal(digits(a), b); });

for (const tall of [0, 1]) test(`each number lights its own lamp, from left to right, and taking it back puts it out (${tall ? 'phone' : 'desk'})`, () => {
  const act = createAct({ tall }); let v = walk(createVisit(), 'guest', 'send', 'sent', 'skip'); const run = s => { for (let i = 0; i < s * 30; i++) advance(act, v, 1 / 30); }; run(12);
  for (let n = 0; n <= 6; n++) { act.count = n; run(2); assert.deepEqual(act.six.map(l => l.heat > .5), SIX.map(i => i < n), n + ' numbers'); assert.ok(act.six.every((l, i) => i < n ? l.open > .9 : l.open < .4)); }
  act.count = 2; run(4); assert.deepEqual(act.six.map(l => l.heat > .1), [true, true, false, false, false, false]);
  const x = act.six.map(l => l.x); assert.deepEqual(x, [...x].sort((a, b) => a - b)); for (let i = 1; i < 6; i++) assert.ok(x[i] - x[i - 1] > .4 * act.six[i].size, 'lamps do not touch');
  assert.ok(act.lamps.every(l => ['x','y','z','size','turn','heat','kind','open','lx','lz','seed'].every(k => Number.isFinite(l[k]))));
});
test('the lamp opens while the address is typed, and burns when it can go', () => {
  const act = createAct(), v = walk(createVisit(), 'guest'), run = () => { for (let i = 0; i < 150; i++) advance(act, v, 1 / 30); return [act.own.open, act.own.heat]; };
  const shut = run(); act.typed = .6; const half = run(); act.ready = true; act.typed = 1; const full = run(); assert.ok(shut[0] < half[0] && half[0] < full[0]); assert.ok(shut[1] < .01 && half[1] < .1 && full[1] > .3);
});
test('right: the six gather in a ring round the visitor’s own lamp, and the day begins', () => {
  const act = createAct(); let v = walk(createVisit(), 'guest', 'send', 'sent', 'skip'); const run = s => { for (let i = 0; i < s * 30; i++) { v = tick(v, 1 / 30); advance(act, v, 1 / 30); } }; run(8); act.count = 6; run(1); v = walk(v, 'ask', ['right', { named:false }]); run(7);
  assert.equal(v.phase, 'name'); for (const l of act.six) { const far = Math.hypot(l.x - act.own.x, (l.z - act.own.z) / .86); assert.ok(far > 1.2 && far < 2.6 && l.heat > .5, String(far)); } assert.ok(act.own.heat > .8); v = walk(v, 'take'); run(14); assert.ok(act.dawn > .9);
});
test('reduced motion: every moment is right at once', () => { const act = createAct(), v = walk(createVisit({ reduced:true }), 'guest', 'send', 'sent'); act.count = 3; advance(act, v, 1e-6, { still:true }); assert.deepEqual(act.six.map(l => l.heat > .5), [true, true, true, false, false, false]); assert.ok(act.six.every(l => l.here === 1)); assert.equal(act.rings.length, 0); });
test('the eye never jumps', () => {
  const act = createAct(), eye = createEye(() => 0); let v = walk(createVisit(), 'guest'), last = null; const run = s => { for (let i = 0; i < s * 60; i++) { v = tick(v, 1 / 60); act.now += 1 / 60; const p = eye.pose(v, act, 1 / 60); if (last) for (const k of ['x', 'y', 'z', 'shift', 'aside']) assert.ok(Math.abs(p[k] - last[k]) < .02, `${v.phase} ${k}`); last = p; } };
  run(1); v = walk(v, 'send', 'sent'); run(3); v = step(v, 'skip'); run(1); v = walk(v, 'ask', ['right', {}]); run(3); v = step(v, 'skip'); run(1); v = step(v, 'take'); run(8); for (const p of Object.values(posesFor(1))) assert.ok(Object.values(p).every(Number.isFinite));
});
test('sixteen names, each one readable and different in all six languages', () => {
  assert.equal(COUNT, 16); for (const l of LOCALES) { const all = Array.from({ length:COUNT }, (_, i) => nameOf(i, l)); assert.ok(all.every(Boolean)); assert.equal(new Set(all).size, COUNT, l); assert.ok(all.every((_, i) => [...sealOf(i, l)].length === 1)); }
  assert.equal(nameOf(null, 'en'), null); assert.equal(nameOf(16, 'en'), null);
});
test('the words are there in six languages, none left out, none empty', () => { const keys = Object.keys(COPY.en).sort(); for (const l of LOCALES) { assert.deepEqual(Object.keys(COPY[l]).sort(), keys, l); assert.ok(Object.values(COPY[l]).every(s => typeof s === 'string' && s.trim())); for (const k of keys) assert.deepEqual((COPY[l][k].match(/\{\w+\}/g) ?? []).sort(), (COPY.en[k].match(/\{\w+\}/g) ?? []).sort(), l + ' ' + k); } });
