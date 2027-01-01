// What moves: the visitor's lamp, everybody else's, the rings on the water, and the breath they share.
import { seats, mine, FLOWER, HAND, TAU , apart } from './place.mjs';
const { sin, cos, min, max, exp, hypot, abs } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const h = i => { const x = sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, ALL = seats(), toward = (a, b, dt, k) => a + (b - a) * (1 - exp(-dt * k));
export const places = ALL, MOST = ALL.length - 1, SPEED = 1.55;
// One breath takes ten seconds: four in, six out. It is read from the clock on the wall, which is the same for everybody.
// So all lamps on all screens brighten together, and nobody has to send anybody a signal for it.
export const BREATH = 10;
export const breath = t => { const u = ((t % BREATH) + BREATH) % BREATH; return u < 4 ? .5 - .5 * cos(Math.PI * u / 4) : .5 + .5 * cos(Math.PI * (u - 4) / 6); };
const look = i => ({ size: 1.12 * (.92 + .16 * h(i)), turn: h(i + 9) * TAU, warm: .85 + .3 * h(i + 3), kind: clamp(ALL[i].layer + (h(i + 11) - .5) * .9, .35, 4), open: .86 + .14 * h(i + 5), lx: (h(i + 7) - .5) * .06, lz: (h(i + 8) - .5) * .06, seed: h(i + 2) });
const seatAmong = (others, narrow) => { const seat = mine(ALL, others + 1, narrow ? .10 : 1.05); return { seat, free: ALL.map((_, i) => i).filter(i => i !== seat) }; };
export function createAct(visit, { others = 0, wall = 0, narrow = false } = {}) {
  others = clamp(Math.round(others), 0, MOST);
  return { ...seatAmong(others, narrow), narrow, wall, apart: apart(others), now: 0, rings: [], events: [], dawn: 0, low: 0, reach: null, pull: 0, side: 0, gaze: 0, shown: others, flock: seatAmong(others, narrow).free.slice(0, others).map(i => ({ i, here: 1, age: 99, going: false })), own: { x: HAND[0], y: 0, z: HAND[1], size: 1.25, turn: .2, heat: 0, kind: 0, open: .1, lx: 0, lz: 0, seed: .37 }, lamps: [], sailed: false };
}
// A greeting: a ring on the water. Every lamp it reaches rises a little and brightens. No words, and nobody is told who it was from.
export function greet(act, x = act.own.x, z = act.own.z, k = 1) { act.rings = [...act.rings.slice(-6), { x, z, t: act.now, k }]; act.events.push({ kind: 'ring', x, k }); }
export const homeOf = act => { const S = ALL[act.seat]; return [FLOWER[0] + S.x * act.apart, FLOWER[1] + S.z * act.apart]; };
export function advance(act, visit, dt, { others = act.shown, still = false } = {}) {
  act.events = act.events.filter(e => e.fresh === undefined && (e.fresh = true)); act.now += dt; act.wall += dt; const { phase, t } = visit, o = act.own, S = ALL[act.seat], home = homeOf(act), b = still ? .7 : breath(act.wall), kind = (k, more) => act.events.push({ kind: k, ...more });
  if (phase !== act.phase) { kind(phase); if (phase === 'together' && !act.arrived) { act.arrived = true; if (act.phase === 'sailing' && !still) greet(act, home[0], home[1], .8); } if (phase === 'hold') act.arrived = false; act.phase = phase; }
  // somebody comes, somebody goes; many at once light up from the middle outwards
  others = clamp(Math.round(others), 0, MOST); let late = 0; if (others && !act.flock.length && ['arrive', 'approach', 'hold', 'kindling', 'lit'].includes(phase)) Object.assign(act, seatAmong(others, act.narrow), { apart: apart(others) });   // the number came after the visitor
  const stay = act.flock.filter(l => !l.going); if (stay.length < others) { const taken = new Set(act.flock.map(l => l.i)); for (const i of act.free) { if (stay.length >= others) break; if (taken.has(i)) continue; const l = { i, here: 0, age: -.007 * late++, going: false };  act.flock.push(l); stay.push(l); } } else for (let n = stay.length - others; n > 0; n--) stay.splice(Math.floor(h(act.now * 7 + n) * stay.length), 1)[0].going = true;
  act.apart = still ? apart(others) : toward(act.apart, apart(others), dt, .25); act.shown = others; for (const l of act.flock) { l.age += dt; l.here = clamp(l.here + (l.going ? -dt / 5 : l.age > 0 ? dt / 4 : 0)); if (still) l.here = l.going ? 0 : 1; } act.flock = act.flock.filter(l => !l.going || l.here > 0);
  // the visitor's own lamp
  const out = { arrive: 0, approach: 0, hold: 0, kindling: 0, lit: 0 }[phase] ?? 1, u = phase === 'sailing' ? ease(t / 12.4) : out, lit = phase === 'kindling' ? ease((t - .5) / 2.2) : ['arrive', 'approach', 'hold'].includes(phase) ? 0 : 1, wide = phase === 'kindling' ? ease((t - 1.1) / 3.1) : lit, push = phase === 'lit' ? act.pull * .34 : 0; act.pushed = phase === 'lit' ? push : phase === 'sailing' ? (act.pushed ?? 0) * exp(-dt * .5) : 0;
  // straight out through the open water between the leaves first, and only then towards the others
  const s = min(.46, 4.2 / (HAND[1] - home[1])), v = ease((u - s) / (1 - s)), bend = sin(u * Math.PI) ** 2 * .5; o.x = mix(HAND[0], home[0], v) + bend + .010 * sin(act.now * .5); o.z = mix(HAND[1], home[1], u) - act.pushed * (1 - u) + .010 * sin(act.now * .43 + 1); o.y = .004 * sin(act.now * .9); o.size = mix(1.25, 1.42, u); o.open = mix(.10 + (phase === 'hold' ? .22 * act.pull : 0), 1, wide); o.kind = 0; o.turn = .2 + u * 1.4 + .05 * sin(act.now * .2); o.lx = .02 * sin(act.now * .8); o.lz = .02 * sin(act.now * .7 + 2) - (phase === 'sailing' ? .10 * sin(Math.PI * clamp(t / 12.4)) : 0);
  if (phase === 'sailing' && !act.sailed) { act.sailed = true; if (!still) greet(act, HAND[0], HAND[1], .55); } if (phase !== 'sailing') act.sailed = phase === 'together' || phase === 'fading' || phase === 'shore';
  // the hour, and where one looks from
  act.dawn = phase === 'fading' ? ease(t / 10.6) : phase === 'shore' ? 1 : 0; const want = visit.view === 'low' ? 1 : 0; act.lean = still ? want : clamp((act.lean ?? want) + Math.sign(want - (act.lean ?? want)) * min(dt / 7, abs(want - (act.lean ?? want)))); act.low = ease(act.lean);
  const far = act.flock.reduce((m, l) => l.going ? m : max(m, hypot(ALL[l.i].x, ALL[l.i].z)), hypot(S.x, S.z)) * act.apart; act.reach = act.reach === null || still ? far : toward(act.reach, far, dt, .35); act.gaze = toward(act.gaze, act.side, dt, 2.4);
  // a ring passes: how much it lifts a lamp at x, z
  act.rings = act.rings.filter(r => act.now - r.t < 16); const lift = (x, z) => { let s = 0; for (const r of act.rings) { const age = act.now - r.t, q = Math.sqrt((x - r.x) ** 2 + (z - r.z) ** 2) - age * SPEED; if (abs(q) < 2.6) s += r.k * exp(-q * q * 1.5) * exp(-age * .11) * (1 - exp(-age * 5)); } return min(s, 1.4); };
  const day = 1 - .30 * act.dawn, tide = mix(.72, 1.18, b) * day, grown = 1 + .022 * (b - .5); { const s = lift(o.x, o.z) * (phase === 'lit' || phase === 'kindling' ? 0 : 1); o.heat = lit * 1.32 * mix(1, tide, phase === 'sailing' ? u : out) * (1 + .5 * s); o.y += .02 * s; }
  const w = act.now, list = act.lamps; list.length = 0;
  for (const l of act.flock) {                                    // each lamp keeps one object for as long as it is there: 60 times a second, 500 lamps
    const p = ALL[l.i], k = l.look ??= look(l.i), n = l.now ??= { ...k, x: 0, y: 0, z: 0, heat: 0, d: 0 }, e = l.here >= 1 ? 1 : ease(l.here), way = grown * act.apart * (l.age > 11 ? 1 : 1 + .28 * (1 - ease(l.age / 11)));
    n.x = FLOWER[0] + p.x * way + (k.warm - 1) * .33 + .035 * sin(w * .31 + k.seed * 40); n.z = FLOWER[1] + p.z * way + (k.open - .93) * .7 + .035 * cos(w * .27 + k.seed * 60); const s = still ? 0 : lift(n.x, n.z);
    n.y = .003 * sin(w * .9 + k.seed * 30) + .028 * s; n.turn = k.turn + w * .012 * (k.seed - .5); n.kind = min(4, k.kind + 1.15 * (act.apart - 1)); n.heat = k.warm * e * tide * (1 + 1.35 * s); n.open = k.open * mix(.25, 1, e); n.size = k.size * mix(.55, 1, e); n.lx = k.lx + .02 * sin(w * .7 + k.seed * 50) + .06 * s; list.push(n);
  }
  act.lamps.push(o); act.breath = b;
}
