// The measures of the place, in metres. The wheel turns about the upright line through 0,0. The mountains lie toward -z, the sun rises behind the visitor's left shoulder.
export const DRUM = { r: .42, y0: .78, y1: 1.78 }, PLINTH = { x: 1.72, z: 1.18, top: .20 }, POST = { at: 1.17, half: .083, top: 2.62 }, BEAM = { y0: 2.62, y1: 2.86 }, ROOF = { x: 2.06, z: 1.10, y0: 3.10, y1: 3.80, tip: 4.62 };
export const TAU = Math.PI * 2, SYLLABLES = 6, SUN = [-.545, .098, .833];
// Butter lamps: x, y, z. They stand on the plinth, before the wheel.
export const LAMPS = [[-.86, .20, .96], [-.64, .20, 1.03], [-.42, .20, .98], [-.20, .20, 1.04], [.02, .20, .97]];
// Lines of prayer flags: from, to, how deep they hang, how many flags
export const POLE = [-7.6, 0, -1.6, 3.5];
export const LINES = [
  { a: [-1.17, 2.24, -.09], b: [-7.6, 3.3, -1.6], sag: .62, n: 18 }, { a: [-7.6, 3.36, -1.6], b: [-15.5, .7, -.4], sag: .9, n: 24 }, { a: [-7.6, 3.2, -1.6], b: [-13.5, .4, -5.0], sag: .8, n: 20 },
  { a: [1.98, 3.16, -.5], b: [9.5, 5.4, -3.0], sag: 1.0, n: 24 }, { a: [2.0, 3.12, .9], b: [7.5, 5.6, 3.6], sag: .8, n: 17 }
];
export const BELL = [.485, 2.0, .02];
