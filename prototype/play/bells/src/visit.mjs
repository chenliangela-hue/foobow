// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ hang ─turn(bell)→ hang … (every plate faces the wind) ⇢ wind ⇢ rest ─leave→ settle ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// A plate turns one notch at a time and stays once it faces the wind, so no touch is ever wrong.
export const BELLS = 3, START = [2, 1, 3];
const NEXT = { approach: 'hang', wind: 'rest', settle: 'shore' }, LONG = { approach: 6, wind: 26, settle: 14 };
export const lengthOf = v => LONG[v.phase] ?? 0;
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase: 'arrive', t: 0, clock: 0, been, paused: false, reduced, turns: [...START], last: null });
export const isMoving = v => v.phase in NEXT;
export const facing = (v, bell) => v.turns[bell] === 0;
export const ready = v => v.turns.filter(n => n === 0).length;
const go = (v, phase) => { const n = { ...v, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
export function step(v, event, bell) {
  if (event === 'again' || event === 'home') return createVisit({ reduced: v.reduced, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'turn': {
      if (v.phase !== 'hang' || !(v.turns[bell] > 0)) return v;
      const n = { ...v, t: 0, last: bell, turns: v.turns.map((k, i) => i === bell ? k - 1 : k) };
      return ready(n) === BELLS ? go(n, 'wind') : n;
    }
    case 'leave': return v.phase === 'rest' ? go(v, 'settle') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt }; return isMoving(v) && n.t >= lengthOf(v) ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind: no sentence, no count, and not how long it took.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'temple', activity: 'anonymous-blessing', version: 1, date: day };
}
