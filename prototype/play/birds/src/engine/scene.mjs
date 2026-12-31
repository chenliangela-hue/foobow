// The picture: a painting that has depth, and on it the birds, the seed, their footprints and the snow in the air. Plain WebGL, no library.
// Moving a flat picture by its depth is an old idea (for example depthy by Rafał Lindemann, MIT). No code was copied.
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { LAYOUTS, layoutFor, cropOf, locate, drawn, seen, unseen } from '../place.mjs';
import { posture } from '../act.mjs';
import { SHEET } from './sheet.mjs';
const LAND_V = 'attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const LAND_F = `precision highp float; varying vec2 v; uniform sampler2D a, z, tree; uniform vec4 crop; uniform vec2 focus, lean, sun, water; uniform float step_, t, day, sky, ratio, fine, disc;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = mod(floor(p), 289.), j = mod(i + 1., 289.), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(vec2(j.x, i.y)), f.x), mix(h(vec2(i.x, j.y)), h(j), f.x), f.y); }
vec2 back(vec2 s, float d){ return focus + (s + lean * (d - .4) - focus) / (1. + step_ * (.35 + d)); }
void main(){
  vec2 s = crop.xy + vec2(v.x, 1. - v.y) * crop.zw, q; float d = 1.; // from the near side on, so that the edge of the table stays whole
  for (int i = 0; i < 4; i++) { q = back(s, d); d = texture2D(z, q).r; }
  float wet = smoothstep(water.x, water.x + .02, q.y) * smoothstep(water.y + .01, water.y - .02, q.y) * smoothstep(.50, .30, d);
  q += wet * vec2(n(vec2(q.x * 26., q.y * 190. - t * .8)) - .5, 0.) * .0045;
  vec3 c = texture2D(a, q).rgb; vec2 to = (q - sun) * vec2(ratio, 1.); float far = length(to);
  // the sun itself is painted: until it rises, the sky around it lies over it
  if (far < disc * 1.5) { vec2 r = vec2(disc * 1.7 / ratio, 0.); vec3 calm = mix((texture2D(a, sun - r).rgb + texture2D(a, sun + r).rgb) * .5, texture2D(a, sun + to / (far + 1e-4) * vec2(1. / ratio, 1.) * disc * 1.7).rgb, smoothstep(0., disc, far)); c = mix(c, calm, smoothstep(disc * 1.45, disc * 1.05, far) * (1. - smoothstep(.26, .56, day))); }
  // the tree is a layer of its own in front of the lake, so the lake can move behind it
  vec4 plum = texture2D(tree, back(s, .7)); c = c * (1. - plum.a) + plum.rgb; d = mix(d, .7, plum.a); wet *= 1. - plum.a;
  float l = dot(c, vec3(.3, .59, .11)), warm = smoothstep(.10, .40, c.r - c.b) * smoothstep(.45, .8, l);
  c += c * wet * smoothstep(.70, .95, n(vec2(q.x * 60. + t * .15, q.y * 260. - t * 1.3)) * .8 + .25 * n(vec2(q.x * 7., t * .3))) * .10;
  // the hour before the sun: blue snow, and the windows are the only warm thing. Then the light comes
  vec3 cold = mix(vec3(l), c, .66) * vec3(.60, .73, .93) + vec3(.012, .02, .04); cold = mix(cold, c * vec3(1.05, .92, .78), warm * mix(.85, .40, smoothstep(.55, .2, far))); vec3 gold = c * vec3(1.07, 1.005, .92) + vec3(.018, .008, 0.);
  c = mix(cold, gold, day); c *= 1. + warm * (1. - day) * (n(vec2(t * 1.3, q.x * 8.)) - .5) * .16;
  float ray = n(vec2(atan(to.y, to.x) * 5. + t * .02, 1.)) * .6 + n(vec2(atan(to.y, to.x) * 13. - t * .03, 4.)) * .4;
  vec3 light = vec3(1., .82, .60) * day * (exp(-far * 5.5) * .32 + smoothstep(.30, 1., ray) * exp(-far * 2.3) * .36 * smoothstep(.45, 1., day)) * (1. - d * .7); c = 1. - (1. - clamp(c, 0., 1.)) * (1. - light);
  c += vec3(1., .95, .86) * step(.55, d) * day * smoothstep(.62, .9, l) * pow(n(q * vec2(ratio, 1.) * 420.), 18.) * (.5 + .5 * sin(t * 1.7 + 40. * h(floor(q * 380.)))) * .55 * fine; // snow that glitters
  float edge = smoothstep(1.15, .35, length((v - .5) * vec2(1.25, 1.15))); gl_FragColor = vec4(c * mix(.80, 1., edge), 1.); }`;
const BIRD_V = 'attribute vec2 p; uniform vec4 box; uniform vec4 turn; uniform vec4 cell; uniform vec2 view; varying vec2 v, w; void main(){ vec2 q = (p - turn.zw) * box.zw; q = vec2(q.x * turn.x - q.y * turn.y, q.x * turn.y + q.y * turn.x); vec2 s = (box.xy + q) / view; w = p; v = cell.xy + p * cell.zw; gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.); }';
const BIRD_F = `precision mediump float; varying vec2 v, w; uniform sampler2D a; uniform float day, soft, seen_; uniform int kind;
void main(){ if (kind == 1) { vec2 c = w * 2. - 1.; float r = dot(c, c); gl_FragColor = vec4(vec3(.16, .20, .34) , 1.) * smoothstep(1., soft, r) * seen_; gl_FragColor.rgb *= gl_FragColor.a > 0. ? 1. : 0.; return; }
  vec4 c = texture2D(a, v); vec3 cold = mix(vec3(dot(c.rgb, vec3(.3, .59, .11))), c.rgb, .80) * vec3(.66, .77, .95), gold = c.rgb * vec3(1.07, 1., .92); gl_FragColor = vec4(mix(cold, gold, day), c.a) * seen_; }`;
const DOT_V = 'attribute vec4 p; attribute vec4 q; varying vec4 k; void main(){ gl_Position = vec4(p.xy, 0., 1.); gl_PointSize = p.z; k = vec4(q.xyz, p.w); }';
// kind (k.x): 0 snow, 1 seed, 2 the shadow of a seed, 3 a footprint
const DOT_F = `precision mediump float; varying vec4 k; uniform float day; void main(){ vec2 c = gl_PointCoord * 2. - 1.; float s = sin(k.y), o = cos(k.y); vec2 m = mat2(o, s, -s, o) * c; float a; vec3 col;
  if (k.x < .5) { float r = length(c); a = smoothstep(1., k.z, r); col = mix(vec3(.80, .87, 1.), vec3(1., .985, .95), day); }
  else if (k.x < 1.5) { float r = length(m * vec2(1., 1.75)); a = smoothstep(.92, .78, r); col = mix(vec3(.60, .38, .14), vec3(.96, .74, .36), k.z) * (.78 + .45 * smoothstep(.6, -.6, c.y + c.x * .3)) * mix(vec3(.72, .78, .95), vec3(1.), day); }
  else if (k.x < 2.5) { a = smoothstep(1., .1, length(c * vec2(1., 1.6))); col = mix(vec3(.20, .26, .44), vec3(.42, .38, .46), day); }
  else { c.y *= 1.9; float x = abs(c.x) , f = max(smoothstep(.13, .04, x) * step(abs(c.y), .8), smoothstep(.15, .04, abs(x - (.05 + (c.y * -1. + .1) * .75))) * step(c.y, .1) * step(-.55, c.y)); a = f; col = mix(vec3(.30, .38, .60), vec3(.62, .60, .70), day); }
  gl_FragColor = vec4(col, 1.) * a * k.w; }`;
const { sin, cos, max, min, PI, sqrt, round } = Math, fract = x => x - Math.floor(x), rnd = (i, k) => fract(sin(i * 127.1 + k * 311.7) * 43758.5453);
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture ' + src)); i.src = src; });

export async function createScene(canvas, { pickLevel = () => 1, onLost = () => {}, checks = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: checks }); if (!gl) throw new Error('no WebGL');
  const info = gl.getExtension('WEBGL_debug_renderer_info'), chip = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER); if (/swiftshader|llvmpipe|basic render/i.test(chip) && !checks && !new URLSearchParams(location.search).has('level')) throw new Error('no graphics chip');
  let level = pickLevel(chip), lost = false, W = 1, H = 1; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; onLost(); });
  const build = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); return { p, at: new Proxy({}, { get: (c, n) => c[n] === undefined ? c[n] = gl.getUniformLocation(p, n) : c[n] }) }; };
  const beside = gl.getExtension('KHR_parallel_shader_compile'), land = build(LAND_V, LAND_F), bird = build(BIRD_V, BIRD_F), dot = build(DOT_V, DOT_F), all = [land, bird, dot];
  let name = layoutFor(innerWidth / innerHeight); const base = new URL('../../assets/', import.meta.url).href, sheet = load(base + 'birds.webp'), parts = n => Promise.all(['', '-near', '-tree'].map(e => load(`${base}${n}${e}.webp`))), first = parts(name);
  for (let i = 0; beside && i < 200 && !all.every(x => gl.getProgramParameter(x.p, beside.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 30));
  for (const x of all) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw new Error('shader ' + gl.getAttachedShaders(x.p).map(s => gl.getShaderInfoLog(s)).join(' '));
  const full = gl.createBuffer(), unit = gl.createBuffer(), dots = gl.createBuffer(), data = new Float32Array(8 * 1400); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, unit); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, dots); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  const texture = (picture, clear, mips) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const f = clear ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, picture); if (mips) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return x; };
  const plates = {}, flock = texture(await sheet, true, true), put = (n, [a, z, t]) => { plates[n] = { a: texture(a, false), z: texture(z, false), t: texture(t, true) }; }; put(name, await first);
  // the other painting is fetched only when somebody turns the phone
  const need = n => { if (plates[n] === undefined) { plates[n] = null; parts(n).then(p => !lost && put(n, p)).catch(() => {}); } };
  let count = 0; const pt = (x, y, size, seen, kind, turn, soft) => { if (count >= 1400) return; data.set([x / W * 2 - 1, 1 - y / H * 2, size, seen, kind, turn, soft, 0], count++ * 8); };
  const flush = day => { if (!count) return; gl.useProgram(dot.p); gl.uniform1f(dot.at.day, day); gl.bindBuffer(gl.ARRAY_BUFFER, dots); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, count * 8)); for (const [k, o] of [['p', 0], ['q', 16]]) { const l = gl.getAttribLocation(dot.p, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o); } gl.drawArrays(gl.POINTS, 0, count); count = 0; };
  const scene = {
    chip, get level() { return level; }, get layout() { return LAYOUTS[name]; }, get crop() { return cropOf(W, H, LAYOUTS[name].size, LAYOUTS[name].at); },
    setLevel(l) { if (l === level) return false; level = l; return true; },
    resize(w, h) { const q = LEVELS[level], k = fitPixels({ ...q, scale: max(q.scale, level < 3 ? 2 : 1), pixels: q.pixels * 1.15 }, w, h, devicePixelRatio || 1); canvas.width = W = max(1, round(w * k)); canvas.height = H = max(1, round(h * k)); const want = layoutFor(w / h); if (want !== name) { need(want); if (plates[want]) name = want; } },
    // where a point of the window lies in the painting, at a certain nearness
    point(x, y, cam, z) { const c = this.crop, L = LAYOUTS[name]; return unseen(L.focus, cam, c[0] + x * c[2], c[1] + y * c[3], z); },
    render(cam, dt, act, clock = act.clock) {
      if (lost) return; const want = layoutFor(canvas.width / canvas.height); if (want !== name && plates[want]) name = want; const L = LAYOUTS[name], c = this.crop, P = plates[name], ratio = L.size[0] / L.size[1], day = act.day, tall = H / c[3];
      const at = (x, y, z) => { const [a, b] = seen(L.focus, cam, x, y, z); return [(a - c[0]) / c[2] * W, (b - c[1]) / c[3] * H]; }, grow = z => 1 + cam.step * (.35 + z);
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(land.p); gl.bindBuffer(gl.ARRAY_BUFFER, full); { const l = gl.getAttribLocation(land.p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); } const u = land.at;
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, P.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, P.z); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, P.a); gl.uniform1i(u.a, 0); gl.uniform1i(u.z, 1); gl.uniform1i(u.tree, 2); gl.uniform1f(u.disc, L.disc); gl.uniform4fv(u.crop, c); gl.uniform2fv(u.focus, L.focus); gl.uniform2f(u.lean, cam.x, cam.y); gl.uniform2fv(u.sun, L.sun); gl.uniform2fv(u.water, L.water); gl.uniform1f(u.step_, cam.step); gl.uniform1f(u.t, clock % 600); gl.uniform1f(u.day, day); gl.uniform1f(u.ratio, ratio); gl.uniform1f(u.fine, level < 3 ? 1 : .6); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // on the snow: footprints, then seed with its small shadow
      for (const m of act.marks) { const p = locate(L, m), [x, y] = at(p.x, p.y, p.z); pt(x, y, max(3, p.s * m.size * tall * .20), .42, 3, 0, 0); }
      const size = p => max(2.2, p.s * tall * .062 * grow(p.z)); for (const g of act.grains) if (!g.eaten && !(g.wait > 0)) { const p = locate(L, g), [x, y] = at(p.x, p.y, p.z), r = size(p); pt(x - r * .25, y + r * .22, r * 1.5, .55, 2, 0, 0); } for (const g of act.grains) if (!g.eaten && !(g.wait > 0)) { const p = locate(L, g), [x, y] = at(p.x, p.y, p.z); pt(x, y, size(p), 1, 1, g.turn, g.tone); }
      flush(day); gl.useProgram(bird.p); gl.bindBuffer(gl.ARRAY_BUFFER, unit); { const l = gl.getAttribLocation(bird.p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); } gl.bindTexture(gl.TEXTURE_2D, flock); const b = bird.at; gl.uniform1i(b.a, 0); gl.uniform2f(b.view, W, H); gl.uniform1f(b.day, day);
      const birds = act.birds.filter(o => o.here).map(o => { const pose = posture(o); return { o, pose, p: drawn(L, o, pose) }; }), ground = o => o.at.u !== undefined || o.to?.u !== undefined;
      gl.uniform1i(b.kind, 1); for (const { o, p, pose } of birds) if (ground(o)) { const g = p.ground ?? p.y, [x, y] = at(p.x, g, p.z), h = p.high / p.s, a = pose.fly ? max(0, 1 - h * .9) * (o.to?.u !== undefined && o.from?.u !== undefined ? 1 : o.to?.u !== undefined ? pose.way : 1 - pose.way) : 1, k = SHEET[o.kind].wide * (o.kind === 'magpie' ? .72 : .92), w = p.s * o.size * tall * k * grow(p.z) * (1 + h * .6), t = w * .26; if (a <= .02) continue; gl.uniform4f(b.turn, 1, 0, .5, .5); gl.uniform4f(b.cell, 0, 0, 1, 1); gl.uniform4f(b.box, x - w * .10, y - t * .12, w * 1.35, t * 1.5); gl.uniform1f(b.soft, .0); gl.uniform1f(b.seen_, .34 * a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (!pose.fly) { gl.uniform4f(b.box, x, y, w * .62, t * .55); gl.uniform1f(b.seen_, .40 * (pose.hop ? 1 - pose.lift * .5 : 1)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      gl.uniform1i(b.kind, 0); birds.sort((m, n) => (m.p.ground ?? m.p.y) - (n.p.ground ?? n.p.y));
      for (const { o, p, pose } of birds) { const S = SHEET[o.kind], f = S[pose.pose], [x, y] = at(p.x, p.y, p.z), unitH = p.s * o.size * tall * grow(p.z), k = unitH / S.high, breath = pose.fly || pose.hop ? 0 : .012 * sin(clock * 5.1 + o.i * 2), land_ = o.doing === 'look' && o.k * o.time < .16 ? 1 - .10 * sin(o.k * o.time / .16 * PI) : 1, flip = o.turn < 0 ? -1 : 1, tilt = p.tilt * flip, w = f.w * k, h = f.h * k * (1 + breath) * land_;
        gl.uniform4f(b.turn, cos(tilt), sin(tilt), flip < 0 ? 1 - f.x : f.x, f.y); gl.uniform4f(b.cell, flip < 0 ? f.cell[0] + f.cell[2] : f.cell[0], f.cell[1], flip < 0 ? -f.cell[2] : f.cell[2], f.cell[3]); gl.uniform4f(b.box, x, y, w, h); gl.uniform1f(b.seen_, o.to?.light ? 1 - max(0, pose.way - .75) * 4 : 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      // in the air: seed that is falling, snow that is shaken loose, and the snow that falls by itself
      const hand = act.hand; for (const g of act.grains) if (g.wait > 0) { const p = locate(L, g), k = min(1, g.wait / .42), [x, y] = at(p.x + (hand ? (locate(L, hand).x - p.x) * k * .75 : 0), p.y - p.s * 2.5 * (1 - (1 - k) ** 2), p.z); if (g.wait < .42) pt(x, y, size(p) * 1.05, min(1, (.42 - g.wait) * 12), 1, g.turn + g.wait * 9, g.tone); }
      act.puffs.forEach((f, j) => { const p = locate(L, f.at), up = f.at.branch === undefined, m = up ? 12 : 26; for (let i = 0; i < m; i++) { const a = rnd(i, j + 1) * 2 * PI, r = sqrt(rnd(i, j + 5)), t = f.t, sx = up ? cos(a) * r * p.s * .9 * (1 - Math.exp(-t * 4)) : (rnd(i, 8) - .5) * p.s * 1.8 + sin(t * 3 + i) * .002, sy = up ? -p.s * .42 * rnd(i, 3) * sin(min(1, t / .55) * PI) : t * t * .10 + t * (.02 + .05 * rnd(i, 4)), [x, y] = at(p.x + sx / ratio, p.y + sy, p.z); pt(x, y, p.s * tall * (up ? .05 + .10 * rnd(i, 6) : .03 + .06 * rnd(i, 6)), (up ? max(0, 1 - t / .6) : max(0, 1 - t / 1.5)) * .85, 0, 0, .2); } });
      const many = level < 3 ? 190 : 110; for (let i = 0; i < many; i++) { const z = rnd(i, 1) ** 2.2, near = .25 + z, sp = .018 + .055 * near, x = fract(rnd(i, 2) - clock * .010 * near + .02 * sin(clock * .5 * near + i)) * 1.2 - .1 - cam.x * z * 3, y = fract(rnd(i, 3) + clock * sp) * 1.2 - .1, big = H * (.0022 + .006 * near + (z > .82 ? .016 * (z - .82) / .18 : 0)); pt(x * W, y * H, big, (z > .82 ? .26 : .30 + .45 * near) * (1 - .35 * day), 0, 0, z > .82 ? .55 : .05); }
      flush(day);
    }
  };
  return scene;
}
