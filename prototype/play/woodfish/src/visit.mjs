// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ choose ─take→ near ⇢ play ─(the rain has stopped)→ rest ─rise→ rise ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// A knock clears nothing by itself. What calms the rain is the quiet after it: each knock lends the room a little calm,
// and it is given while the sound fades. Knocking faster gives no more. Nothing is counted and there is no right rhythm.
import { FISH } from './place.mjs';
export const DURATION = { approach: 3.4, near: 3.6, rise: 7.0 };
const NEXT = { approach: 'choose', near: 'play', rise: 'shore' };
export const GIFT = .16, FADE = 3.4, LISTEN = 22;          // calm in one knock, seconds over which it is given, seconds the rain needs by itself
export function createVisit({ reduced = false, fish = 1, been = false } = {}) { return { phase: 'arrive', t: 0, clock: 0, fish: FISH[fish] ? fish : 1, been, knocks: 0, owed: 0, calm: 0, listen: false, paused: false, reduced }; }
export const isMoving = v => v.phase in DURATION;
const go = (v, phase) => { const n = { ...v, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
const cleared = v => v.phase === 'play' && v.calm >= .995 ? { ...v, calm: 1, owed: 0, listen: false, phase: 'rest', t: 0 } : v;

export function step(v, event, detail) {
  if (event === 'again' || event === 'back') return createVisit({ reduced: v.reduced, fish: v.fish, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  if (event === 'skip') return isMoving(v) ? go(v, NEXT[v.phase]) : v;
  switch (event) {
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'look': return v.phase === 'choose' && FISH[detail] && detail !== v.fish ? { ...v, fish: detail } : v;
    case 'take': return v.phase === 'choose' ? go(FISH[detail] ? { ...v, fish: detail } : v, 'near') : v;
    case 'knock': if (v.phase !== 'play' && v.phase !== 'rest') return v; { const n = { ...v, knocks: v.knocks + 1 }; if (v.phase === 'rest') return n; return v.reduced ? cleared({ ...n, calm: Math.min(1, v.calm + GIFT * 1.3) }) : { ...n, owed: GIFT }; }
    case 'listen': return v.phase !== 'play' ? v : v.reduced ? cleared({ ...v, calm: 1 }) : { ...v, listen: !v.listen };
    case 'rise': return v.phase === 'rest' ? go(v, 'rise') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  let { owed, calm } = v; if (owed > 0) { const g = Math.min(owed, GIFT / FADE * dt); owed = owed - g < 1e-9 ? 0 : owed - g; calm += g; } if (v.listen) calm += dt / LISTEN;
  const n = { ...v, t: v.t + dt, clock: v.clock + dt, owed, calm: Math.min(1, calm) };
  return isMoving(v) && n.t >= DURATION[v.phase] ? go(n, NEXT[v.phase]) : cleared(n);
}
// The only thing a visit leaves behind.
export function keepsake(fish, date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'quiet', activity: 'wooden-fish', version: 1, date: day, fish };
}
