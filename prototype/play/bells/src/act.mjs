// Everything that moves by itself: the wind, the bells, their clappers, the evening light. Numbers in, numbers out, and no picture in here.
// Each bell is a heavy pendulum. Its clapper is a lighter one that hangs inside and carries the plate the wind takes hold of.
// A bell sounds only when its clapper really touches the rim.
const { max, min, exp, abs, sin, sign, PI } = Math;
export const rise = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const NOTCH = PI / 6;                     // a plate turns by this much at a time: three notches away it stands edge on
export const CAST = [{ size: .86, beat: 2.9 }, { size: 1.18, beat: 2.3 }, { size: 1, beat: 2.6 }]; // swings in radians a second, the largest the slowest
const RIM = .13, STEP = 1 / 240, FASTER = 1.7;   // the room between clapper and rim; the clapper swings this much faster than its bell
// How strongly the air moves: quiet, then gusts. One function of time, so that it can be tested and is the same for bells and leaves.
export function wind(phase, t, clock = t) {
  const gust = .5 + .5 * sin(clock * .83) * sin(clock * .31 + 1.2), flutter = .12 * sin(clock * 3.7) + .07 * sin(clock * 6.1 + 2);
  const base = { arrive: .05, approach: .05, hang: .07, wind: .07 + .85 * rise(0, 5, t) - .46 * rise(15, 26, t), rest: .46, settle: .46 - .28 * rise(0, 12, t), shore: .18 }[phase];
  return max(0, base * (.45 + .55 * gust + flutter));
}
export const createAct = turns => ({ clock: 0, events: [], air: 0, blown: 0, evening: 0, near: 0, bells: CAST.map((c, i) => ({ ...c, i, swing: 0, speed: 0, clap: 0, rush: 0, twist: turns[i] * NOTCH, spin: 0, quiet: 0, glow: 0 })) });
// How much wind a plate takes: all of it when it faces the wind, hardly any when it stands edge on.
export const holds = twist => .06 + .94 * Math.cos(min(PI / 2, abs(twist))) ** 2;
function swing(act, b, air, dt) {
  const w = b.beat, c = w * FASTER, push = air * holds(b.twist);
  b.speed += (-w * w * sin(b.swing) - .55 * b.speed + push * .55) * dt; b.swing += b.speed * dt;
  b.rush += (-c * c * sin(b.clap) - .42 * b.rush + push * (3.4 + 4.6 * sin(act.clock * c * .97 + b.i * 2.1))) * dt; b.clap += b.rush * dt;
  const gap = b.clap - b.swing; b.quiet = max(0, b.quiet - dt);
  if (abs(gap) > RIM) {
    const hit = (b.rush - b.speed) * sign(gap); b.clap = b.swing + RIM * sign(gap);
    if (hit > 0) { b.rush = b.speed - hit * .45 * sign(gap); b.speed += hit * .05 * sign(gap); if (hit > .10 && b.quiet === 0) { const loud = min(1, hit / 1.6); b.quiet = .28; b.glow = max(b.glow, loud); act.events.push({ kind: 'ring', bell: b.i, loud }); } }
  }
}
export function advance(act, v, dt) {
  act.events = []; dt = max(0, min(.1, dt)); act.clock += dt; const ease = k => v.reduced ? 1 : 1 - exp(-dt * k);
  act.air = v.reduced ? 0 : wind(v.phase, v.t, act.clock); act.blown += act.air * dt; const late = ['wind', 'rest', 'settle', 'shore'].includes(v.phase);
  const evening = v.phase === 'wind' ? rise(3, 20, v.t) : late ? 1 : .05 * v.turns.filter(n => n === 0).length; act.evening += (evening - act.evening) * ease(1.2);
  const near = { arrive: 0, approach: rise(0, 6, v.t), hang: 1, wind: 1 - .55 * rise(4, 16, v.t), rest: .45, settle: .45 - .45 * rise(0, 12, v.t), shore: 0 }[v.phase]; act.near += (near - act.near) * ease(6);
  for (const b of act.bells) {
    const goal = v.turns[b.i] * NOTCH; b.glow *= exp(-dt * 1.1);
    if (v.reduced) { b.twist = goal; b.swing = b.speed = b.clap = b.rush = b.spin = 0; continue; }
    const before = b.twist; for (let left = dt; left > 1e-9; left -= STEP) { const h = min(STEP, left); b.spin += ((goal - b.twist) * 46 - 7.5 * b.spin) * h; b.twist += b.spin * h; swing(act, b, act.air, h); }
    if (v.phase === 'hang' && goal === 0 && v.last === b.i && before > .06 && b.twist <= .06) { b.rush += 1.5; } // as the plate comes into the wind, the bell answers once
  }
  return act;
}
