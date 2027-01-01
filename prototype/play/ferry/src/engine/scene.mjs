// The picture: a river painted in two lights and a landing, in front of it the boat, and between them water and mist that are made here. Plain WebGL, no library.
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { LAYOUTS, ZOOM, boatBox, cropOf, layoutFor, seen } from '../place.mjs';
import { SHEET } from './sheet.mjs';
const NOISE = `float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
float m(vec2 p){ return n(p) * .55 + n(p * 2.03 + 7.1) * .29 + n(p * 4.1 + 3.7) * .16; }`;
const FULL_V = 'attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }';
const RIVER_F = `precision highp float; varying vec2 v; uniform sampler2D a, b; uniform vec4 crop, boat; uniform vec2 focus, sun, lamp; uniform float zoom, line, t, flow, morning, mist, ratio, view, go, aboard, bank, fine, turn;
${NOISE}
void main(){
  vec2 s = crop.xy + v * crop.zw, q = focus + (s - focus) / zoom; float wl = focus.y + (line - focus.y) * zoom, d = clamp((s.y - wl) / (1. - wl), 0., 1.), water = smoothstep(.0, .012, s.y - wl);
  // the surface lies flat before us: far ripples are fine and close together, near ones wide, and all of them come towards the boat
  float z = 1. / (d + .07); vec2 P = vec2((s.x - .5) * ratio * z * 1.7, z * 2.1 + flow * 2.2);
  float r1 = n(vec2(P.x * .9 + .2 * sin(t * .4), P.y * 2.6 + t * .22)), r2 = n(vec2(P.x * 2.3 - t * .16, P.y * 5.2 + t * .3)), r3 = n(P * vec2(5.1, 11.) + vec2(t * .3, 0.)), wave = r1 * .5 + r2 * .33 + r3 * .17 - .5;
  vec2 o = water * vec2(wave * (.006 + .030 * d), (r1 - .5) * (.003 + .034 * d)) / zoom; vec2 w = q + o; w.y = mix(w.y, max(w.y, line + .002), water);
  vec3 dusk = texture2D(a, w).rgb, dawn = texture2D(b, w).rgb;
  vec2 to = (q - sun) * vec2(ratio, 1.); float e = mix(smoothstep(0., 1., morning * 2.2 - length(to) * 1.05 - (m(q * 4.) - .5) * .25), 1., bank); vec3 c = mix(dusk, dawn, e);
  float l = dot(c, vec3(.3, .59, .11)); vec3 sky = mix(vec3(.34, .47, .74), vec3(1., .74, .56), e);
  // crests catch the sky, troughs are deep; where the sun lies on the water they glitter
  float crest = smoothstep(.56, .80, r1 * .55 + r2 * .45), path = exp(-pow((s.x - (focus.x + (sun.x - focus.x) * zoom)) * ratio * (2.6 - 1.2 * d), 2.) * 3.);
  c += water * (crest * sky * (.05 + .11 * d) - smoothstep(.45, .2, r1) * c * .22 * d); c += water * e * path * vec3(1., .66, .36) * (smoothstep(.60, .86, r2 * .6 + r3 * .4) * .75 + .05) * smoothstep(0., .06, d) * (.35 + .65 * morning);
  // the boat parts the water: a dark seam along the planks, foam that runs back, and two long folds
  vec2 k = (v - boat.xy) / boat.zw; k.x += turn * (k.y - .8); float half_ = .43 * pow(max(0., (k.y - .125) / .875), .52), side = abs(k.x - .5) - half_, below = step(.125, k.y);
  float run = n(vec2(side * 46., k.y * 15. - flow * 9.)) * .6 + n(vec2(side * 90. + 3., k.y * 34. - flow * 19.)) * .4, along = smoothstep(.125, .22, k.y);
  c *= 1. - water * below * .42 * exp(-max(side, 0.) * 22.); c += water * below * along * sky * smoothstep(.46, .72, run) * exp(-max(side, 0.) * 26.) * (.12 + 1.1 * go);
  float fold = side - .030 - .10 * (k.y - .125); c += water * below * along * sky * (exp(-pow(fold * 70., 2.)) * .30 - exp(-pow((fold - .030) * 60., 2.)) * .10) * (.25 + 1.5 * go) * (.5 + .5 * run);
  // the lantern in the boat lights the river round it
  vec2 f = (v - lamp) * vec2(view, 1.); c += water * vec3(1., .55, .20) * aboard * (1. - .72 * e) * (exp(-dot(f, f) * 9.) * .17 + exp(-pow(f.x * 5.5, 2.)) * exp(-abs(f.y) * 2.2) * smoothstep(.50, .78, r2) * .32);
  // mist: a bank of it on the far shore, and long veils over the water
  float drift = m(vec2(s.x * 2.6 * ratio - t * .018, s.y * 11. + t * .02 + flow * .10)), veils = m(vec2(P.x * .22 + t * .02, P.y * .32)), low = exp(-abs(s.y - wl - .01) * 9.) * smoothstep(.22, .72, drift) + water * exp(-d * 2.6) * smoothstep(.45, .8, veils) * .65;
  vec3 fog = mix(vec3(.52, .63, .84), vec3(1., .80, .69), e * .85); c = mix(c, fog, clamp(low * mist * 1.15, 0., .88)); c += vec3(1., .62, .34) * e * exp(-length(to) * 3.) * .16;
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.05); float edge = smoothstep(1.25, .35, length((v - .5) * vec2(1.2, 1.1))); gl_FragColor = vec4(c * mix(.76, 1., edge), 1.); }`;
// Everything else is a card: the boat, the birds, the oar, she herself on the steps.
const CARD_V = 'attribute vec2 p; uniform vec4 box, turn, cell; uniform vec2 view; uniform float narrow; varying vec2 v, w; void main(){ vec2 q = (p - turn.zw) * box.zw; q.x *= narrow; q = vec2(q.x * turn.x - q.y * turn.y, q.x * turn.y + q.y * turn.x); vec2 s = (box.xy + q) / view; w = p; v = cell.xy + p * cell.zw; gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.); }';
const CARD_F = `precision highp float; varying vec2 v, w; uniform sampler2D a, b; uniform float morning, aboard, seen_, t, soft, hot; uniform int kind;
void main(){
  if (kind == 1) { float r = length(w * 2. - 1.), g = smoothstep(.10, 0., abs(r - .86)) * .7 + smoothstep(.07, 0., abs(r - .60)) * .3; gl_FragColor = vec4(mix(vec3(.72, .82, 1.), vec3(1., .84, .66), morning), .6) * g * seen_; return; }
  if (kind == 2) { float r = length(w * 2. - 1.); gl_FragColor = vec4(vec3(1., .55, .22) * pow(max(0., 1. - r), 2.4), 0.) * seen_; return; }
  if (kind == 5) { float r = length(w * 2. - 1.); gl_FragColor = vec4(vec3(.05, .02, .04), 1.) * smoothstep(1., .1, r) * seen_; return; }
  vec3 night = vec3(.40, .52, .86), day = vec3(1.04, .90, .80);
  if (kind == 0) { // the boat with her in it, or empty; until the sun is up only the lantern lights it
    vec4 c = mix(texture2D(b, v), texture2D(a, v), aboard); vec2 d = w - vec2(.32, .49); float r = length(d * vec2(1., 1.15)), flick = .93 + .07 * sin(t * 7.) * sin(t * 3.1), fire = aboard * flick * smoothstep(.060, .035, length(d * vec2(1., .9)));
    vec3 lit = c.rgb * mix(night, day, morning) * mix(.80, 1.08, morning); lit += c.rgb * vec3(1.35, .82, .40) * aboard * flick * exp(-r * r * 15.) * mix(1.25, .30, morning); lit = mix(lit, c.rgb * mix(vec3(.96, .64, .50), vec3(1.02, .84, .66), morning), fire);
    lit += c.a * mix(vec3(.10, .15, .28), vec3(.36, .18, .08), morning) * smoothstep(.34, .10, w.y) * .55; lit *= mix(1., .62, smoothstep(.62, 1., w.y)); gl_FragColor = vec4(lit, c.a) * seen_; return; }
  vec4 c = texture2D(a, v, soft); vec3 lit = c.rgb * (kind == 6 ? mix(vec3(.66, .80, .92), vec3(1.08, .99, .88), morning) : mix(vec3(.54, .55, .62), day, morning)); if (kind == 4) { vec2 d = w - vec2(.865, .42); lit += c.rgb * vec3(.9, .55, .25) * exp(-dot(d, d) * 9.) * .5; } lit += c.rgb * vec3(1., .75, .4) * hot * .5; gl_FragColor = vec4(lit, c.a) * seen_; }`;
const VEIL_F = `precision highp float; varying vec2 v; uniform float t, veil, morning, view, wisp, flow; ${NOISE}
void main(){ float a = m(vec2(v.x * 1.6 * view + t * .05, v.y * 3.2 - t * .03)), b = m(vec2(v.x * 3.1 * view - t * .07 + 4., v.y * 5. + flow * .2)), thick = smoothstep(0., 1., veil * 1.9 - .45 + (a - .5) * .9), near = smoothstep(.52, .86, a * .55 + b * .45) * wisp * smoothstep(.25, .55, v.y) * smoothstep(1., .70, v.y);
  float k = clamp(max(thick * step(.001, veil), near), 0., .985); gl_FragColor = vec4(mix(vec3(.60, .70, .88), vec3(1., .84, .74), morning) * (.90 + .16 * b), 1.) * k; }`;
const { sin, cos, max, min, PI, round, abs, floor } = Math, fract = x => x - floor(x), smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture ' + src)); i.src = src; });

export async function createScene(canvas, { pickLevel = () => 1, onLost = () => {}, checks = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: checks }); if (!gl) throw new Error('no WebGL');
  const info = gl.getExtension('WEBGL_debug_renderer_info'), chip = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER); if (/swiftshader|llvmpipe|basic render/i.test(chip) && !checks && !new URLSearchParams(location.search).has('level')) throw new Error('no graphics chip');
  let level = pickLevel(chip), lost = false, W = 1, H = 1; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; onLost(); });
  const build = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); return { p, at: new Proxy({}, { get: (c, n) => c[n] === undefined ? c[n] = gl.getUniformLocation(p, n) : c[n] }) }; };
  const beside = gl.getExtension('KHR_parallel_shader_compile'), river = build(FULL_V, RIVER_F), card = build(CARD_V, CARD_F), fog = build(FULL_V, VEIL_F), all = [river, card, fog];
  let name = layoutFor(innerWidth / innerHeight); const base = new URL('../../assets/', import.meta.url).href, things = Promise.all(['full', 'empty', 'parts'].map(n => load(`${base}${n}.webp`))), views = n => Promise.all(['mist', 'dawn', 'bank'].map(e => load(`${base}${n}-${e}.webp`))), first = views(name);
  for (let i = 0; beside && i < 200 && !all.every(x => gl.getProgramParameter(x.p, beside.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 30));
  for (const x of all) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw new Error('shader ' + gl.getAttachedShaders(x.p).map(s => gl.getShaderInfoLog(s)).join(' '));
  const full = gl.createBuffer(), unit = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, unit); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const texture = (picture, clear) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const f = clear ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, picture); if (clear) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, clear ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return x; };
  const plates = {}, [withHer, empty, pieces] = (await things).map(p => texture(p, true)), put = (n, all) => { plates[n] = all.map(p => texture(p, false)); }; put(name, await first);
  // the other paintings are fetched only when somebody turns the phone
  const need = n => { if (plates[n] === undefined) { plates[n] = null; views(n).then(p => !lost && put(n, p)).catch(() => {}); } };
  const bind = (i, x) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }, u = card.at, draw = (kind, x, y, w, h, { px = .5, py = .5, angle = 0, narrow = 1, cell = [0, 0, 1, 1], seen_ = 1 } = {}) => { gl.uniform1i(u.kind, kind); gl.uniform4f(u.box, x, y, w, h); gl.uniform4f(u.turn, cos(angle), sin(angle), px, py); gl.uniform1f(u.narrow, narrow); gl.uniform4f(u.cell, ...cell); gl.uniform1f(u.seen_, seen_); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const cover = x => { gl.useProgram(x.p); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(x.p, 'p'), 2, gl.FLOAT, false, 0, 0); };
  const rings = []; let heard = -1;
  const scene = {
    chip, get level() { return level; }, get layout() { return LAYOUTS[name]; },
    setLevel(l) { if (l === level) return false; level = l; return true; },
    resize(w, h) { const q = LEVELS[level], k = fitPixels({ ...q, scale: max(q.scale, level < 3 ? 2 : 1), pixels: q.pixels * 1.15 }, w, h, devicePixelRatio || 1); canvas.width = W = max(1, round(w * k)); canvas.height = H = max(1, round(h * k)); const want = layoutFor(w / h); if (want !== name) { need(want); if (plates[want]) name = want; } },
    render(dt, act, { hot = 0, clock = act.clock } = {}) {
      if (lost) return; const want = layoutFor(W / H); if (want !== name && plates[want]) name = want; const L = LAYOUTS[name], P = plates[name], ratio = L.size[0] / L.size[1], c = cropOf(W, H, L.size, L.at), at = act.bank ? L.near : { focus: L.far, line: L.line, sun: L.sun }, zoom = 1 + (act.bank ? ZOOM.near : ZOOM.far) * act.near;
      const box = boatBox(L, W, H), side = box.h * H, bx = (box.x + box.w / 2) * W + act.turn * side * .5, by = (box.y + .8 * box.h) * H + act.lift * side * .007, tilt = act.roll, pitch = 1 + act.pitch * .010, lamp = [(bx + (-.18 * cos(tilt) + .31 * sin(tilt)) * side) / W, (by + (-.31 * cos(tilt) - .18 * sin(tilt)) * side * pitch) / H];
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); cover(river); const g = river.at; bind(0, act.bank ? P[2] : P[0]); bind(1, act.bank ? P[2] : P[1]); gl.uniform1i(g.a, 0); gl.uniform1i(g.b, 1); gl.uniform4fv(g.crop, c); gl.uniform4f(g.boat, bx / W - box.w / 2, by / H - .8 * box.h * pitch, box.w, box.h * pitch); gl.uniform2fv(g.focus, at.focus); gl.uniform2fv(g.sun, at.sun); gl.uniform2fv(g.lamp, lamp);
      for (const [k, x] of Object.entries({ zoom, line: at.line, t: clock % 900, flow: act.flow, morning: act.morning, mist: act.mist, ratio, view: W / H, go: min(1, act.surge * .5 + act.speed * 7), aboard: act.aboard, bank: act.bank, fine: level < 3 ? 1 : .5, turn: -tilt })) gl.uniform1f(g[k], x); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const cards = () => { gl.useProgram(card.p); gl.bindBuffer(gl.ARRAY_BUFFER, unit); gl.vertexAttribPointer(gl.getAttribLocation(card.p, 'p'), 2, gl.FLOAT, false, 0, 0); gl.uniform1i(u.a, 0); gl.uniform1i(u.b, 1); gl.uniform2f(u.view, W, H); gl.uniform1f(u.morning, act.morning); gl.uniform1f(u.aboard, act.aboard); gl.uniform1f(u.t, clock % 900); gl.uniform1f(u.soft, -.4); gl.uniform1f(u.hot, 0); }; cards(); bind(0, pieces);
      const spot = (x, y) => { const [a, b] = seen(at.focus, zoom, x, y); return [(a - c[0]) / c[2] * W, (b - c[1]) / c[3] * H]; }, tall = H / c[3];
      // egrets: out of the reeds, over the river, and away to the left
      if (act.birds >= 0 && act.birds < 16 && !act.bank) for (let i = 0; i < 7; i++) { const b = act.birds - i * .42 - (i % 3) * .2; if (b <= 0 || b > 13) continue; const k = b / 13, x = L.reeds[0] - .95 * k - .05 * sin(i * 2.4) * k, y = L.reeds[1] - .30 * (1 - (1 - k) ** 2) - .035 * sin(i * 1.9 + k * 3) - .012 * sin(b * 2.1 + i), beat = floor(fract(b * 1.55 + i * .37) * 4), f = SHEET['egret' + [0, 1, 2, 3][beat]], s = tall * (.030 + .055 * k) * (.9 + .2 * fract(i * .61)), [px, py] = spot(x, y); draw(6, px, py, s * f.shape, s, { angle: .05 * sin(b + i), cell: f.cell, seen_: smooth(0, .8, b) * smooth(13, 11, b) }); }
      // she stands on the steps with her light
      if (act.bank) { const s = tall * L.near.tall * zoom, f = SHEET.her, [px, py] = spot(...L.near.stand); draw(5, px - s * .03, py - s * .012, s * .46, s * .085, { seen_: .62 }); draw(4, px, py, s * f.shape, s * (1 + .004 * sin(clock * 1.3)), { py: 1, cell: f.cell }); draw(2, px + s * f.shape * .365, py - s * .58, s * .8, s * .8, { seen_: .30 }); }
      for (const e of act.events) if (e.kind === 'stroke' && heard !== act.clock) { heard = act.clock; rings.push({ side: e.side, t: 0, loud: e.loud }); } for (const r of rings) r.t += dt; while (rings.length && rings[0].t > 3) rings.shift();
      for (const r of rings) { const k = r.t / 3, w = side * (.10 + .34 * (1 - (1 - k) ** 2)); draw(1, bx + r.side * side * (.43 + .05 * k), by + side * (-.12 + .16 * k), w, w * .30, { seen_: .42 * r.loud * (1 - k) ** 1.5 }); }
      bind(1, empty); bind(0, withHer); draw(0, bx, by, side, side * pitch, { py: .8, angle: tilt }); if (act.aboard) draw(2, lamp[0] * W, lamp[1] * H, side * .62, side * .62, { seen_: (.50 - .34 * act.morning) * (.95 + .05 * sin(clock * 6.3)) });
      // the oar in the visitor's hand
      if (act.hand > .01) { bind(0, pieces); const f = SHEET.oar, hgt = H * L.oar[2]; gl.uniform1f(u.hot, hot); draw(3, L.oar[0] * W + act.oar * W * .012, H * L.oar[1] + hgt * .64 + (1 - act.hand) * H * .5, hgt * f.shape, hgt, { py: .64, angle: -.10 + act.oar * .15 + .006 * sin(clock * .9), cell: f.cell }); }
      cover(fog); const k = fog.at; gl.uniform1f(k.t, clock % 900); gl.uniform1f(k.veil, act.veil); gl.uniform1f(k.morning, act.morning); gl.uniform1f(k.view, W / H); gl.uniform1f(k.flow, act.flow); gl.uniform1f(k.wisp, act.mist * .55); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
  return scene;
}
