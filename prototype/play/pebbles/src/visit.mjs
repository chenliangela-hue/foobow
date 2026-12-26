// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ play ─(every stone has its place)→ rest ─wait→ moon ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// A stone may be set on the others or into the stream. Both are right. Nothing falls down, nothing is counted, and a stone
// that was set may always be lifted again. With every stone the evening goes on a little, and it never goes back.
import { STONES, onBar, berth, STREAM } from './place.mjs';
export const DURATION = { approach: 4.4, moon: 17.0 }, COUNT = STONES.length;
const NEXT = { approach: 'play', moon: 'shore' };
// when nobody says where exactly: a little off the middle, as hands do it
const EASY = [[.03, .01], [-.05, .02], [.045, -.012], [-.028, .012], [.014, 0]];
export const createVisit = ({ reduced = false, been = false, tall = 0 } = {}) => ({ phase: 'arrive', t: 0, clock: 0, been, paused: false, reduced, tall, hand: null, stones: STONES.map((_, i) => { const [x, z] = onBar(i, tall); return { at: 'bar', x, z }; }), order: [], evening: 0 });
export const isMoving = v => v.phase in DURATION;
export const open = v => v.phase === 'play' || v.phase === 'rest';
export const canLift = (v, i) => open(v) && !v.paused && v.hand === null && !!v.stones[i] && (v.stones[i].at !== 'stack' || v.order.at(-1) === i);
export const waitingStones = v => v.stones.flatMap((s, i) => s.at === 'bar' && v.hand !== i ? [i] : []);
const go = (v, phase) => { const n = { ...v, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
const reached = v => { const set = v.stones.filter(s => s.at !== 'bar').length, evening = Math.max(v.evening, v.hand === null ? set / COUNT : 0), n = evening === v.evening ? v : { ...v, evening }; return n.phase === 'play' && set === COUNT && n.hand === null ? { ...n, phase: 'rest', t: 0 } : n; };
const put = (v, i, stone, order) => reached({ ...v, hand: null, stones: v.stones.map((s, k) => k === i ? stone : s), order });
const free = (v, i) => v.stones.flatMap((s, k) => k !== i && s.at !== 'stack' ? [{ x: s.x, z: s.z, r: [STONES[k].r[0] * .92, STONES[k].r[0] * .92] }] : []);

export function step(v, event) {
  const [name, a, b, c] = [event].flat();
  if (name === 'again' || name === 'back') return createVisit(v);
  if (name === 'pause') return v.paused ? v : { ...v, hand: null, paused: true };
  if (name === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  switch (name) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'lift': return canLift(v, a) ? { ...v, hand: a } : v;
    case 'home': return v.hand === null ? v : { ...v, hand: null };            // let go where it makes no sense: the stone goes back
    case 'set': { // ['set', 'stack' | 'stream', x, z]
      if (!open(v) || v.hand === null || !Number.isFinite(b) || !Number.isFinite(c)) return v; const i = v.hand, rest = v.order.filter(k => k !== i);
      if (a === 'stack') return put(v, i, { at: 'stack', x: b, z: c }, [...rest, i]);
      if (a === 'stream') { const [x, z] = berth(b, c, STONES[i].r[0] * .92, free(v, i)); return put(v, i, { at: 'stream', x, z }, rest); } return v; }
    case 'place': case 'sink': { // no hand needed: the next stone finds its way, onto the others or into the water
      if (!open(v)) return v; const left = waitingStones(v), i = v.hand ?? (name === 'place' ? left[0] : left.at(-1)); if (i === undefined) return v; const w = { ...v, hand: i };
      if (name === 'sink') return step(w, ['set', 'stream', ...STREAM[i]]); const low = v.order.length ? v.stones[v.order.at(-1)] : { x: 0, z: 0 }, k = v.order.length ? EASY[i] : EASY[0]; return step(w, ['set', 'stack', low.x + k[0], low.z + k[1]]); }
    case 'wait': return v.phase === 'rest' && v.hand === null ? go(v, 'moon') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt }; return isMoving(v) && n.t >= DURATION[v.phase] ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'quiet', activity: 'pebbles', version: 1, date: day };
}
