// Everything that moves in the study: the lid, the piece of incense, the ember, the air. Numbers in, numbers out.
import { INCENSE, LIP, LID, CANDLE } from './place.mjs';
const { sin, cos, exp, min, max, hypot, PI } = Math, clamp = n => max(0, min(1, n)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
export const PUFFS = 8, BED = [0, LIP - .52, 0], TOP = [0, LID.top - .02, 0], FLAME = [CANDLE[0] - .05, CANDLE[1] + .20, CANDLE[2] + .10];
export function createAct(visit) {
  return advance({ clock: 0, seen: visit.breaths, puffs: Array.from({ length: PUFFS }, () => ({ at: [0, -50, 0], v: [0, 0, 0], r: .4, age: 99 })), next: 0, still: 1, ember: 0, swell: 0, sea: visit.sea, up: 0, pour: 0, source: [...TOP], thread: 0, lid: [0, 0, 0, 0], take: { on: false, at: [0, 0, 0], tilt: 0, hot: 0 }, veil: 0, dawn: 0, chosen: visit.incense, eye: [...INCENSE[visit.incense].at], mark: 0 }, visit, 0);
}
// A hand, or a breath, passes through the air: one ring of moving air that travels on, widens and fades.
export function puff(act, at, v, r = .55) { const l = hypot(...v), k = l > 2.2 ? 2.2 / l : 1; act.puffs[act.next] = { at: [...at], v: v.map(n => n * k), r, age: 0 }; act.next = (act.next + 1) % PUFFS; }
export function kindling(t, i) { // the piece is lifted from its dish, lit at the candle and laid in the bowl; the lid makes room for it
  const a = INCENSE[i].at, from = [a[0], .20, a[2]], up = [a[0] + .3, 1.5, a[2] + .3], near = [FLAME[0] - .42, FLAME[1] + .55, FLAME[2] + .30], over = [0, LIP + 1.75, .25];
  let at; if (t < .9) at = lerp(from, up, smooth(0, .9, t)); else if (t < 2.3) { const u = smooth(.9, 2.3, t); at = lerp(up, near, u); at[2] += 1.3 * sin(PI * u); at[1] += .25 * sin(PI * u); } else if (t < 2.8) at = lerp(near, FLAME, smooth(2.3, 2.8, t)); else if (t < 3.7) at = [...FLAME]; else if (t < 5.3) { at = lerp(FLAME, over, smooth(3.7, 5.3, t)); at[1] += .55 * sin(PI * smooth(3.7, 5.3, t)); } else at = lerp(over, BED, smooth(5.3, 6.2, t));
  const open = smooth(2.6, 4.4, t) * (1 - smooth(6.3, 7.9, t)), lid = [-1.65 * smooth(.25, 1, open), 1.0 * smooth(0, .55, open) - .55 * smooth(.45, 1, open), 1.25 * smooth(.2, 1, open), .20 * open];
  return { take: { on: t < 7.6, at, tilt: .5 * smooth(.9, 2.3, t) * (1 - smooth(3.7, 5.2, t)), hot: smooth(2.8, 3.7, t) }, lid };
}
export function advance(act, visit, dt) {
  const toward = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)), { phase, t } = visit, seated = phase === 'play' || phase === 'rest', lit = seated || phase === 'rise' || phase === 'shore';
  act.clock += dt; if (visit.breaths !== act.seen) { if (visit.breaths > act.seen) { act.ember = min(1.5, act.ember + 1); act.swell = 1; puff(act, [.12 * sin(act.clock * 3), LIP + 1.25, 2.4], [.10 * sin(act.clock * 5), .10, -1.7], .75); } act.seen = visit.breaths; }
  for (const p of act.puffs) { p.age += dt; const k = exp(-dt * .75); p.v = p.v.map(n => n * k); p.at = p.at.map((n, i) => n + p.v[i] * .42 * dt + (i === 1 ? .28 * dt : 0)); p.r += .11 * dt; }
  const K = kindling(phase === 'kindle' ? t : lit ? 99 : 0, visit.incense); act.lid = K.lid; act.take = phase === 'kindle' ? K.take : { ...K.take, on: false };
  const glow = phase === 'kindle' ? smooth(5.8, 7, t) * .34 : lit ? .34 + .05 * sin(act.clock * 1.3) + .03 * sin(act.clock * 2.9) : 0; act.ember = toward(act.ember, glow, act.ember > glow ? .9 : 2.4); act.swell = toward(act.swell, 0, .75);
  act.still = toward(act.still, seated ? 1 - visit.stir : 1, visit.stir > .5 ? 3 : .8); act.sea = toward(act.sea, lit ? visit.sea : 0, 1.4);
  // where the first thread comes from: the lit piece, then the top of the mountain
  const closed = phase === 'kindle' ? t > 7.0 : lit; act.source = closed ? [...TOP] : [act.take.at[0], act.take.at[1] + .13, act.take.at[2]]; act.thread = phase === 'kindle' && !closed ? .5 * K.take.hot * (1 - smooth(5.9, 6.6, t)) : closed ? toward(act.thread, 1, 1.1) : 0;
  act.up = closed ? toward(act.up, 1, .9) : 0; act.pour = closed ? toward(act.pour, 1, .45) : 0;
  const u = phase === 'rise' ? t / 9 : 0; act.veil = phase === 'rise' ? smooth(.24, .44, u) * (1 - smooth(.50, .80, u)) : 0; act.dawn = phase === 'shore' || phase === 'rise' && u > .47 ? 1 : 0;
  act.mark = toward(act.mark, phase === 'choose' ? 1 : 0, 4); act.eye = act.eye.map((v, i) => toward(v, INCENSE[visit.incense].at[i], 3)); act.chosen = visit.incense; return act;
}
