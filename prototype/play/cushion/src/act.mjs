// Everything that moves: doors with weight, breath in the air, flames, smoke, the bowl, leaves that come in. Numbers in, numbers out.
import { SEATS, LAMPS, TABLE } from './hall.mjs'; import { createSmoke } from './smoke.mjs'; import { random } from '../../planting/src/tree.mjs';
const { sin, cos, exp, min, max, hypot, PI } = Math, clamp = n => max(0, min(1, n)), ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };
export function createAct(visit, count = 26) {
  const rnd = random(63), s = SEATS[visit.seat], leaves = Array.from({ length: count }, (_, i) => { const far = rnd() ** 1.5, side = (rnd() - .5) * 3.3; return { from: [side * .6 + 1.2 + rnd(), 1.6 + rnd() * 1.4, -1.6 - rnd() * 1.6], to: [side - .5, .010 + .006 * rnd(), .35 + far * 4.6], wait: rnd() * 6 + far * 1.5, take: 4.2 + rnd() * 2.6, size: .062 + rnd() * .026, seed: rnd(), a: rnd() * 6.3, x: 0, y: 0, z: 0, b: 0, k: 0 }; });
  for (const l of leaves) { for (const c of [...SEATS, { x: 0, z: TABLE.z, r: .8 }]) { const d = hypot(l.to[0] - c.x, l.to[2] - c.z), r = c.r || .42; if (d < r) { l.to[0] = c.x + (l.to[0] - c.x) / (d || 1) * r; l.to[2] = c.z + (l.to[2] - c.z) / (d || 1) * r; } } }
  return { open: visit.open, push: 0, breath: 0, gust: 0, glow: [s.x, s.z, 0], lamps: LAMPS.map(() => 1), ring: 99, bell: visit.bell, drift: [0, 0, 0], leaves, inside: 0, smoke: createSmoke().warm(), narrow: false };
}
export function advance(act, visit, dt) {
  const toward = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)), { phase } = visit, s = SEATS[visit.seat], flow = visit.breath === 'out' ? .35 + .65 * visit.lungs : visit.breath === 'in' ? -.30 * (1 - .5 * visit.lungs) : 0;
  act.breath = toward(act.breath, flow, 2.6);
  act.push += ((visit.open - act.open) * 5.5 - act.push * 4.2) * dt; act.open = clamp(act.open + act.push * dt); // the doors follow with their own weight
  act.gust = toward(act.gust, visit.wind ? .8 : phase === 'rise' || phase === 'shore' ? .5 : .15 + max(0, act.breath) * .7, 1.2);
  act.glow = [toward(act.glow[0], s.x, 9), toward(act.glow[1], s.z, 9), toward(act.glow[2], phase === 'choose' ? .62 + .20 * sin(visit.clock * 1.7) : phase === 'sit' ? .25 : 0, phase === 'sit' ? 1 : 3.5)];
  act.lamps = act.lamps.map((_, i) => .92 + .08 * sin(visit.clock * 5.3 + i * 2) + .05 * sin(visit.clock * 13.1 + i) - .30 * max(0, act.breath) * (1 + .3 * sin(visit.clock * 21 + i * 3)));
  if (visit.bell !== act.bell) { act.bell = visit.bell; act.ring = 0; } act.ring += dt; act.drift[2] -= act.breath * dt * .55; act.drift[0] += .010 * dt; act.drift[1] += .02 * max(0, act.breath) * dt;
  act.inside += phase === 'rest' || phase === 'rise' || phase === 'shore' ? dt : act.open > .7 ? dt * .5 : 0; if (phase === 'arrive') act.inside = 0;
  for (const l of act.leaves) { const u = clamp((act.inside - l.wait) / l.take), q = 1 - (1 - u) ** 1.6, left = 1 - u; l.k = u > 0 ? min(1, u * 12) : 0; l.x = l.from[0] + (l.to[0] - l.from[0]) * q + .30 * sin(u * 9 + l.seed * 6) * left; l.z = l.from[2] + (l.to[2] - l.from[2]) * q; l.y = l.to[1] + (l.from[1] - l.to[1]) * left ** 1.25 + .10 * sin(u * 14 + l.seed * 9) * left * min(1, u * 5); l.a = l.seed * 6.3 + 7 * left * left; l.b = 1.1 * sin(u * 17 + l.seed * 20) * left ** .7 - .05; }
  act.smoke.step(min(dt, 1 / 24), act.breath * .9 + act.gust * .03 + .05 * act.open * sin(visit.clock * .5)); return act;
}
