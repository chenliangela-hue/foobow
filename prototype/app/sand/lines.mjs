// Three lines in the sand, and the eight pictures of nature they can make. The visitor's own hand decides; nothing here is drawn by chance.
// Lines are read from the bottom up, as in the Book of Changes. A whole line is 1, a broken one 0.
export const PICTURES = [
  { id: 'heaven', char: '乾', lines: [1, 1, 1], old: '天行健' }, { id: 'lake', char: '兑', lines: [1, 1, 0], old: '丽泽，兑' }, { id: 'fire', char: '离', lines: [1, 0, 1], old: '明两作，离' }, { id: 'thunder', char: '震', lines: [1, 0, 0], old: '洊雷，震' },
  { id: 'wind', char: '巽', lines: [0, 1, 1], old: '随风，巽' }, { id: 'water', char: '坎', lines: [0, 1, 0], old: '水洊至，习坎' }, { id: 'mountain', char: '艮', lines: [0, 0, 1], old: '兼山，艮' }, { id: 'earth', char: '坤', lines: [0, 0, 0], old: '地势坤' }
];
export const pictureOf = lines => PICTURES.findIndex(p => p.lines.every((l, i) => l === lines[i]));
// Where a line lies on the sand (parts of the stage): its height, and its two ends. The first is the lowest.
export const ROWS = [.70, .50, .30], FROM = .24, TO = .76, GAP = .065;
// What one pull of the hand means for the line that is being drawn. `half` is a side that has been drawn already: 'left', 'right' or null.
// A pull through the middle is a whole line; one that stays on its side is half of a broken one, and waits for the other half.
export function pull(half, x0, x1) {
  const a = Math.min(x0, x1), b = Math.max(x0, x1); if (b - a < .07) return { half, line: null };
  if (a < .5 - .04 && b > .5 + .04) return b - a > .24 ? { half: null, line: 1 } : { half, line: null };
  const side = (a + b) / 2 < .5 ? 'left' : 'right'; return half && half !== side ? { half: null, line: 0 } : { half: side, line: null };
}
// The strokes of a line, from one end to the other.
export const strokes = line => line ? [[FROM, TO]] : [[FROM, .5 - GAP], [.5 + GAP, TO]];
// Which part of a painting fills a stage: its middle.
export function cut(w, h, shape = 1.5) { const s = w / h; return s < shape ? [.5 - s / shape / 2, 0, s / shape, 1] : [0, (1 - shape / s) / 2, 1, shape / s]; }
