// What moves: the line runs like a washing line over a wheel, the cards swing from it in the wind, and under each floats a lamp that waits to be lit.
import { ease } from '../../together/src/act.mjs';
const { sin, cos, min, max, exp, abs, PI } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, toward = (a, b, dt, k) => a + (b - a) * (1 - exp(-dt * k)), h = i => { const x = sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const CARD = { w: .92, h: 1.15, peg: .035 }, DUSK = .40, MOST = 9;
// Cards that have passed leave quickly, so that they never stand behind the words.
// The line in metres: s = 0 is the card in front of the visitor, s = 1 the next one. On a desk it leads away to the right, on a phone more straight ahead.
export const hang = (s_, tall) => { const s = s_ < 0 ? s_ * 2.2 : s_, x = mix(.06, 0, tall) + s * mix(1.18, .62, tall), z = mix(-2.62, -2.95, tall) - s * mix(1.10, 1.62, tall); return { x, y: mix(1.60, 1.86, tall) + .009 * s * s, z }; };
export const HAND = tall => ({ x: mix(.10, 0, tall), y: mix(1.60, 1.90, tall), z: mix(-2.22, -2.62, tall) });
// How many cards of the line a picture of this shape can show. Whatever hangs beyond its right edge is not drawn.
export const inView = (aspect, tall) => { const half = Math.tan((23 + 6 * tall) * PI / 180) * aspect; for (let s = 2; s < MOST; s += .5) { const p = hang(s, tall); if ((p.x - CARD.w * .6) / (.6 + .6 * tall - p.z) > half + .05) return s + 1; } return MOST; };
const number = id => { let n = 7; for (const c of String(id)) n = (n * 31 + c.charCodeAt(0)) % 9973; return n; };
export const createAct = ({ tall = 0, wall = 0, far = MOST } = {}) => ({ now: 0, wall, tall, far, at: 0, speed: 0, drag: 0, held: false, phase: '', dawn: DUSK, back: 0, bodies: new Map(), shown: [], mine: null, own: null, lamps: [], rings: [], events: [], warm: 0, breath: .7 });
export function ripple(act, x, z, k = 1) { act.rings = [...act.rings.slice(-6), { x, z, t: act.now, k }]; act.events.push({ kind: 'ring', x, k }); }
const wind = (w, x) => .5 + .5 * sin(w * .23 + 1.3) * sin(w * .11) + .35 * sin(w * .71 + x * .5);
export function advance(act, visit, line, dt, { still = false } = {}) {
  act.events = act.events.filter(e => e.fresh === undefined && (e.fresh = true)); act.now += dt; act.wall += dt; const w = act.now, tall = act.tall, { phase, t } = visit; act.phase = phase;
  // the line follows the visitor's hand, and settles on a card like something that has weight
  const goal = clamp(line.at + act.drag, -.45, max(0, line.cards.length - 1) + .45), was = act.speed;
  if (still) { act.at = goal; act.speed = 0; } else for (let i = 0, n = max(1, Math.ceil(dt / .012)), d = dt / n; i < n; i++) { act.speed += ((goal - act.at) * (act.held ? 160 : 26) - act.speed * (act.held ? 25 : 8.2)) * d; act.at += act.speed * d; }
  const pull = still || !(dt > 0) ? 0 : clamp((act.speed - was) / max(dt, .004), -30, 30); act.back = still ? +(['make', 'asking'].includes(phase)) : toward(act.back, ['make', 'asking'].includes(phase) ? 1 : 0, dt, 2.2);
  act.rings = still ? [] : act.rings.filter(r => w - r.t < 16);
  // every card near enough to be seen is a small pendulum: along the line it lags behind the pull, across it the wind leans on it
  act.shown = []; const alive = new Set();
  line.cards.forEach((c, i) => {
    const s = i - act.at; if (s < -1.6 || s > act.far) return; alive.add(c.id); let b = act.bodies.get(c.id); if (!b) act.bodies.set(c.id, b = { seed: h(number(c.id)), a: 0, va: 0, f: 0, vf: 0, heat: c.lit ? 1 : 0, open: c.lit ? 1 : .16 });
    const p = hang(s, tall), g = still ? 0 : (wind(w - s * .55, b.seed * 9) - .42) * .10; if (still) { b.a = b.va = b.vf = 0; b.f = .02; } else for (let k = 0, n = max(1, Math.ceil(dt / .012)), d = dt / n; k < n; k++) { b.va += (-b.a * 11 - b.va * 1.15 - pull * .055) * d; b.a = clamp(b.a + b.va * d, -.5, .5); b.vf += (-(b.f - g) * 9.5 - b.vf * 1.3 + .30 * sin(w * 1.9 + b.seed * 40) * g) * d; b.f = clamp(b.f + b.vf * d, -.7, .7); }
    const coming = phase === 'hanging' && i === 0; b.here = +(still || !coming || t > 3.0); if (coming && t > 3.0 && !b.landed) { b.landed = true; b.vf = .95; b.va = -.30; ripple(act, p.x, p.z, .8); act.events.push({ kind: 'light', i: 2 }); }
    const on = c.lit ? 1 : 0; if (on && !b.on && b.on !== undefined && !still) { ripple(act, p.x + .02, p.z + .34, 1); act.events.push({ kind: 'light', i: 3 }); b.vf -= .22; } b.on = on; b.heat = still ? on * 1.25 : toward(b.heat, on * 1.25, dt, on ? 2.6 : 2); b.open = still ? on ? 1 : .18 : toward(b.open, on ? 1 : .18, dt, 1.9);
    act.shown.push({ card: c, s, ...p, a: b.a, f: b.f, seed: b.seed, here: b.here, heat: b.heat, turn: turnOf(s, tall), lamp: { x: p.x + .03 * sin(w * .23 + b.seed * 20), y: .004 * sin(w * .9 + b.seed * 30), z: p.z + .34 + .03 * cos(w * .19 + b.seed * 30), size: mix(1.28, 1.5, tall), turn: b.seed * 6.28, heat: b.heat * (1 + .06 * sin(w * 2.1 + b.seed * 9)), kind: .4 + 2.2 * b.seed, open: b.open, lx: .02 * sin(w * .7 + b.seed * 50), lz: .015 * sin(w * .6 + b.seed * 20), seed: b.seed, d: 0 } });
  });
  for (const id of act.bodies.keys()) if (!alive.has(id)) act.bodies.delete(id);
  // the card in the visitor's hand, and its way up to the line
  const hand = HAND(tall), top = hang(0, tall), up = phase === 'hanging' ? ease((t - .3) / 2.7) : 0; act.mine = ['make', 'asking'].includes(phase) || phase === 'hanging' && t <= 3.0 && !still ? { x: mix(hand.x, top.x, up), y: mix(hand.y, top.y, up) + .16 * sin(up * PI) + (1 - up) * .012 * sin(w * .8) - (phase === 'make' && !still ? 1.9 * (1 - ease(t / 1.5)) : 0), z: mix(hand.z, top.z, up) + .30 * sin(up * PI), a: .02 * sin(w * .6) * (1 - up), f: -.05 + .02 * sin(w * .9) + .16 * sin(up * PI), turn: -.02, seed: .4, here: 1, near: 1 } : null;
  const front = act.shown.find(c => abs(c.s) < .5); act.warm = still ? +(phase === 'hanging') : toward(act.warm, phase === 'hanging' && t > 2.8 ? 1 : 0, dt, 1.4);
  act.own = front ? { x: front.lamp.x, y: 0, z: front.lamp.z, size: 1.2, heat: front.heat * (1 - .7 * act.back) } : null; act.lamps = act.shown.map(c => c.lamp).filter(l => l.z > -30); act.breath = .7; return act;
}
export const turnOf = (s, tall) => -mix(.10, .05, tall) * clamp(s, -1, 4);
