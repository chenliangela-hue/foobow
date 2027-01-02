// In parts of the painting, with 0,0 at the upper left. Sizes stay in the painting, never in the window.
export const LAYOUTS = {
  wide: { size: [1536, 1024], at: [.38, .52], rest: [.30, .50], wide: .44, papers: [[.584, .61], [.646, .61], [.708, .61]], paper: .053, reel: [.163, .69], field: [.28, .22, .84, .425], flying: .19, sun: [.808, .412], dusk: [.808, .52], horizon: .545 },
  tall: { size: [1024, 1536], at: [.50, .50], rest: [.50, .465], wide: .60, papers: [[.385, .692], [.50, .692], [.615, .692]], paper: .10, reel: [.285, .72], field: [.34, .20, .78, .45], flying: .30, sun: [.79, .445], dusk: [.79, .535], horizon: .557 }
};
export const layoutFor = aspect => aspect < .92 ? 'tall' : 'wide';
export function cropOf(width, height, [w, h], [ax, ay]) { const k = Math.max(width / w, height / h), cw = width / k / w, ch = height / k / h; return [(1 - cw) * ax, (1 - ch) * ay, cw, ch]; }
// The measured alpha holes use centres, not their upper left corners. Each new paper overlaps the ragged edge.
export const TEARS = [
  { name: 'blossom', at: [.192, .356], size: [.115, .066], wide: .165 },
  { name: 'cloud', at: [.810, .356], size: [.113, .067], wide: .165 },
  { name: 'fish', at: [.504, .588], size: [.123, .064], wide: .165 }
];
export const BRIDLE = [.50, .33], TIPS = [[.19, .99], [.82, .99]], SHAPE = .991;
// Inset each atlas cell by its four transparent pixels, so a neighbour can never bleed in.
export const PAPERS = [0, 1, 2].map(i => [(i * 512 + 4) / 2048, 4 / 512, 504 / 2048, 504 / 512]);
export function kitePoint(L, kite, [x, y]) {
  const ratio = L.size[0] / L.size[1], dx = (x - .5) * kite.scale, dy = (y - .5) * kite.scale / SHAPE, c = Math.cos(kite.angle), s = Math.sin(kite.angle);
  return [kite.x + dx * c - dy * s, kite.y + (dx * s + dy * c) * ratio];
}
// Keep the entire tilted paper in view, and well above the child's head and the blossom branch.
export function fieldOf({ layout: L, crop: c }) {
  const margin = L.flying * .73, ratio = L.size[0] / L.size[1];
  return [Math.max(L.field[0], c[0] + margin), Math.max(L.field[1], c[1] + margin * ratio), Math.min(L.field[2], c[0] + c[2] - margin), Math.min(L.field[3], c[1] + c[3] - margin * ratio)];
}
