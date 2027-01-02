// The visit: pure rules. Each cup waits for a hand or a quiet invitation to pour.
// arrive → pour ⇢ tell → pour ⇢ tell → pour ⇢ tell → rest → settle ⇢ shore
export const FULL = .7;
const LONG = { tell: 13, settle: 12 };
export const lengthOf = v => LONG[v.phase] ?? 0;
export const isMoving = v => v.phase in LONG;
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase:'arrive', t:0, clock:0, been, paused:false, reduced, cup:0, level:0, pouring:false, calm:false });
const go = (v, phase) => ({ ...v, phase, t:0, pouring:false, calm:false });
const next = v => v.phase === 'settle' ? go(v, 'shore') : v.cup === 2 ? go(v, 'rest') : go({ ...v, cup:v.cup + 1, level:0 }, 'pour');
export function step(v, event) {
  if (event === 'again' || event === 'home') return createVisit({ reduced:v.reduced, been:v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused:true, pouring:v.calm && v.pouring };
  if (event === 'resume') return v.paused ? { ...v, paused:false } : v;
  if (event === 'let') return v.pouring ? { ...v, pouring:false, calm:false } : v;
  if (v.paused) return v;
  switch (event) {
    case 'enter': return v.phase === 'arrive' ? go(v, 'pour') : v;
    case 'skip': case 'next': return isMoving(v) ? next(v) : v;
    case 'hold': case 'pour': {
      if (v.phase !== 'pour') return v;
      if (v.reduced) return go({ ...v, level:FULL }, 'tell');
      if (v.pouring && v.calm === (event === 'pour')) return v;
      return { ...v, t:v.pouring ? v.t : 0, pouring:true, calm:event === 'pour' };
    }
    case 'leave': return v.phase === 'rest' ? go(v, 'settle') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v;
  dt = Math.min(dt, .1); const n = { ...v, t:v.t + dt, clock:v.clock + dt };
  if (v.phase === 'pour' && v.pouring && !v.reduced) {
    const runs = Math.max(0, n.t - .55) - Math.max(0, v.t - .55);
    n.level = Math.min(FULL, v.level + runs * FULL / 4.2);
    return n.level >= FULL - 1e-10 ? go({ ...n, level:FULL }, 'tell') : n;
  }
  return !v.reduced && isMoving(v) && n.t >= lengthOf(v) - 1e-10 ? next(n) : n;
}
// Only the day is kept. Nothing about the way the tea was poured.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  return { place:'street', activity:'pot-of-tea', version:1, date:day };
}
