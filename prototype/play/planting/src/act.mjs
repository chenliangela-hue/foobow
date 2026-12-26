// Everything that moves: the seedling in its hole, the pot, the falling water, leaves that dip. Numbers in, numbers out.
import { FIRST, random } from './tree.mjs';
import { hill, createSoil, pourAt, soak, wetness, roam } from './earth.mjs';
import { lifeOf, DURATION } from './visit.mjs';
import { TIP, GRAVITY, TURN } from './engine/pot-shape.mjs';
const { sin, cos, exp, sqrt, max, min, PI } = Math, clamp = n => max(0, min(1, n)), ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };
const REST = .088, SET = .064;                             // the stem above the ground: standing on its roots, and planted
const IDLE = .16, POUR = .66, SPEED = .66, DROP = .34;     // tilt of the pot, speed of the water, height of the spout

export function createAct(visit) {
  const rnd = random(19), planted = !!visit.home, s = visit.spot, dew = [];
  FIRST.forEach((f, leaf) => { for (const a of [0, .70, -.70, 1.42]) if (rnd() < .55) { const L = [1, .90, .90, .66][[0, .70, -.70, 1.42].indexOf(a)] * .97; dew.push({ leaf, x: sin(a) * L, z: cos(a) * L, r: .0026 + rnd() * .0016, under: true }); } for (let k = 0; k < 3; k++) { const a = [0, .70, -.70][rnd() * 3 | 0], L = .25 + rnd() * .45; dew.push({ leaf, x: sin(a) * L + (rnd() - .5) * .05, z: cos(a) * L, r: .0014 + rnd() * .0022 }); } });
  return { spot: { ...s }, seat: [s.x, hill(s.x, s.z) + (planted ? SET : REST), s.z], dig: planted ? .82 : 0, mound: planted ? 1 : 0, tamp: planted ? 1 : 0, ring: 0, wind: 1, life: visit.age, season: 0, falling: 0, hold: 0,
    dip: FIRST.map(() => ({ a: 0, v: 0 })), dew, splash: [], narrow: false, soil: createSoil(), wetter: true, wet: 0, pot: [2.6, 1.0, 0, IDLE], potHere: 0, from: [0, 0, 0], speed: [-SPEED, 0, 0], span: [0, 0], roaming: 0, aim: null, rnd, look: 0 };
}
export const stir = (act, leaf, push = 2.4) => { act.dip[leaf].v += push; for (const d of act.dew) if (d.leaf === leaf && d.under && d.r > 0) { d.shake = .12; } };

// aim: where the visitor points, or null for the pot to wander by itself. Returns the water that has sunk in, once per step.
export function advance(act, visit, dt) {
  const { phase, t, spot } = visit, toward = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)), h = hill(spot.x, spot.z), moving = phase === 'plant' ? t : phase === 'choose' || phase === 'arrive' || phase === 'approach' ? 0 : 99;
  act.spot = phase === 'choose' ? { x: toward(act.spot.x, spot.x, 7), z: toward(act.spot.z, spot.z, 7) } : { x: toward(act.spot.x, spot.x, 12), z: toward(act.spot.z, spot.z, 12) };
  act.life = lifeOf(visit); act.ring = toward(act.ring, phase === 'choose' ? 1 : 0, 3.5);
  const years = phase === 'years' ? clamp(t / DURATION.years) : phase === 'shore' ? 1 : 0;
  if (!visit.home || years) act.dig = moving < 99 ? ease(moving / 1.5) : years ? 1 - ease((years - .10) / .34) : 1; if (!visit.home) act.mound = moving < 99 ? ease((moving - 2.3) / 1.9) : 1;
  act.tamp = toward(act.tamp, visit.pressed / 3, 7); act.season = .76 * ease((years - .50) / .46); act.falling = ease((years - .62) / .3); act.wind = 1 + .5 * sin(PI * years);
  // the seedling: waiting, held over the chosen spot, let down, and at home
  act.hold = toward(act.hold, phase === 'choose' ? 1 : 0, 4); const bob = act.hold * (.060 + .010 * sin(visit.clock * 1.5)), u = ease((moving - 1.0) / 1.5), up = phase === 'plant' ? (REST + .060) * (1 - u) + (.006 + (SET - .006) * act.mound) * u : moving ? SET : REST + bob, press = phase === 'settle' || phase === 'water' ? .006 * (1 - act.tamp) : 0;
  act.seat = [act.spot.x, hill(act.spot.x, act.spot.z) + up + press, act.spot.z];
  act.dip.forEach((d, i) => { d.v += (-95 * d.a - 7.5 * d.v) * dt; d.a = max(-.5, min(.7, d.a + d.v * dt)); });
  for (const d of act.dew) if (d.shake > 0 && (d.shake -= dt) <= 0) { act.lost = (act.lost || []).concat(d); }

  // the pot
  const here = phase === 'water' || phase === 'rest' && (!act.narrow || visit.pouring || act.span[1] > 0); act.potHere = toward(act.potHere, here ? 1 : 0, here ? 2.2 : 2.8); if (!here && act.potHere < .01) act.potHere = 0;
  act.roaming += visit.pouring && !act.aim ? dt : 0; const goal = act.aim || (visit.pouring || act.roaming ? roam(act.roaming) : { x: .34, z: .0 }), land = act.land ||= { ...goal }; land.x = toward(land.x, goal.x, 5); land.z = toward(land.z, goal.z, 5);
  const tilt = visit.pouring ? POUR : IDLE; act.pot[3] = toward(act.pot[3], tilt, visit.pouring ? 5 : 7);
  const X = act.spot.x + land.x, Z = act.spot.z + land.z, ground = hill(X, Z) + .05, a = .72 - POUR, vx = -SPEED * cos(a), vy = SPEED * sin(a), end = (vy + sqrt(vy * vy + 2 * GRAVITY * DROP)) / GRAVITY, tip = q => [TIP[0] * cos(q) - TIP[1] * sin(q), TIP[0] * sin(q) + TIP[1] * cos(q)], o = tip(POUR), now = tip(act.pot[3]), lift = 1 - clamp((act.pot[3] - IDLE) / (POUR - IDLE)), away = 1 - act.potHere;
  const cy = cos(TURN), sy = sin(TURN), back = -vx * end - o[0] + .05 * lift + away * 1.7; act.pot[0] = X + back * cy; act.pot[1] = ground + DROP - o[1] + .05 * lift + away * .30 + .004 * sin(visit.clock * 1.3); act.pot[2] = Z + back * sy * (1 - .7 * away);
  act.from = [act.pot[0] + now[0] * cy, act.pot[1] + now[1], act.pot[2] + now[0] * sy]; act.speed = [vx * cy, vy, vx * sy];
  if (visit.pouring && act.pot[3] > .52 && act.potHere > .9) { if (act.span[1] >= end - .001 && act.span[0] > 0) act.span = [0, 0]; act.span = [0, min(end, act.span[1] + dt)]; } else if (act.span[1] > 0) { act.span = [act.span[0] + dt, min(end, act.span[1] + dt)]; if (act.span[0] >= act.span[1]) act.span = [0, 0]; }
  act.wetter = false; act.landing = act.span[1] >= end - .001 && act.span[1] > 0;
  if (act.landing) { pourAt(act.soil, land.x, land.z, dt); for (let i = 0; i < 2; i++) if (act.rnd() < dt * 42 && act.splash.length < 70) { const f = act.rnd() * 6.283, v = .10 + .30 * act.rnd(); act.splash.push({ x: X + (act.rnd() - .5) * .02, y: ground + .004, z: Z + (act.rnd() - .5) * .02, vx: cos(f) * v, vz: sin(f) * v, vy: .35 + .75 * act.rnd(), r: .0016 + .0028 * act.rnd() ** 2 }); } }
  for (const s of act.splash) { s.vy -= GRAVITY * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; } act.splash = act.splash.filter(s => s.y > hill(s.x, s.z) + .02 * (s.fall ? 0 : 1));
  if (here || act.wet) { soak(act.soil, dt); act.wetter = true; act.wet = wetness(act.soil); }
  return act;
}
