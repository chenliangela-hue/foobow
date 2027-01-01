// Where things are in the two paintings (a wide one, and a tall one for phones), in parts of the picture: 0,0 is the upper left corner.
// table: its far and near edge, half its width there, how large a small bird looks there, and how near it is (0 far .. 1 near, from the depth picture).
export const LAYOUTS = {
  wide: { size: [1672, 941], at: [.5, .70], focus: [.50, .66], table: { x: .494, far: .600, near: .790, wideFar: .33, wideNear: .33, small: .090, large: .128, zFar: .60, zNear: .80 }, perches: [[.19, .335], [.27, .342], [.35, .346]], perchSize: .094, perchZ: .7, sun: [.685, .295], disc: .027, water: [.512, .80], sky: .45 },
  tall: { size: [981, 1602], at: [.40, .62], focus: [.48, .66], table: { x: .475, far: .656, near: .794, wideFar: .33, wideNear: .33, small: .054, large: .077, zFar: .60, zNear: .80 }, perches: [[.24, .414], [.36, .421], [.48, .423]], perchSize: .058, perchZ: .7, sun: [.711, .473], disc: .016, water: [.606, .67], sky: .42 }
};
export const layoutFor = aspect => aspect < .92 ? 'tall' : 'wide';
const mix = (a, b, t) => a + (b - a) * t;
// A place of act.mjs in the picture: x, y of the feet, s the height of a small bird (in parts of the picture's height), z how near.
export function locate(L, p) {
  if (p.u !== undefined) { const T = L.table, k = 1 - p.v, j = k * k * .35 + k * .65; return { x: T.x + p.u * mix(T.wideFar, T.wideNear, j), y: mix(T.far, T.near, j), s: mix(T.small, T.large, j), z: mix(T.zFar, T.zNear, j) }; }
  if (p.branch !== undefined) { const [x, y] = L.perches[p.branch % L.perches.length]; return { x, y, s: L.perchSize, z: L.perchZ }; }
  if (p.light) { const i = p.away - 10; return { x: L.sun[0] + .05 * (i - 3), y: L.sun[1] - .02 * (i % 3), s: L.perchSize * .10, z: .1 }; }
  return { x: p.away % 2 ? 1.12 : -.12, y: L.perches[0][1] + .06 * (p.away % 3) - .10, s: L.perchSize * 1.15, z: L.perchZ };
}
// The other way round: which spot of the table lies under a point of the picture. null above and below the table.
export function spotAt(L, x, y) { const T = L.table; if (y < T.far - .035 || y > T.near + .06) return null; const w = Math.max(0, Math.min(1, (y - T.far) / (T.near - T.far))), j = (-.65 + Math.sqrt(.65 * .65 + 4 * .35 * w)) / .7, u = (x - T.x) / mix(T.wideFar, T.wideNear, w); return Math.abs(u) > 1.05 ? null : { u: Math.max(-.86, Math.min(.86, u)), v: Math.max(.06, Math.min(.94, 1 - j)) }; }
// Which part of the painting the window shows, as "object-fit: cover" does it.
export function cropOf(width, height, [w, h], [ax, ay]) { const k = Math.max(width / w, height / h), cw = width / k / w, ch = height / k / h; return [(1 - cw) * ax, (1 - ch) * ay, cw, ch]; }
// The camera steps nearer (step) and leans a little (lean x, y). Near things move more than far ones.
export const seen = ([fx, fy], c, x, y, z) => { const k = 1 + c.step * (.35 + z); return [fx + (x - fx) * k - c.x * (z - .4), fy + (y - fy) * k - c.y * (z - .4)]; };
export const unseen = ([fx, fy], c, x, y, z) => { const k = 1 + c.step * (.35 + z); return [fx + (x + c.x * (z - .4) - fx) / k, fy + (y + c.y * (z - .4) - fy) / k]; };
// Where a bird is drawn: on its feet, in a hop or on the wing. Flights are curves, not straight lines.
export function drawn(L, b, pose) {
  const a = locate(L, b.from && b.to ? b.from : b.at); if (!b.to || !pose.way && !pose.lift) return { ...a, high: 0, tilt: 0 }; const e = locate(L, b.to), k = pose.way, s = mix(a.s, e.s, k), leaves = b.to.light;
  const high = pose.fly ? pose.lift * (leaves ? .10 : .055 + .12 * Math.abs(e.x - a.x)) : pose.lift * s * .34, x = mix(a.x, e.x, leaves ? k ** 1.4 : k), y = mix(a.y, e.y, leaves ? k ** .8 : k);
  return { x, y: y - high, s, z: mix(a.z, e.z, k), high, ground: y, tilt: pose.fly ? Math.max(-.5, Math.min(.5, ((e.y - a.y) * 1.3 - (.5 - k) * -.0 - (1 - 2 * k) * .35) * .9)) : 0 };
}
