// The visit: pure rules. Each paper waits for a hand; flight has no end of its own.
export const PAPERS = Object.freeze(['blossom', 'cloud', 'fish']);
export const lengthOf = v => v.phase === 'mend' && v.mended === 3 ? 1.6 : ({ lift:7, settle:12 })[v.phase] ?? 0;
export const isMoving = v => lengthOf(v) > 0;
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase:'arrive', t:0, clock:0, been, paused:false, reduced, mended:0, held:false, hand:{ x:0, y:0 }, turn:0 });
const go = (v, phase) => ({ ...v, phase, t:0, held:false, turn:0 });
const next = v => go(v, ({ mend:'lift', lift:'fly', settle:'shore' })[v.phase]);
const clamp = x => Math.max(-1, Math.min(1, x));
export function step(v, event) {
  if (event === 'again' || event === 'home') return createVisit({ reduced:v.reduced, been:v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused:true, held:false };
  if (event === 'resume') return v.paused ? { ...v, paused:false } : v;
  if (event === 'drop') return v.held ? { ...v, held:false } : v;
  if (v.paused) return v;
  if (Array.isArray(event)) {
    const [kind, x, y] = event;
    if (!['mend','fly'].includes(v.phase) || !['move','lean'].includes(kind) || !Number.isFinite(x) || !Number.isFinite(y)) return v;
    const hand = kind === 'move' ? { x:clamp(x), y:clamp(y) } : { x:clamp(v.hand.x + x * .25), y:clamp(v.hand.y + y * .25) };
    return { ...v, hand };
  }
  switch (event) {
    case 'enter': return v.phase === 'arrive' ? go(v, 'mend') : v;
    case 'take': return v.phase === 'mend' && v.mended < 3 && !v.held ? { ...v, held:true } : v;
    case 'place': {
      if (v.phase !== 'mend' || v.mended >= 3) return v;
      const n = { ...v, mended:v.mended + 1, held:false, t:0 };
      return n.reduced && n.mended === 3 ? go(n, 'lift') : n;
    }
    case 'turn': return v.phase === 'fly' && !v.reduced ? { ...v, turn:6 } : v;
    case 'skip': case 'next': return isMoving(v) ? next(v) : v;
    case 'leave': return v.phase === 'fly' ? go(v, 'settle') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !Number.isFinite(dt) || dt <= 0) return v;
  dt = Math.min(dt, .1);
  const n = { ...v, t:v.t + dt, clock:v.clock + dt, turn:v.reduced ? 0 : Math.max(0, v.turn - dt) };
  if (n.turn < 1e-10) n.turn = 0;
  return !v.reduced && isMoving(v) && n.t >= lengthOf(v) - 1e-10 ? next(n) : n;
}
// Only the day is kept, never the hand or the length of a flight.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  return { place:'hill', activity:'mended-kite', version:1, date:day };
}
