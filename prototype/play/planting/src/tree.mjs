// A maple that grows. Every branch knows when it is born and how long it becomes, so any moment between a
// seedling and a great tree is one number, `life`, from 0 to 1. Settings per level of branching follow the idea in
// EZ-Tree (github.com/dgreenheck/ez-tree, MIT); the growing is our own. Pure numbers: no graphics here.
const { sin, cos, PI, min, max, hypot, abs } = Math;
export const random = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (n, a = 0, b = 1) => max(a, min(b, n)), ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };
const unit = v => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

export function createTree({ seed = 11, crown = 1, first = 9 } = {}) {
  const rnd = random(seed), spread = (a, b) => a + (b - a) * rnd(), branches = [], leaves = [];
  // dir: heading at the start. bend: heading it slowly turns toward
  const add = b => { b.id = branches.length; b.path = Array.from({ length: b.n }, (_, i) => { const u = i / b.n, w = b.wander; return unit(b.dir.map((d, k) => d + (b.bend[k] - d) * u * b.turn + (rnd() - .5) * w)); }); b.pts = new Float32Array((b.n + 1) * 3); b.r = new Float32Array(b.n + 1); branches.push(b); return b; };
  const trunk = add({ level: 0, from: null, at: 0, n: 14, dir: unit([.06, 1, .02]), bend: unit([-.42, 1, .16]), turn: 1.25, wander: .36, born: -1, span: 1.75, young: .56, long: 2.55 * crown });
  for (let i = 0; i < first; i++) {
    const u = i / (first - 1), turn = i * 2.39996 + spread(-.3, .3), up = spread(.30, .62) + u * .75, dir = unit([cos(turn), up, sin(turn)]);
    const limb = add({ level: 1, from: trunk, at: .40 + .56 * u, n: 9, dir, bend: unit([cos(turn) * 1.3, .26 + u * .5, sin(turn) * 1.3]), turn: 1.1, wander: .34, born: .02 + .15 * u, span: .74, young: 0, long: spread(1.55, 2.05) * (1 - .34 * u) * crown });
    // leaves of its youth: they sit on the limbs themselves until the twigs have come
    for (let m = 0; m < 22; m++) { const h = turn + (m % 2 ? 1 : -1) * spread(.3, 1.5); leaves.push({ on: limb, at: .10 + .90 * m / 21, yaw: h, down: spread(.15, .8), roll: spread(-.6, .6), size: spread(.13, .185), out: spread(.05, .11), born: limb.born + .03 + .16 * m / 21, dies: .66 + spread(0, .16), seed: rnd() }); }
    const kids = 8;
    for (let j = 0; j < kids; j++) {
      const w = j / (kids - 1), side = j % 2 ? 1 : -1, a = turn + side * spread(.55, 1.05), arm = add({ level: 2, from: limb, at: .26 + .72 * w, n: 5, dir: unit([cos(a), spread(.10, .55), sin(a)]), bend: unit([cos(a), .06, sin(a)]), turn: 1, wander: .42, born: .22 + .22 * u + .16 * w, span: .52, young: 0, long: spread(.55, .92) * (1 - .30 * w) * crown });
      for (let m = 0; m < 9; m++) { const h = a + (m % 2 ? 1 : -1) * spread(.3, 1.5); leaves.push({ on: arm, at: .14 + .86 * m / 8, yaw: h, down: spread(.1, .8), roll: spread(-.6, .6), size: spread(.115, .165), out: spread(.03, .08), born: arm.born + .02 + .10 * m / 8, dies: .80 + spread(0, .16), seed: rnd() }); }
      for (let k = 0; k < 7; k++) {
        const q = k / 6, s2 = k % 2 ? 1 : -1, c = a + s2 * spread(.35, 1.1), twig = add({ level: 3, from: arm, at: .18 + .82 * q, n: 3, dir: unit([cos(c), spread(-.05, .42), sin(c)]), bend: unit([cos(c), -.12, sin(c)]), turn: 1, wander: .35, born: .40 + .22 * w + .12 * q, span: .36, young: 0, long: spread(.20, .38) * crown });
        for (let m = 0; m < 9; m++) { const h = c + (m % 2 ? 1 : -1) * spread(.2, 1.5); leaves.push({ on: twig, at: .16 + .84 * m / 8, yaw: h, down: spread(.05, .75), roll: spread(-.6, .6), size: spread(.105, .165) * (.8 + .2 * crown), out: spread(.02, .07), born: twig.born + spread(.10, .24), seed: rnd() }); }
      }
    }
  }
  return { branches, leaves, trunk, life: -1 };
}
// Work out where everything is at this moment of its life. Parents always come before children.
export function grow(tree, life) {
  if (tree.life === life) return tree; tree.life = life;
  for (const b of tree.branches) {
    const p = b.from, full = b.level ? ease((life - b.born) / b.span) * b.long : b.young + (b.long - b.young) * ease(life * 1.02) ; b.len = full;
    let base = [0, 0, 0], thick = 1; if (p) { base = point(p, b.at); thick = radius(p, b.at); }
    const r0 = b.level ? min(thick * .74, max(.0016, .0265 * full ** 1.5 + .0016)) : .0275 * full ** 1.62; b.pts.set(base); const s = full / b.n;
    for (let i = 0; i <= b.n; i++) { if (i) for (let k = 0; k < 3; k++) b.pts[i * 3 + k] = b.pts[i * 3 - 3 + k] + b.path[i - 1][k] * s; const u = i / b.n; b.r[i] = max(b.level ? .0007 : .0017, r0 * (b.level ? 1 - .82 * u : 1 - (.42 + .36 * life) * u ** 1.1)); }
  }
  return tree;
}
export function point(b, at) { const f = clamp(at) * b.n, i = min(b.n - 1, f | 0), u = f - i; return [0, 1, 2].map(k => b.pts[i * 3 + k] * (1 - u) + b.pts[i * 3 + 3 + k] * u); }
export function radius(b, at) { const f = clamp(at) * b.n, i = min(b.n - 1, f | 0), u = f - i; return b.r[i] * (1 - u) + b.r[i + 1] * u; }

// The seedling's own leaves: opposite pairs, each pair a quarter turn from the last, on red stalks.
// at: height on the stem. yaw: heading. stalk: length. size: leaf length. rise: lift of the stalk. hang: how far the blade tips down
export const FIRST = [
  { at: .985, yaw: 1.25, stalk: .062, size: .185, rise: .95, hang: .62 }, { at: .985, yaw: 4.10, stalk: .060, size: .150, rise: 1.2, hang: .05 },
  { at: .80, yaw: .22, stalk: .135, size: .205, rise: .50, hang: .40 }, { at: .80, yaw: 3.02, stalk: .140, size: .215, rise: .42, hang: .44 },
  { at: .61, yaw: 1.80, stalk: .090, size: .150, rise: .40, hang: .80 }, { at: .61, yaw: 5.10, stalk: .100, size: .140, rise: .55, hang: .20 },
  { at: .42, yaw: .50, stalk: .095, size: .140, rise: .45, hang: .50 }, { at: .42, yaw: 3.45, stalk: .090, size: .130, rise: .50, hang: .46 }
];
export const FALL = .34;                                  // by this moment the seedling's leaves have made way for the crown
export const firstLeaf = life => 1 - ease((life - .10) / (FALL - .10));
