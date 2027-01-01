// A bed of fine sand over a landscape, drawn with plain WebGL 2. Lines are furrows with a raised edge; when the third is done they fill with light, and the wind carries the sand away. No library.
const VERT = `#version 300 es
in vec2 p; out vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
// q: the stage from its upper left corner. `line`: from, to, height and depth of each settled stroke; `hand`: the stroke under the hand.
// `life` of a landscape: how much the grass sways, where water begins, where mist lies, how much cloud shadow passes; `lamp`: a place that glows.
const FRAG = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D sand, land; uniform vec4 cut, line[6], life, lamp; uniform vec2 hand[16], shape, look; uniform int held; uniform float t, heat, gone, guide, lift, deep;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
float cloud(vec2 p) { return n(p) * .55 + n(p * 2.1 + 7.) * .3 + n(p * 4.3 + 3.) * .15; }
vec2 away(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return p - a - d * clamp(dot(p - a, d) / max(dot(d, d), 1e-7), 0., 1.); }
const float R = .0155;
// How high the sand stands at a distance from a furrow, and how steep it is there.
vec2 furrow(float d) { float a = d / R, b = (a - 1.8) / .72, e = exp(-a * a), g = .42 * exp(-b * b); return vec2(g - e, 2. * a * e - 2. * b / .72 * g); }
vec3 view(vec2 q) { vec2 s = cut.xy + (.5 + (q - .5) * .965 + look * vec2(.011, .006)) * cut.zw; float low = smoothstep(.35, 1., s.y);
  s.x += life.x * low * (sin(s.x * 8. - t * 1.25 + s.y * 4.) * .0042 + sin(s.x * 31. - t * 2.3 + s.y * 17.) * .0013);
  float wet = life.y > 0. ? smoothstep(life.y, life.y + .05, s.y) : 0., far = clamp((s.y - life.y) / max(.05, 1. - life.y), 0., 1.), w = n(vec2(s.x * mix(40., 15., far), s.y * mix(240., 75., far) - t * .6)) - .5 + (n(vec2(s.x * 12. + t * .2, s.y * 50. - t * .35)) - .5) * .8;
  s += vec2(w * .0065, w * .0045) * wet * mix(.35, 1., far); vec3 c = texture(land, clamp(s, .001, .999)).rgb; c += vec3(1., .95, .86) * max(0., w - .22) * .22 * wet;
  if (life.z > 0.) { float m = cloud(vec2(s.x * 2.6 - t * .035, s.y * 7. + t * .008)) * exp(-pow((s.y - life.z) * 4.6, 2.)); c = mix(c, vec3(.96, .93, .92), smoothstep(.28, .8, m) * .62); }
  c *= 1. - life.w * .30 * smoothstep(.45, .75, cloud(vec2(s.x * 1.7 - t * .05, s.y * 2.4)));
  vec2 g = (s - lamp.xy) * vec2(1.5, 1.); c += vec3(1., .74, .42) * exp(-dot(g, g) / (lamp.z * lamp.z)) * lamp.w; return c; }
void main() { vec2 q = vec2(v.x, 1. - v.y), p = q * shape; float wave = (n(vec2(p.x * 7., 2.)) - .5) * .010; float crumb = (n(p * 95.) - .5) * .0085 + (n(p * 38.) - .5) * .0055; vec2 slope = vec2(0.); float high = 0., glow = 0., core = 0.;
  for (int i = 0; i < 6; i++) { if (line[i].w <= 0.) continue; float y = line[i].z + wave; vec2 d = away(p, vec2(line[i].x * shape.x, y), vec2(line[i].y * shape.x, y)); float r = max(0., length(d) + crumb); vec2 f = furrow(r) * line[i].w; high += f.x; slope += f.y * d / max(r, 1e-5); }
  if (held > 1) { vec2 near = vec2(9.); for (int i = 1; i < held; i++) { vec2 d = away(p, hand[i - 1] * shape, hand[i] * shape); if (dot(d, d) < dot(near, near)) near = d; } float r = max(0., length(near) + crumb); vec2 f = furrow(r); high += f.x; slope += f.y * near / max(r, 1e-5); }
  high *= deep; slope *= deep; slope += vec2(n(p * 210.) - .5, n(p * 210. + 9.) - .5) * (.16 + .5 * clamp(-high, 0., 1.));
  // the sand, lit from the upper left
  vec3 c = vec3(0.); float front = gone * 1.75 - (q.x * .62 + (1. - q.y) * .12 + cloud(p * 3.2) * .62 + n(p * 46.) * .05), open = smoothstep(0., .13, front);
  if (open < 1.) { float thin = 1. - smoothstep(-.16, .10, front); vec2 s = (q - .5) * shape * .62 + .5; s.x += (1. - thin) * .03; c = texture(sand, s).rgb * 1.06; float lit = dot(-slope, vec2(-.62, -.74)); c *= mix(vec3(1.), lit < 0. ? vec3(.60, .47, .38) : vec3(1.24, 1.20, 1.10), min(1., abs(lit) * .95)); c *= 1. - clamp(-high, 0., 1.) * vec3(.08, .15, .20); c += vec3(1., .86, .62) * pow(max(0., lit), 3.) * .10; c += vec3(1., .9, .7) * step(.9965, h(floor(p * 620.))) * (.14 + .12 * sin(t * 1.3 + p.x * 40.));
    if (guide > 0.) { float e = abs(p.y - guide) / .006, a = smoothstep(.235, .25, q.x) * smoothstep(.765, .75, q.x); c += vec3(.95, .66, .30) * exp(-e * e) * a * (.13 + .16 * exp(-pow((q.x - .2 - fract(t * .22) * .9) * 7., 2.))); }
    c *= 1. - .30 * pow(length((q - .5) * vec2(1.05, 1.1)), 2.2); c += vec3(1., .88, .66) * (1. - thin) * .12; }
  if (open > 0.) c = mix(c, view(q), open);
  // grains in the wind, just where the sand is leaving
  float air = smoothstep(-.20, .02, front) * (1. - smoothstep(.10, .55, front)) * step(.001, gone); if (air > 0.) { float g = smoothstep(.66, .95, n(vec2(p.x * 15. - t * 13., p.y * 150. + sin(p.x * 6. + t) * 3.))) + smoothstep(.78, .97, n(vec2(p.x * 38. - t * 27., p.y * 330.))) * .8; c = mix(c, vec3(.98, .88, .70), clamp(g, 0., 1.) * air * .72); }
  // the lines as light: first in their furrows, then small, above the landscape
  if (heat > 0.) { float size = mix(1., .30, lift); vec2 k = (p - vec2(.5, mix(.5, .135, lift)) * shape) / size + .5 * shape; for (int i = 0; i < 6; i++) { if (line[i].w <= 0.) continue; float warm = clamp(heat * 2.2 - (.70 - line[i].z) * 3., 0., 1.), y = line[i].z + wave * (1. - lift); float r = length(away(k, vec2(line[i].x * shape.x, y), vec2(line[i].y * shape.x, y))); core += exp(-pow(r / (R * mix(.62, 1.12, lift)), 2.)) * warm; glow += exp(-r / (R * 2.3)) * warm; }
    core = clamp(core, 0., 1.) * min(1., heat * 1.5); glow = clamp(glow, 0., 1.); c = mix(c, c * vec3(.40, .27, .20), min(1., glow * 1.35) * lift * .85); c += vec3(1., .62, .22) * glow * (1. - lift * .8) * .27; c = mix(c, vec3(1., .94, .76), core); }
  o = vec4(c, 1.); }`;

// Comes back with the scene, or with null where the graphics are missing.
export async function createScene(canvas, { sand, onLost = () => {} }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const p = gl.createProgram(); gl.bindAttribLocation(p, 0, 'p'); for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p);
  const side = gl.getExtension('KHR_parallel_shader_compile'); if (side) while (!gl.isContextLost() && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('The sand stays still:', gl.getProgramInfoLog(p)); return null; }
  gl.useProgram(p); const at = new Map(), u = n => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n); };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const places = [gl.createTexture(), gl.createTexture()], texture = (unit, source, wrap) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, places[unit]); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([222, 196, 158])); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  texture(0, sand, gl.MIRRORED_REPEAT); texture(1, null, gl.CLAMP_TO_EDGE); gl.uniform1i(u('sand'), 0); gl.uniform1i(u('land'), 1); let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) return; lost = true; onLost(); });
  return {
    get lost() { return lost; },
    size(w, h) { w = Math.round(w); h = Math.round(h); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    under(painting) { if (!lost) texture(1, painting, gl.CLAMP_TO_EDGE); },
    draw(t, { w, h, cut, look, lines, hand, heat, gone, guide, lift, deep, life, lamp }) {
      if (lost) return; gl.viewport(0, 0, canvas.width, canvas.height); const all = new Float32Array(24); lines.slice(0, 6).forEach((l, i) => all.set(l, i * 4)); const held = new Float32Array(32); hand.slice(0, 16).forEach((l, i) => held.set(l, i * 2));
      gl.uniform4fv(u('line'), all); gl.uniform2fv(u('hand'), held); gl.uniform1i(u('held'), Math.min(16, hand.length)); gl.uniform4fv(u('cut'), cut); gl.uniform4fv(u('life'), life); gl.uniform4fv(u('lamp'), lamp); gl.uniform2f(u('shape'), w / h, 1); gl.uniform2fv(u('look'), look); for (const [k, x] of Object.entries({ t, heat, gone, guide, lift, deep })) gl.uniform1f(u(k), x); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    leave() { lost = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
