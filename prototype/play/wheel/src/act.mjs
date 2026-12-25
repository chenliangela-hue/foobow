// Everything that moves by itself around the wheel: the wind in the flags, the small bell, the light on the terrace. Numbers in, numbers out.
import { TAU, GUST } from './visit.mjs';
const { exp, max, min, sin, abs, floor } = Math, clamp = n => max(0, min(1, n)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const createAct = v => advance({ clock: 0, was: v, light: v.light, near: 0, wind: .35, blow: 0, bell: 0, bellV: 0, turns: floor(v.angle / TAU), lean: 0, speed: 0, stage: 0, events: [] }, v, 0);
export function advance(act, v, dt) {
  const toward = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)), was = act.was; act.clock += dt; act.events = []; act.was = v;
  if (v.angle < was.angle) { act.turns = 0; act.stage = 0; }
  // one stroke of the bell for every whole turn, from the peg on the rim
  const turns = floor(v.angle / TAU); if (turns > act.turns && (!v.reduced || turns !== act.turns)) { act.bellV += .8 + min(1.6, v.spin * .5); act.events.push({ kind: 'bell', hard: min(1, .35 + v.spin * .2) }); } act.turns = turns;
  act.bellV += (-act.bell * 70 - act.bellV * 1.5) * dt; act.bell += act.bellV * dt; if (abs(act.bell) > .6) { act.bell = .6 * Math.sign(act.bell); act.bellV *= -.3; }
  if (v.gust > was.gust) act.events.push({ kind: 'wind' }); if (v.spin - was.spin > 1.2 && !v.hand) act.events.push({ kind: 'push' });
  const g = v.gust > 0 ? sin(Math.PI * clamp((GUST - v.gust) / GUST)) ** .7 : 0, late = v.phase === 'dawn' || v.phase === 'shore';
  act.wind = v.reduced ? .35 : toward(act.wind, .34 + .10 * sin(act.clock * .37) + .07 * sin(act.clock * .83 + 1) + .85 * g + (late ? .16 : 0), 1.6); act.blow += dt * (.55 + 1.5 * act.wind);
  act.lean = toward(act.lean, min(.028, v.against * .10), 12); act.speed = v.spin;
  // the light on the snow, and at last the light here: it comes from the roof down to the ground
  act.light = v.reduced ? v.light : toward(act.light, v.light, 3); act.near = v.phase === 'shore' ? 1 : v.phase === 'dawn' ? smooth(1.2, 9.5, v.t) : 0;
  const stage = act.near > .55 ? 4 : v.light > .97 ? 3 : v.light > .62 ? 2 : v.light > .05 ? 1 : 0; if (stage > act.stage) act.events.push({ kind: 'light', stage }); act.stage = max(stage, act.stage); return act;
}
export { smooth };
