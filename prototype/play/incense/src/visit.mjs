// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ choose ─take→ kindle ⇢ play ─(the clouds have gathered)→ rest ─rise→ rise ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// The smoke shows how still the hand is. While nothing stirs it the clouds gather by themselves; a stirring hand only makes them
// wait, it never takes anything back. A breath makes the ember glow and lends a little more smoke. Nothing is counted.
import { INCENSE } from './place.mjs';
export const DURATION = { approach: 3.6, kindle: 9.0, rise: 9.0 };
const NEXT = { approach: 'choose', kindle: 'play', rise: 'shore' };
export const GIFT = .12, FADE = 3.2, GATHER = 44, SETTLE = 1.5; // clouds in one breath, seconds over which it is given, seconds they need by themselves, seconds until a stirred air is quiet
export function createVisit({ reduced = false, incense = 0, been = false } = {}) { return { phase: 'arrive', t: 0, clock: 0, incense: INCENSE[incense] ? incense : 0, been, breaths: 0, owed: 0, stir: 0, sea: 0, paused: false, reduced }; }
export const isMoving = v => v.phase in DURATION;
const go = (v, phase) => { const n = { ...v, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
const gathered = v => v.phase === 'play' && v.sea >= .995 ? { ...v, sea: 1, owed: 0, phase: 'rest', t: 0 } : v;

export function step(v, event, detail) {
  if (event === 'again' || event === 'back') return createVisit({ reduced: v.reduced, incense: v.incense, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  if (event === 'skip') return isMoving(v) ? go(v, NEXT[v.phase]) : v;
  const seated = v.phase === 'play' || v.phase === 'rest';
  switch (event) {
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'look': return v.phase === 'choose' && INCENSE[detail] && detail !== v.incense ? { ...v, incense: detail } : v;
    case 'take': return v.phase === 'choose' ? go(INCENSE[detail] ? { ...v, incense: detail } : v, 'kindle') : v;
    case 'stir': return seated && !v.reduced ? { ...v, stir: 1 } : v;
    case 'breathe': if (!seated) return v; { const n = { ...v, breaths: v.breaths + 1 }; if (v.phase === 'rest') return n; return v.reduced ? gathered({ ...n, sea: Math.min(1, v.sea + .25) }) : { ...n, owed: GIFT }; }
    case 'rise': return v.phase === 'rest' ? go(v, 'rise') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  let { owed, sea } = v; if (owed > 0) { const g = Math.min(owed, GIFT / FADE * dt); owed = owed - g < 1e-9 ? 0 : owed - g; sea += g; }
  if (v.phase === 'play' && !v.reduced) sea += dt / GATHER * (1 - Math.min(1, v.stir * 1.5));
  const n = { ...v, t: v.t + dt, clock: v.clock + dt, owed, stir: Math.max(0, v.stir - dt / SETTLE), sea: Math.min(1, sea) };
  return isMoving(v) && n.t >= DURATION[v.phase] ? go(n, NEXT[v.phase]) : gathered(n);
}
// The only thing a visit leaves behind.
export function keepsake(incense, date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'quiet', activity: 'incense', version: 1, date: day, incense };
}
