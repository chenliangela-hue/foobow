// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ cross ─stroke(side)→ cross … (the far bank is near) ⇢ land ⇢ ashore ─leave→ settle ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// The river carries the boat a little by itself, so nobody is ever stuck, and no stroke is ever wrong: a hurried one only does less.
const NEXT = { land: 'ashore', settle: 'shore' }, LONG = { land: 9, settle: 12 };
export const DRAG = .62, DRIFT = .0022, PUSH = .052; // how fast the boat loses its way, how far the river carries it in a second, what one calm stroke gives
export const CALM = 1.5;                             // seconds between two strokes that do all they can
export const SAYS = [.14, .40, .66];                 // where on the river she says something
export const lengthOf = v => LONG[v.phase] ?? 0;
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase: 'arrive', t: 0, clock: 0, been, paused: false, reduced, way: 0, speed: 0, strokes: 0, side: 0, since: 9, force: 0 });
export const isMoving = v => v.phase in NEXT;
// How many of her sentences have been said.
export const said = v => SAYS.filter(s => v.way >= s).length;
const go = (v, phase) => { const n = { ...v, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
const arrived = v => v.phase === 'cross' && v.way >= 1 ? go({ ...v, way: 1, speed: 0 }, 'land') : v;
export const strength = since => .3 + .7 * Math.max(0, Math.min(1, (since - .25) / (CALM - .25)));
export function step(v, event, side) {
  if (event === 'again' || event === 'home') return createVisit({ reduced: v.reduced, been: v.been });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'cross') : v;
    case 'stroke': {
      if (v.phase !== 'cross') return v;
      const to = side === -1 || side === 1 ? side : v.side > 0 ? -1 : 1, force = strength(v.since), n = { ...v, side: to, strokes: v.strokes + 1, since: 0, force };
      // without motion every stroke simply shows the next stretch of the river
      return v.reduced ? arrived({ ...n, way: Math.min(1, v.way + .2001) }) : { ...n, speed: v.speed + PUSH * force };
    }
    case 'leave': return v.phase === 'ashore' ? go(v, 'settle') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt, since: v.since + dt };
  if (v.phase === 'cross' && !v.reduced) { const keep = Math.exp(-DRAG * dt); n.way = Math.min(1, v.way + v.speed * (1 - keep) / DRAG + DRIFT * dt); n.speed = v.speed * keep; return arrived(n); }
  return isMoving(v) && n.t >= lengthOf(v) ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind: no sentence, no count, and not how long it took.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'river', activity: 'old-ferry', version: 1, date: day };
}
