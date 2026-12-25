// The hilltop and the water in it. Numbers only, shared by the picture and the rules.
import { random } from './tree.mjs';
const { exp, hypot, max, min, floor, sin, cos } = Math;
const table = (() => { const r = random(77), t = new Float32Array(4096); for (let i = 0; i < 4096; i++) t[i] = r(); return t; })();
const at = (x, y) => table[(x & 63) + ((y & 63) << 6)], soft = f => f * f * (3 - 2 * f);
export function noise(x, y) { const i = floor(x), j = floor(y), u = soft(x - i), v = soft(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }
// A calm crown of ground that falls away toward the valley.
export function hill(x, z) {
  const far = max(0, -1.55 - z + .12 * sin(x * .9)), side = max(0, Math.abs(x + .3) - 2.6);
  return .16 * (noise(x * .55 + 3, z * .55 + 9) - .5) + .06 * (noise(x * 1.7, z * 1.7 + 4) - .5) - .30 * far ** 1.55 - .035 * side ** 1.7 - .012 * max(0, z - .8) ** 2 + .30 * exp(-(((x + 2.75) / 1.1) ** 2) - ((z + 1.15) / 1.0) ** 2);
}

// Wetness around the maple. `shine` lies on top and sinks in quickly; `damp` stays.
export const PATCH = .72, CELLS = 96;                      // half the width of the square, and cells across
export const createSoil = () => ({ shine: new Float32Array(CELLS * CELLS), damp: new Float32Array(CELLS * CELLS), clock: 0 });
export const ROOTS = .40;                                  // the earth that matters: within this distance of the stem
export function pourAt(soil, dx, dz, dt, reach = .058) {
  const c = v => (v / PATCH * .5 + .5) * CELLS - .5, X = c(dx), Z = c(dz), R = reach / PATCH * .5 * CELLS;
  for (let j = max(0, floor(Z - R * 3)); j <= min(CELLS - 1, Z + R * 3); j++) for (let i = max(0, floor(X - R * 3)); i <= min(CELLS - 1, X + R * 3); i++) { const k = exp(-((i - X) ** 2 + (j - Z) ** 2) / (R * R)), n = j * CELLS + i; soil.shine[n] = min(1.2, soil.shine[n] + k * dt * 5.5); }
}
export function soak(soil, dt) {
  soil.clock += dt; const n = CELLS, s = soil.shine, d = soil.damp, w = min(.24, dt * 5);
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; s[k] += (s[k - 1] + s[k + 1] + s[k - n] + s[k + n] - 4 * s[k]) * w * .55; }
  for (let k = 0; k < n * n; k++) { const sink = min(s[k], s[k] * dt * 1.15 + dt * .02); s[k] -= sink; d[k] = min(1, d[k] + sink * 1.15); }
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i, m = max(d[k - 1], d[k + 1], d[k - n], d[k + n]); if (m > d[k] + .12) d[k] += (m - .12 - d[k]) * dt * 1.6; }
}
export function wetness(soil) { let sum = 0, all = 0; for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) { if (hypot((i + .5) / CELLS - .5, (j + .5) / CELLS - .5) * 2 * PATCH > ROOTS) continue; all++; sum += min(1, soil.damp[j * CELLS + i] * 1.35); } return sum / all; }

// Where the water goes when the visitor lets the pot find its own way: a slow round about the stem.
export const roam = t => { const r = .19 + .06 * sin(t * .61), a = t * .85 + .3; return { x: cos(a) * r + .02, z: sin(a) * r * .72 + .13 }; };
