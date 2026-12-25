// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ play ─(warm) letgo→ rise ⇢ rest ─up→ drift ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// Warm air fills the lantern while somebody holds it, or by itself once a button has lit it. What is warm stays warm: letting go
// too early costs nothing. Only a full lantern leaves, and it never leaves before the hand opens.
export const DURATION = { approach: 5.0, rise: 16.0, drift: 18.0 }, FILL = 7.5;
// How fast the night of the many lanterns goes by. It only begins when the first one has left.
export const PACE = { rise: 1, rest: 1, drift: 2.2, shore: 1 };
const NEXT = { approach: 'play', rise: 'rest', drift: 'shore' };
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase: 'arrive', t: 0, clock: 0, been, paused: false, reduced, warm: 0, hand: false, alone: false, sky: 0, more: 0 });
export const isMoving = v => v.phase in DURATION;
export const full = v => v.warm >= 1;
// A passage that is skipped still lets its time go by for the lanterns in the sky.
const go = (v, phase) => { const left = isMoving(v) ? Math.max(0, DURATION[v.phase] - v.t) * (PACE[v.phase] || 0) : 0, n = { ...v, phase, t: 0, hand: false, alone: false, sky: v.sky + left }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };

export function step(v, event) {
  if (event === 'again' || event === 'back') return createVisit(v);
  if (event === 'pause') return v.paused ? v : { ...v, hand: false, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'light': return v.phase !== 'play' || full(v) || v.alone ? v : v.reduced ? { ...v, warm: 1 } : { ...v, alone: true };
    case 'hold': return v.phase === 'play' && !v.hand ? { ...v, hand: true, warm: v.reduced ? 1 : v.warm } : v;
    case 'open': return !v.hand ? v : full(v) ? go(v, 'rise') : { ...v, hand: false };      // the hand opens
    case 'drop': return v.hand ? { ...v, hand: false } : v;                                 // the hand was called away: nothing leaves by accident
    case 'letgo': return v.phase === 'play' && full(v) ? go(v, 'rise') : v;
    case 'more': return v.phase === 'rest' ? { ...v, more: v.more + 1 } : v;
    case 'up': return v.phase === 'rest' ? go(v, 'drift') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const warm = v.phase === 'play' && (v.hand || v.alone) ? Math.min(1, v.warm + dt / FILL) : v.warm;
  const n = { ...v, t: v.t + dt, clock: v.clock + dt, warm, alone: v.alone && warm < 1, sky: v.reduced ? v.sky : v.sky + dt * (PACE[v.phase] || 0) };
  return isMoving(v) && n.t >= DURATION[v.phase] ? go({ ...n, t: DURATION[v.phase] }, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'quiet', activity: 'lantern', version: 1, date: day };
}
