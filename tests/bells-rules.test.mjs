// Bells under the eaves: the rules of the visit and the way the bells move.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BELLS, START, createVisit, facing, isMoving, keepsake, lengthOf, ready, step, tick } from '../prototype/play/bells/src/visit.mjs';
import { CAST, NOTCH, advance, createAct, holds, wind } from '../prototype/play/bells/src/act.mjs';

const run = (v, seconds) => { for (let i = 0; i < seconds * 10 + 1; i++) v = tick(v, .1); return v; };
const hang = options => run(step(createVisit(options), 'enter'), 6);
const turnAll = v => { for (let b = 0; b < BELLS; b++) for (let i = 0; i < START[b]; i++) v = step(v, 'turn', b); return v; };
function live(v, seconds, act = createAct(v.turns), fps = 60) {
  const rings = []; let most = 0;
  for (let i = 0; i < seconds * fps; i++) { v = tick(v, 1 / fps); advance(act, v, 1 / fps); rings.push(...act.events.map(e => ({ ...e, at: i / fps }))); for (const b of act.bells) { assert.ok(Number.isFinite(b.swing + b.clap + b.twist)); most = Math.max(most, Math.abs(b.swing)); } }
  return { v, act, rings, most };
}

test('from the steps of the temple to the evening: every wait is the visitor’s, every passage can be skipped', () => {
  let v = createVisit(); assert.equal(run(v, 99).phase, 'arrive');
  v = step(v, 'enter'); assert.equal(v.phase, 'approach'); assert.equal(step(v, 'skip').phase, 'hang'); v = run(v, lengthOf(v)); assert.equal(v.phase, 'hang');
  assert.equal(run(v, 99).phase, 'hang'); v = turnAll(v); assert.equal(v.phase, 'wind'); assert.ok(isMoving(v));
  v = run(v, lengthOf(v)); assert.equal(v.phase, 'rest'); assert.equal(run(v, 99).phase, 'rest');
  v = run(step(v, 'leave'), 14); assert.equal(v.phase, 'shore'); v = step(v, 'again'); assert.equal(v.phase, 'arrive'); assert.deepEqual(v.turns, START);
});
test('the bells can be turned in any order, and a plate that faces the wind stays there', () => {
  for (const order of [[0, 1, 2], [2, 1, 0], [1, 2, 0]]) {
    let v = hang(); for (const b of order) { for (let i = 0; i < START[b]; i++) { assert.ok(!facing(v, b)); v = step(v, 'turn', b); } assert.ok(facing(v, b)); if (v.phase === 'hang') assert.equal(step(v, 'turn', b), v); }
    assert.equal(ready(v), BELLS); assert.equal(v.phase, 'wind');
  }
  const v = hang(); for (const odd of [-1, 3, undefined, null, 'x', .5]) assert.equal(step(v, 'turn', odd), v);
  assert.equal(new Set(START).size, 3);
});
test('a paused visit stands still, and without motion the passages are left out', () => {
  const v = step(hang(), 'pause'); assert.equal(step(v, 'turn', 0), v); assert.equal(tick(v, 1), v); assert.equal(step(v, 'resume').paused, false);
  const still = step(createVisit({ reduced: true }), 'enter'); assert.equal(still.phase, 'hang'); const end = turnAll(still); assert.equal(end.phase, 'rest'); assert.equal(step(end, 'leave').phase, 'shore');
});
test('only the day is kept: no sentence, no count, no time spent', () => {
  assert.deepEqual(keepsake(new Date(2027, 0, 1)), { place: 'temple', activity: 'anonymous-blessing', version: 1, date: '2027-01-01' });
});
test('bells turned away hang almost silent, and each answers as its plate comes into the wind', () => {
  const before = live(hang(), 20); assert.equal(before.rings.length, 0); assert.ok(before.most < .05);
  for (let b = 0; b < BELLS; b++) { let v = hang(); const act = live(v, 2).act; for (let i = 0; i < START[b]; i++) v = step(v, 'turn', b); const after = live(v, 3, act); assert.ok(after.rings.some(r => r.bell === b), `bell ${b} answers`); assert.ok(after.rings.every(r => r.bell === b)); }
});
test('in the wind all three ring, softly and not as an alarm, and they never swing wildly', () => {
  const { v, rings, most } = live(turnAll(hang()), 60); assert.equal(v.phase, 'rest');
  for (let b = 0; b < BELLS; b++) { const mine = rings.filter(r => r.bell === b); assert.ok(mine.length >= 8, `bell ${b}: ${mine.length}`); assert.ok(mine.length <= 75, `bell ${b}: ${mine.length}`); }
  assert.ok(rings.every(r => r.loud > 0 && r.loud <= 1)); assert.ok(most > .03 && most < .5, String(most));
  for (let t = 5; t < 55; t += 10) assert.ok(rings.some(r => r.at >= t && r.at < t + 10), `silence after ${t} s`);
});
test('a slow screen and a fast one hear nearly the same evening', () => {
  const [a, b] = [30, 120].map(fps => live(turnAll(hang()), 40, undefined, fps).rings.length); assert.ok(Math.abs(a - b) <= Math.max(a, b) * .3, `${a} and ${b}`);
});
test('a plate takes more wind the more it faces it, and the wind is never negative', () => {
  for (let i = 0; i < 3; i++) assert.ok(holds(i * NOTCH) > holds((i + 1) * NOTCH)); assert.ok(holds(3 * NOTCH) < .1); assert.equal(holds(0), 1);
  for (const p of ['arrive', 'approach', 'hang', 'wind', 'rest', 'settle', 'shore']) for (let t = 0; t < 40; t += .25) { const w = wind(p, t); assert.ok(w >= 0 && w <= 1.3, `${p} ${t} ${w}`); }
  assert.equal(CAST.length, BELLS);
});
test('without motion nothing swings or sounds, and a turned plate is simply turned', () => {
  const v = step(step(createVisit({ reduced: true }), 'enter'), 'turn', 1), { act, rings, most } = live(v, 5); assert.equal(rings.length, 0); assert.equal(most, 0); assert.equal(act.bells[1].twist, 0);
});
test('the rules know no page, no clock, no storage and no network', () => {
  const code = ['visit', 'act'].map(f => readFileSync(new URL(`../prototype/play/bells/src/${f}.mjs`, import.meta.url), 'utf8')).join('\n');
  assert.doesNotMatch(code, /document|window|localStorage|sessionStorage|fetch\(|Math\.random|performance|Date\.now/);
});
test('the words: six languages, nothing missing, and no promise that a wish was sent or read', async () => {
  const { COPY, LOCALES } = await import('../prototype/play/bells/src/copy.mjs'); assert.equal(LOCALES.length, 6);
  for (const l of LOCALES) { const c = COPY[l]; assert.ok(Object.values(c).every(v => typeof v === 'string' && v.trim())); assert.equal(c.bells.split('|').length, BELLS); assert.equal(new Set([c.one, c.two, c.three]).size, 3); }
  const mine = readFileSync(new URL('../prototype/play/bells/src/copy.mjs', import.meta.url), 'utf8'); assert.doesNotMatch(mine.replace(/^\/\/.*$/gm, ''), /merit|karma|功德|lucky|fortune|another user|received|notified/i);
  assert.match(COPY.en.goneNote, /not sent to anybody/);
});
test('the bells sound like bronze: uneven tones in pairs, soft, and only after somebody asked for them', async () => {
  const { BELL, HEIGHTS, createSound } = await import('../prototype/play/bells/src/sound.mjs'); let made = 0, started = 0, loudest = 0;
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime(v) { loudest = Math.max(loudest, v); }, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const node = () => ({ gain: param(), pan: param(), frequency: param(), detune: param(), Q: param(), threshold: param(), ratio: param(), connect: n => n, start() { started++; }, stop() {} });
  const sound = createSound(() => { made++; return new Proxy({ currentTime: 0, sampleRate: 800, resume: async () => {}, suspend: async () => {}, createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) }, { get: (o, k) => k in o ? o[k] : k.startsWith?.('create') ? node : undefined }); });
  const ring = { events: [{ kind: 'ring', bell: 1, loud: .5 }], clock: 1, air: .5, evening: 1 }; sound.follow(ring); assert.equal(made, 0);
  assert.equal(sound.toggle(), true); assert.equal(made, 1); started = loudest = 0; sound.follow(ring); assert.equal(started, BELL.length * 2); assert.ok(loudest > .005 && loudest < .05, String(loudest));
  sound.toggle(); started = 0; sound.follow(ring); assert.equal(started, 0);
  assert.equal(new Set(HEIGHTS).size, BELLS); assert.ok(Math.min(...HEIGHTS) === HEIGHTS[1]); assert.ok(BELL.some(([k]) => Math.abs(k - Math.round(k * 2) / 2) > .05));
  assert.doesNotMatch(readFileSync(new URL('../prototype/play/bells/src/sound.mjs', import.meta.url), 'utf8'), /fetch\(|\.mp3|\.ogg|\.wav|new Audio\(/);
});
// On very wide screens the picture is cropped more, so the bells reach a little lower there.
test('on every screen the three bells hang whole and side by side, large enough for a finger', async () => {
  const { LAYOUTS, layoutFor, bellBox } = await import('../prototype/play/bells/src/place.mjs');
  for (const [w, h] of [[1440, 900], [1920, 1080], [2560, 1080], [1180, 820], [1024, 768], [820, 1180], [768, 1024], [430, 932], [390, 844], [360, 740], [360, 640], [844, 390]]) for (const step of [0, .085]) {
    const L = LAYOUTS[layoutFor(w / h)], boxes = CAST.map((c, i) => bellBox(L, w, h, { step, x: 0, y: 0 }, i, c.size).box);
    boxes.forEach(([x, y, bw, bh], i) => { const at = `${w} x ${h}, bell ${i}, step ${step}`; assert.ok(x > -.01 && x + bw < 1.01 && y > 0 && y + bh < (w / h > 2.3 ? .85 : .80), at); assert.ok(bw * w >= 44 && bh * h >= 44, at); if (i) assert.ok(x >= boxes[i - 1][0] + boxes[i - 1][2] - .025, at + ' stands clear'); });
  }
});
test('the two paintings, the parts and the first visit stay light', async () => {
  const { statSync } = await import('node:fs'), size = n => statSync(new URL('../prototype/play/bells/assets/' + n, import.meta.url)).size;
  for (const n of ['wide', 'tall']) assert.ok(['dusk.webp', 'glow.webp', 'near.webp'].reduce((a, e) => a + size(`${n}-${e}`), size('parts.webp')) < 900 * 1024, n);
});
