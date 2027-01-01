// The valley at night, drawn with plain WebGL: the painting, the dreams that float in it, and the mist over everything. No library.
import { GRID } from './mist.mjs';
const FULL = 'attribute vec2 p; varying vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const NOISE = `float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = mod(floor(p), 289.), j = mod(i + 1., 289.), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(vec2(j.x, i.y)), f.x), mix(h(vec2(i.x, j.y)), h(j), f.x), f.y); }
float cloud(vec2 p) { return n(p) * .5 + n(p * 2.03 + 7.1) * .27 + n(p * 4.1 + 3.7) * .15 + n(p * 8.3 + 1.3) * .08; }`;
// The painting breathes a little: the clouds low in it drift, the lamp at the bed flickers.
const SKY = `precision highp float; varying vec2 v; uniform sampler2D a; uniform vec4 cut; uniform vec2 look, lamp; uniform float t, dim; ${NOISE}
void main() { vec2 q = vec2(v.x, 1. - v.y); q += look * .010 * (.3 + q.y); vec2 s = cut.xy + q * cut.zw; float low = smoothstep(.16, .40, s.y) * (1. - smoothstep(.72, .84, s.y)); vec2 d = vec2(cloud(s * vec2(3., 5.) + vec2(-t * .03, t * .012)), cloud(s * vec2(3., 5.) + vec2(9. + t * .02, -t * .016))) - .5;
  vec3 c = texture2D(a, clamp(s + d * .022 * low, .001, .999)).rgb; float glow = exp(-dot((s - lamp) * vec2(7., 9.), (s - lamp) * vec2(7., 9.))); c += vec3(.34, .19, .07) * glow * (.7 + .5 * n(vec2(t * 2.1, 3.))); gl_FragColor = vec4(c * (1. - dim * .42), 1.); }`;
const DREAMV = 'attribute vec4 p; attribute float k; varying vec2 v; varying float s; void main() { v = p.zw; s = k; gl_Position = vec4(p.xy, 0., 1.); }';
const DREAMF = 'precision mediump float; varying vec2 v; varying float s; uniform sampler2D a; void main() { vec4 c = texture2D(a, v); gl_FragColor = vec4(c.rgb * (1. + .10 * s), c.a) * s; }'; // the atlas is premultiplied
const MIST = `precision highp float; varying vec2 v; uniform sampler2D m; uniform vec2 shape, lamp, look; uniform vec4 cut, hold; uniform float t, thick; ${NOISE}
void main() { vec2 q = vec2(v.x, 1. - v.y); vec3 k = texture2D(m, q).rgb; vec2 w = (k.gb - .5) * 2.; vec2 p = (q * shape + look * .05) * 2.3; vec2 bend = vec2(cloud(p * .9 + vec2(t * .035, 4.)), cloud(p * .9 + vec2(8., -t * .028))) - .5;
  float f = cloud(p * vec2(1., 1.5) + bend * 1.5 - w * .55 + vec2(-t * .040, t * .010)), g = cloud(p * vec2(2.2, 3.1) + bend * 2.2 - w * .9 + vec2(-t * .07, 2.)); float body = smoothstep(.16, .74, f * .72 + g * .28);
  vec2 s = cut.xy + q * cut.zw; float here = mix(.66, 1., smoothstep(.02, .24, s.y)) * mix(.28, 1., smoothstep(.10, .34, distance(s * vec2(1., 1.1), lamp * vec2(1., 1.1))));
  float open = smoothstep(.10, .72, k.r + (body - .5) * .34 * step(.004, k.r)), round = 1. - smoothstep(.62, 1.15, length((q - hold.xy) * shape) / max(.001, hold.z)); open = max(open, round * hold.w * (.99 - .15 * body));
  float a = clamp((.67 + .44 * body) * thick * here, 0., .965) * (1. - open * .985); vec3 c = mix(vec3(.245, .325, .560), vec3(.700, .745, .900), pow(body, 1.35)); c += vec3(.15, .08, .03) * smoothstep(.55, 1., g) * (1. - q.y); c += vec3(.20, .17, .10) * smoothstep(.0, .5, open) * (1. - open) * 1.5;
  gl_FragColor = vec4(c * a, a); }`;

// Comes back with the scene, or with null where the graphics are missing. `atlas`: eight dreams, four in a row.
export async function createScene(canvas, { painting, lamp, atlas, onLost = () => {} }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const build = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); const at = new Map(); return { p, u: n => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n); } }; };
  const sky = build(FULL, SKY), dream = build(DREAMV, DREAMF), mist = build(FULL, MIST), all = [sky, dream, mist], side = gl.getExtension('KHR_parallel_shader_compile'); if (side) for (const x of all) while (!gl.isContextLost() && !gl.getProgramParameter(x.p, side.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
  for (const x of all) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('The valley stands still:', gl.getProgramInfoLog(x.p)); return null; }
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const cards = gl.createBuffer(), bytes = new Uint8Array(GRID * GRID * 4).fill(255);
  const texture = (unit, source, mips) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (source) { gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!mips); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); } return x; };
  texture(0, painting); texture(1, atlas, true); texture(2); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) return; lost = true; onLost(); });
  const full = x => { gl.useProgram(x.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); const p = gl.getAttribLocation(x.p, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0); return p; };
  return {
    get lost() { return lost; },
    size(w, h) { w = Math.round(w); h = Math.round(h); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    // `things`: { i, x, y, size, seen, turn } in parts of the stage, from back to front. `cut`: which part of the painting is shown. `held`: the open circle round a dream that was met.
    draw(t, { m, w, h, cut, look, things, thick, dim, held }) {
      if (lost) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND); const a = full(sky); gl.uniform1i(sky.u('a'), 0); gl.uniform4fv(sky.u('cut'), cut); gl.uniform2fv(sky.u('look'), look); gl.uniform2fv(sky.u('lamp'), lamp); gl.uniform1f(sky.u('t'), t); gl.uniform1f(sky.u('dim'), dim); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const data = []; for (const d of things) { const c = Math.cos(d.turn), s = Math.sin(d.turn), u = d.i % 4 / 4, o = (d.i >> 2) / 2, e = .002; const corner = (x, y) => data.push((d.x + (x * c - y * s) * d.size / w) * 2 - 1, 1 - (d.y + (x * s + y * c) * d.size / h) * 2, u + e + (x + .5) * (.25 - 2 * e), o + e + (y + .5) * (.5 - 2 * e), d.seen); corner(-.5, -.5); corner(.5, -.5); corner(-.5, .5); corner(-.5, .5); corner(.5, -.5); corner(.5, .5); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(dream.p); gl.uniform1i(dream.u('a'), 1); gl.bindBuffer(gl.ARRAY_BUFFER, cards); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW); const p = gl.getAttribLocation(dream.p, 'p'), k = gl.getAttribLocation(dream.p, 'k'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 1, gl.FLOAT, false, 20, 16); gl.drawArrays(gl.TRIANGLES, 0, data.length / 5); gl.disableVertexAttribArray(k); if (p !== a) gl.disableVertexAttribArray(p);
      for (let i = 0; i < GRID * GRID; i++) { bytes[i * 4] = m.clear[i] * 255; bytes[i * 4 + 1] = m.vx[i] * 127 + 128; bytes[i * 4 + 2] = m.vy[i] * 127 + 128; } gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GRID, GRID, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      full(mist); gl.uniform1i(mist.u('m'), 2); gl.uniform2f(mist.u('shape'), w / Math.min(w, h), h / Math.min(w, h)); gl.uniform2fv(mist.u('look'), look); gl.uniform2fv(mist.u('lamp'), lamp); gl.uniform4fv(mist.u('cut'), cut); gl.uniform4fv(mist.u('hold'), held); gl.uniform1f(mist.u('t'), t); gl.uniform1f(mist.u('thick'), thick); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    leave() { lost = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
