// Plain geometry: tubes along a path, boxes with softened edges.
import { solid } from './light.mjs';
const { sin, cos, PI, hypot, max, min, sign, abs } = Math;
export const mix = (a, b, t) => a + (b - a) * t;
export const curve = pts => t => { const k = t * (pts.length - 1), i = max(0, min(pts.length - 2, k | 0)), f = k - i, P = j => pts[max(0, min(pts.length - 1, j))]; return [0, 1, 2].map(c => { const a = P(i - 1)[c], b = P(i)[c], d = P(i + 1)[c], e = P(i + 2)[c]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - 3 * d + e - a) * f * f * f); }); };
export const line = (...v) => t => { const k = t * (v.length - 1), i = max(0, min(v.length - 2, k | 0)); return mix(v[i], v[i + 1], k - i); };
export const maker = () => {
  const p = [], n = [], a = [], i = [];
  const m = {
    tube({ path, r, kind, N = 24, S = 12, seed = 0 }) { const o = p.length / 3; let up = [0, 0, 1];
      for (let v = 0; v <= N; v++) { const t = v / N, c = path(t), h = path(max(0, t - .01)), D0 = path(min(1, t + .01)).map((q, k) => q - h[k]), l = hypot(...D0) || 1, D = D0.map(q => q / l); let d = up[0] * D[0] + up[1] * D[1] + up[2] * D[2], x = up.map((q, k) => q - d * D[k]); if (hypot(...x) < .05) { x = [1, 0, 0].map((q, k) => q - D[0] * D[k]); } const xl = hypot(...x); x = x.map(q => q / xl); up = x; const y = [x[1] * D[2] - x[2] * D[1], x[2] * D[0] - x[0] * D[2], x[0] * D[1] - x[1] * D[0]];
        for (let u = 0; u <= S; u++) { const w = u / S * PI * 2, R = max(r(t), .0003), q = [0, 1, 2].map(k => x[k] * cos(w) + y[k] * sin(w)); p.push(...c.map((e, k) => e + q[k] * R)); n.push(...q); a.push(kind, t * l, u / S, seed); } }
      for (let v = 0; v < N; v++) for (let u = 0; u < S; u++) { const q = o + v * (S + 1) + u; i.push(q, q + 1, q + S + 2, q, q + S + 2, q + S + 1); } return m; },
    // at: its middle; size: whole width, height, depth; round: how soft the edges are; turn: around y
    box({ at, size, kind, round = .012, turn = 0, seed = 0 }) { const h = size.map(s => s / 2), r = min(round, ...h.map(q => q * .98)), g = [-1, -.6, 0, .6, 1], c = cos(turn), s = sin(turn);
      const grid = q => H => { const k = g[q]; return abs(k) === 1 ? k * H : abs(k) > 0 ? sign(k) * (H - r) : 0; };
      for (let f = 0; f < 6; f++) { const o = p.length / 3, ax = f >> 1, sg = f & 1 ? 1 : -1, b = (ax + 1) % 3, d = (ax + 2) % 3; for (let v = 0; v < 5; v++) for (let u = 0; u < 5; u++) { const q = [0, 0, 0]; q[ax] = sg * h[ax]; q[b] = grid(u)(h[b]); q[d] = grid(v)(h[d]); const inner = q.map((e, k) => max(-(h[k] - r), min(h[k] - r, e))), out = q.map((e, k) => e - inner[k]), l = hypot(...out) || 1, N = out.map(e => e / l), P = inner.map((e, k) => e + N[k] * r); p.push(at[0] + P[0] * c + P[2] * s, at[1] + P[1], at[2] - P[0] * s + P[2] * c); n.push(N[0] * c + N[2] * s, N[1], -N[0] * s + N[2] * c); a.push(kind, P[0], P[2], seed + f * .13); } for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) { const q = o + v * 5 + u; i.push(q, q + 1, q + 6, q, q + 6, q + 5); } } return m; },
    pad({ at, size, kind, U = 14, V = 8, seed = 0 }) { const o = p.length / 3; for (let v = 0; v <= V; v++) for (let u = 0; u <= U; u++) { const f = u / U * PI * 2, e = (v / V - .5) * PI, q = [cos(e) * cos(f), sin(e), cos(e) * sin(f)]; p.push(...q.map((c, k) => at[k] + c * size[k])); const N = q.map((c, k) => c / size[k]), l = hypot(...N); n.push(...N.map(c => c / l)); a.push(kind, q[0], q[2], seed); } for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) { const q = o + v * (U + 1) + u; i.push(q, q + 1, q + U + 2, q, q + U + 2, q + U + 1); } return m; },
    raw(P, N, A, I) { const o = p.length / 3; p.push(...P); n.push(...N); a.push(...A); i.push(...I.map(k => k + o)); return m; },
    done: () => solid({ p, n, a, i })
  }; return m;
};
