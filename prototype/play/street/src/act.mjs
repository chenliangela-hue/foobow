// Everything that moves by itself: the lamps, the flowers, the neighbours' lights, the wind. Numbers in, numbers out.
import { DOORS } from './place.mjs';
export const rise = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * x * (x * (x * 6 - 15) + 10); };
// an old enamel lamp: one breath, a small hesitation, then steady; never a flash
export const lampAt = s => Math.max(0, .62 * rise(0, .9, s) - .20 * rise(.8, 1.3, s) + .58 * rise(1.3, 3.2, s));
export const bloomAt = (s, door) => door ? rise(.6, 8, s) : rise(1.8, 12, s);
const LIT = 99, WAKE = 1.2, APART = 1.5;       // the neighbours begin after a breath, one after another
const late = v => ['stroll', 'rest', 'home', 'shore'].includes(v.phase);
export const createAct = v => advance({ clock: 0, since: v.lit.map(l => l ? LIT : 0), whole: 0, gust: 0, lamps: [], blooms: [], all: 0, wind: .3, events: [] }, v, 0);
export function advance(act, v, dt) {
  act.events = []; act.clock += dt; act.whole = late(v) ? act.whole + dt : 0; act.gust *= Math.exp(-dt * .9); let turn = 0;
  for (let i = 0; i < DOORS; i++) {
    const due = v.lit[i] || late(v) && act.whole >= WAKE + APART * turn++, was = act.since[i];
    act.since[i] = !due ? 0 : v.reduced ? LIT : was + dt; if (due && !was && act.since[i]) act.events.push({ kind: v.lit[i] ? 'lamp' : 'neighbour', door: i });
    act.lamps[i] = lampAt(act.since[i]); act.blooms[i] = bloomAt(act.since[i], i);
  }
  act.all = late(v) ? v.reduced ? 1 : rise(2, 9, act.whole) : 0;
  act.wind = v.reduced ? .3 : .30 + .10 * Math.sin(act.clock * .31) + .07 * Math.sin(act.clock * .77 + 1) + act.gust; return act;
}
// A hand that brushes the flowers moves the air a little.
export const stir = act => { act.gust = Math.min(.8, act.gust + .45); };
