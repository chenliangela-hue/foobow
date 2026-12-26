// The tearoom in numbers: one description for the picture, the camera and the rules.
// Metres. x to the right, y up. The pond lies at y = 0, the wall with the round window stands at z = 0, the garden is at negative z.
export const WINDOW = { x: 0, y: 1.42, r: .95, deep: .26 };
export const TABLE = { y: .50, x: 1.62, back: .20, front: 1.14 };
// s: half the width of the instrument. turn: which way it looks. voice: the two pitches it is cut to (see sound.mjs)
export const FISH = [
  { x: -.62, z: .64, s: .180, turn: .38, face: -.13, voice: 196 },
  { x: -.02, z: .74, s: .142, turn: 0, face: 0, voice: 311 },
  { x: .50, z: .72, s: .104, turn: -.40, face: .10, voice: 466 }
].map(f => ({ ...f, y: TABLE.y + .041 * f.s / .142 }));
export const LAMP = [1.02, .685, .60];                    // the paper lantern on the table
export const KEY = [1.05, 1.95, 2.35];                    // a hanging lamp behind the visitor's right shoulder
export const EAVE = { y: 2.44, z: -1.12, step: .172 };     // the edge of the roof, where rain runs off
export const HUNG = [-.86, 1.94, -1.02], STONE = [1.42, .86, -6.3]; // two lights outside
export const MOON = (v => v.map(n => n / Math.hypot(...v)))([-.235, .40, -1]);
export const SPEED = 3.0;                                  // how fast the sound is seen to travel, metres a second
export const LATE = 24, LATE_STEP = .125;                  // how far back the rain remembers a knock
// a point of a fish, in the room
export function on(i, [x, y, z], turn = FISH[i].face) { const f = FISH[i], c = Math.cos(turn), s = Math.sin(turn); return [f.x + (c * x + s * z) * f.s, f.y + y * f.s, f.z + (-s * x + c * z) * f.s]; }
export const STRIKE = [0, 1.10, .945], MOUTH = [0, .52, .80];
