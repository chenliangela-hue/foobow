// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ door ─light→ bloom ⇢ choose ─next / door:n→ walk ⇢ door …
//                                                  choose ─whole→ stroll ⇢ rest ─leave→ home ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// A lamp that is lit stays lit. Nobody has to light all five: whatever is left, the neighbours light at the end.
import { DOORS, doorway } from './place.mjs'; export { DOORS };
const NEXT = { approach: 'door', walk: 'door', bloom: 'choose', stroll: 'rest', home: 'shore' };
const steps = (a, b) => Math.abs(doorway(a).s - doorway(b).s);
export const lengthOf = v => ({ approach: 9, bloom: v.door ? 14 : 22, walk: 5 + .55 * steps(v.from, v.door), stroll: 6 + .62 * doorway(v.door).s, home: 9 })[v.phase] ?? 0;
const isDoor = n => Number.isInteger(n) && n >= 0 && n < DOORS;
export const createVisit = ({ reduced = false, been = false, door } = {}) => ({ phase: isDoor(door) ? 'choose' : 'arrive', t: 0, clock: 0, left: 0, been, paused: false, reduced, door: isDoor(door) ? door : 0, from: 0, lit: Array.from({ length: DOORS }, (_, i) => i === door) });
export const isMoving = v => v.phase in NEXT;
export const allLit = v => v.lit.every(Boolean);
// The next door on the way whose lamp is still out.
export function nextDoor(v) { for (let k = 1; k < DOORS; k++) { const n = (v.door + k) % DOORS; if (!v.lit[n]) return n; } return null; }
// left: how long the visitor stood in the state before, so that the eye can start from where it was
const go = (v, phase, more = {}) => { const n = { ...v, ...more, phase: phase === 'door' && v.lit[v.door] ? 'choose' : phase, t: 0, left: v.t }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
const walk = (v, to) => to === null || to === v.door ? v : go(v, 'walk', { from: v.door, door: to });

export function step(v, event) {
  if (event === 'again' || event === 'back') return createVisit({ reduced: v.reduced, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  const here = v.phase === 'door' || v.phase === 'choose', named = /^door:(\d)$/.exec(event);
  if (named) return here && isDoor(+named[1]) ? walk(v, +named[1]) : v;
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'light': return v.phase === 'door' ? go(v, 'bloom', { lit: v.lit.map((l, i) => l || i === v.door) }) : v;
    case 'next': return here ? walk(v, nextDoor(v)) : v;
    case 'whole': return v.phase === 'choose' ? go(v, 'stroll') : v;
    case 'leave': return v.phase === 'rest' ? go(v, 'home') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt }; return isMoving(v) && n.t >= lengthOf(v) ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind. Not which doors, not how many, not which deed.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'street', activity: 'five-lamps', version: 1, date: day };
}
