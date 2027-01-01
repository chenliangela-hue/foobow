// Where things are in the two paintings (a wide one, and a tall one for phones), in parts of the picture: 0,0 is the upper left corner.
// hooks: where each bell hangs under the eave. bell: how high a middle-sized bell is. lamps: the three paper lanterns.
export const LAYOUTS = {
  wide: { size: [1536, 1024], at: [.5, .22], focus: [.52, .46], hooks: [[.3613, .203], [.523, .203], [.690, .203]], bell: .178, lamps: [[.0925, .275], [.131, .293], [.1705, .306]], lamp: .05, sun: [.50, .52], hills: [.48, .76], floor: .845, drops: [.150, .188, .213, .309, .353, .419, .469, .521, .574, .626, .687, .735, .801, .843] },
  tall: { size: [1024, 1536], at: [.38, .18], focus: [.5, .40], hooks: [[.335, .141], [.520, .141], [.705, .141]], bell: .118, lamps: [[.0977, .200], [.1357, .209], [.1758, .215]], lamp: .034, sun: [.47, .54], hills: [.54, .72], floor: .797, drops: [.203, .254, .283, .337, .398, .539, .578, .605, .660, .736, .800] }
};
export const layoutFor = aspect => aspect < .92 ? 'tall' : 'wide';
export const BELL_Z = .56; // as near as the brackets they hang from
// Which part of the painting the window shows, as "object-fit: cover" does it.
export function cropOf(width, height, [w, h], [ax, ay]) { const k = Math.max(width / w, height / h), cw = width / k / w, ch = height / k / h; return [(1 - cw) * ax, (1 - ch) * ay, cw, ch]; }
// The camera steps nearer (step) and leans a little (lean x, y). Near things move more than far ones.
export const seen = ([fx, fy], c, x, y, z) => { const k = 1 + c.step * (.35 + z); return [fx + (x - fx) * k - c.x * (z - .4), fy + (y - fy) * k - c.y * (z - .4)]; };
// The parts of one bell, all measured from its hook, in heights of that bell: the strap, the bell, the clapper, the cord and the fish.
export const PART = { strap: .10, pivot: .34, rod: .86, cord: .07, fish: .60, hole: [.44, .175] };
export const LENGTH = PART.strap + PART.pivot + PART.rod + PART.cord + PART.fish * (1 - PART.hole[1]);
// Where a bell is on the screen, in parts of the window: its hook, its height, and the box around all of it, for the finger and the focus ring.
export function bellBox(L, width, height, cam, i, size) {
  const c = cropOf(width, height, L.size, L.at), [x, y] = seen(L.focus, cam, ...L.hooks[i], BELL_Z), h = L.bell * size * (1 + cam.step * (.35 + BELL_Z)) / c[3], top = (y - c[1]) / c[3], mid = (x - c[0]) / c[2], wide = h * .92 * height / width;
  return { x: mid, y: top, h, box: [mid - wide / 2, top, wide, h * LENGTH] };
}
