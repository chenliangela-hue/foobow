// Everything that moves by itself: the pot, the tea, the cup on its way to him, the steam and what it shows, the rain and the sun. Numbers in, numbers out, and no picture in here.
const { max, min, exp, sin } = Math;
export const rise = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const FULL = .7;                                    // as the rules have it
export const TELL = { take: [.9, 2.3], form: [2.0, 5.2], fade: [10.2, 12.8] }; // seconds: he takes the cup, the steam gathers, and lets go again
export const createAct = () => ({ clock: 0, events: [], tilt: 0, carry: 0, run: 0, level: 0, stir: 0, given: 0, sip: 0, memory: 0, form: 0, warm: 0, sun: 0, rain: 1, gust: 0, cup: 0 });
export const formAt = t => rise(...TELL.form, t) * (1 - rise(...TELL.fade, t));
export function advance(act, v, dt) {
  act.events = []; dt = max(0, min(.1, dt)); act.clock += dt; const still = v.reduced, ease = k => still ? 1 : 1 - exp(-dt * k), at = v.phase, after = ['settle', 'shore'].includes(at), told = at === 'tell' || at === 'rest' || after;
  // the pot is lifted, leans over, and only then the tea runs; it runs out a moment after the pot has come back
  const up = at === 'pour' && v.pouring, was = act.run; act.carry += ((up ? 1 : at === 'pour' && v.level > 0 ? .55 : 0) - act.carry) * ease(up ? 5 : 2.2); act.tilt += ((up ? 1 : 0) - act.tilt) * ease(up ? 4.2 : 5.5);
  act.run += ((up && act.tilt > .72 ? 1 : 0) - act.run) * ease(up ? 9 : 12); if (still) act.run = 0; if (act.run > .2 && was <= .2) act.events.push({ kind: 'run' });
  act.level = at === 'tell' ? FULL : at === 'pour' ? v.level : act.level; act.stir += ((act.run > .2 ? 1 : 0) - act.stir) * ease(act.run > .2 ? 6 : .9);
  if (told && at === 'tell') act.memory = v.cup;
  // the cup goes over to him, and comes back empty for the next one
  const given = told ? at === 'tell' && !still ? rise(...TELL.take, v.t) : 1 : 0; act.given = at === 'tell' || still ? given : act.given + (given - act.given) * ease(2.4);
  const sip = told ? at === 'tell' && !still ? rise(TELL.take[0] + .3, TELL.take[1] + .3, v.t) : 1 : 0, had = act.sip; act.sip = at === 'tell' || still ? sip : act.sip + (sip - act.sip) * ease(2); if (act.sip > .5 && had <= .5) act.events.push({ kind: 'cup' });
  act.form = at === 'tell' ? still ? 1 : formAt(v.t) : act.form * (1 - ease(2)); act.warm += ((at === 'pour' ? .25 + .75 * v.level / FULL : told ? after ? .35 : 1 : 0) - act.warm) * ease(1);
  if (at === 'tell' && !still && v.t >= TELL.form[0] && v.t - dt < TELL.form[0]) act.events.push({ kind: 'memory', cup: v.cup });
  const sun = at === 'shore' ? 1 : at === 'settle' ? still ? 1 : rise(.4, 9.5, v.t) : 0; act.sun += (sun - act.sun) * (at === 'settle' ? 1 : ease(3)); act.rain = 1 - rise(.0, .5, act.sun);
  act.gust = still ? 0 : .5 + .3 * sin(act.clock * .23) + .2 * sin(act.clock * .61 + 2); return act;
}
