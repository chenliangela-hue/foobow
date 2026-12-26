// The stream in numbers: one description for the picture, the water, the stones and the rules.
// One unit is one metre. x to the right, y up, z toward the visitor. y = 0 is the water. It runs toward the visitor, along +z.
const { sin, cos, exp, max, min, floor, hypot } = Math;
export const FIELD = { x0: -2.4, x1: 2.4, z0: -5.08, z1: 2.6, w: 320, h: 512 };   // the piece of water that is really worked out
// The five stones a visitor may lift. r: half length, half height, half depth. e: how square. wob: how uneven
export const STONES = [
  { id: 'slate', r: [.262, .080, .205], e: 2.45, wob: .050, seed: 3, yaw: .35 },
  { id: 'jasper', r: [.205, .092, .168], e: 2.30, wob: .070, seed: 11, yaw: -.5 },
  { id: 'granite', r: [.166, .086, .146], e: 2.25, wob: .055, seed: 23, yaw: .9 },
  { id: 'agate', r: [.128, .074, .108], e: 2.15, wob: .055, seed: 37, yaw: -.2 },
  { id: 'quartz', r: [.086, .067, .078], e: 2.05, wob: .040, seed: 41, yaw: .5 }
];
export const ROCK = { at: [0, -.135, 0], r: [.70, .300, .52], e: 3.1, wob: .055, seed: 5 };           // the broad rock in the middle of the stream
// other rocks, x, y, z, radius, how flat, seed. They stand still and shape the current
export const BOULDERS = [[-1.62, -.06, -1.35, .52, .72, 1], [1.72, -.05, -.62, .58, .74, 2], [1.28, -.10, -2.15, .34, .70, 3], [-2.35, .05, -.05, .62, .78, 4], [-1.05, -.10, -3.05, .36, .66, 5], [2.55, .02, .9, .70, .70, 6], [-2.2, .08, -3.3, .80, .82, 7], [2.45, .10, -3.6, .95, .85, 8], [.35, -.12, -4.35, .40, .62, 9], [-2.9, .12, -5.9, 1.2, .8, 10], [3.6, .2, -6.4, 1.5, .85, 11], [1.1, -.05, -6.6, .62, .62, 12], [-2.75, .02, 1.7, .55, .72, 13]];
// where the stones lie before anybody has lifted one: a low bar of gravel, on wide screens to the left, on tall ones in front
const BAR = [[[-1.30, 1.02], [-.27, 1.02]], [[-.86, .78], [.255, 1.05]], [[-.70, 1.24], [-.265, 1.42]], [[-1.12, 1.42], [.045, 1.36]], [[-.42, .92], [.285, 1.40]]];
export const onBar = (i, tall) => BAR[i][tall > .5 ? 1 : 0];
export const STREAM = [[-1.02, .10], [.98, .52], [-.86, -.86], [1.02, -.98], [-.10, -1.32]];              // where a stone goes when somebody only asks for "into the water"
const table = (() => { let s = 20261224; const t = new Float32Array(4096); for (let i = 0; i < 4096; i++) { s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; t[i] = ((s ^ (s >>> 13)) & 65535) / 65535; } return t; })();
const soft = f => f * f * (3 - 2 * f), at = (i, j, k) => table[(i * 73 ^ j * 179 ^ k * 283) & 4095];
export function noise(x, y, z = 0) { const i = floor(x), j = floor(y), k = floor(z), u = soft(x - i), v = soft(y - j), w = soft(z - k), l = (a, b, t) => a + (b - a) * t, s = q => l(l(at(i, j, q), at(i + 1, j, q), u), l(at(i, j + 1, q), at(i + 1, j + 1, q), u), v); return l(s(k), s(k + 1), w); }
export const smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return soft(x); };
export const middle = z => z < -1 ? .85 * (1 - cos((z + 1) * .42)) : 0;                                 // the stream comes round a bend
// the ground under the water and on both sides
export function bed(x, z) {
  const d = Math.abs(x - middle(z)) / (1.80 + .22 * sin(z * .7 + 1)), bank = smooth(.66, 1.30, d) * .50 + max(d - 1.2, 0) * .55;
  const bar = .235 * exp(-(((x + .46) / 1.28) ** 4) - ((z - 1.20) / .74) ** 4);
  return -.265 + .05 * (noise(x * .9 + 5, z * .9) - .5) * 2 + bank + bar * (1 - smooth(.8, 1.3, d)) + .028 * (noise(x * 3.1, z * 3.1 + 7) - .5) + .10 * smooth(1.1, 2.2, d) * (noise(x * 1.3 + 9, z * 1.3) - .3) * 2;
}
// A stone let go over the water finds a free berth: not in the rock, not on another stone, not on dry land.
export function berth(x, z, r, others = []) {
  const solid = [{ x: 0, z: 0, r: [ROCK.r[0] + .02, ROCK.r[2] + .05] }, ...BOULDERS.map(([a, , b, s]) => ({ x: a, z: b, r: [s * .95, s * .95] })), ...others];
  for (let n = 0; n < 40; n++) { let moved = false; x = max(-1.45, min(1.35, x)); z = max(-2.4, min(1.75, z)); for (const o of solid) { const a = o.r[0] + r, b = o.r[1] + r; let dx = (x - o.x) / a, dz = (z - o.z) / b, d = hypot(dx, dz); if (d < .999) { if (d < 1e-3) { dx = .6; dz = .8; d = 1; } x = o.x + dx / d * a * 1.002; z = o.z + dz / d * b * 1.002; moved = true; } } if (!moved) break; }
  return [x, z];
}
