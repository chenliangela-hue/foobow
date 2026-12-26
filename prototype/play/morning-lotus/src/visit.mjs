// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ look ─(a drop reaches the lake)─ look ─follow→ follow ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor.
export const DURATION = { approach: 2.6, follow: 5.6 };
const NEXT = { approach: 'look', follow: 'shore' };

export function createVisit({ reduced = false } = {}) { return { phase: 'arrive', t: 0, clock: 0, stir: 'still', rings: 0, day: .38, paused: false, reduced }; }
export const isMoving = v => v.phase in DURATION;
const go = (v, phase, extra) => { const n = { ...v, ...extra, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
// How bright the morning wants to be. Every ring brings a little of it.
export const dayFor = v => v.phase === 'shore' || v.phase === 'follow' ? 1 : Math.min(.84, .46 + v.rings * .14);

export function step(v, event) {
  if (event === 'again') return createVisit(v);
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (event === 'back') return createVisit(v);
  if (v.paused) return v;
  if (event === 'skip') return isMoving(v) ? go(v, NEXT[v.phase]) : v;
  switch (v.phase + ' ' + event) {
    case 'arrive enter': return go(v, 'approach');
    case 'look touch': return { ...v, stir: 'rolling' };
    case 'look ring': return { ...v, stir: 'ringing', rings: v.rings + 1 };
    case 'look follow': return v.rings ? go(v, 'follow') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const want = dayFor(v), n = { ...v, t: v.t + dt, clock: v.clock + dt, day: v.reduced ? want : v.day + (want - v.day) * (1 - Math.exp(-dt * .55)) };
  return isMoving(v) && n.t >= DURATION[v.phase] ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'lake', activity: 'morning-lotus', version: 1, date: day };
}
