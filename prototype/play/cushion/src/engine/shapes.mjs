// Boxes with softened edges, turned shapes and tubes, gathered into one mesh. Each vertex knows its material and the grain it was cut along.
import * as T from '../../../koi-release/vendor/three.js';
const { sin, cos, PI, hypot, min } = Math;
export function gather() {
  const pos = [], nor = [], gra = [], mat = [], idx = []; let seed = 0;
  const vertex = (p, n, g, m, s) => { pos.push(...p); nor.push(...n); gra.push(...g, s); mat.push(m); return mat.length - 1; }, next = () => (seed = (seed * 16807 + 11) % 2147483647, (seed % 997) / 997);
  const api = {
    // turn: angle about x, y or z, e.g. ['x', .3]
    box([x, y, z], [w, h, d], m, b = .006, turn) {
      const H = [w / 2, h / 2, d / 2], s = next(); b = min(b, ...H.map(n => n * .8)); const order = [0, 1, 2].sort((i, j) => H[j] - H[i]), c = turn ? cos(turn[1]) : 1, q = turn ? sin(turn[1]) : 0, spin = v => !turn ? v : turn[0] === 'x' ? [v[0], v[1] * c - v[2] * q, v[1] * q + v[2] * c] : turn[0] === 'y' ? [v[0] * c + v[2] * q, v[1], -v[0] * q + v[2] * c] : [v[0] * c - v[1] * q, v[0] * q + v[1] * c, v[2]];
      const id = {}; for (const a of [-1, 1]) for (const e of [-1, 1]) for (const f of [-1, 1]) for (let k = 0; k < 3; k++) { const S = [a, e, f], p = S.map((v, i) => v * (i === k ? H[i] : H[i] - b)), n = [0, 0, 0]; n[k] = S[k]; const o = spin(p); id[[a, e, f, k]] = vertex([o[0] + x, o[1] + y, o[2] + z], spin(n), order.map(i => p[i]), m, s); }
      const quad = (a, e, f, g) => idx.push(a, e, f, a, f, g);
      for (let k = 0; k < 3; k++) { const [i, j] = [0, 1, 2].filter(n => n !== k); for (const s1 of [-1, 1]) { const at = (u, v) => { const S = [0, 0, 0]; S[k] = s1; S[i] = u; S[j] = v; return id[[...S, k]]; }; quad(at(-1, -1), at(1, -1), at(1, 1), at(-1, 1));
        for (const s2 of [-1, 1]) if (k < j || true) { const e = (u, face) => { const S = [0, 0, 0]; S[k] = s1; S[i] = s2; S[j] = u; return id[[...S, face]]; }; if (k < i) quad(e(-1, k), e(1, k), e(1, i), e(-1, i)); const e2 = (u, face) => { const S = [0, 0, 0]; S[k] = s1; S[j] = s2; S[i] = u; return id[[...S, face]]; }; if (k < j) quad(e2(-1, k), e2(1, k), e2(1, j), e2(-1, j)); } } }
      for (const a of [-1, 1]) for (const e of [-1, 1]) for (const f of [-1, 1]) idx.push(id[[a, e, f, 0]], id[[a, e, f, 1]], id[[a, e, f, 2]]); return api;
    },
    // profile: [radius, height] from bottom to top, turned about a standing axis. bump(angle, u) changes the radius
    lathe([x, y, z], profile, m, sides = 40, bump) {
      const s = next(), n = profile.length, row = []; for (let i = 0; i < n; i++) { const [r, h] = profile[i], a = profile[Math.max(0, i - 1)], b = profile[min(n - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1]], l = hypot(...t) || 1; row.push([]); for (let j = 0; j <= sides; j++) { const u = j / sides * 2 * PI, k = r * (bump ? bump(u, i / (n - 1)) : 1); row[i].push(vertex([x + cos(u) * k, y + h, z + sin(u) * k], [cos(u) * t[1] / l, -t[0] / l, sin(u) * t[1] / l], [h, u * r, r], m, s)); } }
      for (let i = 1; i < n; i++) for (let j = 0; j < sides; j++) idx.push(row[i - 1][j], row[i][j], row[i][j + 1], row[i - 1][j], row[i][j + 1], row[i - 1][j + 1]); return api;
    },
    // a tube through points, radius r(u)
    tube(pts, r, m, sides = 10, side) { // side: a direction the curve never takes; needed for rings
      const s = next(), n = pts.length, row = []; let L = 0; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[min(n - 1, i + 1)]; let t = [0, 1, 2].map(k => b[k] - a[k]), l = hypot(...t) || 1; t = t.map(v => v / l); const up = side || (Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0]); let e = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]]; l = hypot(...e); e = e.map(v => v / l); const f = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], k = r(i / (n - 1)); if (i) L += hypot(...pts[i].map((v, q) => v - pts[i - 1][q])); row.push([]); for (let j = 0; j <= sides; j++) { const u = j / sides * 2 * PI, d = [0, 1, 2].map(q => e[q] * cos(u) + f[q] * sin(u)); row[i].push(vertex(pts[i].map((v, q) => v + d[q] * k), d, [L, u * k, k], m, s)); } }
      for (let i = 1; i < n; i++) for (let j = 0; j < sides; j++) idx.push(row[i - 1][j], row[i][j], row[i][j + 1], row[i - 1][j], row[i][j + 1], row[i - 1][j + 1]); return api;
    },
    done() { const g = new T.BufferGeometry(), put = (n, s, a) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)); put('position', 3, pos); put('normal', 3, nor); put('aGrain', 4, gra); put('aMat', 1, mat); g.setIndex(idx); return g; }
  };
  return api;
}
