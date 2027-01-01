// The branch and its twelve flowers: where each hangs, which one opens next, and where two of them float. Plain arithmetic, no page.
const { max, min } = Math, mix = (a, b, u) => a + (b - a) * u;
export const COUNT = 12, SHAPE = 1.5;
// The branch in the painting, from its tip to where it leaves the picture (parts of the painting).
const BRANCH = [[.09, .150], [.14, .152], [.18, .177], [.21, .182], [.25, .163], [.30, .163], [.33, .145], [.37, .138], [.41, .155], [.45, .170], [.48, .181], [.52, .176], [.56, .155], [.60, .113], [.64, .110], [.68, .118], [.72, .145], [.80, .155]];
export function branchAt(x) { const i = max(1, BRANCH.findIndex(p => p[0] >= x)), [a, b] = [BRANCH[i - 1], BRANCH[i]]; return mix(a[1], b[1], min(1, max(0, (x - a[0]) / (b[0] - a[0])))); }
// Which part of the painting fills a stage: the morning sun at its left, and its foot where the stage is wide.
export function cut(w, h) { const s = w / h; return s < SHAPE ? [min(.05, 1 - s / SHAPE), 0, s / SHAPE, 1] : [0, 0, 1, SHAPE / s]; }
// A flower on the branch: where its stalk begins (x, y), where the flower hangs from it (fx, fy), and how large it is to the hand.
export function bud(i, w, h) {
  const [x0, y0, cw, ch] = cut(w, h), from = max(.105, x0 + cw * (w > 600 ? .15 : .075)), to = min(.70, x0 + cw * .93), x = mix(from, to, i / (COUNT - 1)), size = max(44, min(w * .115, h * .105)), px = (x - x0) / cw * w, py = (branchAt(x) - y0) / ch * h;
  return { x: px, y: py, fx: px, fy: (.182 - y0) / ch * h + h * .03 + ([0, 2, 1][i % 3] * 1.05 + [.08, 0, -.07, .03, -.08, .05, -.03][i % 7]) * size, size };
}
// Where the flowers that were opened float: one in the middle, two beside each other. (x, y): the middle of the leaf; `size`: the flower.
export function float(k, n, w, h) { const size = min(w * (n > 1 ? .30 : .36), h * .25); return { x: w * (n > 1 ? (k ? .70 : .30) : .5), y: h * .875, size }; }
// Opening one more: at most two float together, and the older one drifts away.
export const add = (afloat, i) => afloat.includes(i) ? afloat : [...afloat, i].slice(-2);
// The next bud for somebody who does not choose: a walk that meets all twelve, and never one that floats already.
export function nextBud(last, afloat) { let i = last; do i = (i + 7) % COUNT; while (afloat.includes(i)); return i; }
export const title = say => { const s = say.join(''); return s[0].toUpperCase() + s.slice(1); };
export const steps = open => { const f = min(1, max(0, open)) * 5, a = min(4, Math.floor(f)); return [a, a + 1, f - a]; };
