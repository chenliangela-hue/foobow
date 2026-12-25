// The measures of the place, in metres. The lantern hangs at 0,0 over the end of a jetty; the lake lies toward -z, and stone peaks stand round it.
export const TAU = Math.PI * 2, DECK = .62;                                    // how high the planks lie above the water
export const PAPER = { hoop: .27, tall: 1.08, hang: 1.115, ground: DECK + .16 }; // the hoop, the full lantern, the empty one, and where the hoop hangs
export const POLE = { x: .62, z: -.10, top: 2.56 };
export const LAMP = [-.66, DECK, .30];                                         // a small oil lamp on the planks
// Peaks: which of the eight pictures, x, z, how tall, turned round or not. Sorted from far to near.
let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
export const PEAKS = [
  // the far ones stand in two loose rows, with a gap where the river goes on
  ...Array.from({ length: 15 }, (_, i) => [i * 5 % 8, -1560 + i * 224 + (R() - .5) * 120, -1750 - R() * 620, 250 + 190 * R() * (Math.abs(i - 7.6) < 1.2 ? .45 : 1), i % 2]),
  ...Array.from({ length: 12 }, (_, i) => [(i * 3 + 2) % 8, -1050 + i * 190 + (R() - .5) * 90, -900 - R() * 300, 165 + 130 * R() * (Math.abs(i - 5.8) < 1 ? .4 : 1), i % 3 === 1 ? 1 : 0]),
  [1, -430, -560, 205, 0], [6, 395, -600, 236, 1], [4, -250, -640, 128, 1], [2, 232, -690, 118, 0], [3, -700, -430, 250, 1], [7, 690, -450, 238, 0],
  [0, -262, -330, 158, 0], [5, 300, -345, 146, 0], [3, 470, -270, 205, 1], [6, -455, -215, 215, 0], [2, -330, -60, 170, 1], [7, 345, -50, 165, 1]
].sort((a, b) => a[2] - b[2]);
// Where other lanterns leave from: x, z, how wide, how deep, share of all, when the first one answers (seconds after ours has left)
export const SITES = [
  { x: -46, z: -232, w: 46, d: 8, share: .27, at: 4.6 }, { x: 96, z: -250, w: 40, d: 8, share: .19, at: 6.8 }, { x: -150, z: -196, w: 32, d: 18, share: .13, at: 8.0 },
  { x: 168, z: -170, w: 24, d: 26, share: .11, at: 8.9 }, { x: 26, z: -262, w: 24, d: 6, share: .13, at: 5.8 }, { x: -92, z: -92, w: 12, d: 24, share: .07, at: 9.9 }, { x: 88, z: -84, w: 12, d: 24, share: .06, at: 10.8 }, { x: 4, z: -128, w: 60, d: 26, share: .07, at: 10.2 }, { x: -14, z: -62, w: 46, d: 34, share: .055, at: 13.3 }, { x: -4, z: -14, w: 40, d: 24, share: .035, at: 17.6 }
];
export const MANY = 3200;
// where the visitor floats at the end
export const HIGH = [-8, 56, 22];
