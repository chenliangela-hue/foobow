// The study on a rainy night, drawn with plain WebGL 2: two paintings of one room, rain that runs down the glass, a flame, and the garden afterwards. No library.
import { FLAME, LAMP, MOON, PANES, POND } from './room.mjs';
const VERT = `#version 300 es
in vec2 p; out vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const xy = a => `vec2(${a.map(x => x.toFixed(4)).join(', ')})`;
// s: a place in the painting. `now`: flame, warmth of the room, rain, garden. `kind`: how much of leaves, moonlight and fireflies there is.
const FRAG = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D dark, lit; uniform vec4 cut, now; uniform vec3 kind; uniform vec2 look; uniform float t;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h2(vec2 p) { float a = h(p); return vec2(a, h(p + a + 3.7)); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
float pane(vec2 s, vec4 b, float e) { vec2 a = smoothstep(vec2(0.), vec2(e), s - b.xy) * smoothstep(vec2(0.), vec2(e), b.zw - s); return a.x * a.y; }
float panes(vec2 s, float e) { return ${PANES.map(b => `pane(s, vec4(${b.map(x => x.toFixed(4)).join(', ')}), e)`).join(' + ')}; }
// Drops that hang on the glass: a place in each cell, a size, and a slow coming and going. Comes back as the slope of the water and how much there is.
vec3 beads(vec2 p, float size, float many) { vec2 c = floor(p * size), f = fract(p * size) - .5, r = h2(c); float life = fract(r.y * 7. + t * .035), R = (.10 + .26 * r.x) * smoothstep(0., .12, life) * (1. - smoothstep(.82, 1., life)) * step(r.y, many); vec2 d = f - (h2(c + 9.) - .5) * .5; d.y *= .86; float l = length(d); float m = smoothstep(R, R * .62, l); return vec3(d / max(R, .001) * m, m * step(.02, R)); }
// Drops that run down and leave a trail of small ones.
vec3 runs(vec2 p, float wide, float fast, float many) { float x = floor(p.x * wide); float r = h(vec2(x, 4.)), q = h(vec2(x, 8.)); vec2 g = vec2(fract(p.x * wide) - .5, 0.); float y = p.y * .8 - t * fast * (.6 + .8 * r) + q * 11.; float k = floor(y), f = fract(y); float on = step(h(vec2(x, k)), many);
  float fall = f + .13 * sin(f * 6.283) ; float side = (q - .5) * .5 + .10 * sin(p.y * 21. + q * 30.) * .7; vec2 d = vec2(g.x - side, (fall - .5) * wide / .8); float R = .15 + .10 * r, l = length(d * vec2(1., d.y > 0. ? .62 : .86)), m = smoothstep(R, R * .6, l) * on;
  float tail = smoothstep(.5, .46, fall) * smoothstep(0., .42, fall) * on, w = smoothstep(R * .62, R * .25, abs(d.x)) * tail; vec2 c = vec2(x, floor(p.y * wide * 3.)), e = vec2(d.x, fract(p.y * wide * 3.) - .5); float s = smoothstep(.34, .18, length(e * vec2(3.2, 1.))) * tail * step(.4, h(c)); vec3 a = vec3(d / R * m, m); return a + vec3(d.x / R * w * .35 + e.x * 2.4 * s, e.y * 1.5 * s, max(w * .30, s) * (1. - m)); }
vec3 room(vec2 s, float u) { return mix(texture(dark, s).rgb, texture(lit, s).rgb, u); }
void main() { vec2 q = vec2(v.x, 1. - v.y), s = cut.xy + (.5 + (q - .5) * .975 + look * vec2(.007, .004)) * cut.zw, p = s * vec2(1.5, 1.);
  float glass = panes(s, .004); vec2 at = s;
  // the lamp's light runs through the room from the flame; the garden clears from the moon outwards
  float near = length((s - ${xy(LAMP)}) * vec2(1.5, 1.)), warm = smoothstep(0., .45, now.y * 1.55 - near * .95), clear = smoothstep(0., .5, now.w * 1.7 - length((s - ${xy(MOON)}) * vec2(1.5, 1.)) * 1.1 - n(s * 7. + t * .05) * .25);
  float u = mix(warm, clear, glass); vec3 wet = vec3(0.);
  if (glass > 0.) { float m = mix(.30, 1., now.z); vec2 w = p + vec2(0., n(p * 3.) * .03); wet = beads(w, 24., .30 * m) * .8 + beads(w + 3.1, 52., .42 * m) * .55; if (now.z > .01) wet += runs(w, 15., .16, .62 * now.z) + runs(w + 1.7, 27., .24, .45 * now.z) * .7; wet *= panes(s, .022) * (1. - now.w * smoothstep(.17, .11, length((s - ${xy(MOON)}) * vec2(1.5, 1.)))); wet.z = clamp(wet.z, 0., 1.); at += -wet.xy * vec2(.020, .030);
    float pond = smoothstep(${POND.toFixed(3)}, ${(POND + .03).toFixed(3)}, s.y) * (1. - wet.z); at += vec2((n(vec2(s.x * 42., s.y * 210. - t * .9)) - .5) * .0042, (n(vec2(s.x * 20., s.y * 120. - t * .6)) - .5) * .0030) * pond; }
  // the flame leans and stretches
  vec2 f = (s - ${xy(FLAME)}) * vec2(1.5, 1.); float fire = exp(-pow(f.x * 26., 2.) - pow((f.y + .004) * 19., 2.)) * now.x; at.x += fire * (sin(t * 2.1) * .0016 + (n(vec2(s.y * 30. + t * 2.4, 1.)) - .5) * .0050) * smoothstep(.03, -.04, f.y); at.y += fire * (n(vec2(t * 2.7, 5.)) - .5) * .006;
  vec3 c = room(clamp(at, .001, .999), u); float flick = .93 + .07 * n(vec2(t * 2.3, 2.)) + .03 * sin(t * 1.1);
  // rain in the air outside
  if (glass > 0. && now.z > .01) { vec2 a = vec2(p.x + p.y * .06, p.y); float r = smoothstep(.80, .99, n(vec2(a.x * 210., a.y * 5. - t * 7.))) * .5 + smoothstep(.84, 1., n(vec2(a.x * 120. + 9., a.y * 3.2 - t * 6.))) * .6; c += vec3(.55, .68, .86) * r * .20 * now.z * glass * (1. - wet.z); c = mix(c, vec3(.27, .36, .48), .10 * now.z * glass); }
  // a drop holds the light: bright at its foot, darker at its head, warm once the lamp burns
  if (wet.z > 0.) { float e = clamp(wet.y * .9 + .12 - abs(wet.x) * .25, -1., 1.); c *= 1. + e * .55 * wet.z; c += mix(vec3(.50, .64, .84), vec3(1., .72, .38), now.y * .75) * pow(max(0., e), 3.) * .42 * wet.z; c += vec3(1., .96, .88) * smoothstep(.55, .9, -wet.y - abs(wet.x + .25) * 1.5) * .35 * wet.z; }
  c += vec3(1., .60, .24) * (exp(-near * near * 9.) * .17 + exp(-dot(f, f) * 210.) * .30) * now.x * flick; c *= mix(1., flick, warm * (1. - glass) * .55);
  if (now.w > .01) { float g = now.w * glass;
    // a wish: the moon breathes, and its light lies on the water
    vec2 m = (s - ${xy(MOON)}) * vec2(1.5, 1.); c += vec3(.95, .93, .80) * exp(-dot(m, m) * 30.) * (.10 + kind.y * (.15 + .07 * sin(t * .8))) * g; float shine = smoothstep(.66, .95, n(vec2(s.x * 60., s.y * 260. - t * 1.1))) * exp(-pow((s.x - ${MOON[0].toFixed(3)}) * 9., 2.)) * smoothstep(${POND.toFixed(3)}, ${(POND + .05).toFixed(3)}, s.y); c += vec3(1., .96, .82) * shine * (.15 + .45 * kind.y) * g;
    // remembrance: fireflies over the pond
    if (kind.z > .01) for (int i = 0; i < 24; i++) { float k = float(i); vec2 r = h2(vec2(k, 2.)), b = vec2(mix(.06, .94, r.x), mix(.30, .62, r.y)) + vec2(sin(t * (.21 + r.y * .2) + k) * .045, sin(t * (.33 + r.x * .2) + k * 2.) * .035 - .02); vec2 d = (s - b) * vec2(1.5, 1.); float on = pow(max(0., sin(t * (.7 + r.x * .6) + k * 1.9)), 2.); c += vec3(1., .86, .42) * (exp(-dot(d, d) * 70000.) * 1.3 + exp(-dot(d, d) * 3600.) * .50) * on * kind.z * g; }
    // thanks: maple leaves drift past the window
    if (kind.x > .01) for (int i = 0; i < 9; i++) { float k = float(i), r = h(vec2(k, 6.)), y = fract(t * (.030 + r * .025) + r * 5.), turn = t * (.5 + r) + k; vec2 b = vec2(fract(r * 7.3 + y * .22) + sin(y * 14. + k) * .025, y * .74 - .05), d = (s - b) * vec2(1.5, 1.); d = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * d; d.y /= .35 + .65 * abs(cos(t * (.9 + r) + k)); float a = atan(d.x, d.y), R = (.0110 + r * .0070) * (.20 + .80 * pow(abs(cos(a * 2.5)), 2.4)) * (.72 + .28 * cos(a)); c = mix(c, mix(vec3(.46, .07, .06), vec3(.80, .25, .11), r), smoothstep(R, R * .8, length(d)) * .92 * kind.x * g); } }
  o = vec4(c, 1.); }`;

// Comes back with the scene, or with null where the graphics are missing.
export async function createScene(canvas, { dark, lit, onLost = () => {} }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const p = gl.createProgram(); gl.bindAttribLocation(p, 0, 'p'); for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p);
  const side = gl.getExtension('KHR_parallel_shader_compile'); if (side) while (!gl.isContextLost() && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('The rain stands still:', gl.getProgramInfoLog(p)); return null; }
  gl.useProgram(p); const at = new Map(), u = n => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n); };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  [dark, lit].forEach((picture, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); });
  gl.uniform1i(u('dark'), 0); gl.uniform1i(u('lit'), 1); let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) return; lost = true; onLost(); });
  return {
    get lost() { return lost; },
    size(w, h) { w = Math.round(w); h = Math.round(h); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    draw(t, { cut, look, now, kind }) { if (lost) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1f(u('t'), t); gl.uniform4fv(u('cut'), cut); gl.uniform4fv(u('now'), now); gl.uniform3fv(u('kind'), kind); gl.uniform2fv(u('look'), look); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    leave() { lost = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
