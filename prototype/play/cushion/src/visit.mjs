// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ choose ─sit→ sit ⇢ breathe ─(the doors are open)→ rest ─rise→ rise ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// A breath: `in` fills the lungs while it lasts, `out` lets go. What leaves the lungs pushes the doors. There is no
// right length, nothing is counted, and whoever would rather not breathe on purpose can leave the doors to the wind.
import { SEATS } from './hall.mjs';
export const DURATION = { approach: 3.4, sit: 4.8, rise: 7.5 };
const NEXT = { approach: 'choose', sit: 'breathe', rise: 'shore' };
export const IN = 3.6, OUT = 4.6, PUSH = .36, WIND = 14;  // seconds to fill, seconds to empty, what one full breath opens, seconds the wind needs
export function createVisit({ reduced = false, seat = 1, been = false } = {}) { return { phase: 'arrive', t: 0, clock: 0, seat: SEATS[seat] ? seat : 1, been, lungs: 0, breath: null, own: false, wind: false, open: 0, bell: 0, day: 0, paused: false, reduced }; }
export const isMoving = v => v.phase in DURATION;
const go = (v, phase, extra) => { const n = { ...v, breath: null, own: false, ...extra, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
const opened = v => v.phase === 'breathe' && v.open >= .995 ? { ...v, open: 1, phase: 'rest', t: 0, wind: false } : v;
export const dayFor = v => ({ arrive: .06, approach: .10, choose: .14, sit: .18, breathe: .20 + .70 * v.open, rest: .94, rise: 1, shore: 1 })[v.phase];

export function step(v, event, detail) {
  if (event === 'again' || event === 'back') return createVisit({ reduced: v.reduced, seat: v.seat, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true, breath: v.breath && 'out' };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  if (event === 'skip') return isMoving(v) ? go(v, NEXT[v.phase]) : v;
  const here = v.phase === 'breathe' || v.phase === 'rest';
  switch (event) {
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'seat': return v.phase === 'choose' && SEATS[detail] && detail !== v.seat ? { ...v, seat: detail } : v;
    case 'sit': return v.phase === 'choose' ? go(v, 'sit', SEATS[detail] ? { seat: detail } : null) : v;
    // `in`: the visitor holds. `breathe`: one whole breath by itself
    case 'in': return here && !v.reduced ? { ...v, breath: 'in', own: true } : v;
    case 'out': return here && v.breath === 'in' && v.own ? { ...v, breath: v.lungs > 0 ? 'out' : null, own: false } : v;
    case 'breathe': if (!here) return v; if (v.reduced) return opened({ ...v, open: Math.min(1, v.open + PUSH) }); return v.breath === 'in' ? v : { ...v, breath: 'in', own: false };
    case 'wind': return v.phase !== 'breathe' ? v : v.reduced ? opened({ ...v, open: 1 }) : { ...v, wind: !v.wind };
    case 'bell': return here ? { ...v, bell: v.bell + 1 } : v;
    case 'rise': return v.phase === 'rest' ? go(v, 'rise') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  let { lungs, breath, open, own } = v;
  if (breath === 'in') { lungs = Math.min(1, lungs + dt / IN); if (lungs >= 1 && !own) breath = 'out'; }
  else if (breath === 'out') { const was = lungs; lungs = Math.max(0, lungs - dt / OUT); if (v.phase === 'breathe') open += (was - lungs) * PUSH; if (lungs <= 0) breath = null; }
  if (v.wind) open += dt / WIND; open = Math.min(1, open);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt, lungs, breath, open, own }, want = dayFor(n); n.day = v.reduced ? want : v.day + (want - v.day) * (1 - Math.exp(-dt * .7));
  return isMoving(v) && n.t >= DURATION[v.phase] ? go(n, NEXT[v.phase]) : opened(n);
}
// The only thing a visit leaves behind.
export function keepsake(seat, date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'temple', activity: 'sit-awhile', version: 1, date: day, seat };
}
