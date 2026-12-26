// Everything that moves by itself: a thing on its way to the basket, the rings, the clearing water, the light, the boat, the birds. Numbers in, numbers out.
import { THINGS, BOAT, EYE, lane } from './place.mjs';
const { sin, cos, PI, hypot, max, min, exp, atan2, abs } = Math;
export const rise = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * x * (x * (x * 6 - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t, DONE = 99, HOVER = 1.7, FLIGHT = 1.7, APART = .8;
export const UP = .62;
const late = v => ['clear', 'rest', 'ride', 'shore'].includes(v.phase);
// ---------------------------------------------------------------- the way of the boat: out of the reeds, down the lane, onto the open lake
const WAY = [[BOAT.x, BOAT.z], [2.68, -4.2], [2.35, -6.6], ...[-10, -14, -19, -25, -31, -37, -43, -49, -54, -58.5].map(z => [lane(max(z, -58)) + (z < -58 ? (-58 - z) * .20 : 0), z]), [12.6, -64]];
// a pole moves a boat in long, soft curves: the way is walked in equal steps and smoothed until nothing in it is sudden
const TRACK = (() => {
  const raw = [], N = 240; for (let j = 0; j < (WAY.length - 1) * 40; j++) { const i = j / 40 | 0, f = j / 40 - i, [a, b] = [WAY[i], WAY[i + 1]]; raw.push([mix(a[0], b[0], f), mix(a[1], b[1], f)]); } raw.push(WAY[WAY.length - 1]);
  const far = [0]; for (let j = 1; j < raw.length; j++) far.push(far[j - 1] + hypot(raw[j][0] - raw[j - 1][0], raw[j][1] - raw[j - 1][1])); let k = 0;
  let line = Array.from({ length: N + 1 }, (_, n) => { const d = far[far.length - 1] * n / N; while (k < far.length - 2 && far[k + 1] < d) k++; const f = (d - far[k]) / (far[k + 1] - far[k]); return [mix(raw[k][0], raw[k + 1][0], f), mix(raw[k][1], raw[k + 1][1], f)]; });
  for (let r = 0; r < 160; r++) line = line.map((p, n) => n && n < N ? [0, 1].map(c => (line[n - 1][c] + 2 * p[c] + line[n + 1][c]) / 4) : p); return line;
})();
export function way(u) { const k = max(0, min(.99999, u)) * (TRACK.length - 1), i = k | 0; return [0, 1].map(c => mix(TRACK[i][c], TRACK[i + 1][c], k - i)); }
export function boatAt(v) {
  const s = v.phase === 'ride' ? v.t / 30 : v.phase === 'shore' ? 1 : 0, e = mix(rise(0, 1, s), s * s * (3 - 2 * s), .85) * .92 + (v.phase === 'shore' ? .03 * (1 - exp(-v.t * .02)) : 0), p = way(e), a = max(0, e - .035), b = min(1, e + .035), o = way(a), q = way(b), head = atan2(-(q[1] - o[1]), q[0] - o[0]);
  return [p[0], 0, p[1], mix(BOAT.turn, head, rise(.01, .34, s)), s ? .012 * sin(v.t * .8) : 0, s ? .02 * sin(v.t * .55) : 0, head];   // the last: where it is going, whatever the bow says
}
export const inBoat = (b, [x, y, z]) => [b[0] + x * cos(b[3]) + z * sin(b[3]), b[1] + y, b[2] - x * sin(b[3]) + z * cos(b[3])];
// where each thing comes to lie in the basket, and how
const NEST = [[-.24, .27, -.09, 1.2, .5, 1.0], [-.10, .25, .06, .3, -.7, .2], [-.20, .17, .02, 0, .1, 0], [-.28, .25, .08, 2.0, .3, .7], [-.13, .30, -.06, .4, .2, .1]];
function thingAt(i, s, act, boat, t) {
  const th = THINGS[i], [x, z] = th.at, bob = .006 * sin(t * 1.1 + i * 2), rock = .05 * sin(t * .8 + i * 1.7); if (!s) return [x, bob, z, th.turn + .06 * sin(t * .21 + i), rock, .04 * sin(t * .93 + i), 0];
  const up = rise(0, 1.25, s), k = rise(HOVER, HOVER + FLIGHT, s), n = NEST[i], to = inBoat(boat, n), wet = s < .15 ? 0 : 1 - rise(.4, HOVER + FLIGHT + .6, s) * .85, h = act.hand && act.held === i ? act.hand : [x * .82, UP + .05 * sin(t * 1.6), z + .10]; act.at[i] ??= [x, 0, z]; const a = act.at[i]; if (k <= 0) { const f = act.held === i ? .22 : up * .10 + .02; a[0] += (mix(x, h[0], up) - a[0]) * f; a[1] += (h[1] * up - a[1]) * f; a[2] += (mix(z, h[2], up) - a[2]) * f; }
  const arc = 4 * k * (1 - k) * .55, turn = th.turn + up * 1.1; return [mix(a[0], to[0], k), mix(a[1], to[1], k) + arc, mix(a[2], to[2], k), mix(turn + .3 * sin(t * .9) * up, n[3] + boat[3], k), mix(.5 * up, n[4], k), mix((i === 2 ? .1 : .85) * up, n[5], k), wet, mix(1.35, i === 2 ? .92 : 1.2, k)];
}
// ---------------------------------------------------------------- egrets
const BIRDS = Array.from({ length: 7 }, (_, i) => ({ late: 6.0 + i * .75 + .5 * sin(i * 3.1), side: (i % 2 ? 1 : -1) * (.35 + .26 * i), high: .75 + .26 * (i % 4) + .12 * sin(i * 2.3), pace: 3.5 + .3 * sin(i * 1.9), beat: 5.6 + .5 * sin(i * 2.7) }));
// they come over the visitor's shoulders, wide and high, and only then down to the water: never straight through the eye
const flock = (t, from, drift = 0, over = 0) => BIRDS.map((b, i) => { const s = t - b.late; if (s < 0 || s > 17) return null; const z = from + 2 - s * b.pace, near = 1 - rise(1.5, 9, from + 2 - z), x = lane(max(z, -58)) + (z < -58 ? -(z + 58) * .2 : 0) + b.side * (1 + .5 * sin(s * .4 + i)) + 1.6 * sin(s * .55 + i * .5) * (1 - near) + (i % 2 ? 1 : -1) * 3.6 * near + drift, y = b.high + over + .35 * sin(s * .7 + i) + rise(6, 15, s) * 6.5 + 1.7 * near, glide = rise(.1, .9, .5 + .5 * sin(s * .8 + i * 1.7)) * .75; return { at: [x, y, z], turn: PI / 2 - .2 - .42 * cos(s * .55 + i * .5), pitch: .05 + rise(5, 9, s) * .16, bank: .42 * sin(s * .55 + i * .5 + .5), beat: s * b.beat + i * 2.2, glide, size: 1.05 }; });
// ---------------------------------------------------------------- one step of time
export const createAct = v => advance({ clock: 0, since: v.lifted.map(l => l ? DONE : 0), whole: 0, held: null, hand: null, at: [], rings: [], pools: [], events: [], stirred: [], wake: 0 }, v, 0);
export function advance(act, v, dt) {
  act.events = []; act.clock += dt; const t = act.clock; act.whole = late(v) ? v.reduced ? DONE : act.whole + dt : 0; let turn = 0; const boat = act.boat = boatAt(v, act);
  for (let i = 0; i < THINGS.length; i++) { const due = v.lifted[i] || late(v) && act.whole >= .6 + APART * turn++, was = act.since[i]; let s = !due ? 0 : v.reduced ? DONE : was + dt; if (due && act.held === i) s = min(s, HOVER); act.since[i] = s; if (due && !was) act.events.push({ kind: 'lift', thing: i }); if (was < HOVER + FLIGHT && s >= HOVER + FLIGHT && s < DONE) act.events.push({ kind: 'basket', thing: i }); }
  if (act.held !== null && !v.lifted[act.held]) act.held = null;
  act.things = act.since.map((s, i) => thingAt(i, s, act, boat, t));
  // rings: one large one where a thing has left the water, a few from the drops that follow, the visitor's own, and the bow's
  act.stirred = act.stirred.filter(r => r[2] < 13).map(r => [r[0], r[1], r[2] + dt, r[3]]); for (const e of act.events) if (e.kind === 'lift') { const [x, z] = THINGS[e.thing].at; act.stirred.push([x, z, 0, .085], [x + .04, z + .05, -.55, .040], [x + .02, z + .08, -1.15, .026]); }
  // whoever waits is shown, now and then, where something still lies
  if (v.phase === 'pick' && !v.reduced && v.t > 7) { act.hush = (act.hush ?? 5) + dt; if (act.hush > 5.5) { act.hush = 0; const [x, z] = THINGS[v.lifted.indexOf(false)].at; act.stirred.push([x, z, 0, .030]); } } else act.hush = 5;
  if (v.phase === 'ride' && !v.reduced) { act.wake += dt; const sp = hypot(boat[0] - (act.was?.[0] ?? boat[0]), boat[2] - (act.was?.[1] ?? boat[2])) / max(dt, 1e-3); if (act.wake > .62 && sp > .3) { act.wake = 0; const b = inBoat(boat, [2.0, 0, 0]); act.stirred.push([b[0], b[2], .12, min(.050, .018 * sp)]); } act.was = [boat[0], boat[2]]; }
  while (act.stirred.length > 14) act.stirred.shift(); act.rings = act.stirred.map(r => [r[0], r[1], max(r[2], 0), r[2] < 0 ? 0 : r[3]]);
  act.pools = act.since.map((s, i) => [...THINGS[i].at, s > .12 ? (2.55 + .22 * i) * (1 - exp(-(s - .12) * .62)) + min(s, 60) * .012 : 0]);
  const w = act.whole, n = act.since.filter(s => s > 0).length; act.pools.push([.2, -4, w > 2.4 ? 1.5 * (w - 2.4) + .55 * (w - 2.4) ** 2.35 : 0]);
  const hint = act.hint = mix(act.hint ?? 0, min(n, 5), 1 - exp(-dt * .5)); act.rise = w ? mix(-6 + hint * 1.35, 34, w >= DONE ? 1 : rise(4.2, 14.5, w) * .86 + .14 * rise(4, 17, w)) : -6 + hint * 1.35; act.sky = w >= DONE ? 1 : rise(7.5, 15, w); act.ahead = 1;
  act.fall = .30 + .55 * act.sky; act.wind = v.reduced ? .3 : .28 + .10 * sin(t * .31) + .07 * sin(t * .77 + 1) + .35 * exp(-(((w - 9) / 3) ** 2));
  const rode = v.phase === 'ride' ? v.t : v.phase === 'shore' ? 30 + v.t : 0; act.flying = v.reduced ? null : rode ? flock(rode * .92 - 6.5, -8).concat(rode > 24 ? flock(rode - 17, -52, 1.5, 2).slice(0, 4) : []) : w ? flock(w, 4) : null;
  act.standing = [{ at: [-1.25, -.05, -6.9], turn: -.35 + .1 * sin(t * .1) }]; return act;
}
// A hand that touches the water.
export const stir = (act, x, z) => { act.stirred.push([x, z, 0, .035]); };
