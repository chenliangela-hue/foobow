// The bay in numbers: one description for the picture, the sea, the camera and the rules.
// One unit is one metre. x to the right, y up, z toward the visitor. y = 0 is the sea before the tide comes; the open sea lies toward -z.
export const SEA = { x0: -14, x1: 14, z0: -14.875, z1: 7, w: 512, h: 400 };   // the piece of sea that is really worked out
export const SLOPE = .070;                                                      // how the beach rises
export const DEEP = 1.15;                                                        // how deep the bay is
export const TIDE = .47;                                                         // how far the tide comes up in one visit
export const bed = z => z > -4 ? SLOPE * z : Math.max(-DEEP, SLOPE * -4 + (z + 4) * .125);
export const BOAT = { at: [2.35, 0, 2.55], yaw: .62, draft: .20, long: 2.05, wide: .64 };
export const LANTERN = [-.98, 1.34, 0];                                          // in the boat's own room
// x, z, radius, how flat, seed
export const ROCKS = [[-4.9, -.7, 1.02, .74, 1], [-6.7, -2.6, 1.75, .82, 2], [-3.75, .75, .40, .62, 3], [-5.9, 1.2, .55, .60, 4], [6.6, -3.4, 1.25, .80, 5], [5.35, -4.7, .62, .66, 6], [8.6, -1.2, 1.55, .70, 7], [-10.4, -.6, 1.9, .75, 8]];
export const WHALE = { long: 11.5, z: -15.5, from: -19, speed: 2.05, every: 27, first: 5.5, blow: 7.0 };   // far out, and slow
