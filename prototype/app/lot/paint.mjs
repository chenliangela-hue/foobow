// A scroll that paints itself: bare silk, then ink, then colour spreads through it. After that its water, mist and lamps move a little, and something small is in the air.
// Plain WebGL, no library. It needs the painting and its map (red: water, green: mist, blue: lamps and moonlight). Without graphics the painting simply stands there.
const VERT = 'attribute vec2 p; varying vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float; varying vec2 v; uniform sampler2D a, m; uniform vec4 cell; uniform vec3 mist; uniform vec2 from; uniform float t, ink, hue, night;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = mod(floor(p), 289.), j = mod(i + 1., 289.), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(vec2(j.x, i.y)), f.x), mix(h(vec2(i.x, j.y)), h(j), f.x), f.y); }
float cloud(vec2 p) { return n(p) * .55 + n(p * 2.1 + 7.) * .29 + n(p * 4.3 + 3.) * .16; }
void main() {
  vec2 q = vec2(v.x, 1. - v.y); vec3 k = texture2D(m, cell.xy + q * cell.zw).rgb; float wet = k.r, near = clamp(q.y * 1.5 - .45, .12, 1.), wide = .5 / near;
  float w = n(vec2(q.x * 9. * wide, q.y * 46. * wide - t * .55)) - .5, u = n(vec2(q.x * 26. * wide, q.y * 104. * wide - t * .9)) - .5;
  vec2 s = q + wet * vec2(w * .0100 + u * .0036, w * .0036) * (.35 + near); vec3 c = texture2D(a, s).rgb; float l = dot(c, vec3(.3, .59, .11));
  c += c * wet * smoothstep(.22, .75, l) * smoothstep(.56, .9, n(vec2(q.x * 40. * wide + t * .10, q.y * 190. * wide - t * 1.1)) * .72 + n(vec2(q.x * 10. * wide, q.y * 40. * wide - t * .4)) * .32) * mix(.62, .10, smoothstep(.34, .58, l)); // bright water only shimmers
  c *= 1. + k.b * ((n(vec2(t * 1.5, q.x * 7.)) - .5) * .20 + .08 * sin(t * .7)) * (.5 + night * .5);
  float drifting = cloud(q * vec2(2.6, 6.) + vec2(-t * .022, t * .006)); c = mix(c, mist, clamp(k.g * smoothstep(.34, .78, drifting) * .62, 0., .8));
  // bare silk, ink, colour: two fronts that creep outward like water in cloth
  vec2 weave = q * vec2(300., 450.); float thread = (h(floor(weave)) - .5) * .035, far = length((q - from) * vec2(1., 1.35)), soak = cloud(q * 5.) * .42 + cloud(q * 17.) * .12;
  vec3 silk = vec3(.930, .880, .780) + thread; float dark = pow(clamp(1. - l, 0., 1.), 1.55); vec3 line = mix(silk, vec3(.16, .15, .17), dark * .9);
  float one = smoothstep(0., .22, ink * 2.15 - far - soak), two = smoothstep(0., .34, hue * 2.35 - far - soak), edge = one * (1. - one) * 4. * (1. - two);
  vec3 out3 = mix(mix(silk, line * (1. - edge * .10), one), c, two); gl_FragColor = vec4(out3, 1.); }`;
const AIRV = 'attribute vec4 p; attribute vec3 q; uniform float px; varying vec3 k; varying float f; void main() { gl_Position = vec4(p.xy, 0., 1.); gl_PointSize = p.z * px; k = q; f = p.w; }';
const AIRF = `precision mediump float; varying vec3 k; varying float f; uniform int kind; uniform vec3 one, two;
void main() { vec2 c = gl_PointCoord * 2. - 1.; float s = sin(k.x), o = cos(k.x), a; vec3 col = mix(one, two, k.z);
  if (kind == 0) { c = mat2(o, s, -s, o) * c; c.x /= max(.3, abs(k.y)); float r = length(c * vec2(1., .74 + .2 * c.y)); a = smoothstep(.66, .52, r); col *= .9 + .16 * c.y; }
  else if (kind == 1) { float r = length(c); a = exp(-r * r * 5.) * .8 + smoothstep(.18, .05, r) * .8; a *= 1. - smoothstep(.8, 1., r); }
  else if (kind == 2) { float x = abs(c.x + c.y * .10); a = smoothstep(.10, .0, x) * smoothstep(1., .1, abs(c.y)) * .42; }
  else if (kind == 3) { float r = length(c); a = smoothstep(1., .1, r) * .92; }
  else { c = mat2(o, s, -s, o) * c; float r = length(c); a = smoothstep(.95, .6, r - .18 * cos(atan(c.y, c.x) * 4.)); col *= 1.08 - .35 * smoothstep(.3, .0, r); }
  gl_FragColor = vec4(col, 1.) * a * f; }`;
const { sin, cos, min, max, PI } = Math, fract = x => x - Math.floor(x), rnd = (i, k) => fract(sin(i * 127.1 + k * 311.7) * 43758.5453);

// What is in the air of each painting: the shape, how many, how large, how it falls and is blown, and two colours.
const PETAL = 0, MOTE = 1, RAIN = 2, SNOW = 3, BLOOM = 4;
export const AIR = {
  'pine-moon': { kind: MOTE, many: 12, size: 11, fall: -.004, blow: .008, sway: .03, one: [.95, .92, .72], two: [1, .88, .55] },
  osmanthus: { kind: BLOOM, many: 30, size: 8, fall: .034, blow: .012, sway: .03, one: [1, .82, .42], two: [.98, .68, .25] },
  clouds: { kind: MOTE, many: 0 },
  rain: { kind: RAIN, many: 90, size: 44, fall: .62, blow: -.05, sway: 0, one: [.86, .90, .97], two: [.95, .95, .98] },
  'river-moon': { kind: MOTE, many: 0 },
  path: { kind: PETAL, many: 22, size: 12, fall: .040, blow: .030, sway: .03, one: [1, .84, .84], two: [1, .95, .90] },
  sail: { kind: MOTE, many: 0 },
  snow: { kind: SNOW, many: 110, size: 10, fall: .060, blow: -.045, sway: .025, one: [.84, .89, .98], two: [1, 1, 1] },
  chrysanthemum: { kind: PETAL, many: 9, size: 10, fall: .026, blow: -.030, sway: .03, one: [1, .84, .42], two: [1, .95, .80] },
  moss: { kind: MOTE, many: 34, size: 10, fall: -.008, blow: .010, sway: .025, one: [1, .90, .62], two: [1, .80, .42] },
  bamboo: { kind: MOTE, many: 14, size: 10, fall: -.004, blow: -.006, sway: .03, one: [.90, .95, .98], two: [1, .88, .60] },
  'deep-clouds': { kind: MOTE, many: 0 }
};
const MIST = { rain: [.55, .60, .68], snow: [.42, .50, .64], 'pine-moon': [.44, .53, .66], osmanthus: [.48, .56, .66], 'river-moon': [.46, .54, .64], bamboo: [.56, .63, .68] }, NIGHT = new Set(Object.keys(MIST));
// Where each thing is after t seconds. No state is kept: the same moment always gives the same picture.
export function drift(id, t) {
  const s = AIR[id], out = []; for (let i = 0; i < (s?.many || 0); i++) {
    const near = .45 + .55 * rnd(i, 1), v = .7 + .6 * rnd(i, 2), glow = s.kind === MOTE, y = fract(rnd(i, 4) + t * s.fall * near * v) * 1.16 - .08, x = fract(rnd(i, 3) + t * s.blow * near * v + 4) * 1.16 - .08 + s.sway * sin(t * (.5 + .5 * v) + i * 1.9) * near;
    const edge = min(1, max(0, (y + .06) / .12), max(0, (1.06 - y) / .14)), pulse = glow ? .25 + .75 * max(0, sin(t * (.4 + .4 * v) + i * 2.7)) : 1;
    out.push({ x, y, size: s.size * near, seen: edge * pulse * (.45 + .5 * near), turn: i + t * (.35 + .5 * v) * (i % 2 ? 1 : -1), tilt: cos(t * (.7 + v * .6) + i), tint: rnd(i, 5) });
  }
  return out;
}

// Comes back with the layer, or with null where the graphics are missing.
export async function createScroll(canvas, { onLost = () => {} } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const build = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); const at = new Map(); return { p, u: n => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n); } }; };
  const sky = build(VERT, FRAG), air = build(AIRV, AIRF), side = gl.getExtension('KHR_parallel_shader_compile'); if (side) for (const x of [sky, air]) while (!gl.isContextLost() && !gl.getProgramParameter(x.p, side.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
  for (const x of [sky, air]) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('The scroll stands still:', gl.getProgramInfoLog(x.p)); return null; }
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const cloud = gl.createBuffer();
  const texture = unit => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; }; texture(0); texture(1);
  let id = '', index = 0, lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) return; lost = true; onLost(); });
  const layer = {
    get lost() { return lost; },
    show(next, place, picture, map) { id = next; index = place; gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); for (const [unit, x] of [[0, picture], [1, map]]) { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x); } },
    size(w, h) { w = Math.round(w); h = Math.round(h); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    draw(t, ink, hue) {
      if (lost || !id) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND); gl.useProgram(sky.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); const p = gl.getAttribLocation(sky.p, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1i(sky.u('a'), 0); gl.uniform1i(sky.u('m'), 1); gl.uniform4f(sky.u('cell'), (index + .5 / 64) / 12, .5 / 96, 63 / 64 / 12, 95 / 96); gl.uniform3fv(sky.u('mist'), MIST[id] || [.97, .94, .88]); gl.uniform2f(sky.u('from'), .34, .62); gl.uniform1f(sky.u('t'), t); gl.uniform1f(sky.u('ink'), ink); gl.uniform1f(sky.u('hue'), hue); gl.uniform1f(sky.u('night'), NIGHT.has(id) ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const seen = max(0, hue * 1.6 - .6), things = seen > 0 ? drift(id, t) : []; if (!things.length) return;
      const data = new Float32Array(things.length * 7); things.forEach((d, i) => data.set([d.x * 2 - 1, 1 - d.y * 2, d.size, d.seen * seen, d.turn, d.tilt, d.tint], i * 7)); gl.useProgram(air.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, AIR[id].kind === MOTE ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, cloud); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      const a = gl.getAttribLocation(air.p, 'p'), b = gl.getAttribLocation(air.p, 'q'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, 3, gl.FLOAT, false, 28, 16);
      gl.uniform1f(air.u('px'), canvas.width / 430); gl.uniform1i(air.u('kind'), AIR[id].kind); gl.uniform3fv(air.u('one'), AIR[id].one); gl.uniform3fv(air.u('two'), AIR[id].two); gl.drawArrays(gl.POINTS, 0, things.length); gl.disableVertexAttribArray(b); if (a !== p) gl.disableVertexAttribArray(a);
    },
    leave() { lost = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
  return layer;
}
