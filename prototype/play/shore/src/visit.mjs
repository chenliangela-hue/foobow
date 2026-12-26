// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ pick ─lift:n→ pick … ─(the last one)→ clear ⇢ rest ─board→ ride ⇢ shore ─again→ arrive
//                                 pick ─enough→ clear
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// Things may be lifted in any order. Whoever stops early has done enough: the people of the lake gather what is left.
import { THINGS } from './place.mjs'; export const COUNT = THINGS.length;
const NEXT = { approach: 'pick', clear: 'rest', ride: 'shore' }, LONG = { approach: 7, clear: 17, ride: 30 };
export const lengthOf = v => LONG[v.phase] ?? 0;
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase: 'arrive', t: 0, clock: 0, been, paused: false, reduced, lifted: Array(COUNT).fill(false), last: null });
export const isMoving = v => v.phase in NEXT;
export const allLifted = v => v.lifted.every(Boolean);
export const someLifted = v => v.lifted.some(Boolean);
// The next thing somebody reaches for who uses a button or the keyboard: the nearest one.
export const nextThing = v => { const n = v.lifted.indexOf(false); return n < 0 ? null : n; };
const go = (v, phase, more = {}) => { const n = { ...v, ...more, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
export function step(v, event) {
  if (event === 'again' || event === 'back') return createVisit({ reduced: v.reduced, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  const named = /^lift(?::(\d))?$/.exec(event);
  if (named) { const n = named[1] === undefined ? nextThing(v) : +named[1]; if (v.phase !== 'pick' || n === null || !(n < COUNT) || v.lifted[n]) return v; const lifted = v.lifted.map((l, i) => l || i === n), w = { ...v, lifted, last: n, t: 0 }; return lifted.every(Boolean) ? go(w, 'clear') : w; }
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'enough': return v.phase === 'pick' && someLifted(v) ? go(v, 'clear') : v;
    case 'board': return v.phase === 'rest' ? go(v, 'ride') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt }; return isMoving(v) && n.t >= lengthOf(v) ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind. Not what was lifted, and not how much.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'lake', activity: 'clear-water', version: 1, date: day };
}
