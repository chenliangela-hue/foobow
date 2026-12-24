// Everything that moves in the bay: the pull on the sea, the tide, the night, the boat, the whale. Numbers in, numbers out.
import { BOAT, TIDE, WHALE, bed } from './place.mjs';
const { sin, cos, exp, min, max, PI } = Math, clamp = n => max(0, min(1, n)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
export const CUT = .52;                       // when, on the way out, the eye has nothing but stars in it
export const PULL = .046;                     // how far the sea leans back at a full breath
export function createAct(visit) {
  return advance({ clock: 0, lean: 0, push: 0, front: 9, high: 0, was: 0, tide: visit.tide, night: visit.tide, open: 0, glow: 0, boat: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, afloat: 0 }, touch: [0, 0, 0, 0], ring: 0, whale: whale(-1), first: true }, visit, 0);
}
// Where the whale is, t seconds after the sea of stars was reached. It comes up, breathes, and goes down again, for ever.
export function whale(t) {
  const { from, speed, every, first, z } = WHALE; if (t < first) return { on: 0, s: 0, x: from, z, blow: -1 };
  const s = (t - first) % every, turn = Math.floor((t - first) / every); return { on: smooth(0, 1.5, s) * (1 - smooth(17, 20, s)), s, x: from + s * speed, z: z - (turn % 2) * 3.5, blow: s - WHALE.blow };
}
export function advance(act, visit, dt) {
  const toward = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)), { phase, t, air, way } = visit; act.clock += dt;
  const open = phase === 'shore' || phase === 'board' && t / 13 >= CUT; act.open = open ? 1 : 0;
  act.tide = toward(act.tide, phase === 'arrive' || phase === 'approach' ? 0 : phase === 'play' ? visit.tide : 1, phase === 'play' ? 1.1 : .5);
  act.night = toward(act.night, open ? 1.12 : act.tide, open ? 9 : .6);
  // breathing in, the sea leans back; breathing out, it comes home, and one swell runs ahead of it
  const want = open ? 0 : PULL * (1 - .90 * act.tide) * (1 - (1 - air) ** 1.7); act.lean = toward(act.lean, want, 3.2);
  if (way === 'in') act.high = max(act.high, air); if (way === 'out' && act.was !== 'out') { act.front = 0; act.push = max(.35, act.high); act.high = 0; if (open) act.ring = 1; } act.was = way; act.front += dt; act.ring = toward(act.ring, 0, .8);
  act.glow = toward(act.glow, way === 'out' ? 1 : way === 'in' ? .35 : .15, 1.4);
  // the boat: on the sand first, then lighter with every wave, then afloat
  const b = act.boat, f = smooth(.80, .985, act.tide), level = act.tide * TIDE, sand = bed(BOAT.at[2]) - .055, wave = f * sin(act.clock * .9) * .022 + smooth(.55, .9, act.tide) * (1 - air) * smooth(0, 1.6, act.front) * smooth(5, 2.4, act.front) * .035 * act.push; b.afloat = open ? 1 : f;
  b.y = open ? -BOAT.draft +.02 + .016 * sin(act.clock * .8) : max(sand, mix(sand, level - BOAT.draft, f)) + wave; b.roll = (open ? .022 : .10 * (1 - f) + .03 * f) * (open || f > .5 ? sin(act.clock * .71 + .6) : 1); b.pitch = open ? .010 * sin(act.clock * .57) : -.055 * (1 - f) + .012 * f * sin(act.clock * .83); b.yaw = open ? .30 + .03 * sin(act.clock * .11) : BOAT.yaw + .02 * f * sin(act.clock * .3);
  const away = phase === 'board' && !open ? smooth(0, 7.4, t) : 0; b.x = open ? 1.55 : BOAT.at[0] - 1.4 * away; b.z = open ? .6 : BOAT.at[2] - 6.4 * away * away; if (away) { b.yaw = mix(b.yaw, 1.25, away); b.y = mix(b.y, level - BOAT.draft, smooth(0, .3, away)); }
  act.touch[3] = toward(act.touch[3], 0, 5); act.whale = whale(phase === 'shore' ? t : -1); return act;
}
// A finger on the water.
export function stroke(act, x, z, strength = 1) { act.touch = [x, z, .22, Math.min(1, strength)]; }
