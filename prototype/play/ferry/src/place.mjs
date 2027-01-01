// Where things are in the paintings (wide ones, and tall ones for phones), in parts of the picture: 0,0 is the upper left corner.
// far: the steps on the other side, the eye goes there. line: where the water begins. sun: where it rises.
// near: the same for the landing: its steps, its waterline, and where she stands, with her height.
export const LAYOUTS = {
  wide: { size: [1536, 1024], at: [.5, .40], far: [.499, .412], line: .417, sun: [.61, .33], near: { focus: [.49, .50], line: .566, stand: [.405, .512], tall: .25, sun: [.64, .25] }, boat: { high: .80, wide: 1.2, sink: .16 }, oar: [.80, .70, .78], reeds: [.70, .41] },
  tall: { size: [1024, 1536], at: [.5, .40], far: [.5, .40], line: .411, sun: [.615, .21], near: { focus: [.49, .45], line: .491, stand: [.37, .462], tall: .165, sun: [.654, .195] }, boat: { high: .72, wide: 1.22, sink: .03 }, oar: [.99, .74, .50], reeds: [.78, .40] }
};
export const layoutFor = aspect => aspect < .92 ? 'tall' : 'wide';
// Which part of the painting the window shows, as "object-fit: cover" does it.
export function cropOf(width, height, [w, h], [ax, ay]) { const k = Math.max(width / w, height / h), cw = width / k / w, ch = height / k / h; return [(1 - cw) * ax, (1 - ch) * ay, cw, ch]; }
// The camera looks at one point of the painting and comes nearer to it.
export const ZOOM = { far: .55, near: .10 };
export const seen = ([fx, fy], zoom, x, y) => [fx + (x - fx) * zoom, fy + (y - fy) * zoom];
// The boat lies before the visitor: a square, in parts of the window (x, y of its upper left corner, and its side in heights of the window).
export function boatBox(L, width, height) { const side = Math.min(L.boat.high * height, L.boat.wide * width); return { x: .5 - side / width / 2, y: 1 + L.boat.sink - side / height, w: side / width, h: side / height }; }
// Half the width of the hull at a height of that square, both in parts of its side.
export const BOW = .125, hull = y => .43 * Math.max(0, (y - BOW) / (1 - BOW)) ** .52;
