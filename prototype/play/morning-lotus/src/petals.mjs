// The shape of a lotus, in plain numbers. The picture and the dewdrop both read it, so a drop always lies on its petal.
// Local space: the flower stands at 0,0,0, a petal is about 1 long, y is up.
export const WHORLS = [      // from the outside in. Angles above level at the base, the middle and the tip
  { n: 6, turn: 0.52, length: 1.00, width: 0.300, cup: 0.42, open: [0.80, 0.2, -0.45], half: [1.12, 0.92, 0.7], shut: [1.0, 1.62, 2.415] },
  { n: 8, turn: 0.1, length: 1.00, width: 0.285, cup: 0.50, open: [0.94, 0.5, 0.1], half: [1.2, 1.12, 1.1], shut: [1.05, 1.62, 2.417] },
  { n: 7, turn: 0.4, length: 0.92, width: 0.260, cup: 0.58, open: [1.12, 0.82, 0.62], half: [1.28, 1.28, 1.4], shut: [1.12, 1.62, 2.435] }
];
export const PETALS = WHORLS.flatMap((w, whorl) => Array.from({ length: w.n }, (_, i) => {
  const k = whorl * 10 + i, wild = s => { const x = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x) - .5; };
  return { whorl, azimuth: w.turn + (i + wild(1) * .16) / w.n * Math.PI * 2, tilt: wild(2) * .16, size: 1 + wild(3) * .09, seed: wild(4) + .5 };
}));

export const ROOT = .10;                                // petals grow from the rim of the heart
const STEPS = 48, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const angle = ([a, m, b], u) => a + (4 * m - 3 * a - b) * u + 2 * (a + b - 2 * m) * u * u;   // through the three angles
const spines = new Map();
function spine(i, pose) {
  const key = i + pose; let s = spines.get(key); if (s) return s;
  const p = PETALS[i], w = WHORLS[p.whorl], len = w.length * p.size, at = u => angle(w[pose], u) + p.tilt * (pose === 'open' ? 1 : .25) * u;
  let r = ROOT, y = .012 * p.whorl; s = [[r, y, at(0)]];
  for (let k = 1; k <= STEPS; k++) { const t = at((k - .5) / STEPS); r += Math.cos(t) * len / STEPS; y += Math.sin(t) * len / STEPS; s.push([r, y, at(k / STEPS)]); }
  spines.set(key, s); return s;
}
export function halfWidth(i, u) {
  const p = PETALS[i], W = WHORLS[p.whorl].width * p.size, m = .60; u = clamp(u);
  return W * (u < m ? .17 + .83 * Math.sin(Math.PI / 2 * u / m) ** 1.15 : Math.max(0, Math.cos(Math.PI / 2 * (u - m) / (1 - m))) ** 1.05);
}
// A point on petal i. u runs from the heart to the tip, v from edge to edge (-1 to 1). dip bends the petal down.
export function onPetal(i, u, v = 0, pose = 'open', dip = 0) {
  const s = spine(i, pose), x = clamp(u) * STEPS, k = Math.min(STEPS - 1, x | 0), f = x - k, a = s[k], b = s[k + 1], p = PETALS[i], w = halfWidth(i, u);
  const t = a[2] + (b[2] - a[2]) * f, wave = .030 * Math.sin(u * 11 + p.seed * 30 + v * 2) * Math.abs(v) ** 3 * u, bowl = WHORLS[p.whorl].cup * (1.15 - .55 * Math.sin(Math.PI * clamp(u * .9))) * (1 - .55 * clamp((u - .55) / .45));
  const up = w * v * v * bowl + wave * (pose === 'open' ? 1 : .3);
  let r = a[0] + (b[0] - a[0]) * f - Math.sin(t) * up, y = a[1] + (b[1] - a[1]) * f + Math.cos(t) * up; const side = w * v * (1 - .10 * v * v * bowl);
  if (dip) { const q = -dip * (.3 + .7 * u), c = Math.cos(q), n = Math.sin(q), dr = r - ROOT; r = ROOT + dr * c - y * n; y = dr * n + y * c; }
  const c = Math.cos(p.azimuth), n = Math.sin(p.azimuth); return [r * c - side * n, y, r * n + side * c];
}
// How steeply the middle of the petal falls toward its tip, as an angle. Positive is downhill.
export function fall(i, u, dip = 0) { const s = spine(i, 'open'), x = clamp(u) * STEPS, k = Math.min(STEPS - 1, x | 0); return dip * (.3 + .7 * u) - (s[k][2] + (s[k + 1][2] - s[k][2]) * (x - k)); }
export const lengthOf = i => WHORLS[PETALS[i].whorl].length * PETALS[i].size;
