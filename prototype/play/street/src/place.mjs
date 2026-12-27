// The lane, measured in metres. s counts the way from the first door into the lane (s = -z), and the lane bends to the left.
const S = t => (t = Math.max(0, Math.min(1, t))) * t * (3 - 2 * t);
export const HALF = 2.3;
export const BEND = { by: -5.6, from: 2, over: 42 };
export const middle = s => BEND.by * S((s - BEND.from) / BEND.over);
const slope = s => (middle(s + .05) - middle(s - .05)) / .1;
// a point beside the lane: side 1 is right, -1 left; out is measured from the middle
export const beside = (s, side, out = HALF) => { const d = slope(s), l = Math.hypot(1, d); return [middle(s) + side * out / l, -s + side * out * d / l]; };
// side, from, to, kind. A house stands with its face on the edge of the lane.
export const HOUSES = [
  [1, -9, -2.2, 'plain', { tall: 6.4 }], [1, -2.2, 4.3, 'gate', { tall: 6.7, door: 0 }], [1, 4.4, 10.6, 'shop', { tall: 6.0, door: 2 }], [1, 10.75, 20.2, 'arcade', { tall: 7.6, door: 4 }],
  [1, 20.4, 26, 'plain', { tall: 6.3, seed: 5 }], [1, 26.1, 32, 'plain', { tall: 7.1, seed: 6, red: 1 }], [1, 32.1, 38, 'plain', { tall: 6.2, seed: 7 }], [1, 38.1, 44, 'plain', { tall: 6.9, seed: 8 }],
  [-1, -9, 1.0, 'garden', { tall: 2.62 }], [-1, 1.0, 7.4, 'study', { tall: 6.5, door: 1 }], [-1, 7.5, 13.2, 'home', { tall: 5.9, door: 3 }],
  [-1, 13.3, 19.6, 'plain', { tall: 7.0, seed: 11, red: 1 }], [-1, 19.7, 25.4, 'plain', { tall: 6.1, seed: 12 }], [-1, 25.5, 31.6, 'plain', { tall: 6.8, seed: 13 }], [-1, 31.7, 37.6, 'plain', { tall: 6.0, seed: 14 }], [-1, 37.7, 44, 'plain', { tall: 6.9, seed: 15, red: 1 }]
];
export const STAIRS = { from: 45, steps: 26, run: .36, rise: .16 };
export const DOORS = 5;
// Where the doors, their lamps and their nearest flowers are, and what the eye looks at where that is not the door itself. x, height, z in metres; the engine builds the houses to match, and a test compares the two.
export const DOORWAYS = [
  { side: 1, at: [2.28, 1.4, -.59], lamp: [1.59, 2.57, -1.61], flower: [1.35, .52, -1.52] }, { side: -1, at: [-2.47, 1.4, -5.40], lamp: [-1.82, 2.64, -4.61], flower: [-1.63, .47, -4.41] },
  { side: 1, at: [1.86, 1.4, -8.78], lamp: [1.03, 2.64, -10.43], flower: [.90, .46, -10.37] }, { side: -1, at: [-2.97, 1.4, -10.60], lamp: [-2.45, 2.52, -11.42], flower: [-2.41, .38, -11.89] },
  { side: 1, at: [.63, 1.4, -17.05], lamp: [.15, 2.74, -15.81], flower: [-.03, .54, -15.94], face: [.42, 1.98, -15.95] }
];
export const doorway = i => ({ ...DOORWAYS[i], s: -DOORWAYS[i].at[2] });
