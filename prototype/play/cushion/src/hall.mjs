// The hall in numbers: one description for the picture, the light that bounces in it, the camera and the rules.
// Metres. x to the right, y up, the doors stand at z = 0 and open toward the courtyard at negative z.
export const COLUMN = .19, INNER = .235;
export const FRONT = [-6.2, -2.25, 2.25, 6.2];             // columns of the front wall
export const HALL = { x: 7.2, back: 10, sill: .14, door: 2.86, rail: 3.0, light: 3.50, beam: 3.78 };
export const BAY = 2.04, LEAF = 1.02, SIDE = { from: 2.45, leaf: .885, n: 4 };
export const roof = z => 4.02 + .42 * (z < 4.6 ? z : 9.2 - z); // underside of the roof boards: it rises to a ridge
export const SUN = (v => v.map(n => n / Math.hypot(...v)))([.30, .37, -.90]);
export const SEATS = [{ x: -1.38, z: 3.55 }, { x: 0, z: 3.75 }, { x: 1.38, z: 3.55 }, { x: -.78, z: 5.15 }, { x: .78, z: 5.15 }];
export const TABLE = { z: 1.72, w: 1.36, d: .44, h: .335 }, TIP = [0, .690, 1.72], BOWL = { x: .43, z: 1.76 }, LAMPS = [[-.52, .43, 1.70], [-.33, .43, 1.62]];
// Four leaves fold away in pairs, outward, like a screen. Where a leaf begins, and which way it heads.
export const MOST = 1.49;
export function leaf(i, open) {                            // 0 1 on the left, 2 3 on the right; 0 and 3 hang on the frame
  const s = i < 2 ? -1 : 1, a = MOST * open, c = Math.cos(a), n = Math.sin(a), outer = i === 0 || i === 3, x = s * BAY, k = .032 * n;
  return outer ? { x, z: 0, dir: [-s * c, -n], side: s } : { x: x - s * (c * LEAF + k), z: -n * LEAF, dir: [-s * c, n], side: s };
}
// The size of the box in which the bounced light is stored
export const PROBES = { x: 58, y: 24, z: 40, from: [-7.1, .02, .06], to: [7.1, 5.9, 9.9] };
