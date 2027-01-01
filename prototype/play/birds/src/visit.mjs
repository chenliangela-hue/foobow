// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ feed ─scatter→ feed … ─back→ hush ⇢ rest ─leave→ settle ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// Birds come only when the visitor has stepped back. One handful is enough for that, and five are the most: a little at a time is what birds need.
export const MOST = 5;
const NEXT = { approach: 'feed', hush: 'rest', settle: 'shore' }, LONG = { approach: 6, hush: 30, settle: 15 };
export const lengthOf = v => LONG[v.phase] ?? 0;
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase: 'arrive', t: 0, clock: 0, been, paused: false, reduced, handfuls: 0 });
export const isMoving = v => v.phase in NEXT;
const go = (v, phase) => { const n = { ...v, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
export function step(v, event) {
  if (event === 'again' || event === 'home') return createVisit({ reduced: v.reduced, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'scatter': return v.phase === 'feed' && v.handfuls < MOST ? { ...v, handfuls: v.handfuls + 1, t: 0 } : v;
    case 'back': return v.phase === 'feed' && v.handfuls > 0 ? go(v, 'hush') : v;
    case 'leave': return v.phase === 'rest' ? go(v, 'settle') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt }; return isMoving(v) && n.t >= lengthOf(v) ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind. Not how much was given, and not how long it took.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'lake', activity: 'winter-birds', version: 1, date: day };
}
