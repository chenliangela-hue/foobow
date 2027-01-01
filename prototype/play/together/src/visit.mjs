// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ hold ─light→ kindling ⇢ lit ─set→ sailing ⇢ together ─leave→ fading ⇢ shore ─again→ hold
//                                                                            └ sit / rise: close to the water, or high above it
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like. Nothing is counted for them.
const NEXT = { approach: 'hold', kindling: 'lit', sailing: 'together', fading: 'shore' }, LONG = { approach: 4.8, kindling: 4.2, sailing: 14, fading: 11 };
export const lengthOf = v => LONG[v.phase] ?? 0, isMoving = v => v.phase in NEXT;
export const createVisit = ({ reduced = false } = {}) => ({ phase: 'arrive', view: 'high', t: 0, clock: 0, paused: false, reduced });
const go = (v, phase) => { const n = { ...v, phase, t: 0 }; if (phase !== 'together' && phase !== 'fading') n.view = 'high'; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
export function step(v, event) {
  if (event === 'back') return createVisit({ reduced: v.reduced });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v; const at = p => v.phase === p;
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return at('arrive') ? go(v, 'approach') : v;
    case 'light': return at('hold') ? go(v, 'kindling') : v;
    case 'set': return at('lit') ? go(v, 'sailing') : v;
    case 'sit': return at('together') && v.view !== 'low' ? { ...v, view: 'low' } : v;
    case 'rise': return at('together') && v.view !== 'high' ? { ...v, view: 'high' } : v;
    case 'leave': return at('together') ? go(v, 'fading') : v;
    case 'again': return at('shore') ? go(v, 'hold') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt }; return isMoving(v) && n.t >= lengthOf(v) ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind: that it was, and on which day. Not how long, and not with how many.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'lake-of-lamps', activity: 'practise-together', version: 1, date: day };
}
