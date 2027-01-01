// Everything that moves by itself: the boat on the water, the oar, the mist, the morning, the birds. Numbers in, numbers out, and no picture in here.
const { max, min, exp, sin } = Math;
export const rise = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const SWAP = 3.4;       // seconds into the landing, when the mist is thickest: the near bank takes the place of the far one, and she has stepped ashore
export const BIRDS = .46;      // where on the river the egrets fly up
export const createAct = () => ({ clock: 0, events: [], flow: 0, speed: 0, roll: 0, turn: 0, oar: 0, reach: 0, pitch: 0, lift: 0, surge: 0, morning: 0, mist: .5, veil: 0, bank: 0, near: 0, aboard: 1, hand: 0, birds: -1, strokes: 0, said: 0 });
// How thick the mist lies: thick in the night, thinner with the sun, and once more for a moment before the bank.
export const mistAt = way => .62 - .30 * rise(.35, .95, way) + .20 * rise(.10, .25, way) * (1 - rise(.30, .55, way));
export const morningAt = way => rise(.34, .97, way);
export const veilAt = t => rise(.6, SWAP - .3, t) * (1 - rise(SWAP + .3, 7.5, t));
export function advance(act, v, dt) {
  act.events = []; dt = max(0, min(.1, dt)); act.clock += dt; const c = act.clock, still = v.reduced, ease = k => still ? 1 : 1 - exp(-dt * k), at = v.phase;
  const past = ['ashore', 'settle', 'shore'].includes(at), way = at === 'arrive' ? 0 : v.way;
  if (v.strokes > act.strokes) { act.strokes = v.strokes; if (!still) { act.reach = v.side; act.turn += -v.side * .030 * v.force; act.surge += .9 * v.force; act.events.push({ kind: 'stroke', side: v.side, loud: v.force }); } }
  else if (v.strokes < act.strokes) act.strokes = v.strokes;
  const gliding = at === 'cross' ? v.speed : at === 'land' ? .05 * (1 - rise(2, 7, v.t)) : 0; act.speed = gliding; act.flow += (gliding * 9 + .10) * (still ? 0 : dt);
  // the oar goes over to its side and waits there; the boat answers with a slow roll and comes back
  act.oar += (act.reach - act.oar) * ease(3.2); act.turn -= act.turn * ease(.9); act.surge -= act.surge * ease(1.5);
  act.roll = still ? 0 : .010 * sin(c * .83) + .006 * sin(c * 1.37 + 1) + act.turn; act.pitch = still ? 0 : .5 * sin(c * .71 + 2) + .3 * sin(c * 1.13) + act.surge; act.lift = still ? 0 : .6 * sin(c * .97) + .4 * sin(c * .59 + 1);
  act.morning += ((past || at === 'land' ? 1 : morningAt(way)) - act.morning) * ease(.8); act.mist += ((past ? .22 : at === 'land' ? .32 : mistAt(way)) - act.mist) * ease(.7);
  act.veil = still || at !== 'land' ? 0 : veilAt(v.t); act.bank = past || at === 'land' && v.t >= SWAP ? 1 : 0;
  act.near = act.bank ? (at === 'land' ? .7 * rise(SWAP, 9, v.t) : .7 + .3 * rise(0, 12, at === 'settle' ? v.t : at === 'shore' ? 12 : 0)) : way;
  act.aboard = 1 - act.bank; act.hand += ((at === 'cross' ? 1 : 0) - act.hand) * ease(1.6);
  if (at === 'cross' && !still && act.birds < 0 && way >= BIRDS) { act.birds = 0; act.events.push({ kind: 'birds' }); } else if (act.birds >= 0) act.birds += dt; if (at === 'arrive') act.birds = -1;
  if (at === 'land' && !still && v.t >= 6.4 && v.t - dt < 6.4) act.events.push({ kind: 'touch' });
  return act;
}
