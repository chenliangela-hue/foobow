// Where everything stands. One unit is a metre, the path lies at 0, the visitor looks towards −z, where the lake is and the sun stands.
export const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const L = Math.hypot(.60, .345, 1); export const SUN = [.60 / L, .345 / L, -1 / L];
export const EYE = 1.6, HALF = 1.5, LAKE = -.45, END = -49;      // half the width of the path; the level of the lake; the last stone of the path
export const lane = z => 1.15 * Math.sin(z * .075) * Math.min(1, Math.max(0, -z / 9));
// the lake: beyond the end of the path, and all along on the right, behind the trees. How many metres of dry land are left here?
export const land = (x, z) => { const front = z - END - .4 - 1.3 * Math.sin(x * .21 + 1.2) - .6 * Math.sin(x * .53), right = 10.5 + 1.6 * Math.sin(z * .16 + 1) + .5 * Math.sin(z * .47) - x; const h = Math.max(0, 3 - Math.abs(front - right)); return Math.min(front, right) - h * h / 12; };
const soft = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// the ground: flat where people walk, a little higher under the trees, falling to the lake
export function ground(x, z) { const d = Math.abs(x - lane(z)), side = soft(HALF, HALF + 1.6, d) * .13 + soft(4, 14, d) * .35, dry = d < HALF + .12 ? z - END : land(x, z); return (side + .05 * Math.sin(x * .9 + z * .4) * soft(HALF, 4, d)) * soft(-.2, 5, dry) - 1.6 * soft(d < HALF + .12 ? 0 : -.9, 2.4, -dry); }
// the five things, where they lie and how
export const THINGS = [
  { id: 'cup', at: [-.78, -1.75], turn: 2.3 }, { id: 'wrapper', at: [.52, -1.75], turn: .5 }, { id: 'paper', at: [-.98, -3.15], turn: 1.1 },
  { id: 'carton', at: [.70, -3.05], turn: -2.2 }, { id: 'bag', at: [-.35, -4.3], turn: .4 }
];
export const SEAT = { x: 1.98, z: -1.55, turn: -.32, top: .40 };       // a stone to sit on, and a basket on it
export const KINDS = 3;
export function trees() {
  const R = seeded(40961), all = [];
  for (const side of [-1, 1]) for (let i = 0; i < 11; i++) { const z = 3.4 - i * 5.0 + (side > 0 ? -2.3 : 0) + (R() - .5) * 1.0; if (z < END + 1.4) continue; all.push({ x: lane(z) + side * (3.05 + .35 * R()), z, s: .94 + .16 * R(), k: (i + (side > 0 ? 1 : 0)) % KINDS, lean: side }); }
  all.push({ x: 4.9, z: -47.2, s: 1.02, k: 1, lean: 1 }, { x: -3.0, z: -48.0, s: 1.0, k: 0, lean: -1 });          // the last two hold their boughs over the water
  for (let i = 0; i < 4000 && all.length < 42; i++) { const z = 2 - 50 * R(), x = lane(z) - 8.4 - 15 * R(); if (land(x, z) < 2.6 || all.some(t => Math.hypot(t.x - x, t.z - z) < 5.2)) continue; all.push({ x, z, s: .86 + .3 * R(), k: Math.floor(R() * KINDS), lean: 0 }); }
  return all.map(t => ({ ...t, y: ground(t.x, t.z) - .04, turn: t.lean ? (t.lean > 0 ? Math.PI : 0) + (R() - .5) * 1.1 : R() * 6.283, tone: R() }));
}
