// Four revolving lanterns in a gallery by the lake, drawn with plain WebGL 2. No library.
// Each silk is a real drum: what is painted on it turns past, gets narrow at its sides and comes round again after sixty names.
const FULL = `#version 300 es
in vec2 p; out vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }`;
// The painting: the lake moves, and the lanterns lay their light on the air, the water and the floor.
const ROOM = `${HEAD} uniform sampler2D a; uniform vec4 cut, lamp[4]; uniform vec3 lines; uniform vec2 look, shape; uniform float t;
void main() { vec2 q = vec2(v.x, 1. - v.y), s = cut.xy + (q + look * .006) * cut.zw; float water = smoothstep(lines.x, lines.x + .03, s.y) * (1. - smoothstep(lines.y - .02, lines.y, s.y)), deep = clamp((s.y - lines.x) / (lines.y - lines.x), 0., 1.), ground = smoothstep(lines.z - .01, lines.z + .02, s.y);
  float w = n(vec2(s.x * mix(50., 22., deep), s.y * mix(330., 130., deep) - t * .8)) - .5 + (n(vec2(s.x * 15. + t * .2, s.y * 90. - t * .5)) - .5) * .7; vec3 c = texture(a, clamp(s + vec2(w * .0045 * mix(.4, 1., deep), w * .004) * water, .001, .999)).rgb; c += c * max(0., w) * .22 * water;
  c = pow(c, vec3(1.16)) * .97; vec3 light = vec3(0.); for (int i = 0; i < 4; i++) { vec2 d = (q - lamp[i].xy) * shape; float r = lamp[i].z, b = lamp[i].w; light += vec3(1., .56, .22) * b * (.34 * exp(-dot(d, d) / (r * r * 1.9)) + .07 * exp(-dot(d, d) / (r * r * 7.)));
    float way = exp(-d.x * d.x / (r * r * .42)); light += vec3(1., .60, .26) * b * way * (water * max(0., .16 + w * 1.7) * .26 + ground * .24 * exp(-(s.y - lines.z) * 7.)); }
  c = c + light * (1. - c * .8); c *= 1. - .20 * smoothstep(.5, 1.05, length((q - .5) * vec2(1.1, 1.))); o = vec4(c, 1.); }`;
const LAMPV = `#version 300 es
in vec2 p; uniform vec4 place; uniform vec3 swing; uniform vec2 view; uniform float above; out vec2 v;
void main() { v = vec2(p.x, mix(-above, 1., p.y)); vec2 q = place.xy + v * place.zw, d = q - swing.xy; float c = cos(swing.z), s = sin(swing.z); q = swing.xy + vec2(d.x * c - d.y * s, d.x * s + d.y * c); gl_Position = vec4(q.x / view.x * 2. - 1., 1. - q.y / view.y * 2., 0., 1.); }`;
const LAMPF = `${HEAD} uniform sampler2D a, b; uniform vec4 silk; uniform float turn, tall, lod, lit, t, thin;
float cell(float i, vec2 c, out vec2 at) { at = vec2((mod(i, 8.) + clamp(c.x, .01, .99)) / 8., (floor(i / 8.) + clamp(c.y, .01, .99)) / 4.); return step(abs(c.x - .5), .49) * step(abs(c.y - .5), .49); }
vec3 art(float i, vec2 c, float l) { vec2 at; float k = cell(i, c, at); return mix(vec3(1.), textureLod(b, at, l).rgb, k); }
float name(float i, vec2 c, float l) { float k = step(abs(c.x - .5), .49) * step(abs(c.y - .5), .49); vec2 at = vec2((mod(i, 16.) + clamp(c.x, .02, .98)) / 16., (6. + floor(i / 16.) + clamp(c.y, .02, .98)) / 8.); return k * (1. - textureLod(b, at, l).g); }
void main() {
  if (v.y < 0.) { float k = 1. - smoothstep(.5, 1., abs(v.x - .5) / thin); o = vec4(vec3(.78, .58, .30) * (.75 + .25 * sin(v.y * 260.)), 1.) * k * .9; return; }
  vec4 c = texture(a, v); vec2 s = (v - silk.xy) / (silk.zw - silk.xy);
  if (s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1.) { float x = clamp(s.x * 2. - 1., -.9995, .9995), round = sqrt(1. - x * x), f = turn + asin(x) / 1.5708, i = floor(f + .5), u = (f - i) * 1.5708, l = lod - log2(max(.3, round)) * .5; float y = s.y * tall * 2., stem = mod(i, 10.), branch = mod(i, 12.), m = tall - 1.42;
    vec3 k = art(stem, vec2(u / 1.04 + .5, (y - m) / 1.04), l) * art(branch + 12., vec2(u / 1.04 + .5, (y - m - 1.80) / 1.04), l); float ink = name(stem, vec2(u / .44 + .5, (y - m - .99) / .44), l + .2) + name(branch + 10., vec2(u / .44 + .5, (y - m - 1.41) / .44), l + .2); k = mix(k, vec3(.20, .075, .04), clamp(ink, 0., 1.) * .94);
    float rib = smoothstep(.745, .785, abs(u)); k *= 1. - .30 * rib; float flame = .95 + .07 * n(vec2(t * 2.3, silk.x * 90. + lod * 7.)), heart = exp(-(x * x * 1.1 + (s.y - .56) * (s.y - .56) * 2.6)); vec3 glow = mix(vec3(.84, .50, .24), vec3(1.10, 1.03, .92), pow(round, .6) * (.50 + .50 * heart)); k = mix(vec3(dot(k, vec3(.3, .6, .1))), k, 1.5); k = pow(clamp(k, 0., 1.), vec3(1.12));
    vec3 cloth = c.rgb * mix(vec3(.50, .47, .50), glow * flame * 1.10, lit); float edge = smoothstep(0., .02, s.y) * smoothstep(1., .98, s.y); c.rgb = mix(c.rgb * mix(.6, 1., lit), cloth * k, edge); }
  else c.rgb *= mix(.62, 1.04, lit);
  o = c; }`;

// Comes back with the scene, or with null where the graphics are missing. `frame`: one lantern with its silk at `silk` (parts of the picture); `pictures`: ten stems, twelve branches and their names.
export async function createScene(canvas, { painting, lines, frame, silk, pictures, onLost = () => {} }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const build = (v, f) => { const p = gl.createProgram(); gl.bindAttribLocation(p, 0, 'p'); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); const at = new Map(); return { p, u: n => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n); } }; };
  const room = build(FULL, ROOM), lamp = build(LAMPV, LAMPF), all = [room, lamp], side = gl.getExtension('KHR_parallel_shader_compile'); if (side) for (const x of all) while (!gl.isContextLost() && !gl.getProgramParameter(x.p, side.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
  for (const x of all) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('The lanterns stand still:', gl.getProgramInfoLog(x.p)); return null; }
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3, 0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit, source, { mips, clear } = {}) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!clear); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); if (mips) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  texture(0, painting); texture(1, frame, { mips: true, clear: true }); texture(2, pictures, { mips: true }); const shape = frame.naturalHeight / frame.naturalWidth, [x0, y0, x1, y1] = silk, tall = (y1 - y0) * shape / (x1 - x0);
  let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) return; lost = true; onLost(); });
  return {
    get lost() { return lost; },
    size(w, h) { w = Math.round(w); h = Math.round(h); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    // `lamps`: { x, y, silk, turn, lit, sway }: the middle of the silk and its width in pixels of the page, which name faces us (from 0 to 60, parts while it turns). `beam`: how high the beam hangs.
    draw(t, { w, h, cut, look, lamps, beam }) {
      if (lost) return; const k = canvas.width / w; gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND); gl.useProgram(room.p); gl.uniform1i(room.u('a'), 0); gl.uniform4fv(room.u('cut'), cut); gl.uniform3fv(room.u('lines'), lines); gl.uniform2fv(room.u('look'), look); gl.uniform2f(room.u('shape'), 1, h / w); gl.uniform1f(room.u('t'), t);
      gl.uniform4fv(room.u('lamp'), lamps.flatMap(l => [l.x / w, l.y / h, l.silk / w, l.lit])); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(lamp.p); gl.uniform1i(lamp.u('a'), 1); gl.uniform1i(lamp.u('b'), 2); gl.uniform4f(lamp.u('silk'), x0, y0, x1, y1); gl.uniform1f(lamp.u('tall'), tall); gl.uniform2f(lamp.u('view'), w, h); gl.uniform1f(lamp.u('t'), t);
      for (const l of lamps) { const W = l.silk / (x1 - x0), H = W * shape, left = l.x - (x0 + x1) / 2 * W, top = l.y - (y0 + y1) / 2 * H; gl.uniform4f(lamp.u('place'), left, top, W, H); gl.uniform3f(lamp.u('swing'), l.x, beam, l.sway); gl.uniform1f(lamp.u('above'), Math.max(0, (top - beam) / H)); gl.uniform1f(lamp.u('thin'), 1.5 / W); gl.uniform1f(lamp.u('turn'), l.turn); gl.uniform1f(lamp.u('lit'), l.lit); gl.uniform1f(lamp.u('lod'), Math.max(0, Math.log2(256 / (l.silk * k * .52)))); gl.drawArrays(gl.TRIANGLES, 3, 6); }
    },
    leave() { lost = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
