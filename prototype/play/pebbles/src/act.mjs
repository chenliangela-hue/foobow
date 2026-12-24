// Everything that moves by the stream: stones in the hand, stones finding their balance, the evening, the moon. Numbers in, numbers out.
import { STONES, bed, BOULDERS } from './place.mjs'; import { pile, settle, rockTop } from './shapes.mjs';
const { sin, cos, exp, min, max, hypot, abs, PI } = Math, clamp = n => max(0, min(1, n)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
export const GRAVITY = 5.2;                     // a little softer than the real one: these are quiet stones
export const LANDS = 12.4;                      // when, on its way, the moon touches the topmost stone
// Where every stone belongs, for a visit. Worked out once for each arrangement.
const known = new Map();
export function places(v) {
  const key = JSON.stringify([v.stones, v.order]); if (known.has(key)) return known.get(key); if (known.size > 24) known.clear();
  const { poses, top } = pile(v.order, v.order.map(i => [v.stones[i].x, v.stones[i].z])), at = v.stones.map((s, i) => s.at === 'stack' ? null : settle(bed, i, s.x, s.z, STONES[i].yaw, .16)); v.order.forEach((i, k) => { at[i] = poses[k]; });
  const r = { at, top }; known.set(key, r); return r;
}
const body = p => ({ ...p, vx: 0, vy: 0, vz: 0, mode: 'still', t: 0, from: null, to: p, wet: p.y < .06 ? 1 : 0, rock: 0, axis: 0, hop: 0, beat: 0, gone: false });
export function createAct(visit) { const { at, top } = places(visit); return advance({ clock: 0, stones: at.map(body), was: visit, aim: null, eve: visit.evening, night: 0, sway: 0, swayV: 0, tilt: [0, 0], top, moon: { x: 6, y: -9, on: 0, glow: 0, down: false }, events: [], ring: null, touch: [0, 0, .12, 0] }, visit, 0); }
// Lift, carry over, lower: one curve for a hand, an arrow key and a helper alike.
const carry = (b, to, quick) => { b.from = { x: b.x, y: b.y, z: b.z, yaw: b.yaw, a: b.a, b: b.b }; b.to = to; b.t = 0; b.mode = 'carried'; const d = hypot(to.x - b.x, to.z - b.z); b.T = quick ? .34 + .5 * min(1, d + abs(b.y - to.y) * .6) : 1.45 + .35 * d + .35 * abs(b.y - to.y); b.arch = quick ? 0 : .20 + max(0, .16 - b.y) * .5; b.drop = quick ? .045 : .030; };
export function advance(act, visit, dt) {
  const toward = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)), was = act.was; act.clock += dt; act.events = []; act.touch[3] = toward(act.touch[3], 0, 6);
  const now = places(visit); act.top = now.top;
  if (visit !== was) { act.was = visit; visit.stones.forEach((s, i) => { const b = act.stones[i]; if (visit.hand === i) { if (b.mode !== 'held') { b.mode = 'held'; b.t = 0; act.events.push({ kind: 'lift', i, wet: b.y < .05 }); } return; }
    if (b.mode === 'held' || s !== was.stones[i]) carry(b, now.at[i], b.mode === 'held' && b.y > now.at[i].y + .02); else if (b.to !== now.at[i]) { b.to = now.at[i]; if (b.mode === 'still') Object.assign(b, now.at[i]); } });
    if (visit.reduced) act.stones.forEach((b, i) => { if (visit.hand !== i) Object.assign(b, now.at[i], { mode: 'still', to: now.at[i], rock: 0, hop: 0, wet: now.at[i].y < .06 ? 1 : .3 }); }); }
  act.stones.forEach((b, i) => { const r = STONES[i].r; b.t += dt; const y0 = b.y;
    if (b.mode === 'held') { const g = act.aim ?? { x: b.to.x, y: max(b.to.y, 0) + .24, z: b.to.z }, k = 95, c = 17; for (const [p, v] of [['x', 'vx'], ['y', 'vy'], ['z', 'vz']]) { b[v] += ((g[p] - b[p]) * k - b[v] * c) * dt; b[p] += b[v] * dt; } b.a = toward(b.a, max(-.35, min(.35, b.vz * .16)), 7); b.b = toward(b.b, max(-.35, min(.35, -b.vx * .16)), 7); }
    else if (b.mode === 'carried') { const u = clamp(b.t / b.T), s = u * u * u * (u * (u * 6 - 15) + 10), f = b.from, g = b.to, side = smooth(.12, .80, u), hover = g.y + b.drop; b.vx = 0; b.vz = 0; b.x = mix(f.x, g.x, b.arch ? side : s); b.z = mix(f.z, g.z, b.arch ? side : s); b.y = mix(f.y, hover, !b.arch ? s : hover > f.y ? smooth(0, .62, u) : smooth(.34, 1, u)) + b.arch * sin(PI * u) ** 2; const nod = b.arch ? .16 * sin(PI * u) : 0; b.a = mix(f.a, g.a, s) + nod; b.b = mix(f.b, g.b, s) - nod * .6; b.yaw = mix(f.yaw, g.yaw, s) + (b.arch ? .25 * sin(PI * u) : 0); if (u >= 1) { b.mode = 'falling'; b.vy = -.05; } }
    else if (b.mode === 'falling') { const under = b.y < 0; b.vy = (b.vy - GRAVITY * (under ? .45 : 1) * dt) * (under ? exp(-dt * 5) : 1); b.y += b.vy * dt; if (b.y <= b.to.y) { b.y = b.to.y; const stack = visit.stones[i].at === 'stack', hard = min(1, abs(b.vy) / .6); b.mode = 'settling'; b.t = 0; b.rock = stack ? .052 + .05 * hard : .03; b.axis = Math.atan2(b.x + .01 * (i - 2), b.z + .013) + i * 1.3; b.beat = 0; act.events.push({ kind: stack ? 'touch' : 'bed', i, hard, order: visit.order.length }); if (stack) { act.swayV += .10 * hard; act.tilt = [cos(b.axis), sin(b.axis)]; } } }
    else if (b.mode === 'settling') { const k = exp(-3.1 * b.t), f = 9 + 9 * smooth(0, 1.6, b.t), a = b.rock * k * sin(f * b.t); b.a = b.to.a + a * cos(b.axis); b.b = b.to.b + a * sin(b.axis); b.hop = abs(a) * min(r[0], r[2]) * .62; b.x = b.to.x; b.z = b.to.z; b.y = b.to.y + b.hop; const beat = Math.floor(f * b.t / PI); if (beat > b.beat && k > .10) { b.beat = beat; if (visit.stones[i].at === 'stack') act.events.push({ kind: 'tick', i, hard: k * .5 }); } if (b.t > 1.9) { Object.assign(b, b.to); b.hop = 0; b.mode = 'still'; } }
    // coming out of the water, going into it
    if (y0 > .0 !== b.y > .0 && dt > 0 && b.mode !== 'settling' && b.mode !== 'still') { const down = b.y <= 0; act.events.push({ kind: down ? 'plop' : 'rise', i, x: b.x, z: b.z, r: r[0], hard: min(1, .35 + abs(b.y - y0) / dt * .7) }); act.ring = { x: b.x, z: b.z, r: r[0] * .8, k: down ? 1 : -.45 }; }
    b.wet = b.y - r[1] * .4 < 0 ? toward(b.wet, 1, 9) : toward(b.wet, .32, .055); });
  // the pile answers a new stone with the smallest nod
  act.swayV += (-act.sway * 130 - act.swayV * 5.5) * dt; act.sway += act.swayV * dt;
  const { phase, t } = visit, late = phase === 'moon' || phase === 'shore';
  act.eve = visit.reduced ? late ? 1 : visit.evening * .92 : toward(act.eve, late ? 1 : visit.evening * .92, late ? .9 : .42); act.night = phase === 'moon' ? smooth(.5, 8.5, t) : phase === 'shore' ? 1 : visit.reduced ? 0 : toward(act.night, 0, 3);
  // The moon comes up behind the hills, hangs over the pile for a moment, and comes down on it like one more stone. In widths of itself, from where it will rest.
  const m = act.moon; if (!late) { m.on = 0; m.down = false; m.glow = 0; m.x = 6; m.y = -9; }
  else { const s = phase === 'shore' ? 99 : t, up = smooth(3.4, 10.6, s), fall = clamp((s - 11.3) / (LANDS - 11.3)), bump = s > LANDS ? exp(-(s - LANDS) * 3.2) * abs(sin((s - LANDS) * 7.5)) * .045 : 0; m.on = smooth(2.6, 5.5, s); m.x = mix(3.1, 0, 1 - (1 - up) ** 1.6); m.y = mix(-6.4, .34, up) + (s > 11.3 ? -.34 * fall * fall : 0) + bump; m.glow = smooth(5, 13, s); if (s >= LANDS && !m.down) { m.down = true; act.events.push({ kind: 'moon', order: visit.order.length }); act.swayV += .05; } }
  if (act.ring && !act.events.some(e => e.kind === 'plop' || e.kind === 'rise')) act.ring = null; return act;
}
// Leaves on the water: carried by the current, round whatever stands in it.
export function current(x, z, solids) { let u = 0, w = .30; for (const o of solids) { const dx = x - o.x, dz = z - o.z, d2 = dx * dx + dz * dz, a2 = o.r * o.r; if (d2 > a2 * 25) continue; const k = .30 * a2 / max(d2 * d2, a2 * a2 * .8); u -= k * 2 * dx * dz; w -= k * (dz * dz - dx * dx); if (d2 < a2 * 1.25) { const d = Math.sqrt(d2) || 1e-3, p = .5 * (1.12 * o.r - d) / o.r; u += dx / d * p; w += dz / d * p; } } return [u, w]; }
export const solids = act => [{ x: 0, z: 0, r: .62 }, ...BOULDERS.map(([x, y, z, r]) => ({ x, z, r: r * .9 })), ...act.stones.flatMap((b, i) => b.y < .04 && b.y > -.2 && b.y + STONES[i].r[1] > -.02 ? [{ x: b.x, z: b.z, r: STONES[i].r[0] * .9 }] : [])];
// A finger on the water.
export function stroke(act, x, z, strength = 1) { act.touch = [x, z, .12, Math.min(1, strength)]; }
export { rockTop };
