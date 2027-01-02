// A paper crane as its 32 true faces. Head to +x, up is +y, +z looks at the visitor; wings lie level and are turned by the shader.
// One vertex: x y z span | normal, outer | u v, a b | corner weights, delay. (a, b) is its place in the small folded triangle it opens out of:
// 0 at the middle of the sheet, a towards the right corner, b towards the upper one.
export const FLOATS = 16, ELBOW = .36, HINGE = [.035, .04], SPAN = .80;
const body = {
  F: [.24, -.20, 0, .75, 0], B: [-.24, -.20, 0, .20, 0], P: [0, .13, 0, .35, .30], S: [.01, -.07, .17, .40, .12], A: [.17, .03, .012, .68, .10], C: [-.18, .03, .012, .20, .30],
  M: [.245, -.04, .050, .62, .08], N: [.44, .44, 0, .86, .05], K: [.64, .345, 0, .97, .01], H: [.438, .368, .022, .86, .03], Q: [-.255, -.04, .050, .10, .32], T: [-.63, .47, 0, .02, .88]
};
const faces = ['FSA', 'ASP', 'PSC', 'CSB', 'FBS', 'FMN', 'MAN', 'NKH', 'BQT', 'QCT'];
// x, lift of the crease, span, a, b
const wing = { f: [.165, 0, 0, 1, 0], m: [-.005, .022, 0, .5, 0], b: [-.175, 0, 0, 0, 0], F: [.055, 0, ELBOW, .55, .45], M: [-.055, .024, ELBOW, .26, .45], B: [-.150, 0, ELBOW, 0, .45], T: [-.10, 0, SPAN, 0, 1] };
const feathers = [['f', 'm', 'M', 0], ['f', 'M', 'F', 0], ['m', 'b', 'B', 0], ['m', 'B', 'M', 0], ['F', 'M', 'T', 1], ['M', 'B', 'T', 1]];
const cross = (a, b, c) => { const u = b.map((n, i) => n - a[i]), v = c.map((n, i) => n - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(x => x / l); };
export function craneMesh() {
  const out = [], W = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (const side of [1, -1]) {
    for (const face of faces) {
      const p = [...face].map(k => body[k]), at = p.map(q => [q[0], q[1], q[2] * side]); let n = cross(...at); if (n[2] * side < 0) n = n.map(x => -x);
      const late = /[NKHT]/.test(face) ? .12 : 0;
      p.forEach((q, i) => out.push(...at[i], -1, ...n, 0, .30 + q[0] * .44 + (side < 0 ? .38 : 0), .52 - q[1] * .44, q[3], q[4], ...W[i], late));
    }
    for (const [i, j, k, outer] of feathers) {
      const p = [wing[i], wing[j], wing[k]], at = p.map(q => [q[0], q[1], q[2] * side]); let n = cross(...at); if (n[1] < 0) n = n.map(x => -x);
      p.forEach((q, c) => out.push(q[0], q[1], side, q[2], ...n, outer, .06 + q[2] * .56 + (side < 0 ? .46 : 0), .30 + q[0] * .9 + (side < 0 ? .36 : 0), q[3], q[4], ...W[c], .22));
    }
  }
  return new Float32Array(out);
}
