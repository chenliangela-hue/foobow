// The painted shore of the front page comes alive: the water moves, mist drifts, and one small thing of the season is in the air.
// It only draws over a painting that is already there. Without it (no graphics, reduced motion, saving data) the painting stands still, and nothing is missing.
// Plain WebGL, no library: one picture for the painting and one draw for what floats in the air.
const VERT = 'attribute vec2 p; varying vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float; varying vec2 v; uniform sampler2D a, b; uniform vec4 crop; uniform vec3 mist; uniform float t, turn, night, fog, lotus;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = mod(floor(p), 289.), j = mod(i + 1., 289.), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(vec2(j.x, i.y)), f.x), mix(h(vec2(i.x, j.y)), h(j), f.x), f.y); } // never below zero: there the noise would show a seam
float cloud(vec2 p) { return n(p) * .55 + n(p * 2.1 + 7.) * .29 + n(p * 4.3 + 3.) * .16; }
void main() {
  vec2 q = crop.xy + vec2(v.x, 1. - v.y) * crop.zw; float d = max(q.y - .685, 0.) / .315, deep = log(d + .045), wet = smoothstep(0., .10, d), wide = 1. / (.35 + d);
  // the lotuses of summer stand in the lower right corner: no waves there, they only sway a little
  float dry = lotus * smoothstep(-.02, .03, q.x - mix(.63, .505, clamp((q.y - .70) / .28, 0., 1.))) * smoothstep(.69, .72, q.y); wet *= 1. - dry;
  // water: long low waves near the eye, small quick ones far away
  float w = n(vec2(q.x * 7. * wide, deep * 11. - t * .55)) - .5, u = n(vec2(q.x * 21. * wide, deep * 27. - t * .9)) - .5;
  vec2 s = q + wet * vec2(w * .0052 + u * .0022, w * .0030) * (.25 + d) + dry * vec2(.0011 * (1.05 - q.y) * 4. * sin(t * .75 + q.x * 11.), 0.);
  vec3 one = texture2D(a, s).rgb, two = turn < 1. ? texture2D(b, s).rgb : one;
  // the seasons change behind a passing mist, not all at once
  float veil = cloud(q * vec2(3., 4.) + vec2(t * .02, 0.)), over = smoothstep(veil - .22, veil + .22, turn * 1.5 - .25); vec3 c = mix(two, one, over);
  float l = dot(c, vec3(.3, .59, .11)), warm = smoothstep(.12, .45, c.r - c.b);
  c += c * wet * smoothstep(.35, .85, l) * smoothstep(.60, .92, n(vec2(q.x * 34. * wide + t * .10, deep * 62. - t * 1.1)) * .72 + n(vec2(q.x * 9. * wide, deep * 9. - t * .4)) * .32) * mix(.34, .19, smoothstep(.72, .95, l));   // glints, softer where the water is nearly white
  c *= 1. + night * warm * smoothstep(.3, .7, l) * (n(vec2(t * 1.7, q.x * 9.)) - .5) * .22;                          // lamps breathe
  if (night > .5 && q.y < .42) { vec3 x = texture2D(a, q + vec2(.0042, 0.)).rgb + texture2D(a, q - vec2(.0042, 0.)).rgb; float star = smoothstep(.10, .28, l - dot(x, vec3(.15, .295, .055))); c *= 1. + star * (n(q * 90. + t * .8) - .5) * 1.3; } // only what is brighter than the sky beside it
  float band = smoothstep(.30, .56, q.y) * smoothstep(.86, .64, q.y) * (1. - smoothstep(.62, .80, q.x) * .85);
  float m = band * smoothstep(.40, .78, cloud(q * vec2(3.2, 9.) + vec2(-t * .021, t * .006))) * fog + sin(3.1416 * clamp(turn, 0., 1.)) * .30 * veil;
  gl_FragColor = vec4(mix(c, mist, clamp(m, 0., .8)), 1.); }`;
const AIRV = 'attribute vec4 p; attribute vec3 q; uniform float px; varying vec3 k; varying float f; void main() { gl_Position = vec4(p.xy, 0., 1.); gl_PointSize = p.z * px; k = q; f = p.w; }';
const AIRF = `precision mediump float; varying vec3 k; varying float f; uniform int kind; uniform float night;
float lobe(vec2 m, float turn, float len) { float y = dot(m, vec2(sin(turn), cos(turn))), x = abs(dot(m, vec2(cos(turn), -sin(turn)))), u = clamp(y / len, 0., 1.); return smoothstep(.05, -.02, x - .36 * len * u * (1. - u) * 2.3 * (1.25 - u * .7)) * step(0., y) * step(y, len); }
void main() { vec2 c = gl_PointCoord * 2. - 1.; float s = sin(k.x), o = cos(k.x); c = mat2(o, s, -s, o) * c; float a; vec3 col;
  if (kind == 0) { c.x /= max(.28, abs(k.y)); float r = length(c * vec2(1., .72 + .2 * c.y)); a = smoothstep(.62, .52, r) * (1. - smoothstep(.10, .0, abs(c.x)) * smoothstep(.2, .6, c.y) * .8); col = mix(vec3(1., .80, .80), vec3(.99, .93, .90), k.z) * (.92 + .1 * c.y); }
  else if (kind == 1) { float r = length(c); a = exp(-r * r * 5.) * .85 + smoothstep(.16, .05, r); a *= 1. - smoothstep(.8, 1., r); col = mix(vec3(1., .93, .72), vec3(1., .86, .42), night); }
  else if (kind == 2) { // a maple leaf: five pointed lobes, each half as wide as long, and a stalk
    c.x /= max(.3, abs(k.y)); c.y -= .12; vec2 m = vec2(abs(c.x), -c.y); a = 0.; a = max(a, lobe(m, 0., .86)); a = max(a, lobe(m, .84, .80)); a = max(a, lobe(m, 1.72, .58)); a = max(a, smoothstep(.045, .015, m.x) * step(m.y, 0.) * step(-.78, m.y));
    col = mix(vec3(.72, .12, .07), vec3(.88, .40, .10), k.z) * (1.06 - .5 * smoothstep(.05, .0, m.x) + .12 * m.y); }
  else { float r = length(c); a = smoothstep(1., .1, r) * .95; col = mix(vec3(.80, .85, .94), vec3(1.), smoothstep(.75, .25, r)); }
  col *= mix(1., kind == 1 ? 1. : kind == 0 ? .82 : .66, night); if (kind == 3 && night > .5) col *= vec3(.95, 1.04, 1.2); if (kind == 0 && night > .5) col *= vec3(1., .86, .98); gl_FragColor = vec4(col, 1.) * a * f; }`;
export const AIR = { spring: { kind: 0, many: 34, size: 23, fall: .050, blow: -.075, sway: .030 }, summer: { kind: 1, many: 26, size: 19, fall: -.004, blow: .008, sway: .020 }, autumn: { kind: 2, many: 24, size: 30, fall: .058, blow: -.085, sway: .040 }, winter: { kind: 3, many: 140, size: 11, fall: .060, blow: -.022, sway: .012 } };
const MIST = { spring: [.99, .90, .86], summer: [.99, .94, .83], autumn: [.98, .86, .70], winter: [.95, .93, .95] }, DARK = [.30, .38, .54], FOG = { spring: .42, summer: .32, autumn: .40, winter: .50 };
const { sin, cos, min, max, abs, PI } = Math, fract = x => x - Math.floor(x), rnd = (i, k) => fract(sin(i * 127.1 + k * 311.7) * 43758.5453);

// Where each thing in the air is after t seconds. No state is kept: the same moment always gives the same picture.
export function drift(season, t, night = 0, wide = 1.6) {
  const s = AIR[season], out = []; if (!s) return out; const many = Math.round(s.many * min(1, .45 + wide * .35));
  for (let i = 0; i < many; i++) {
    const near = .45 + .55 * rnd(i, 1), v = .7 + .6 * rnd(i, 2), firefly = s.kind === 1;
    const y = firefly ? .26 + .34 * rnd(i, 4) * (1 + .1 * sin(t * .3 * v + i)) + .03 * sin(t * .55 * v + i * 2.4) : fract(rnd(i, 4) + t * s.fall * near * v) * 1.16 - .08;
    const x = firefly ? .38 + .62 * rnd(i, 3) + .035 * sin(t * .37 * v + i * 1.7) + .02 * sin(t * .83 * v + i) : fract(rnd(i, 3) + t * s.blow * near * v / wide * 1.6) * 1.16 - .08 + s.sway * sin(t * (.5 + .5 * v) + i * 1.9) * near;
    const edge = firefly ? 1 : min(1, max(0, (y + .06) / .14), max(0, (1.06 - y) / .16)), pulse = firefly ? max(0, sin(t * (.5 + .5 * v) + i * 2.7)) ** 1.6 * (night ? 1 : .42) : 1, calm = x < .46 && !firefly ? (s.kind === 3 ? .7 : .85) : 1; // quieter where the words are
    out.push({ x, y, size: s.size * near, seen: edge * pulse * calm * (s.kind === 3 ? .45 + .5 * near : .92), turn: i + t * (.35 + .5 * v) * (i % 2 ? 1 : -1), tilt: cos(t * (.7 + v * .6) + i), tint: rnd(i, 5) });
  }
  return out;
}
// Which part of the painting a box shows: the same sums the browser does for "object-fit: cover".
export function cropOf(box, picture, at) { const k = max(box.width / picture.width, box.height / picture.height), w = box.width / k / picture.width, h = box.height / k / picture.height; return [(1 - w) * at.x, (1 - h) * at.y, w, h]; }

// Comes back with the layer, or with null where the graphics are missing. The page is never held up: the browser prepares the drawing programs beside it.
export async function createShore(img, { most = 1.9e6, onLost = () => {} } = {}) {
  const canvas = document.createElement('canvas'); canvas.className = img.className + ' live'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const build = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); const at = new Proxy({}, { get: (c, n) => c[n] ??= gl.getUniformLocation(p, n) }); return { p, at }; };
  const beside = gl.getExtension('KHR_parallel_shader_compile'), land = build(VERT, FRAG), air = build(AIRV, AIRF);
  for (let i = 0; beside && i < 200 && ![land, air].every(x => gl.getProgramParameter(x.p, beside.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 40));
  if (![land, air].every(x => gl.getProgramParameter(x.p, gl.LINK_STATUS))) return null;
  const quad = gl.createBuffer(), dots = gl.createBuffer(), data = new Float32Array(7 * 140); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, dots); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  const texture = picture => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture); return x; };
  let now = null, was = null, scene = null, before = null, size = { width: 1, height: 1 }, t = 0, turn = 1, last = 0, frame = 0, seen = true, dead = false, budget = most, slow = 0, count = 0, box = { width: 1, height: 1 }, at = { x: .78, y: .62 };
  function measure() { box = { width: canvas.clientWidth || 1, height: canvas.clientHeight || 1 }; const [x, y] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100); at = { x, y }; const k = min(devicePixelRatio || 1, Math.sqrt(budget / (box.width * box.height))); const w = max(1, Math.round(box.width * k)), h = max(1, Math.round(box.height * k)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
  const mistOf = s => s.night ? DARK : MIST[s.season];
  function draw() {
    if (!now || dead) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND); gl.useProgram(land.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); const p = gl.getAttribLocation(land.p, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const u = land.at, k = turn * turn * (3 - 2 * turn), mix = (a, b) => a.map((v, i) => b[i] + (v - b[i]) * k), old = before ?? scene; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, now); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, was ?? now);
    gl.uniform1i(u.a, 0); gl.uniform1i(u.b, 1); gl.uniform4fv(u.crop, cropOf(box, size, at)); gl.uniform3fv(u.mist, mix(mistOf(scene), mistOf(old))); gl.uniform1f(u.t, t); gl.uniform1f(u.turn, turn); gl.uniform1f(u.night, +scene.night); gl.uniform1f(u.lotus, scene.season === 'summer' ? k : before?.season === 'summer' ? 1 - k : 0); gl.uniform1f(u.fog, FOG[scene.season] * (scene.night ? .7 : 1)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const seenAir = max(0, turn * 2 - 1), things = drift(scene.season, t, +scene.night, box.width / box.height); things.forEach((o, i) => data.set([o.x * 2 - 1, 1 - o.y * 2, o.size, o.seen * seenAir, o.turn, o.tilt, o.tint], i * 7));
    gl.useProgram(air.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, AIR[scene.season].kind === 1 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, dots); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    for (const [name, n, o] of [['p', 4, 0], ['q', 3, 16]]) { const l = gl.getAttribLocation(air.p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o); }
    gl.uniform1f(air.at.px, canvas.width / box.width * (box.width < 700 ? .8 : 1.15)); gl.uniform1i(air.at.kind, AIR[scene.season].kind); gl.uniform1f(air.at.night, +scene.night); gl.drawArrays(gl.POINTS, 0, things.length);
  }
  function step(ms) {
    frame = 0; if (dead || !seen || document.hidden) return; frame = requestAnimationFrame(step); if (ms - last < 30) return; const dt = min(.1, (ms - last) / 1000 || 0); // thirty pictures a second are enough for water this calm
    if (last && ms - last > 58 && turn >= 1) { if (++slow > 12 && budget > 5e5) { budget *= .62; slow = 0; measure(); } } else if (++count % 60 === 0) slow = 0; last = ms; t += dt; turn = min(1, turn + dt / 2.6); if (turn === 1 && was) { gl.deleteTexture(was); was = before = null; } draw();
  }
  const wake = () => { if (!frame && !dead && now && seen && !document.hidden) { last = 0; frame = requestAnimationFrame(step); } };
  const watch = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; wake(); }), grow = new ResizeObserver(() => { measure(); draw(); });
  const leave = () => { if (dead) return; dead = true; cancelAnimationFrame(frame); watch.disconnect(); grow.disconnect(); document.removeEventListener('visibilitychange', wake); canvas.remove(); onLost(); };
  canvas.addEventListener('webglcontextlost', leave); document.addEventListener('visibilitychange', wake); img.after(canvas); watch.observe(canvas); grow.observe(canvas); measure();
  return {
    canvas, leave, get gone() { return dead; }, at: s => { t = s; turn = 1; draw(); },
    // shows a painting: { season, night }. The first one is simply there, each later one comes through the mist
    show(picture, next) { if (dead) return; if (was) gl.deleteTexture(was); was = now; before = scene; now = texture(picture); size = { width: picture.naturalWidth ?? picture.width, height: picture.naturalHeight ?? picture.height }; scene = next; turn = was ? 0 : 1; canvas.classList.add('on'); draw(); wake(); }
  };
}
