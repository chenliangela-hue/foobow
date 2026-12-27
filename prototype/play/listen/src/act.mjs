// Everything that moves by itself: the head that turns, the mist that opens, the light, the wind, the bell, the drops, the birds. Numbers in, numbers out.
import { SOUNDS, TURN, BOAT, BELL } from './place.mjs';
const { sin, cos, PI, max, min, exp, abs, hypot } = Math;
export const rise = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * x * (x * (x * 6 - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t, DONE = 99, late = v => ['dawn', 'rest', 'settle', 'shore'].includes(v.phase);
export const HELD = .85, NEAR = .17;                                       // how long, and how closely, a look rests on a sound before it opens
export const inBoat = (b, [x, y, z]) => [b[0] + x * cos(b[3]) + z * sin(b[3]), b[1] + y, b[2] - x * sin(b[3]) + z * cos(b[3])];
export const OAR = [-1.02, .30, 1.28];                                      // where its blade hangs over the water, in the boat's own measure
export const LAMP = [1.36, .98, 0];
// how directly a look meets a sound, 0..1
export const toward = (look, i) => { const d = abs(look - SOUNDS[i].at) / SOUNDS[i].wide; return d >= 1 ? 0 : (1 - d * d) ** 2; };
const BIRDS = Array.from({ length: 7 }, (_, i) => ({ late: 7.0 + i * .8 + .5 * sin(i * 3.1), x: 9.5 + 1.6 * i, high: 2.7 + .42 * (i % 3) + .3 * sin(i * 2.3), beat: 5.4 + .5 * sin(i * 2.7) }));
// egrets that slept in the reeds: up on the right, a wide curve over the lake, away to the left
const flock = t => BIRDS.map((b, i) => { const s = t - b.late; if (s < 0 || s > 24) return null; const u = s / 24, x = b.x - s * 1.75 + 1.2 * sin(s * .3 + i), z = -11 - i * .9 - 7 * u - 3 * sin(u * PI), y = b.high * rise(-.5, 4, s) + 3.2 * u * u + .25 * sin(s * .8 + i), glide = rise(.15, .9, .5 + .5 * sin(s * .7 + i * 1.7)) * .75; return { at: [x, y, z], turn: PI - .25 + .3 * cos(s * .3 + i), pitch: .08 + .18 * (1 - rise(1, 6, s)), bank: .18 * sin(s * .5 + i), beat: s * b.beat + i * 2.2, glide, size: 1.0 }; });
export const createAct = v => advance({ clock: 0, look: 0, tilt: 0, want: null, hand: false, rest: 0, open: v.heard.map(h => h ? 1 : 0), since: v.heard.map(h => h ? DONE : 0), whole: 0, day: 0, drift: 0, wind: .2, bell: [0, 0, 0, 0], rung: 9, stirred: [], drop: 0, events: [] }, v, 0);
// The visitor turns their head: by hand, with the arrow keys, or with the button (then `want` is a sound).
export const turn = (act, by, tilt = 0) => { act.want = null; act.goal = max(-TURN, min(TURN, (act.goal ?? act.look) + by)); act.lean = max(-.30, min(.26, (act.lean ?? act.tilt) + tilt)); act.rest = 0; act.turned = true; };
export const face = (act, i) => { act.turned = true; act.rest = 0; act.want = i; act.goal = SOUNDS[i].at; act.lean = SOUNDS[i].up; };
// Which sound a look has reached. Whoever turns even further than the first or the last one has reached it too.
export const reached = look => { const i = SOUNDS.findIndex((s, i) => abs(look - s.at) < NEAR || i === 0 && look < s.at || i === SOUNDS.length - 1 && look > s.at); return i < 0 ? null : i; };
// The sound a quiet look has rested on long enough, if it has not opened yet. Nothing opens before the visitor has turned their head.
export const found = (act, v) => { if (v.phase !== 'listen' || !act.turned || act.rest < HELD) return null; const i = reached(act.look); return i === null || v.heard[i] ? null : i; };
export function advance(act, v, dt) {
  act.events = []; act.clock += dt; const t = act.clock, still = v.reduced, ease = k => still ? 1 : 1 - exp(-dt * k), free = ['listen', 'rest'].includes(v.phase) || v.phase === 'dawn' && v.t < 3;
  act.whole = late(v) ? still ? DONE : act.whole + dt : 0;
  if (!free) { act.want = null; act.goal = v.phase === 'dawn' || v.phase === 'settle' ? .26 : 0; act.lean = 0; } else if (act.goal === undefined) act.goal = act.look;
  // a head has weight: it starts slowly, and it arrives slowly
  { const slow = act.hand ? 9 : free ? 1.25 : .55, was = act.look, top = act.hand ? 9 : .62; let go = (act.goal - act.look) * ease(slow); if (!still && dt > 0) { const f = min(1, dt * 5); act.pace = act.hand ? go / dt : mix(act.pace ?? 0, max(-top, min(top, go / dt)), f); go = act.pace * dt; } act.look += go; act.tilt += ((act.lean ?? 0) - act.tilt) * ease(act.hand ? 9 : 1.4); act.rest = dt > 0 && abs(act.look - was) / dt < .22 ? act.rest + dt : 0; }
  // the mist opens where a sound was heard, slowly, and wholly in the end
  for (let i = 0; i < SOUNDS.length; i++) { const due = v.heard[i] || late(v), was = act.since[i]; act.since[i] = !due ? 0 : still ? DONE : was + dt; act.open[i] = !due ? 0 : rise(0, i === 1 ? 5.0 : 6.0, act.since[i]); if (v.heard[i] && !was && dt >= 0 && act.since[i] < DONE) act.events.push({ kind: 'hear', sound: i }); }
  act.near = SOUNDS.map((s, i) => toward(act.look, i)); const w = act.whole, count = v.heard.filter(Boolean).length;
  // four hours of light in one visit: blue, lilac, rose, and then the sun
  const goal = late(v) ? .62 : [.0, .20, .38, .54][count]; act.dusk = mix(act.dusk ?? goal, goal, ease(.30)); act.day = w >= DONE ? 1 : max(act.dusk, mix(act.dusk, 1, rise(1.5, 12, w))); act.sun = w >= DONE ? 1 : rise(4.5, 14, w); act.all = w >= DONE ? 1 : rise(2.0, 13, w);
  const blown = act.since[1] > 0 && act.since[1] < 20 ? exp(-(((act.since[1] - 2.6) / 1.7) ** 2)) : 0, rushed = act.since[2] > 0 && act.since[2] < 20 ? exp(-(((act.since[2] - 3) / 2) ** 2)) : 0, dawn = w && w < 40 ? exp(-(((w - 8) / 3) ** 2)) : 0;
  const breath = still ? .3 : .24 + .10 * sin(t * .37) + .08 * sin(t * .83 + 1) + .05 * sin(t * 1.9 + 2); act.wind = breath + .85 * blown + .50 * rushed + .45 * dawn + .12 * act.open[1]; if (!still) act.drift += dt * (.35 + 1.9 * act.wind);
  act.lamp = 1 - .93 * act.sun; act.fluff = min(1, .20 * act.open[1] + .75 * act.open[2] + .25 * act.all);
  // the bell: a weight on a string. When it has swung far enough, it sounds
  if (!still && dt > 0) { const b = act.bell, push = (act.wind - .30) * 1.9 + 1.05 * sin(t * 3.55 + .8 * sin(t * .21)) * min(act.wind, .8), n = Math.ceil(dt / .02), h = dt / n; for (let i = 0; i < n; i++) { b[2] += (-13 * b[0] - .62 * b[2] + push) * h; b[3] += (-13 * b[1] - .62 * b[3] + push * .5 * sin(t * 1.3)) * h; b[0] += b[2] * h; b[1] += b[3] * h; } act.rung += dt; if (abs(b[2]) > .30 && act.rung > (act.wind > .7 ? .85 : 4.6 + 2.2 * sin(t * .7)) && b[0] * b[2] < 0) { act.rung = 0; act.events.push({ kind: 'bell', force: min(1, abs(b[2]) * 1.3) }); } } else if (still) act.bell = [.10, .03, 0, 0];
  act.boat = [BOAT.x, 0, BOAT.z, BOAT.turn, still ? 0 : .012 * sin(t * .53 + 1), still ? 0 : .020 * sin(t * .74)];
  // drops from the oar: one, a pause, two more
  act.stirred = act.stirred.map(r => [r[0], r[1], r[2] + dt, r[3]]).filter(r => r[2] < 13); act.drop -= dt; const tip = inBoat(act.boat, OAR); act.tip = tip;
  if (still) act.stirred = [[tip[0], tip[2], 1.3, .034], [tip[0], tip[2], 2.9, .03]]; else if (act.drop <= 0 && dt > 0) { act.beat = ((act.beat ?? 0) + 1) % 3; act.drop = [2.5, .75, 1.7][act.beat]; act.stirred.push([tip[0], tip[2], -.24, .034]); act.fell = 0; }
  act.fell = (act.fell ?? 9) + dt; if (act.fell >= .24 && act.fell - dt < .24) act.events.push({ kind: 'drop' });
  while (act.stirred.length > 14) act.stirred.shift(); act.rings = act.stirred.map(r => [r[0], r[1], max(r[2], 0), r[2] < 0 ? 0 : r[3]]);
  act.flying = still || !w || w >= DONE ? null : flock(w); act.lampAt = inBoat(act.boat, LAMP); act.bellAt = BELL; return act;
}
// A hand that touches the water.
export const stir = (act, x, z) => { act.stirred.push([x, z, 0, .040]); };
