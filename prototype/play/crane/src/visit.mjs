// Pure rules. Negative fold times mark a corner closing (-1) or opening (-2).
// This keeps the whole visit in the agreed state, with no hidden clock or hand.
export const FOLDS = Object.freeze(['first', 'second', 'last']);
export const lengthOf = v => v.phase === 'fold' && v.folded === 3 ? 1.4 : ({ wake:7, settle:13 })[v.phase] ?? 0;
export const isMoving = v => lengthOf(v) > 0;
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase:'arrive', t:0, clock:0, been, paused:false, reduced, folded:0, pull:0, held:false, hand:{ x:0, y:0 }, turn:0 });
const go = (v, phase) => ({ ...v, phase, t:0, held:false, turn:0 });
const next = v => go(v, ({ fold:'wake', wake:'fly', settle:'shore' })[v.phase]);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = x => x * x * (3 - 2 * x);
const unsmooth = x => .5 - Math.sin(Math.asin(1 - 2 * clamp(x)) / 3);
function finish(v) {
  const n = { ...v, folded:v.folded + 1, pull:0, held:false, t:0 };
  return n.reduced && n.folded === 3 ? go(n, 'wake') : n;
}
function release(v) {
  if (!v.held) return v;
  if (v.reduced) return v.pull > .45 ? finish(v) : { ...v, held:false, pull:0, t:0 };
  return { ...v, held:false, t:v.pull > .45 ? -1 : v.pull > 0 ? -2 : 0 };
}
export function step(v, event) {
  if (event === 'again' || event === 'home') return createVisit({ reduced:v.reduced, been:v.been });
  if (event === 'pause') return v.paused ? v : { ...release(v), paused:true };
  if (event === 'resume') return v.paused ? { ...v, paused:false } : v;
  if (event === 'drop') return release(v);
  if (v.paused) return v;
  if (Array.isArray(event)) {
    const [kind, x, y] = event;
    if (kind === 'pull') return v.phase === 'fold' && v.held && Number.isFinite(x) ? { ...v, pull:clamp(x) } : v;
    if (v.phase !== 'fly' || !['move','lean'].includes(kind) || !Number.isFinite(x) || !Number.isFinite(y)) return v;
    const hand = kind === 'move' ? { x:clamp(x,-1,1), y:clamp(y,-1,1) } : { x:clamp(v.hand.x + x * .25,-1,1), y:clamp(v.hand.y + y * .25,-1,1) };
    return { ...v, hand };
  }
  switch (event) {
    case 'enter': return v.phase === 'arrive' ? go(v, 'fold') : v;
    case 'take': return v.phase === 'fold' && v.folded < 3 && !v.held ? { ...v, held:true, t:0 } : v;
    case 'place': return v.phase !== 'fold' || v.folded >= 3 || v.t === -1 ? v : v.reduced ? finish(v) : { ...v, held:false, t:-1 };
    case 'undo': return v.phase === 'fold' && v.folded > 0 && v.folded < 3 && !v.held ? { ...v, folded:v.folded - 1, pull:v.reduced ? 0 : 1, t:v.reduced ? 0 : -2 } : v;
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
  if (v.phase === 'fold' && v.folded < 3 && !v.held && v.t < 0) {
    if (v.reduced) return { ...n, t:v.t };
    const closing = v.t === -1, u = clamp(unsmooth(v.pull) + (closing ? dt : -dt) / .9);
    n.t = v.t; n.pull = smooth(u);
    if (closing && u >= 1 - 1e-10) return finish(n);
    if (!closing && u <= 1e-10) { n.pull = 0; n.t = 0; }
    return n;
  }
  return !v.reduced && isMoving(v) && n.t >= lengthOf(v) - 1e-10 ? next(n) : n;
}
// Only the local day is kept, never a hand, a flight or the imagined room.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  return { place:'river', activity:'paper-crane', version:1, date:day };
}
