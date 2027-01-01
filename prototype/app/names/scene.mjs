// A flowering branch over a still pond, drawn with plain WebGL 2: the painting with its water, and everything that hangs, falls and floats as small pictures. No library.
import { steps } from './branch.mjs';
const HEAD = `#version 300 es
precision highp float; out vec4 o;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }`;
const FULL = `#version 300 es
in vec2 p; out vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
// The water below the far shore: it moves, carries the sun, and rings run out from where a flower came down (`ring`: x, y, seconds since, strength).
const POND = `${HEAD} in vec2 v; uniform sampler2D a; uniform vec4 cut, ring[4]; uniform vec2 look, shape; uniform float t;
void main() { vec2 q = vec2(v.x, 1. - v.y), s = cut.xy + (q + look * vec2(.006, .003)) * cut.zw; float water = smoothstep(.435, .47, s.y), deep = clamp((s.y - .44) / .56, 0., 1.);
  float w = (n(vec2(s.x * mix(34., 13., deep), s.y * mix(260., 70., deep) - t * .55)) - .5) + (n(vec2(s.x * 11. + t * .16, s.y * 52. - t * .34)) - .5) * .8; float lift = 0.;
  for (int i = 0; i < 4; i++) { vec2 d = (q - ring[i].xy) * shape * vec2(1., 2.5); float r = length(d), age = ring[i].z, far = age * .17; lift += ring[i].w * sin((r - far) * 95.) * exp(-pow((r - far) * 11., 2.)) * exp(-age * .75) * smoothstep(0., .03, r); }
  vec3 c = texture(a, clamp(s + vec2(w * .006 * mix(.35, 1., deep) + lift * .010, w * .005 + lift * .016) * water, .001, .999)).rgb; c += vec3(1., .93, .82) * (max(0., w - .2) * .16 + lift * .11) * water; float sun = exp(-pow((s.x - .113) * 17., 2.)); c += vec3(1., .72, .42) * water * sun * max(0., w) * .30;
  c += vec3(1., .80, .58) * .10 * exp(-dot((s - vec2(.113, .37)) * vec2(3.4, 4.6), (s - vec2(.113, .37)) * vec2(3.4, 4.6))) * (1. + .12 * sin(t * .4)); c = mix(c, c * c * (3. - 2. * c), .32); o = vec4(c, 1.); }`;
// Small pictures: a corner, its place in the sheet, how much of it is seen, and its kind (0 plain, 1 mirrored in the water, 2 a stalk).
const CARDV = `#version 300 es
in vec4 p; in vec2 k; out vec2 v; out vec2 s; out float y; void main() { v = p.zw; s = k; y = p.y; gl_Position = vec4(p.xy, 0., 1.); }`;
const CARDF = `${HEAD} in vec2 v; in vec2 s; in float y; uniform sampler2D a; uniform float t;
void main() { if (s.y > 1.5) { float e = 1. - smoothstep(.55, 1., abs(v.x)); vec3 c = mix(vec3(.45, .25, .20), vec3(.76, .44, .38), v.y); o = vec4(c, 1.) * e * s.x; return; }
  vec2 at = v; if (s.y > .5) at.x += (sin(y * 62. + t * 1.7) * .0032 + (n(vec2(y * 40., t * .8)) - .5) * .007); vec4 c = texture(a, at); if (s.y > .5) c.rgb = mix(c.rgb, vec3(.62, .72, .84) * c.a, .38); o = c * s.x; }`;

// Comes back with the scene, or with null where the graphics are missing. `sheet`: six steps of a flower, six petals and a leaf, four cells in a row.
export async function createScene(canvas, { painting, sheet, onLost = () => {} }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const build = (v, f) => { const p = gl.createProgram(); gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'k'); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); const at = new Map(); return { p, u: n => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n); } }; };
  const pond = build(FULL, POND), card = build(CARDV, CARDF), all = [pond, card], side = gl.getExtension('KHR_parallel_shader_compile'); if (side) for (const x of all) while (!gl.isContextLost() && !gl.getProgramParameter(x.p, side.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
  for (const x of all) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('The pond stands still:', gl.getProgramInfoLog(x.p)); return null; }
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const cards = gl.createBuffer(); gl.enableVertexAttribArray(0);
  const texture = (unit, source, clear) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); if (clear) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, clear ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  texture(0, painting, false); texture(1, sheet, true); let lost = false, data = [], W = 1, H = 1; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) return; lost = true; onLost(); });
  // One picture with its foot (or, with `mid`, its middle) at x, y. `cell`: [column, row, how many wide].
  function put(cell, x, y, size, { turn = 0, seen = 1, mirror = false, mid = false, thin = 1 } = {}) {
    if (seen <= .004) return; const [c, r, wide = 1] = cell, e = .004, u0 = c / 4 + e, u1 = (c + wide) / 4 - e, v0 = r / 4 + e, v1 = (r + 1) / 4 - e, cs = Math.cos(turn), sn = Math.sin(turn), flip = mirror ? -.82 : 1, foot = mid ? .5 : .97;
    const corner = (a, b) => { const px = (a - .5) * size * wide * thin, py = (b - foot) * size; data.push((x + px * cs - py * sn) / W * 2 - 1, 1 - (y + (px * sn + py * cs) * flip) / H * 2, a ? u1 : u0, b ? v1 : v0, seen, mirror ? 1 : 0); }; corner(0, 0); corner(1, 0); corner(0, 1); corner(0, 1); corner(1, 0); corner(1, 1);
  }
  // A flower between two steps of its opening: the later step comes over the earlier one.
  function flower(f, more) { const [a, b, u] = steps(f.open); put([a % 4, a >> 2], f.x, f.y, f.size, { ...f, ...more, seen: (f.seen ?? 1) * (more?.seen ?? 1) * (u > .999 ? 0 : 1) }); put([b % 4, b >> 2], f.x, f.y, f.size, { ...f, ...more, seen: (f.seen ?? 1) * (more?.seen ?? 1) * u }); }
  function stalk({ x, y, x2, y2, seen }) { let last; for (let i = 0; i <= 7; i++) { const u = i / 7, px = x + (x2 - x) * (u * u * (3 - 2 * u)), py = y + (y2 - y) * u, now = [px, py, u]; if (last) { const r = 1.5, c = (q, s) => data.push((q[0] + s * r) / W * 2 - 1, 1 - q[1] / H * 2, s, q[2], seen, 2); c(last, -1); c(last, 1); c(now, -1); c(now, -1); c(last, 1); c(now, 1); } last = now; } }
  return {
    get lost() { return lost; },
    size(w, h) { w = Math.round(w); h = Math.round(h); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    // `hung`: flowers on the branch with their stalks; `afloat`: flowers on leaves; `petals`: { i, x, y, size, turn, thin, seen }.
    draw(t, { w, h, cut, look, rings, hung, afloat, petals }) {
      if (lost) return; W = w; H = h; data = []; gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND); gl.useProgram(pond.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform1i(pond.u('a'), 0); gl.uniform4fv(pond.u('cut'), cut); gl.uniform4fv(pond.u('ring'), rings.flat()); gl.uniform2fv(pond.u('look'), look); gl.uniform2f(pond.u('shape'), 1, h / w); gl.uniform1f(pond.u('t'), t); gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (const f of afloat) if (f.leaf > .01) flower({ ...f, y: f.y + f.size * .10 }, { mirror: true, seen: .42 * f.leaf });
      for (const f of hung) { stalk(f.stalk); flower(f); } for (const p of petals) if (!p.near) put([(p.i + 6) % 4, (p.i + 6) >> 2], p.x, p.y, p.size, { ...p, mid: true });
      for (const f of afloat) { put([0, 3, 2], f.x, f.y + f.size * .03, f.size * .62, { seen: f.leaf * (f.seen ?? 1), mid: true, turn: f.turn * .5 }); flower(f); } for (const p of petals) if (p.near) put([(p.i + 6) % 4, (p.i + 6) >> 2], p.x, p.y, p.size, { ...p, mid: true });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(card.p); gl.uniform1i(card.u('a'), 1); gl.uniform1f(card.u('t'), t); gl.bindBuffer(gl.ARRAY_BUFFER, cards); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
    },
    leave() { lost = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
