// The lake, in metres. The visitor stands on a stone step at 0,0 and looks toward -z. Out on the water the lamps lie together as one great lotus.
export const TAU = Math.PI * 2;
export const FLOWER = [0, -22];                 // the middle of the great lotus: x, z
export const HAND = [.02, -1.42];               // where the visitor's own lamp waits, close to the step
export const FIELD = 26;                        // half the side of the square of water that lamps light up
const wrap = a => a - TAU * Math.round(a / TAU);
// Petals of the great lotus: how many, turned by, from which radius, to which, half as wide as (in radians)
export const PETALS = [
  { n: 8, turn: TAU / 16, from: 1.8, to: 5.7, wide: .355 }, { n: 8, turn: 0, from: 3.2, to: 9.3, wide: .365 },
  { n: 16, turn: TAU / 32, from: 6.4, to: 12.8, wide: .190 }, { n: 16, turn: 0, from: 9.4, to: 16.6, wide: .192 }
];
const outline = s => Math.sin(Math.PI * Math.min(1, Math.max(0, s)) ** .80) ** .82;
const covers = (p, a, r) => { const s = (r - p.from) / (p.to - p.from); if (s < 0 || s > 1) return r < p.from; const step = TAU / p.n, d = Math.abs(wrap(a - p.turn - step * Math.round((a - p.turn) / step))); return d < p.wide * outline(s) + .02; };
const turnOf = (k, n) => { let r = 0; for (let m = n; m > 1; m /= 2) { r = r * 2 + (k & 1); k >>= 1; } return r; };
// Every place on the lake, in the order in which it is taken: the first in the middle, then a ring, then petal after petal outward.
export function seats(gap = .70) {
  const out = [{ x: 0, z: 0, layer: 0 }], far = (x, z) => out.every(o => Math.hypot(o.x - x, o.z - z) > gap * .80);
  for (const i of [8, 4, 6, 2, 0, 5, 1, 7, 3]) { const a = i / 9 * TAU + TAU / 4; out.push({ x: Math.cos(a) * 1.06, z: Math.sin(a) * 1.06, layer: 0 }); }
  PETALS.forEach((p, layer) => {
    const line = []; let was = null, run = gap; for (let i = 0; i <= 900; i++) { const s = i / 900, r = p.from + (p.to - p.from) * s, a = p.wide * outline(s), q = [r * Math.cos(a), r * Math.sin(a)]; if (was) run += Math.hypot(q[0] - was[0], q[1] - was[1]); was = q; if (run >= gap || i === 900) { line.push([a, r, s]); run = 0; } }
    // one whole petal after another, always the one farthest from the last ones, so that the flower stays in balance while it opens
    const order = Array.from({ length: p.n }, (_, k) => k).sort((a, b) => turnOf(a, p.n) - turnOf(b, p.n)); for (const k of order) for (const [a, r] of line) for (const side of a < .004 ? [1] : [1, -1]) { const t = p.turn + k * TAU / p.n + side * a, x = Math.cos(t) * r, z = Math.sin(t) * r; if (PETALS.slice(0, layer).some(o => covers(o, t, r)) || !far(x, z)) continue; out.push({ x, z, layer: layer + 1 }); }
  });
  return out;
}
// Few people float well apart, so that two lamps are never taken for one and its reflection. The more come, the closer they gather into the flower.
export const apart = others => { const u = Math.min(1, Math.max(0, others) / 48); return 1 + 1.35 * (1 - u * u * (3 - 2 * u)); };
export const reachOf = (all, n) => all.slice(0, Math.max(1, n)).reduce((m, s) => Math.max(m, Math.hypot(s.x, s.z)), 0);
// Of the first n places the visitor gets one close to the shore and a little to the right, clear of the words, so that their own lamp is easy to find.
export const mine = (all, n, right = .62) => { const near = s => s.z + s.x * right; let best = 0; for (let i = 1; i < Math.min(n, all.length); i++) if (near(all[i]) > near(all[best]) + 1e-6) best = i; return best; };
