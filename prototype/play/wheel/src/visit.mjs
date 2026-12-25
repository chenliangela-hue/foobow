// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ play ─(the light has come down to the clouds)→ rest ─wait→ dawn ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// The wheel is heavy and turns one way only: with the sun, as people have always turned it. A hand, a button or the wind may move it,
// and all three count the same. The light follows the turning, comes down the mountain step by step, and never goes back up.
export const DURATION = { approach: 5.0, dawn: 16.0 }, TAU = Math.PI * 2, FULL = TAU * 4.6, FASTEST = 4.4, PUSH = 2.3, GUST = 9;
const NEXT = { approach: 'play', dawn: 'shore' }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const createVisit = ({ reduced = false, been = false } = {}) => ({ phase: 'arrive', t: 0, clock: 0, been, paused: false, reduced, angle: 0, spin: 0, turned: 0, light: 0, hand: false, pull: 0, against: 0, gust: 0 });
export const isMoving = v => v.phase in DURATION;
export const open = v => v.phase === 'play' || v.phase === 'rest';
// friction of a well greased axle: it slows for a long time and then stops without a jerk
const slow = (w, dt) => Math.max(0, w - (.10 + .26 * w) * dt);
const go = (v, phase) => { const n = { ...v, phase, t: 0, hand: false, pull: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
const come = v => v.phase === 'play' && v.light >= 1 ? { ...v, light: 1, phase: 'rest', t: 0 } : v;
const stride = (v, a) => come({ ...v, angle: v.angle + a, turned: v.turned + a, light: Math.min(1, Math.max(v.light, (v.turned + a) / (TAU * 4))) }); // without motion: one whole turn at a time

export function step(v, event) {
  const [name, a] = [event].flat();
  if (name === 'again' || name === 'back') return createVisit(v);
  if (name === 'pause') return v.paused ? v : { ...v, hand: false, pull: 0, paused: true };
  if (name === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  switch (name) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return v.phase === 'arrive' ? go(v, 'approach') : v;
    case 'push': return !open(v) ? v : v.reduced ? stride(v, TAU) : { ...v, spin: Math.min(FASTEST, v.spin + PUSH), against: 0 };
    case 'wind': return !open(v) ? v : v.reduced ? stride(v, TAU) : { ...v, gust: GUST, against: 0 };
    case 'hold': return open(v) && !v.hand ? { ...v, hand: true, pull: 0, against: 0 } : v;
    case 'drag': { // ['drag', how far the hand went, in radians of the wheel. Below 0: the wrong way, and the wheel only leans a little
      if (!v.hand || !Number.isFinite(a)) return v; const on = Math.max(0, a), n = { ...v, pull: v.pull + on, against: clamp(v.against + (a < 0 ? -a : -on * 2), 0, .5) };
      return v.reduced ? stride({ ...n, pull: 0 }, on) : n; }
    case 'release': return v.hand ? { ...v, hand: false, pull: 0, against: 0 } : v;
    case 'wait': return v.phase === 'rest' && !v.hand ? go(v, 'dawn') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  let { spin, angle, pull, gust, light, turned } = v; const wind = Math.sin(Math.PI * clamp((GUST - gust) / GUST, 0, 1)) ** .7 * (gust > 0);
  if (v.hand) { const far = Math.min(pull, FASTEST * 1.3 * dt); pull -= far; pull *= .8; spin += (far / dt - spin) * (1 - Math.exp(-dt * 14)); angle += far; turned += far; }
  else { spin = slow(spin, dt); const breeze = !v.reduced && (v.phase === 'dawn' || v.phase === 'shore') ? .62 : 0, want = Math.max(1.75 * wind, breeze); if (spin < want) spin += (want - spin) * (1 - Math.exp(-dt * 1.1)); spin = Math.min(spin, FASTEST); if (!v.reduced) { angle += spin * dt; if (open(v)) turned += spin * dt; } }
  // the light is never in a hurry, however fast somebody turns
  const goal = clamp(turned / FULL, 0, 1); if (!v.reduced && goal > light) light = Math.min(goal, light + dt * Math.min(.085, .02 + (goal - light) * .5));
  const n = { ...v, t: v.t + dt, clock: v.clock + dt, spin, angle, pull, turned, gust: Math.max(0, gust - dt), light }; return isMoving(v) && n.t >= DURATION[v.phase] ? go(n, NEXT[v.phase]) : come(n);
}
// The only thing a visit leaves behind.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'quiet', activity: 'wheel', version: 1, date: day };
}
