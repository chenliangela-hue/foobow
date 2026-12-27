// Everything that moves by itself: a thing on its way to the basket, the spring that spreads from where it lay, the wind, and five petals. Numbers in, numbers out.
import { THINGS, SEAT, LAKE, END, lane } from './place.mjs'; import { LIE } from './engine/lie.mjs';
const { sin, cos, PI, hypot, max, min, exp } = Math;
export const rise = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * x * (x * (x * 6 - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t, DONE = 99, HOVER = 1.5, FLIGHT = 1.6, APART = .7; export const UP = .72, WALK = 36;
const late = v => ['bloom', 'rest', 'walk', 'shore'].includes(v.phase);
// ---------------------------------------------------------------- the visitor's own way down the path: slow, even, slower at both ends
export const FROM = 2.2, TO = END + .95;
export const along = v => { const s = v.phase === 'walk' ? min(1, v.t / WALK) : v.phase === 'shore' ? 1 : 0, e = s * s * (3 - 2 * s), even = rise(0, .24, s) * rise(1, .72, s); return mix(FROM, TO, mix(e, s, .25 * even)); };
// ---------------------------------------------------------------- things
const NEST = [[-.10, .30, -.05, .8, .5, .9], [.06, .22, .07, .3, -.3, .3], [-.04, .20, .02, 0, .2, 0], [.10, .29, -.07, 2.0, .7, .5], [-.02, .33, .04, .4, .2, .1]];
const inBasket = ([x, y, z]) => { const c = cos(SEAT.turn), s = sin(SEAT.turn), X = x - .14; return [SEAT.x + X * c + z * s, SEAT.top + y - .03, SEAT.z - X * s + z * c]; };
function thingAt(i, s, act, t) {
  const th = THINGS[i], [x, z] = th.at, y = LIE[th.id]; if (!s) return [x, y, z, th.turn, 0, 0, .7, 1];
  const up = rise(0, 1.05, s), k = rise(HOVER, HOVER + FLIGHT, s), n = NEST[i], to = inBasket(n), h = act.hand && act.held === i ? act.hand : [x * .85, UP + .04 * sin(t * 1.6), z + .10], a = act.at[i] ??= [x, y, z];
  if (k <= 0) { const f = act.held === i ? .22 : up * .10 + .02; a[0] += (mix(x, h[0], up) - a[0]) * f; a[1] += (mix(y, h[1], up) - a[1]) * f; a[2] += (mix(z, h[2], up) - a[2]) * f; }
  const arc = 4 * k * (1 - k) * .50, turn = th.turn + up * 1.1; return [mix(a[0], to[0], k), mix(a[1], to[1], k) + arc, mix(a[2], to[2], k), mix(turn + .3 * sin(t * .9) * up, n[3] + SEAT.turn, k), mix(.45 * up, n[4], k), mix((i === 4 ? .1 : .7) * up, n[5], k), .7 - .5 * up, mix(1, i === 4 ? .62 : .72, k)];
}
// ---------------------------------------------------------------- five petals. Each comes down where a thing lay; when the visitor walks they fly ahead, and on the lake they find each other
export const FLOWER = { x: 1.45, z: END - 2.35, size: .235 }, SMALL = .055;
function petalAt(i, s, v, act, t) {
  if (s < 1.6) return null; const [x, z] = THINGS[i].at, fall = min(1, (s - 1.6) / 4.2), a = i * 2.4, sway = sin(fall * 9 + a) * .30 * (1 - fall) ** .8; let p = [x + sway, .012 + 2.7 * (1 - fall) ** 1.25, z + .5 * sway * cos(a), a + fall * 3, .9 * sin(fall * 11 + a) * (1 - fall) + .10, SMALL * rise(0, .12, fall), .9 * cos(fall * 8 + a) * (1 - fall)];
  const w = v.phase === 'walk' ? v.t : v.phase === 'shore' ? WALK + (v.reduced ? DONE : v.t) : -1; if (w < 0) return p;
  // ahead of the eye, a loose string of petals in the wind
  const go = rise(.2 + i * .25, 4.6 + i * .3, w), eye = along(v), q = eye - 3.5 - .34 * i - 1.1 * sin(w * .33 + i * 1.1) * .5, f = [lane(q) + .75 * sin(w * .62 + i * 1.25) + .10 * i, 1.42 + .42 * sin(w * .81 + i * 1.7) + .10 * sin(w * 1.9 + i), q, w * .9 + a, 1.0 * sin(w * 1.7 + i * 2), SMALL * 1.15, .9 * cos(w * 1.3 + i)];
  p = p.map((b, k) => mix(b, f[k], go)); if (go > 0) p[1] += .5 * sin(PI * go);
  // the flower: every petal has its place in it
  const e = rise(WALK - 9 + i * .5, WALK - .5 + i * 1.0, w); if (e > 0) { const o = 1 - rise(WALK - 3 + i * .9, WALK + 5.0 + i * 1.1, w), turn = i / 5 * 2 * PI + .3 + .05 * sin(t * .13) + o * 2.2, r = FLOWER.size * .95 + o * (.7 + .12 * i), bob = .004 * sin(t * .9), end = [FLOWER.x - sin(turn) * r, LAKE + .008 + bob, FLOWER.z - cos(turn) * r, turn, .08, FLOWER.size, 0]; let d = p[3]; while (d - end[3] > PI) d -= 2 * PI; while (d - end[3] < -PI) d += 2 * PI; p[3] = d; const down = e ** 1.5; p = p.map((b, k) => mix(b, end[k], k === 1 ? down : e)); p[1] = max(p[1], LAKE + .008 + bob); }
  return p;
}
// ---------------------------------------------------------------- one step of time
export const createAct = v => advance({ clock: 0, since: v.lifted.map(l => l || late(v) ? DONE : 0), whole: late(v) && v.phase !== 'bloom' ? DONE : 0, held: null, hand: null, at: [], five: [], pools: [], events: [], stirred: [], gust: 0, touched: [] }, v, 0);
export function advance(act, v, dt) {
  act.events = []; act.clock += dt; const t = act.clock; act.whole = late(v) ? v.reduced ? DONE : act.whole + dt : 0; let turn = 0;
  for (let i = 0; i < THINGS.length; i++) { const due = v.lifted[i] || late(v) && act.whole >= .5 + APART * turn++, was = act.since[i]; let s = !due ? 0 : v.reduced ? DONE : was + dt; if (due && act.held === i) s = min(s, HOVER); act.since[i] = s; if (due && !was) act.events.push({ kind: 'lift', thing: i }); if (was < HOVER + FLIGHT && s >= HOVER + FLIGHT && s < DONE) act.events.push({ kind: 'basket', thing: i }); act.touched[i] = due ? v.reduced ? DONE : (act.touched[i] ?? (was ? DONE : 0)) + dt : 0; }
  if (act.held !== null && !v.lifted[act.held]) act.held = null;
  act.things = act.since.map((s, i) => thingAt(i, s, act, t));
  // the spring goes out from where a thing lay, and in the end from the middle of the path to the lake
  act.pools = act.touched.map((s, i) => [...THINGS[i].at, s > .15 ? (5.3 + .35 * i) * (1 - exp(-(s - .15) * .40)) + min(s, 60) * .012 : 0]); const w = act.whole; act.pools.push([.2, -3, w > 2.2 ? 1.6 * (w - 2.2) + .42 * (w - 2.2) ** 2 : 0]);
  act.sky = w >= DONE ? 1 : rise(3.6, 12.5, w); const some = act.some = mix(act.some ?? 0, act.touched.filter(s => s > 0).length / 5, 1 - exp(-dt * .6));
  act.five = act.touched.map((s, i) => petalAt(i, s, v, act, t));
  for (let i = 0; i < 5; i++) { const p = act.five[i]; act.wet ??= []; const down = !!p && v.phase === 'shore' && p[1] < LAKE + .03; if (down && !act.wet[i] && dt > 0 && !v.reduced) { act.stirred.push([p[0], p[2], 0, .030]); act.events.push({ kind: 'petal', thing: i }); } act.wet[i] = down; }
  act.gust *= exp(-dt * .8); const blow = v.phase === 'bloom' ? exp(-(((v.t - 8) / 3) ** 2)) : v.phase === 'walk' ? .35 + .45 * exp(-(((v.t - 13) / 4) ** 2)) : v.phase === 'shore' ? .15 : 0;
  act.wind = v.reduced ? .3 : .26 + .10 * sin(t * .31) + .07 * sin(t * .77 + 1) + .55 * blow + min(act.gust, .9); act.fall = w ? mix(.10 + .35 * some, 1, act.sky) : .10 * min(1, some * 5) + .35 * some;
  act.stirred = act.stirred.filter(r => r[2] < 13).map(r => [r[0], r[1], r[2] + dt, r[3]]); while (act.stirred.length > 6) act.stirred.shift(); act.rings = act.stirred;
  act.plane = LAKE * rise(FROM - 40, FROM - 45.5, along(v)); return act;
}
// A hand moves through the air: the boughs feel it. At the lake it touches the water.
export const stir = (act, x, z, water = false) => { if (water) act.stirred.push([x, z, 0, .035]); else act.gust = min(1.2, act.gust + .6); };
