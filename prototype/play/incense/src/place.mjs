// The study in numbers: one description for the picture, the camera and the rules.
// One unit is ten centimetres. x to the right, y up, z toward the visitor. The lacquer table is y = 0; the censer stands at the origin.
export const LIP = 1.62;                                  // where the lid rests on the bowl
export const LID = { x: .79, y: 1.16, top: LIP + 1.62 };   // the round body under the peaks
export const BASIN = { r: 1.86, rim: .40 };                // the dish it stands in: the sea around the mountain
export const CANDLE = [2.85, 2.34, -.35];                  // the flame
export const KEY = [-3.6, 7.4, 5.0];                       // a hanging lamp, out of sight
export const SCREEN = -4.9;                                // a folding screen of gold leaf
export const VASE = [-4.15, 0, -2.0];
export const TABLE = { x: 6.6, back: -3.5, front: 3.5 };
// Three kinds of incense. Each opens on another morning: sky, sun and cloud take their colours from here.
export const INCENSE = [
  { name: 'sandalwood', at: [-3.30, 0, .62], voice: 392 },
  { name: 'agarwood', at: [-2.72, 0, 1.74], voice: 330 },
  { name: 'plum', at: [-1.62, 0, 2.52], voice: 440 }
];
export const VENTS = 14;                                   // openings the smoke finds between the peaks
