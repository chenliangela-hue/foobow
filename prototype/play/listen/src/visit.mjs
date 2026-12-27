// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ listen ─hear:n→ listen … ─(the last one)→ dawn ⇢ rest ─sit→ settle ⇢ shore ─again→ arrive
//                                 listen ─enough→ dawn
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// The sounds may be heard in any order. Whoever has heard one has heard enough: the morning comes all the same.
import { SOUNDS } from './place.mjs'; export const COUNT = SOUNDS.length;
const NEXT = { approach: 'listen', dawn: 'rest', settle: 'shore' }, LONG = { approach: 7.5, dawn: 17, settle: 24 };
export const lengthOf = v => LONG[v.phase] ?? 0;
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase: 'arrive', t: 0, clock: 0, been, paused: false, reduced, heard: Array(COUNT).fill(false), last: null });
export const isMoving = v => v.phase in NEXT;
export const allHeard = v => v.heard.every(Boolean);
export const someHeard = v => v.heard.some(Boolean);
// The next sound for somebody who uses a button or the keyboard: from left to right, as they are listed.
export const nextSound = v => { const n = v.heard.indexOf(false); return n < 0 ? null : n; };
const go = (v, phase, more = {}) => { const n = { ...v, ...more, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
export function step(v, event) {
  if (event === 'again' || event === 'back') return createVisit({ reduced: v.reduced, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  const named = /^hear(?::(\d))?$/.exec(event);
  if (named) { const n = named[1] === undefined ? nextSound(v) : +named[1]; if (v.phase !== 'listen' || n === null || !(n < COUNT) || v.heard[n]) return v; return { ...v, heard: v.heard.map((h, i) => h || i === n), last: n, t: 0 }; }
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'enough': case 'wait': return v.phase === 'listen' && someHeard(v) ? go(v, 'dawn') : v;
    case 'sit': return v.phase === 'rest' ? go(v, 'settle') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt }; return isMoving(v) && n.t >= lengthOf(v) ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind. Not what was heard, and not how much.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'lake', activity: 'listen-to-water', version: 1, date: day };
}
