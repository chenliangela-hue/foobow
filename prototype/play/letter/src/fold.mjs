// How a square letter becomes a goose. The corner in front becomes the neck, the one behind the tail, the other two the wings.
// Pure numbers, no graphics. The paper lies in the plane y = 0, a corner points forward (+x), half its diagonal is 1; its outside faces up.
//   half   the sheet is folded along its middle line, with the words inside
//   tuck   the four edges go in under the back, and a narrow body is left
//   open   the wings, until then closed over the back, come down and spread
const { sin, cos, abs, min, max, PI, hypot } = Math;
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const ease = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); };
const along = pts => t => { const k = max(0, min(.99999, t)) * (pts.length - 1), i = k | 0; return mix3(pts[i], pts[i + 1], k - i); };
const C = [0, .105, 0], M = a => [.215 * a - .015, -.125, .030];                                            // the back, and where the edges meet under the body
const neck = along([C, [.20, .098, 0], [.40, .120, 0], [.60, .172, 0], [.80, .238, 0], [.885, .262, 0], [1.045, .205, 0]]), throat = along([M(1), [.36, .012, .016], [.52, .100, .013], [.70, .172, .010], [.86, .222, .010], [1.045, .205, 0]]);
const back = along([C, [-.22, .080, 0], [-.45, .100, 0], [-.70, .165, 0]]), under = along([M(-1), [-.36, -.035, .045], [-.54, .055, .070], [-.70, .165, 0]]);
const spar = along([C, [.035, .108, .16], [.040, .112, .34], [.000, .100, .58], [-.085, .080, .80], [-.215, .050, 1.02]]), front = along([M(1), [.235, .062, .20], [.185, .070, .42], [.060, .064, .70], [-.215, .050, 1.02]]), rear = along([M(-1), [-.215, .050, .20], [-.225, .058, .42], [-.230, .058, .70], [-.215, .050, 1.02]]);
// the finished goose; `beat` lifts the wings, `late` their tips, both in radians
function goose(x, z, open, beat, late) {
  const s = z < 0 ? -1 : 1, ax = abs(x), az = abs(z), a = x < 0 ? -1 : 1, arm = ax >= az, t = arm ? ax : az, w = min(ax, az) / max(min(t, 1 - t), 1e-6), k = min(1, w);
  const shared = t < .5 ? mix3(C, M(a), t * 2) : null, p = arm ? mix3((a > 0 ? neck : back)(t), shared ?? (a > 0 ? throat : under)(t * 2 - 1), k) : mix3(spar(t), shared ?? (a > 0 ? front : rear)(t * 2 - 1), k);
  if (arm) return [p[0], p[1], p[2] * s];
  // the wing turns around the back, its tip a little later than its root
  const root = ease((t - .02) / .30), turn = root * ((1 - open) * 1.30 + beat + late * t * t), y = p[1] - .10, c = cos(turn), n = sin(turn); return [p[0], .10 + y * c + p[2] * n, (p[2] * c - y * n) * s];
}
export function place(x, z, { half = 0, tuck = 0, open = 0, beat = 0, late = 0, curl = 0 }) {
  const b = half * 1.42, r = x * x + z * z, sheet = [x, -abs(z) * sin(b) - curl * (r * r * .11 + .014 * sin(x * 4 + 1) * sin(z * 3.6)), z * cos(b)]; if (!(tuck > 0)) return sheet;
  return mix3(sheet, goose(x, z, open, beat, late), ease(tuck));
}
// the eight panels between the creases, each cut into small triangles: [x, z] of every corner, which panel it is in, and the triangles
export function panels(N = 16) {
  const at = [], panel = [], index = [];
  for (const a of [1, -1]) for (const s of [1, -1]) for (const arm of [0, 1]) { const o = at.length, m = [.5 * a, .5 * s], tip = arm ? [0, s] : [a, 0], id = panel.length; for (let v = 0; v <= N; v++) for (let u = 0; u <= N - v; u++) { const p = u / N, q = v / N; at.push([m[0] * p + tip[0] * q, m[1] * p + tip[1] * q]); panel.push([a, s, arm]); }
    const k = (u, v) => o + v * (N + 1) - v * (v - 1) / 2 + u, flip = a * s * (arm ? -1 : 1) < 0; const tri = (e, f, g) => index.push(e, flip ? g : f, flip ? f : g); for (let v = 0; v < N; v++) for (let u = 0; u < N - v; u++) { tri(k(u, v), k(u + 1, v), k(u, v + 1)); if (u < N - v - 1) tri(k(u + 1, v), k(u + 1, v + 1), k(u, v + 1)); } }
  return { at, panel, index };
}
// where every corner is now, and which way the outside of the paper faces there
export function shape(mesh, state, pos, nor) {
  const e = .012; mesh.at.forEach(([x, z], i) => { const [a, s, arm] = mesh.panel[i], p = place(x, z, state);
    // two steps inside the same panel, so that a crease stays a crease
    const m = [.5 * a, .5 * s], tip = arm ? [0, s] : [a, 0], c = [(m[0] + tip[0]) / 3, (m[1] + tip[1]) / 3], d = hypot(c[0] - x, c[1] - z) || 1, ox = x + (c[0] - x) / d * e, oz = z + (c[1] - z) / d * e, q = place(ox, oz, state), dx = place(ox + (tip[0] - m[0]) * e * .4, oz + (tip[1] - m[1]) * e * .4, state), dz = place(ox + (m[0]) * e * .4, oz + m[1] * e * .4, state);
    const A = dx.map((v, j) => v - q[j]), B = dz.map((v, j) => v - q[j]); let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const l = hypot(...n) || 1, way = ((tip[1] - m[1]) * m[0] - (tip[0] - m[0]) * m[1]) < 0 ? -1 : 1; n = n.map(v => v / l * way);
    pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]; nor[i * 3] = n[0]; nor[i * 3 + 1] = n[1]; nor[i * 3 + 2] = n[2]; });
}
