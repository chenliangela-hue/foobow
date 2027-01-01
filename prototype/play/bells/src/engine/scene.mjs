// The picture: one place painted in two lights, and in front of it three bells made of parts that swing. Plain WebGL, no library.
// Moving a flat picture by its depth is an old idea (for example depthy by Rafał Lindemann, MIT). No code was copied.
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { LAYOUTS, layoutFor, cropOf, seen, bellBox, PART } from '../place.mjs';
import { SHEET } from './sheet.mjs';
const NOISE = `float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
float m(vec2 p){ return n(p) * .55 + n(p * 2.03 + 7.1) * .29 + n(p * 4.1 + 3.7) * .16; }`;
const LAND_V = 'attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const LAND_F = `precision highp float; varying vec2 v; uniform sampler2D a, b, z; uniform vec4 crop; uniform vec2 focus, lean, sun, hills; uniform vec3 lamps[3]; uniform float step_, t, blown, air, evening, ratio, floor_, fine;
${NOISE}
vec2 back(vec2 s, float d){ return focus + (s + lean * (d - .4) - focus) / (1. + step_ * (.35 + d)); }
void main(){
  vec2 s = crop.xy + vec2(v.x, 1. - v.y) * crop.zw, q; float d = 1.;
  for (int i = 0; i < 4; i++) { q = back(s, d); d = texture2D(z, q).r; }
  vec3 k = texture2D(z, q).rgb; float tree = k.g, open = k.b * (1. - tree), low = smoothstep(hills.x - .03, hills.x + .05, q.y);
  // the ginkgo moves in the wind, the clouds drift, the mist creeps through the hills, the wet stone trembles
  vec2 o = vec2(0.); float gust = sin(t * 1.9 + q.y * 9.) * .6 + sin(t * 3.3 + q.x * 31. + q.y * 17.) * .4;
  o += tree * smoothstep(hills.y + .02, hills.x - .25, q.y) * vec2(.0016 * gust - .0024, .0011 * sin(t * 2.7 + q.x * 40.)) * (.15 + 1.5 * air);
  o.x += open * (1. - low) * (m(vec2(q.x * 3. + t * .02 + blown * .10, q.y * 7.)) - .5) * .020;
  o += open * low * (vec2(m(vec2(q.x * 7. + blown * .22 + t * .02, q.y * 22. - t * .03)), m(vec2(q.x * 9. - t * .02, q.y * 16. + 5.))) - .5) * vec2(.010, .006);
  float stone = smoothstep(floor_, floor_ + .03, q.y); o.x += stone * (n(vec2(q.x * 30., q.y * 130. - t * .7)) - .5) * .0034;
  vec2 w = q + o; if (texture2D(z, w).b < .6 && open > .6) w = q; vec3 dusk = texture2D(a, w).rgb, glow = texture2D(b, w).rgb;
  // the evening opens over the hills first and reaches the lanterns last; each of them is lit by itself
  vec2 to = (q - sun) * vec2(ratio, 1.); float far = length(to) + (m(q * 5. + 3.) - .5) * .25, e = smoothstep(0., 1., evening * 2.1 - far * 1.15), lit = 0.;
  for (int i = 0; i < 3; i++) { vec2 l = (q - lamps[i].xy) * vec2(ratio, 1.); float on = smoothstep(.66 + .09 * float(i), .76 + .09 * float(i), evening), r = length(l); e = mix(e, on, smoothstep(lamps[i].z * 1.7, lamps[i].z * .9, r) * (1. - open)); lit += on * exp(-r * 7.) * (.85 + .15 * n(vec2(t * 2.1, float(i) * 9.))); }
  vec3 c = mix(dusk, glow, e);
  c += glow * vec3(1., .62, .26) * lit * .17 * (1. - open * .5);
  float mist = open * smoothstep(hills.x - .02, hills.x + .10, q.y) * smoothstep(.42, .80, m(vec2(q.x * 3.4 * ratio + blown * .30 + t * .012, q.y * 13. + .6 * n(vec2(q.x * 4. + t * .03, 2.)))));
  c = mix(c, mix(vec3(.60, .70, .87), vec3(1., .74, .60), e), mist * (.30 + .10 * e));
  // rays out of the gap in the clouds, and the first stars
  float ray = n(vec2(atan(to.y, to.x) * 4. + t * .03, 1.)) * .7 + n(vec2(atan(to.y, to.x) * 9. - t * .04, 4.)) * .3; c += vec3(1., .66, .42) * e * smoothstep(.45, 1., ray) * smoothstep(.06, .34, length(to)) * exp(-length(to) * 2.4) * (.3 + .7 * open) * .26;
  vec2 cell = q * vec2(ratio, 1.) * 46.; float id = h(floor(cell) + 3.); vec2 st = fract(cell) - .5 - (vec2(h(floor(cell) + 9.), h(floor(cell) + 17.)) - .5) * .7; c += vec3(1., .95, .86) * open * step(.90, id) * smoothstep(.10, .0, length(st)) * smoothstep(hills.x - .10, .24, q.y) * smoothstep(.75, 1., evening) * (.55 + .45 * sin(t * (1. + id) + id * 90.)) * fine;
  // the floor keeps the light of the lanterns
  c += stone * glow * lit * .0; float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.06);
  float edge = smoothstep(1.2, .35, length((v - .5) * vec2(1.25, 1.15))); gl_FragColor = vec4(c * mix(.78, 1., edge), 1.); }`;
// Every other thing is a small card: bell, clapper, cord, fish, leaf, ring of sound, drop.
const CARD_V = 'attribute vec2 p; uniform vec4 box, turn, cell; uniform vec2 view; uniform float narrow; varying vec2 v, w; void main(){ vec2 q = (p - turn.zw) * box.zw; q.x *= narrow; q = vec2(q.x * turn.x - q.y * turn.y, q.x * turn.y + q.y * turn.x); vec2 s = (box.xy + q) / view; w = p; v = cell.xy + p * cell.zw; gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.); }';
const CARD_F = `precision highp float; varying vec2 v, w; uniform sampler2D a; uniform float evening, seen_, ring, soft; uniform int kind;
void main(){
  if (kind == 1) { float r = length(w * 2. - 1.), g = smoothstep(.055, .0, abs(r - .93)) * .8 + smoothstep(.035, .0, abs(r - .76)) * .3; gl_FragColor = vec4(vec3(1., .80, .46), .75) * g * seen_; return; }
  if (kind == 2) { float x = abs(w.x * 2. - 1.); gl_FragColor = vec4(mix(vec3(.10, .09, .10), vec3(.36, .22, .13), evening) * (1.3 - x), 1.) * smoothstep(1., .7, x) * seen_; return; }
  if (kind == 3) { float r = length(w * 2. - 1.); gl_FragColor = vec4(mix(vec3(.72, .82, 1.), vec3(1., .86, .66), evening) * (.55 + .6 * w.y), 1.) * smoothstep(1., .5, r) * seen_; return; }
  if (kind == 4) { float r = length(w * 2. - 1.); gl_FragColor = vec4(vec3(1., .72, .36) * pow(max(0., 1. - r), 2.2), 0.) * seen_; return; }
  vec4 c = texture2D(a, v, soft); float l = dot(c.rgb, vec3(.3, .59, .11));
  if (kind == 5) { gl_FragColor = vec4(c.rgb * mix(vec3(.72, .80, .96), vec3(1.10, .98, .84), evening), c.a) * seen_; return; }
  // bronze: cool sky on it at dusk; in the evening the lanterns warm its left side and the sky its right edge
  vec3 cool = mix(vec3(l) * c.a, c.rgb, .78) * vec3(.80, .92, 1.16) * 1.06, warm = c.rgb * mix(vec3(1.44, 1.14, .84), vec3(.98, .84, .84), smoothstep(.05, .75, w.x));
  vec3 o = mix(cool, warm, evening); o += c.a * vec3(1., .74, .36) * ring * (.10 + .8 * l) ; o += c.a * mix(vec3(.30, .42, .66), vec3(.80, .42, .30), evening) * smoothstep(.72, 1., w.x) * l * .9;
  gl_FragColor = vec4(o, c.a) * seen_; }`;
const { sin, cos, max, min, PI, round, abs } = Math, fract = x => x - Math.floor(x), rnd = (i, k) => fract(sin(i * 127.1 + k * 311.7) * 43758.5453), smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture ' + src)); i.src = src; });
export const SHOWN = 1.7; // the swing is drawn a little wider than it is, so that it can be seen from where the visitor stands

export async function createScene(canvas, { pickLevel = () => 1, onLost = () => {}, checks = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: checks }); if (!gl) throw new Error('no WebGL');
  const info = gl.getExtension('WEBGL_debug_renderer_info'), chip = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER); if (/swiftshader|llvmpipe|basic render/i.test(chip) && !checks && !new URLSearchParams(location.search).has('level')) throw new Error('no graphics chip');
  let level = pickLevel(chip), lost = false, W = 1, H = 1; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; onLost(); });
  const build = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); return { p, at: new Proxy({}, { get: (c, n) => c[n] === undefined ? c[n] = gl.getUniformLocation(p, n) : c[n] }) }; };
  const beside = gl.getExtension('KHR_parallel_shader_compile'), land = build(LAND_V, LAND_F), card = build(CARD_V, CARD_F), all = [land, card];
  let name = layoutFor(innerWidth / innerHeight); const base = new URL('../../assets/', import.meta.url).href, sheet = load(base + 'parts.webp'), parts = n => Promise.all(['dusk', 'glow', 'near'].map(e => load(`${base}${n}-${e}.webp`))), first = parts(name);
  for (let i = 0; beside && i < 200 && !all.every(x => gl.getProgramParameter(x.p, beside.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 30));
  for (const x of all) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw new Error('shader ' + gl.getAttachedShaders(x.p).map(s => gl.getShaderInfoLog(s)).join(' '));
  const full = gl.createBuffer(), unit = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, unit); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const texture = (picture, clear) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const f = clear ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, picture); if (clear) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, clear ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return x; };
  const plates = {}, pieces = texture(await sheet, true), put = (n, all) => { plates[n] = all.map(p => texture(p, false)); }; put(name, await first);
  // the other painting is fetched only when somebody turns the phone
  const need = n => { if (plates[n] === undefined) { plates[n] = null; parts(n).then(p => !lost && put(n, p)).catch(() => {}); } };
  const u = card.at, draw = (kind, x, y, w, h, { px = .5, py = .5, angle = 0, narrow = 1, cell = [0, 0, 1, 1], seen_ = 1 } = {}) => { gl.uniform1i(u.kind, kind); gl.uniform4f(u.box, x, y, w, h); gl.uniform4f(u.turn, cos(angle), sin(angle), px, py); gl.uniform1f(u.narrow, narrow); gl.uniform4f(u.cell, ...cell); gl.uniform1f(u.seen_, seen_); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  // a point at a certain distance below another one, when what hangs there leans by an angle
  const below = ([x, y], far, angle) => [x - sin(angle) * far, y + cos(angle) * far];
  const waves = []; let heard = -1;
  const scene = {
    chip, get level() { return level; }, get layout() { return LAYOUTS[name]; },
    setLevel(l) { if (l === level) return false; level = l; return true; },
    resize(w, h) { const q = LEVELS[level], k = fitPixels({ ...q, scale: max(q.scale, level < 3 ? 2 : 1), pixels: q.pixels * 1.15 }, w, h, devicePixelRatio || 1); canvas.width = W = max(1, round(w * k)); canvas.height = H = max(1, round(h * k)); const want = layoutFor(w / h); if (want !== name) { need(want); if (plates[want]) name = want; } },
    render(cam, dt, act, { hot = -1, clock = act.clock } = {}) {
      if (lost) return; const want = layoutFor(W / H); if (want !== name && plates[want]) name = want; const L = LAYOUTS[name], c = cropOf(W, H, L.size, L.at), P = plates[name], ratio = L.size[0] / L.size[1], eve = act.evening;
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(land.p); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(land.p, 'p'), 2, gl.FLOAT, false, 0, 0); const g = land.at;
      P.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.uniform1i(g.a, 0); gl.uniform1i(g.b, 1); gl.uniform1i(g.z, 2); gl.uniform4fv(g.crop, c); gl.uniform2fv(g.focus, L.focus); gl.uniform2f(g.lean, cam.x, cam.y); gl.uniform2fv(g.sun, L.sun); gl.uniform2fv(g.hills, L.hills); gl.uniform3fv(g.lamps, L.lamps.flatMap(l => [...l, L.lamp])); gl.uniform1f(g.step_, cam.step); gl.uniform1f(g.t, clock % 900); gl.uniform1f(g.blown, act.blown); gl.uniform1f(g.air, act.air); gl.uniform1f(g.evening, eve); gl.uniform1f(g.ratio, ratio); gl.uniform1f(g.floor_, L.floor); gl.uniform1f(g.fine, level < 3 ? 1 : .6); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(card.p); gl.bindBuffer(gl.ARRAY_BUFFER, unit); gl.vertexAttribPointer(gl.getAttribLocation(card.p, 'p'), 2, gl.FLOAT, false, 0, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pieces); gl.uniform1i(u.a, 0); gl.uniform2f(u.view, W, H); gl.uniform1f(u.evening, eve); gl.uniform1f(u.ring, 0); gl.uniform1f(u.soft, -.4);
      const spot = (x, y, z) => { const [a, b] = seen(L.focus, cam, x, y, z); return [(a - c[0]) / c[2] * W, (b - c[1]) / c[3] * H]; }, tall = H / c[3];
      // the last rain lets go of the eave, drop by drop, until the wind comes
      const wet = 1 - smooth(.10, .5, eve); if (wet > 0) L.drops.forEach((x, i) => { const every = 3.2 + 4 * rnd(i, 1), s = fract(clock / every + rnd(i, 2)) * every, fall = s * s * .55, from = L.hooks[0][1] + .002, r = tall * .0042; if (fall > L.floor + .06 - from) return; const [px, py] = spot(x, from + fall, .78); draw(3, px, py, r, r * (1 + min(4, s * 6)), { seen_: .75 * wet }); });
      const leaf = (i, near) => { const go = act.blown * (.16 + .16 * near) + clock * .006, x = 1.25 - fract(rnd(i, 1) + go) * 1.5, turn = clock * (.9 + rnd(i, 3) * 1.6) + i, y = L.hooks[0][1] + .05 + rnd(i, 2) * .62 + .05 * sin(turn * .7) + .10 * (1 - x) * (rnd(i, 4) - .35), show = smooth(.16, .55, act.air) * smooth(1.25, 1.1, x) * smooth(-.25, -.1, x); if (show <= .01) return; const f = SHEET['leaf' + (i % 4)], s = tall * (.011 + .036 * near * near), [px, py] = spot(x, y, near); gl.uniform1f(u.soft, near > .9 ? .9 : -.3); draw(5, px, py, s * f.shape, s, { angle: turn * .6 + sin(turn) * .8, narrow: .35 + .65 * abs(cos(turn * 1.3)), cell: f.cell, seen_: show * (near > .9 ? .8 : 1) }); };
      const many = level < 3 ? 34 : 20; for (let i = 0; i < many; i++) { const near = .2 + .72 * rnd(i, 7); if (near < .8) leaf(i, near); }
      if (act.events.length && heard !== act.clock) { heard = act.clock; for (const e of act.events) if (e.kind === 'ring') waves.push({ bell: e.bell, t: 0, loud: e.loud }); } for (const w of waves) w.t += dt; while (waves.length && waves[0].t > 2.2) waves.shift();
      for (const b of act.bells) {
        const at = bellBox(L, W, H, cam, b.i, b.size), h = at.h * H, hook = [at.x * W, at.y * H], lean = -b.swing * SHOWN, tongue = -b.clap * SHOWN, fishLean = tongue * 1.25 + .02 * sin(clock * 1.7 + b.i), glow = b.glow;
        gl.uniform1f(u.ring, glow + (hot === b.i ? .30 : 0)); gl.uniform1f(u.soft, -.4);
        for (const w of waves) if (w.bell === b.i) { const k = w.t / 2.2, [x, y] = below(hook, h * (PART.strap + .62), lean), r = h * (1.1 + 2.1 * (1 - (1 - k) ** 2)); draw(1, x, y, r, r, { seen_: .34 * w.loud ** .7 * (1 - k) ** 1.6 }); }
        const top = below(hook, h * PART.strap, lean), pivot = below(top, h * PART.pivot, lean), ball = below(pivot, h * PART.rod, tongue), hole = below(ball, h * PART.cord, tongue), F = SHEET.fish, R = SHEET.rod, B = SHEET.bell;
        draw(2, ...hook, max(1.4, h * .020), h * PART.strap * 1.25, { py: .06, angle: lean }); draw(0, ...pivot, h * PART.rod * R.shape, h * PART.rod * 1.03, { py: .02, angle: tongue, cell: R.cell }); draw(2, ...ball, max(1.2, h * .014), h * PART.cord * 1.3, { py: .1, angle: tongue });
        // a plate that stands edge on still has the thickness of bronze; the wind makes it tremble
        const face = b.twist + act.air * .22 * sin(clock * 2.9 + b.i * 2), n = cos(face), fh = h * PART.fish; draw(0, ...hole, fh * F.shape, fh, { px: PART.hole[0], py: PART.hole[1], angle: fishLean, narrow: max(.10, abs(n)), cell: F.cell });
        draw(0, ...top, h * B.shape, h, { py: .03, angle: lean, cell: B.cell }); if (glow > .03) { const [x, y] = below(top, h * .9, lean); gl.uniform1f(u.ring, 0); draw(4, x, y, h * 1.5, h * .9, { seen_: glow * .30 }); }
      }
      gl.uniform1f(u.ring, 0); for (let i = 0; i < many; i++) { const near = .2 + .72 * rnd(i, 7); if (near >= .8) leaf(i, near); } for (let i = 60; i < 64; i++) leaf(i, 1.35);
    }
  };
  return scene;
}
