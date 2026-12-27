// Where everything stands. One unit is a metre, the water lies at 0, the visitor looks towards −z over the open lake.
// Directions are angles from straight ahead, in radians, to the right.
export const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const L = Math.hypot(.50, .150, 1); export const SUN = [.50 / L, .150 / L, -1 / L];      // where it will come up: behind the first reeds
export const DECK = .34, EYE = DECK + 1.52, HALF = .92, FRONT = -.95, STAND = .75;          // the jetty: its height, half its width, its last plank; where the visitor stands
export const BOAT = { x: -3.55, z: -1.45, turn: .30 };
export const POST = { x: -.80, z: -.86, tall: 2.72 }, BELL = [-.34, 2.36, -1.16];        // the post at the corner, and the bell that hangs from its arm
// the three sounds, from left to right. `at` is where a look finds them, `wide` how much of the mist belongs to them
export const SOUNDS = [
  { id: 'water', at: -1.0, wide: .52, up: -.13 },
  { id: 'wind', at: .02, wide: .40, up: .035 },
  { id: 'reeds', at: .92, wide: .56, up: .015 }
];
export const TURN = 1.30;                                                                // how far a head turns to either side
// the edge of the reeds: more than 0 inside them. A great stand on the right, a low one behind the boat, and the shore the jetty comes from
export function reedy(x, z) {
  const wave = .55 * Math.sin(z * .55 + 1) + .30 * Math.sin(z * 1.3), right = x - (2.05 + .10 * Math.max(0, z + 1) ** 2 - .30 * Math.min(0, z + 1) + wave * .7);
  const left = -x - (6.1 + .40 * Math.max(0, -z - 2) ** 1.25 + .5 * Math.sin(z * .7)), shore = Math.min(z - 2.4 - .25 * Math.sin(x), Math.abs(x) - HALF - .32 - .28 * Math.max(0, 4 - z)); return Math.max(right, left, shore);
}
// every reed that stands: [x, z, height, seed]. near: the few that are looked at closely
export function reeds() {
  const R = seeded(7331), near = [], mid = [], far = [], put = (list, n, box, tall, gap) => { let left = n * 60; while (list.length < n && left--) { const x = box[0] + (box[1] - box[0]) * R(), z = box[2] + (box[3] - box[2]) * R(), d = reedy(x, z); if (d < .05 * R() || list.some(q => Math.abs(q[0] - x) < gap && Math.abs(q[1] - z) < gap)) continue; if (Math.abs(x) < HALF + .28 && z > FRONT - .3) continue; list.push([x, z, tall * (.66 + .43 * R()) * (.80 + .20 * Math.min(1, d / .9)), R()]); } };
  put(near, 165, [1.5, 5.6, -4.4, 1.6], 2.75, .085); put(near, 265, [-2.7, 2.7, 1.9, 4.6], 2.35, .08);
  put(mid, 1150, [3.2, 15, -15, 3.5], 2.95, .10); put(mid, 1500, [-14, -5, -15, 2], 2.7, .10); put(mid, 2000, [-7, 7, 3.6, 9], 2.6, .10);
  return { near, mid, far };
}
