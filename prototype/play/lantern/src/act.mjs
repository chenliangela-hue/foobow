// Everything that moves by itself: the paper filling, the flight of our lantern, the wind, the coming of night. Numbers in, numbers out.
import { DURATION, full } from './visit.mjs'; import { PAPER, HIGH } from './place.mjs'; import { poseFor } from './camera.mjs';
const { exp, max, min, sin, cos, abs } = Math, clamp = n => max(0, min(1, n)), mix = (a, b, t) => a + (b - a) * t; export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const MOST = 8;                                   // so many of the lanterns somebody sent after it are drawn at once
// Where ours waits above the lake, and where it flies beside the visitor at the end.
export const WAIT = [-2.5, 20, -37], BESIDE = [2.35, .15, -5.6], BESIDE_TALL = [.55, 1.05, -6.6];
export const createAct = v => advance({ clock: 0, was: v, fill: 0, heat: 0, lift: 0, tug: 0, at: [0, PAPER.ground, 0], lean: [0, 0], turn: 0, wind: .3, night: 0, sky: 0, sent: [], rings: [], free: 0, tall: 0, events: [], answered: 0 }, v, 0);
// how far on the night of the lanterns is. Without motion it simply is as late as the picture needs
export const skyOf = v => !v.reduced ? v.sky : v.phase === 'rest' ? 46 + v.more * .01 : v.phase === 'shore' ? 92 : v.sky;
const ours = (sky, clock) => { const u = 1 - exp(-((sky / 13) ** 1.75)); return [WAIT[0] * u ** 1.6 + sin(sky * .5) * .22 * min(1, sky / 4) + sin(clock * .21) * .5 * u, PAPER.ground + .13 + WAIT[1] * u + sin(clock * .33) * .4 * u, WAIT[2] * u ** 1.5]; };
export function advance(act, v, dt) {
  const toward = (a, b, k) => v.reduced ? b : a + (b - a) * (1 - exp(-dt * k)), was = act.was; act.clock += v.reduced ? 0 : dt; act.events = []; act.was = v; const c = act.clock, gone = v.phase === 'rise' || v.phase === 'rest' || v.phase === 'drift' || v.phase === 'shore', S = act.sky = skyOf(v);
  if (v.phase === 'arrive' && was.phase !== 'arrive') { act.sent = []; act.rings = []; act.fill = act.heat = act.lift = 0; act.answered = 0; }
  if (v.warm > 0 && was.warm <= 0) act.events.push({ kind: 'light' }); if (full(v) && !full(was)) act.events.push({ kind: 'full' }); if (gone && !(was.sky > 0) && was.phase === 'play') act.events.push({ kind: 'go' });
  act.wind = v.reduced ? .3 : toward(act.wind, .30 + .12 * sin(c * .31) + .08 * sin(c * .77 + 1), 1.2);
  // the flame takes hold at once, the paper follows slowly, first at the crown
  const flicker = v.reduced ? 1 : .955 + .03 * sin(c * 9.1) + .025 * sin(c * 14.3 + sin(c * 3.1) * 2);
  act.heat = toward(act.heat, gone ? 1 : v.warm > 0 ? .30 + .70 * v.warm : 0, 2.6); act.glow = act.heat * flicker; act.fill = toward(act.fill, gone ? 1 : smooth(.04, .88, v.warm), 2.2); act.lift = toward(act.lift, smooth(.62, 1, v.warm), 1.6); act.free = gone ? 1 : 0;
  // while it is held it tugs a little; in the air it swings
  const swing = v.reduced ? 0 : 1; act.lean = [swing * (gone ? .07 * sin(c * .9) * exp(-S * .05) + .03 * sin(c * .53) : (.012 + .030 * act.fill) * sin(c * .83) + .05 * act.wind * act.fill), swing * (gone ? .06 * cos(c * .7) * exp(-S * .05) + .025 : (.010 + .018 * act.fill) * cos(c * .67))]; const facing = v.phase === 'shore' ? 1 : v.phase === 'drift' ? smooth(.1, .9, v.t / DURATION.drift) : 0; act.turn = gone ? mix(v.reduced ? 0 : .22 * sin(S * .16), (act.tall > .5 ? -.05 : -.36) + .06 * sin(c * .23) * swing, facing) : .04 * sin(c * .3) * act.fill * swing;
  const hang = [.010 * sin(c * .7) * act.fill * swing, PAPER.ground + .13 * act.lift + .012 * sin(c * 1.4) * act.lift * swing, 0], high = v.phase === 'shore' ? 1 : v.phase === 'drift' ? smooth(0, 1, v.t / DURATION.drift) : 0;
  const b = [0, 1, 2].map(i => mix(BESIDE[i], BESIDE_TALL[i], act.tall)); const far = v.phase === 'drift' || v.phase === 'shore' ? act.left ?? ours(S, c) : ours(S, c); if (v.phase === 'rest' || v.phase === 'rise') act.left = far;
  // on the way up it never leaves the visitor's eyes: it keeps its place beside them, and that place comes nearer
  const eye = phase => { const p = poseFor({ phase, t: v.t, clock: 0, reduced: true }, 1.6 - 1.1 * act.tall); return [p.x, p.y, p.z]; }, from = eye('rest'), here = eye(v.phase === 'drift' ? 'drift' : 'shore'), u = v.phase === 'shore' ? 1 : v.t / DURATION.drift;
  act.at = !gone ? hang : v.phase === 'drift' || v.phase === 'shore' ? here.map((x, i) => x + mix(far[i] - from[i], b[i], i === 1 ? smooth(0, .62, u) : i === 2 ? smooth(.04, .94, u) : smooth(.1, 1, u)) + (i === 1 ? .10 * sin(c * .45) : .07 * sin(c * .31 + i)) * high * swing) : far;
  // the ones sent after it
  if (v.more > was.more) { const k = act.sent.length, side = k % 2 ? 1 : -1; act.sent.push({ x: mix(1.3 + (k * 1.37) % 3.1, side * (.5 + (k * .77) % 1.3), act.tall), z: -4.6 - (k * 1.31) % 4.4, at: S, seed: k }); if (act.sent.length > MOST) act.sent.shift(); act.rings.push([act.sent.at(-1).x, act.sent.at(-1).z, 1]); act.events.push({ kind: 'more', k }); }
  act.more = act.sent.map(s => { const age = v.reduced ? 5 + s.seed * 1.9 % 7 : S - s.at, u = age - 1.6 * (1 - exp(-age / 1.6)); return { x: s.x + sin(age * .5 + s.seed) * .3 - .05 * age, y: .1 + 1.55 * u, z: s.z - .34 * u, glow: min(1, age / 1.2 + .2) * (1 - smooth(110, 130, age)), lean: [.06 * sin(age * .9 + s.seed), .05 * cos(age * .8 + s.seed)], turn: s.seed * 1.9 }; });
  // night comes while the lanterns go up
  act.night = v.reduced ? { arrive: 0, play: .36, rest: .96, shore: 1 }[v.phase] ?? 0 : toward(act.night, gone ? .42 + .58 * smooth(2, 28, S) : v.phase === 'play' ? .22 + .20 * v.warm : 0, v.phase === 'arrive' ? 9 : 1.4);
  for (const [n, s] of [[1, 4.6], [2, 8.5], [3, 13], [4, 24]]) if (S >= s && act.answered < n) { act.answered = n; act.events.push({ kind: 'answer', n }); } return act;
}
