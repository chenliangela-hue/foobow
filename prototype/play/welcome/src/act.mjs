// What moves. The visitor's own lamp opens while they type and then carries the message over the lake. Six dark lamps drift in, and each number lights one.
import { breath, ease, SPEED } from '../../together/src/act.mjs';
const { sin, cos, min, max, exp, abs, PI } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, toward = (a, b, dt, k) => a + (b - a) * (1 - exp(-dt * k)), h = i => { const x = sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const SIX = [0, 1, 2, 3, 4, 5];
// Six in a gentle bow, wide on a desk, close together on a phone.
export const row = (i, tall) => { const u = (i - 2.5) / 2.5, gap = mix(.60, .222, tall); return [u * 2.5 * gap, mix(-2.75, -2.62, tall) - .30 * (1 - u * u) * mix(1, .4, tall)]; };
export const HEART = [0, -4.7];
const ring = (i, t, wide) => { const a = i / 6 * PI * 2 + PI / 6 + t * .045; return [HEART[0] + cos(a) * wide, HEART[1] + sin(a) * wide * .86]; };
const lamp = i => ({ x: 0, y: 0, z: -60, size: 1, turn: h(i + 4) * 6.28, heat: 0, kind: .15 + .22 * i, open: .12, lx: 0, lz: 0, seed: h(i + 2), here: 0, d: 0 });
export const createAct = ({ tall = 0, wall = 0 } = {}) => ({ now: 0, wall, tall, phase: '', typed: 0, ready: false, count: 0, lit: 0, own: { ...lamp(9), kind: 0, seed: .37 }, six: SIX.map(lamp), lamps: [], rings: [], events: [], dawn: 0, breath: .7, wide: 1.9 });
export function ripple(act, x, z, k = 1) { act.rings = [...act.rings.slice(-6), { x, z, t: act.now, k }]; act.events.push({ kind: 'ring', x, k }); }
export function advance(act, visit, dt, { still = false } = {}) {
  act.events = act.events.filter(e => e.fresh === undefined && (e.fresh = true)); act.now += dt; act.wall += dt; const { phase, t } = visit, tall = act.tall, o = act.own, w = act.now, to = (a, b, k) => still ? b : toward(a, b, dt, k), first = phase !== act.phase, was = act.phase; act.phase = phase;
  const b = act.breath = still ? .7 : breath(act.wall), tide = mix(.78, 1.16, b);
  act.rings = still ? [] : act.rings.filter(r => w - r.t < 16); const lift = (x, z) => { let s = 0; for (const r of act.rings) { const age = w - r.t, q = Math.hypot(x - r.x, z - r.z) - age * SPEED; if (abs(q) < 2.6) s += r.k * exp(-q * q * 1.5) * exp(-age * .11) * (1 - exp(-age * 5)); } return min(s, 1.4); };
  // the visitor's own lamp: it waits by the step, crosses the lake, and is back in the middle when the six have known them
  const near = [0, mix(-2.35, -5.6, tall)], away = ['code', 'asking'].includes(phase), back = ['opening', 'name', 'home'].includes(phase);
  if (first && phase === 'sending' && !still) { ripple(act, near[0], near[1], .6); act.events.push({ kind: 'sailing' }); } if (first && phase === 'opening') act.events.push({ kind: 'kindling' }); if (first && phase === 'home' && was) act.events.push({ kind: 'together' });
  const cross = phase === 'sending' ? ease(t / 7.4) : 0, come = phase === 'opening' ? ease((t - .5) / 4.2) : back ? 1 : 0;
  if (away) { o.x = 0; o.z = -44; o.heat = 0; } else if (back) { o.x = HEART[0] + .02 * sin(w * .4); o.z = mix(-19, HEART[1], come); } else { o.x = to(o.z < -30 ? near[0] : o.x, near[0], 2) + (phase === 'sending' ? .5 * sin(cross * PI) ** 2 * dt * 4 * (1 - cross) : 0); o.z = phase === 'sending' ? mix(near[1], -34, cross) : near[1]; }
  const own = { mail: act.ready ? .42 : .10 * act.typed, waking: 0, closed: .5, sending: 1.35 }[phase] ?? (back ? 1.35 * ease(come * 1.6) : 0), open = { mail: .12 + .62 * act.typed + (act.ready ? .14 : 0), waking: .12, closed: .55, sending: 1 }[phase] ?? 1;
  if (!away) { o.heat = to(o.heat, own * tide, phase === 'sending' ? 2.6 : 1.8); o.open = to(o.open, open, 2.2); } o.size = to(o.size, back ? mix(1.55, 1.3, tall) : mix(1.5, 2.3, tall), 3); o.here = 1; o.turn = .3 + .06 * sin(w * .2) + come * 1.2; o.lx = .02 * sin(w * .8); o.lz = .02 * sin(w * .7 + 2) - .08 * sin(PI * clamp(cross)); o.y = .004 * sin(w * .9) + .02 * lift(o.x, o.z);
  // the six
  const drawn = ['code', 'asking', 'opening', 'name', 'home'].includes(phase) || phase === 'sending' && t > 2.4; act.wide = to(act.wide, phase === 'home' ? mix(3.1, 1.5, tall) : mix(2.0, 1.12, tall), .6); let lit = 0;
  act.six.forEach((l, i) => {
    const [rx, rz] = row(i, tall), gather = phase === 'opening' ? ease((t - .7 - .10 * abs(i - 2.5)) / 3.6) : back ? 1 : 0, [cx, cz] = ring(i, still ? 0 : w, act.wide); if (first && phase === 'code' && was !== 'asking') l.heat = 0; l.here = to(l.here, drawn ? 1 : 0, .9);
    const out = 1 - ease(l.here), side = i < 3 ? -1 : 1; l.x = mix(rx, cx, gather) + side * out * 4.5 + .012 * sin(w * .31 + l.seed * 40); l.z = mix(rz, cz, gather) - out * 6 + .012 * cos(w * .27 + l.seed * 60);
    const on = back || i < act.count, next = phase === 'code' && i === act.count, ask = phase === 'asking' ? .75 + .35 * sin(w * 3 - i * .7) : 1; if (on) lit++;
    // a number is there: the flame jumps up and the petals fall open. It is taken back: they close more slowly than they opened
    const s = lift(l.x, l.z); l.heat = to(l.heat, on ? 1.2 * tide * ask * (1 + .9 * s) * (phase === 'home' ? 1.1 : 1) : 0, on ? 5.5 : 2.2); l.open = to(l.open, on ? 1 : next ? .30 + .05 * sin(w * 1.6) : .14, on ? 4 : 1.7);
    l.size = mix(1.18, .49, tall) * mix(1, mix(1.12, 1.85, tall), gather); l.y = .003 * sin(w * .9 + l.seed * 30) + .026 * s; l.lx = .02 * sin(w * .7 + l.seed * 50) + .05 * s; l.lz = .015 * sin(w * .6 + l.seed * 20);
  });
  if (lit > act.lit && !back && !still) { const [x, z] = row(lit - 1, tall); act.rings = [...act.rings.slice(-6), { x, z, t: w, k: .45 }]; act.events.push({ kind: 'light', i: lit - 1 }); } act.lit = lit;
  act.dawn = to(act.dawn, phase === 'home' ? 1 : 0, phase === 'home' ? .34 : .8);
  act.lamps.length = 0; act.lamps.push(...act.six.filter(l => l.here > .02)); if (!away) act.lamps.push(o);
  return act;
}
