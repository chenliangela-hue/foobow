// The old ferry: the rules of the crossing and the way the boat moves.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CALM, SAYS, createVisit, isMoving, keepsake, lengthOf, said, step, strength, tick } from '../prototype/play/ferry/src/visit.mjs';
import { SWAP, advance, createAct, mistAt, morningAt, veilAt } from '../prototype/play/ferry/src/act.mjs';

const run = (v, seconds) => { for (let i = 0; i < seconds * 10 + 1; i++) v = tick(v, .1); return v; };
const aboard = options => step(createVisit(options), 'enter');
// Rows with one stroke every so many seconds until the boat lands.
function row(every, v = aboard(), fps = 60, limit = 900) { let t = 0, next = .5, act = createAct(); const seen = []; while (v.phase === 'cross' && t < limit) { if (t >= next) { v = step(v, 'stroke'); next += every; } v = tick(v, 1 / fps); advance(act, v, 1 / fps); seen.push(...act.events); t += 1 / fps; assert.ok(Object.values(act).flat().filter(x => typeof x === 'number').every(Number.isFinite)); assert.ok(Math.abs(act.roll) < .12, `roll ${act.roll}`); } return { v, t, act, seen }; }

test('from the jetty to the far bank: every wait is the visitor’s, every passage can be skipped', () => {
  let v = createVisit(); assert.equal(run(v, 99).phase, 'arrive'); v = step(v, 'enter'); assert.equal(v.phase, 'cross');
  v = row(2, v).v; assert.equal(v.phase, 'land'); assert.ok(isMoving(v)); assert.equal(step(v, 'skip').phase, 'ashore');
  v = run(v, lengthOf(v)); assert.equal(v.phase, 'ashore'); assert.equal(run(v, 99).phase, 'ashore');
  v = run(step(v, 'leave'), 12); assert.equal(v.phase, 'shore'); v = step(v, 'again'); assert.equal(v.phase, 'arrive'); assert.equal(v.way, 0); assert.equal(v.strokes, 0);
});
test('a calm rower crosses in well under a minute, and the river carries whoever only looks', () => {
  const calm = row(2); assert.ok(calm.t > 18 && calm.t < 50, `${calm.t} s`); assert.ok(calm.v.strokes >= 8 && calm.v.strokes <= 24, `${calm.v.strokes} strokes`);
  const idle = row(1e9, aboard(), 20); assert.equal(idle.v.phase, 'land'); assert.ok(idle.t < 480, `${idle.t} s`);
});
test('hurry does not help: a rushed stroke does less, never nothing, and a calm one does all it can', () => {
  assert.ok(strength(0) >= .25 && strength(0) < .4); assert.equal(strength(CALM), 1); assert.equal(strength(99), 1);
  const per = every => { const r = row(every); return 1 / r.v.strokes; }; assert.ok(per(.3) < per(1.5) * .6);
});
test('either side is right, the button takes them in turn, and odd answers harm nothing', () => {
  let v = aboard(); v = step(v, 'stroke'); assert.equal(v.side, 1); v = step(v, 'stroke'); assert.equal(v.side, -1); v = step(v, 'stroke', -1); assert.equal(v.side, -1); assert.ok(v.speed > 0);
  for (const odd of [0, 7, 'x', null]) assert.ok([1, -1].includes(step(v, 'stroke', odd).side)); assert.equal(step(createVisit(), 'stroke', 1).phase, 'arrive'); assert.equal(step(createVisit(), 'stroke', 1).way, 0);
});
test('she speaks three times on the way, each time a little further on', () => {
  assert.equal(SAYS.length, 3); assert.deepEqual([...SAYS].sort(), SAYS); let v = aboard(), most = 0; for (let i = 0; i < 9000 && v.phase === 'cross'; i++) { if (i % 120 === 0) v = step(v, 'stroke'); v = tick(v, 1 / 60); assert.ok(said(v) >= most); most = said(v); } assert.equal(most, 3);
});
test('a paused visit stands still, and without motion each stroke shows the next stretch', () => {
  const v = step(step(aboard(), 'stroke'), 'pause'); assert.equal(step(v, 'stroke', 1), v); assert.equal(tick(v, 1), v); assert.equal(step(v, 'resume').paused, false);
  let still = aboard({ reduced: true }); assert.equal(run(still, 60).way, 0); for (let i = 0; i < 5; i++) { assert.equal(still.phase, 'cross'); still = step(still, 'stroke'); } assert.equal(still.phase, 'ashore'); assert.equal(step(still, 'leave').phase, 'shore');
  const act = advance(createAct(), step(aboard({ reduced: true }), 'stroke'), 1); assert.equal(act.roll, 0); assert.equal(act.lift, 0); assert.equal(act.events.length, 0);
});
test('only the day is kept: no sentence, no count, no time spent', () => {
  assert.deepEqual(keepsake(new Date(2027, 0, 1)), { place: 'river', activity: 'old-ferry', version: 1, date: '2027-01-01' });
});
test('the sun rises on the way, the mist thins, and the bank appears behind the thickest of it', () => {
  assert.equal(morningAt(0), 0); assert.equal(morningAt(1), 1); for (let w = 0; w < 1; w += .02) { assert.ok(morningAt(w + .02) >= morningAt(w)); assert.ok(mistAt(w) > .2 && mistAt(w) < .9); } assert.ok(mistAt(1) < mistAt(0) - .2);
  assert.equal(veilAt(0), 0); assert.ok(veilAt(SWAP) > .98); assert.equal(veilAt(lengthOf({ phase: 'land' })), 0);
  let v = row(2).v; const act = createAct(); let was = 0; for (let i = 0; i < 9 * 60 + 2; i++) { v = tick(v, 1 / 60); advance(act, v, 1 / 60); if (act.bank !== was) { assert.ok(act.veil > .95); was = act.bank; } } assert.equal(was, 1); assert.equal(act.aboard, 0);
});
test('every stroke is heard once, the egrets fly up once, and a slow screen sees nearly the same crossing', () => {
  const { v, seen } = row(2); assert.equal(seen.filter(e => e.kind === 'stroke').length, v.strokes); assert.equal(seen.filter(e => e.kind === 'birds').length, 1);
  const [a, b] = [25, 120].map(fps => row(2, aboard(), fps).t); assert.ok(Math.abs(a - b) < 2.5, `${a} and ${b}`);
});
test('the rules know no page, no clock, no storage and no network', () => {
  const code = ['visit', 'act'].map(f => readFileSync(new URL(`../prototype/play/ferry/src/${f}.mjs`, import.meta.url), 'utf8')).join('\n');
  assert.doesNotMatch(code, /document|window|localStorage|sessionStorage|fetch\(|Math\.random|performance|Date\.now/);
});
test('the words: six languages, nothing missing, and no reward promised for helping', async () => {
  const { COPY, LOCALES } = await import('../prototype/play/ferry/src/copy.mjs'); assert.equal(LOCALES.length, 6);
  const keys = Object.keys(COPY.en); for (const l of LOCALES) { const c = COPY[l]; assert.deepEqual(Object.keys(c), keys); assert.ok(Object.values(c).every(v => typeof v === 'string' && v.trim()), l); assert.equal(new Set([c.slow, c.child, c.dawn, c.land]).size, 4); }
  const mine = readFileSync(new URL('../prototype/play/ferry/src/copy.mjs', import.meta.url), 'utf8').replace(/^\/\/.*$/gm, ''); assert.doesNotMatch(mine, /merit|karma|功德|福气|lucky|fortune|reward|points/i);
});
test('the river is heard only after somebody asked for it, and never loudly', async () => {
  const { NOTES, createSound } = await import('../prototype/play/ferry/src/sound.mjs'); let made = 0, started = 0, loudest = 0;
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime(v) { if (v < 20) loudest = Math.max(loudest, v); }, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const node = () => ({ gain: param(), pan: param(), frequency: param(), detune: param(), Q: param(), threshold: param(), ratio: param(), connect: n => n, start() { started++; }, stop() {} });
  const sound = createSound(() => { made++; return new Proxy({ currentTime: 0, sampleRate: 800, resume: async () => {}, suspend: async () => {}, createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) }, { get: (o, k) => k in o ? o[k] : k.startsWith?.('create') ? node : undefined }); });
  const go = { events: [{ kind: 'stroke', side: 1, loud: 1 }, { kind: 'birds' }, { kind: 'touch' }], clock: 9, speed: .1, morning: 1, far: 1 }; sound.follow(go); assert.equal(made, 0);
  assert.equal(sound.toggle(), true); started = loudest = 0; sound.follow(go); assert.ok(started > 15); assert.ok(loudest > .01 && loudest <= .3, String(loudest)); sound.toggle(); started = 0; sound.follow(go); assert.equal(started, 0);
  assert.deepEqual([...NOTES].sort((a, b) => a - b), NOTES); assert.doesNotMatch(readFileSync(new URL('../prototype/play/ferry/src/sound.mjs', import.meta.url), 'utf8'), /fetch\(|\.mp3|\.ogg|\.wav|new Audio\(/);
});
