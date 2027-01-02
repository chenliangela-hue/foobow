// Where things are in the paintings (wide ones, and tall ones for phones), in parts of the picture: 0,0 is the upper left corner.
// cup: where the cup stands on the table, and its width. rest, pour: where the pot stands, and where it is held while it pours; pot: its width.
// his: the cup in his hands. steam: the middle of what appears in the steam, and its height. sun: where the light comes from. eave: where the drops fall from.
export const LAYOUTS = {
  wide: { size: [1536, 1024], at: [.62, .60], cup: [.655, .845], wide: .082, rest: [.175, .768], pour: [.52, .66], pot: .165, his: [.803, .535], steam: [.555, .415], tall: .60, sun: [.06, .30], eave: [.06, .60, .19], sill: .69 },
  tall: { size: [1024, 1536], at: [.55, .60], cup: [.60, .80], wide: .155, rest: [.30, .735], pour: [.40, .66], pot: .26, his: [.712, .535], steam: [.40, .405], tall: .40, sun: [.06, .30], eave: [.03, .66, .175], sill: .62 }
};
export const layoutFor = aspect => aspect < .92 ? 'tall' : 'wide';
// Which part of the painting the window shows, as "object-fit: cover" does it.
export function cropOf(width, height, [w, h], [ax, ay]) { const k = Math.max(width / w, height / h), cw = width / k / w, ch = height / k / h; return [(1 - cw) * ax, (1 - ch) * ay, cw, ch]; }
// Parts of the painted pot and cup, in parts of their own picture: the mouth of the spout, the point the pot turns round, and the inner rim of the cup.
export const POT = { mouth: [.965, .30], grip: [.42, .52], shape: 1.453 };
export const CUP = { rim: [.5, .232, .482, .218], foot: .97, shape: 1.04 };
