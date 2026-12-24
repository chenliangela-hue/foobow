// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ play ─(the tide has reached the boat)→ rest ─board→ board ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// The sea breathes with the visitor. While they press, the air comes in and the sea draws back; when they let go it returns, and
// brings the tide up a little. A short touch is one whole breath by itself. Whoever does nothing sees the sea breathe on its own,
// at the pace the visitor last showed it. Nobody is told how long a breath should be or asked to hold it. Nothing is counted.
export const DURATION = { approach: 4.2, board: 13.0 };
const NEXT = { approach: 'play', board: 'shore' };
export const GIFT = .15, ALONE = .11, TAP = .32, WAIT = 2.6, PACE = 4.0, OUT = 1.35;   // tide in one breath, in one breath of the sea alone, what counts as a short touch, how long the sea waits before it breathes alone, one breath in, how much slower one breath out is
const QUICK = 2.4, SLOW = 7.5, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export function createVisit({ reduced = false, been = false } = {}) { return { phase: 'arrive', t: 0, clock: 0, been, air: 0, way: 'none', held: 0, idle: 0, own: false, pace: PACE, breaths: 0, tide: 0, paused: false, reduced }; }
export const isMoving = v => v.phase in DURATION;
export const seated = v => v.phase === 'play' || v.phase === 'rest' || v.phase === 'shore';
const go = (v, phase) => { const n = { ...v, phase, t: 0, ...(phase === 'board' ? { way: v.air > 0 ? 'out' : 'none', held: 0 } : {}) }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
const reached = v => v.phase === 'play' && v.tide >= .995 ? { ...v, tide: 1, phase: 'rest', t: 0 } : v;

export function step(v, event) {
  if (event === 'again' || event === 'back') return createVisit({ reduced: v.reduced, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true, ...(v.way === 'in' ? { way: 'out', held: 0 } : {}) };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'in': // the visitor begins to breathe in
      if (!seated(v) || v.way === 'in' && !v.own) return v;
      if (v.reduced) return reached({ ...v, breaths: v.breaths + 1, tide: v.phase === 'play' ? Math.min(1, v.tide + .25) : v.tide });
      return { ...v, way: 'in', own: false, held: 0, idle: 0 };
    case 'out': { // and lets go. A short touch lets the breath finish by itself
      if (v.way !== 'in' || v.own) return v; if (v.held < TAP) return { ...v, own: true };
      return { ...v, way: 'out', idle: 0, pace: v.held > 1.2 ? v.pace + (clamp(v.held, QUICK, SLOW) - v.pace) * .5 : v.pace };
    }
    case 'board': return v.phase === 'rest' ? go(v, 'board') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  let { air, way, held, idle, own, breaths, tide } = v;
  if (!v.reduced) {
    if (way === 'in') { held += dt; air = Math.min(1, air + dt / v.pace); if (own && air >= 1) way = 'out'; }
    else if (way === 'out') { const was = air; air = Math.max(0, air - dt / (v.pace * OUT)); if (v.phase === 'play') tide += (was - air) * (own ? ALONE : GIFT); if (air === 0) { way = 'none'; own = false; idle = 0; breaths++; } }
    else if (seated(v)) { idle += dt; if (idle > (breaths ? WAIT * .55 : WAIT * 1.6)) { way = 'in'; own = true; held = 0; } }
  }
  const n = { ...v, t: v.t + dt, clock: v.clock + dt, air, way, held, idle, own, breaths, tide: Math.min(1, tide) };
  return isMoving(v) && n.t >= DURATION[v.phase] ? go(n, NEXT[v.phase]) : reached(n);
}
// The only thing a visit leaves behind. How somebody breathes is their own: it is never kept.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'quiet', activity: 'breath', version: 1, date: day };
}
