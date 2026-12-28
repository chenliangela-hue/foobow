// Where everything stands. One unit is a metre, the floor of the tower lies at 0, the visitor looks towards −z over the sea of clouds.
export const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const unit = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
export const SUN = unit([.335, .098, -1]);                         // sunrise, when a letter leaves
export const MOON = unit([.150, .262, -1]);                         // the full moon, when a letter arrives
export const CLOUD = -8.5;                                        // about where the sea of clouds has its surface
export const SILL = { y: .88, near: -.98, far: -1.62, half: 2.55 };   // the broad ledge the letter is written on
export const LAMP = [-.86, SILL.y + .15, -1.40];
export const SHEET = { at: [.02, SILL.y + .004, -1.27], half: .270 };       // the letter: its middle, and half its diagonal
// peaks that stand in the clouds: [x, z, height of the top above the tower floor, width, seed, lean]
export const PEAKS = [
  [-31, -74, 11.5, 12.5, 3, .10], [-47, -104, 24, 17, 11, -.05], [-13.5, -150, 6.5, 11, 23, .04], [62, -118, 29, 20, 31, -.12], [41, -84, 5.0, 11, 47, .10],
  [92, -196, 37, 30, 59, .05], [-108, -215, 40, 36, 61, .08], [-58, -290, 24, 30, 83, -.04], [30, -330, 17, 24, 91, 0], [150, -360, 52, 52, 97, .03], [-190, -400, 58, 60, 101, 0]
];
