// Where everything stands. One unit is a metre, the water lies at 0, the visitor looks towards −z, where the sun comes up.
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const L = Math.hypot(.20, .178, 1); export const SUN = [.20 / L, .178 / L, -1 / L];
// the open water between the trees leads to the sun, with a slow bend in it
export const lane = z => -z * .20 + .9 * Math.sin(z * .085) * Math.min(1, -z / 14);
export const wide = z => 4.3 - 1.0 * Math.min(1, Math.max(0, (-z - 8) / 30));
export const FAR = -58;                                      // here the trees end and the open lake begins
export const EYE = 1.55;
export const BOAT = { x: 2.62, z: -2.55, turn: .50 };
export const BASKET = [2.02, .40, -2.1];
// the five things: where they float, how they lie
export const THINGS = [
  { id: 'bottle', at: [-.42, -1.62], turn: .7 }, { id: 'cup', at: [.42, -2.35], turn: 2.2 }, { id: 'bag', at: [-1.02, -2.95], turn: 0 },
  { id: 'can', at: [.62, -4.05], turn: -.5 }, { id: 'line', at: [-.34, -4.75], turn: 1.1 }
];
export const KINDS = 4;
export function trees() {
  const R = seeded(8861), all = [{ x: -3.35, z: -4.6, s: 1.12, k: 0 }, { x: 4.75, z: -6.9, s: 1.0, k: 1 }, { x: -4.6, z: -8.4, s: .98, k: 2 }, { x: 5.9, z: -4.3, s: .95, k: 3 }];
  for (let i = 0; i < 9000 && all.length < 170; i++) {
    const z = -4 - 56 * R() ** 1.15, side = R() < .5 ? -1 : 1, x = lane(z) + side * (wide(z) + 1.2 + 26 * R() ** 1.6), gap = 2.5 + .02 * -z;
    if (z > -9 && Math.abs(x) > 14 || all.some(t => Math.hypot(t.x - x, t.z - z) < gap)) continue; all.push({ x, z, s: .78 + .34 * R(), k: Math.floor(R() * KINDS) });
  }
  // a few that stand alone, out in the open lake
  all.push({ x: 8.2, z: -69, s: .9, k: 1 }, { x: 24.5, z: -77, s: 1.02, k: 0 }, { x: 5.4, z: -92, s: .85, k: 2 }, { x: 31, z: -98, s: .8, k: 3 }, { x: 2.5, z: -73, s: .72, k: 3 });
  return all.map((t, i) => ({ ...t, turn: R() * 6.283, tone: R(), thick: i < 4 ? .95 : .40 + .50 * R() })).sort((a, b) => b.z - a.z);
}
