// The picture: a tea house painted three times (he listens to the rain, he holds the cup, the sun comes out), and made here: rain, the tea, the steam and what it shows. Plain WebGL, no library.
// Real smoke simulation (for example WebGL-Fluid-Simulation by Pavel Dobryakov, MIT) is too much for a phone. No code was copied: here noise moves a painted shape apart and together again.
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { LAYOUTS, layoutFor, cropOf, POT, CUP } from '../place.mjs';
const NOISE = `float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
float m(vec2 p){ return n(p) * .55 + n(p * 2.03 + 7.1) * .29 + n(p * 4.1 + 3.7) * .16; }`;
const FULL_V = 'attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }';
// a, b, c: the three paintings. z: red is the open window, green the old man, blue the table
const ROOM_F = `precision highp float; varying vec2 v; uniform sampler2D a, b, c, z; uniform vec4 crop; uniform vec2 sunAt; uniform float t, sip, sun, rain, gust, ratio, form, fine; uniform vec3 glow;
${NOISE}
float streaks(vec2 p, float k, float speed, float id){ p.x += p.y * (.10 + .06 * gust); vec2 g = p * vec2(k, k * .055); g.y -= t * speed; float col = floor(g.x), r = h(vec2(col, id)); g.y += r * 17.; float cell = h(vec2(col, floor(g.y) + id * 7.)), y = fract(g.y), x = fract(g.x) - .5; return step(.62, cell) * smoothstep(.16, .0, abs(x + (r - .5) * .5)) * smoothstep(.0, .5, y) * smoothstep(1., .82, y); }
void main(){
  vec2 q = crop.xy + v * crop.zw; vec3 k = texture2D(z, q).rgb; float open = k.r, man = k.g, table = k.b; vec2 P = vec2(q.x * ratio, q.y), w = q;
  // the wet stones and roofs outside tremble under the rain; the blossom moves a little
  w += open * (vec2(n(vec2(q.x * 60., q.y * 90. - t * 2.)), n(vec2(q.x * 50. + 9., q.y * 70. + t * 1.6))) - .5) * vec2(.0022, .0018) * (.25 + .75 * rain) * smoothstep(.15, .5, q.y); w.x += open * .0011 * sin(t * 1.1 + q.y * 14. + q.x * 9.);
  vec3 wet = texture2D(a, w).rgb, held = texture2D(b, w).rgb, dry = texture2D(c, w).rgb;
  float breath = .0; vec3 o = mix(wet, held, smoothstep(0., 1., sip * 1.5 - .25 + (m(q * 9.) - .5) * .5) * max(man, .0));
  // the sun comes from the lane into the room, along the floor of the clouds first and over the table last
  float far = length((q - sunAt) * vec2(ratio, 1.)), e = smoothstep(0., 1., sun * 2.3 - far * 1.0 - (m(P * 3.) - .5) * .35); o = mix(o, dry, e);
  // rain: three curtains, the far ones fine and slow, the near one long and bright
  float l1 = streaks(P + 3., 95., 2.1, 1.), l2 = streaks(P, 54., 2.5, 2.), l3 = streaks(P + 7., 27., 2.9, 3.) * fine; vec3 cold = vec3(.70, .80, .96);
  o += open * rain * cold * (l1 * .07 + l2 * .10 + l3 * .13) * (.65 + .5 * gust); o = mix(o, cold * .56, open * rain * .13 * smoothstep(.35, .75, m(vec2(P.x * 1.6 - t * .05, P.y * 2.2 + t * .03))));
  // rings on the stones of the lane
  vec2 g = vec2(P.x * 26., (q.y - .55) * 70.), id = floor(g); float life = fract(t * (.5 + .4 * h(id)) + h(id + 4.)), r = length((fract(g) - .5 - (vec2(h(id + 1.), h(id + 2.)) - .5) * .4) * vec2(1., 1.)); o += open * rain * cold * smoothstep(.05, .0, abs(r - life * .34)) * (1. - life) * smoothstep(.56, .64, q.y) * .16 * step(.45, h(id + 8.));
  // the lamp breathes, the table shines; what appears in the steam gives a little light to the room
  float lampy = .97 + .03 * sin(t * 2.3) * sin(t * 1.1); o *= mix(lampy, 1., open); float seenIt = exp(-length((q - glow.xy) * vec2(ratio, 1.)) * 3.2); o += (man * .5 + table * .8) * vec3(1., .86, .66) * o * seenIt * form * .9; o *= 1. - open * form * .30 * smoothstep(.55, .0, length((q - glow.xy) * vec2(ratio, 1.)));
  // beams of light with dust in them
  vec2 to = (q - sunAt) * vec2(ratio, 1.); float ang = atan(to.y, to.x), beam = n(vec2(ang * 13. + t * .02, 3.)) * .6 + n(vec2(ang * 29. - t * .03, 8.)) * .4; o += vec3(1., .70, .38) * e * sun * smoothstep(.42, .9, beam) * exp(-far * 1.3) * .30 * smoothstep(.02, .25, far);
  vec2 d = P * 15. + vec2(t * .05 + .3 * sin(t * .2 + q.y * 5.), t * .06), di = floor(d); float mote = smoothstep(.10, .0, length(fract(d) - .5 - (vec2(h(di + 1.), h(di + 5.)) - .5) * .8)) * step(.72, h(di)); o += vec3(1., .84, .58) * mote * e * sun * exp(-far * .9) * (.5 + .5 * sin(t * (1. + h(di + 3.)) + h(di) * 30.)) * .7 * fine;
  float edge = smoothstep(1.25, .40, length((v - vec2(.5, .48)) * vec2(1.15, 1.05))); gl_FragColor = vec4(o * mix(.62, 1., edge), 1.); }`;
// Steam: a column that rises and curls, and in it a painted memory. Where it is still on its way the noise carries it up from the cup.
const STEAM_F = `precision highp float; varying vec2 v; uniform sampler2D s; uniform vec4 crop, box; uniform vec2 cupAt; uniform float t, form, warm, drawn, which, ratio, sun, thick; ${NOISE}
float look(vec2 u){ if (u.x < .0 || u.x > 1. || u.y < .0 || u.y > 1.) return 0.; return texture2D(s, vec2((which + u.x * .996 + .002) / 3., u.y)).r; }
void main(){
  vec2 q = crop.xy + v * crop.zw, P = vec2(q.x * ratio, q.y), u = (q - box.xy) / box.zw + .5; float loose = 1. - form;
  vec2 curl = vec2(m(P * 5. + vec2(0., t * .16)) - .5, m(P * 5. + vec2(7., t * .13)) - .5), small = vec2(n(P * 17. + vec2(t * .1, t * .5)) - .5, n(P * 15. + vec2(3., t * .42)) - .5);
  vec2 from = (cupAt - box.xy) / box.zw + .5, moved = u + curl * (.026 + .42 * loose * loose) + small * (.012 + .22 * loose * loose) + (u - from) * vec2(-.10, .14) * loose * loose;
  float a = look(moved), soft = (look(moved + vec2(.012, .010)) + look(moved - vec2(.012, -.010)) + look(moved + vec2(-.010, .014)) + look(moved - vec2(.0, .020))) * .25, edge = clamp(a - look(moved + vec2(-.010, -.012)), -.5, .5);
  float there = smoothstep(.0, 1., form * 2.1 - .95 + (m(P * 7. + vec2(11., t * .12)) - .5) * 2.0 - .15 * (1. - form)), shape = (a * .74 + soft * .46) * there;
  // the free steam over the cup, pulled towards what it shows
  vec2 c = (q - cupAt) * vec2(ratio, 1.); float up = max(0., -c.y), bend = .022 * sin(up * 15. - t * 1.1) * min(1., up * 9.) + .06 * (m(vec2(up * 4. - t * .35, 2.)) - .5) * (up * 6.) + 0., w = .012 + up * .26;
  float col = exp(-pow((c.x - bend) / w, 2.)) * smoothstep(.0, .035, up) * smoothstep(.34, .03, up) * smoothstep(.26, .66, m(vec2((c.x - bend) * 15. / (1. + up * 5.), up * 9. - t * .75)) + .12);
  // from the cup in his hands a ribbon drifts over to what it shows: up first, then sideways, curling
  float s1 = (cupAt.x - q.x) / (cupAt.x - box.x), way = clamp(s1, 0., 1.), line = cupAt.y - .020 - .125 * sqrt(way) + .05 * way * way + (m(vec2(way * 3.2 - t * .16, 4.)) - .5) * .17 * smoothstep(.0, .5, way), off = (q.y - line) / (.010 + .060 * way);
  float ribbon = exp(-off * off) * smoothstep(-.02, .05, s1) * smoothstep(1.05, .45, s1) * smoothstep(.34, .74, m(vec2(way * 7. - t * .34, off * .9 + way * 3.)) + .10) * drawn * smoothstep(0., .25, form);
  float puff = m(P * 3.4 + curl * 1.1 + vec2(0., t * .10)) * .6 + m(P * 8. + curl * 2. + vec2(0., t * .24)) * .4, veil = smoothstep(.40, .74, puff) * exp(-dot(u - vec2(.5, .55), u - vec2(.5, .55)) * 8.) * smoothstep(.0, .5, form) * .30;
  float k = clamp(shape * (.94 + .22 * puff) + col * warm * .62 * thick * (1. - .55 * drawn) + ribbon * .34 + veil, 0., .94); vec3 tint = mix(mix(vec3(.80, .87, 1.), vec3(1., .93, .82), .45 + .55 * sun), vec3(1., .82, .55), clamp(edge * 1.8, 0., .7)); gl_FragColor = vec4(tint * (.90 + .30 * edge), 1.) * k; }`;
const CARD_V = 'attribute vec2 p; uniform vec4 box, turn, cell; uniform vec2 view; varying vec2 v, w; void main(){ vec2 q = (p - turn.zw) * box.zw; q = vec2(q.x * turn.x - q.y * turn.y, q.x * turn.y + q.y * turn.x); vec2 s = (box.xy + q) / view; w = p; v = cell.xy + p * cell.zw; gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.); }';
const CARD_F = `precision highp float; varying vec2 v, w; uniform sampler2D a; uniform vec4 rim; uniform float seen_, t, soft, sun, level, stir, run, hot, lean; uniform int kind; ${NOISE}
void main(){
  if (kind == 5) { float r = length(w * 2. - 1.); gl_FragColor = vec4(vec3(.05, .025, .015), 1.) * smoothstep(1., .15, r) * seen_; return; }
  if (kind == 2) { float r = length(w * 2. - 1.); gl_FragColor = vec4(vec3(1., .66, .30) * pow(max(0., 1. - r), 2.2), 0.) * seen_; return; }
  if (kind == 4) { float r = length(w * 2. - 1.); gl_FragColor = vec4(mix(vec3(.78, .87, 1.), vec3(1., .88, .66), sun) * (.5 + .6 * w.y), 1.) * smoothstep(1., .5, r) * seen_; return; }
  if (kind == 6) { vec2 p = w * 2. - 1.; float r = length(p * vec2(1., 1.5 + .5 * p.x)); gl_FragColor = vec4(mix(vec3(.98, .84, .88), vec3(1., .95, .90), w.y), 1.) * smoothstep(1., .8, r) * seen_; return; }
  if (kind == 3) { // tea on its way from the spout: it leaves sideways and falls, thinner and faster, with light in it
    float y = w.y, mid = (1. - lean) * .5 + lean * sqrt(y) * .86 + .012 * sin(y * 21. - t * 19.) * y, wide = mix(.15, .075, sqrt(y)) * (1. + .22 * sin(y * 13. - t * 23.) + .2 * (n(vec2(y * 9. - t * 11., 1.)) - .5)), x = (w.x - mid) / wide, body = smoothstep(1., .72, abs(x)) * step(y, run) * smoothstep(0., .02, y);
    vec3 tea = mix(vec3(.62, .25, .05), vec3(1., .62, .22), .5 + .5 * x) + vec3(1., .86, .62) * (exp(-pow((x + .35) * 4., 2.)) * .9 + exp(-pow((x - .55) * 6., 2.)) * .4); gl_FragColor = vec4(tea, 1.) * body * .88 * seen_; return; }
  vec4 c = texture2D(a, v, soft); float l = dot(c.rgb, vec3(.3, .59, .11));
  if (kind == 1) { // the cup; the tea lies in it as deep as it is full, and the front of the rim hides what is below
    vec2 e = (w - rim.xy) / rim.zw; float inside = smoothstep(1.0, .955, length(e)), low = (1. - level) * .95, r0 = mix(.62, .93, level); vec2 s = (w - rim.xy - vec2(0., rim.w * low)) / (rim.zw * r0); float d = length(s), pool = smoothstep(1., .97, d) * inside * step(.02, level);
    float wave = sin(d * 24. - t * 13.) * exp(-d * 1.2) * stir + .35 * (n(s * 5. + t * .8) - .5); vec3 tea = mix(vec3(.80, .40, .10), vec3(.46, .17, .03), smoothstep(.2, 1., 1. - d) * (.35 + .65 * level)); vec3 sky = mix(vec3(.55, .68, .88), vec3(1., .80, .52), sun); tea += sky * (smoothstep(.05, .55, -s.y + .25 * s.x + wave * .5) * .34 + max(0., wave) * .28) + vec3(1., .80, .45) * smoothstep(.93, 1., d) * .5;
    vec3 k = c.rgb * mix(vec3(1.02, .93, .84), vec3(1.12, .98, .84), sun); k += c.a * inside * vec3(.55, .26, .05) * smoothstep(0., .3, level) * .22; k = mix(k, tea, pool * .95); k *= mix(1., .80, smoothstep(.45, 1., w.y) * smoothstep(.9, .1, w.x)); gl_FragColor = vec4(k * (1. + hot * .10), c.a) * seen_; return; }
  vec3 k = c.rgb * mix(vec3(1.02, .88, .78), vec3(1.16, .98, .82), sun); k += c.a * mix(vec3(.10, .15, .24), vec3(.34, .20, .08), sun) * smoothstep(.5, .05, w.x) * smoothstep(.1, .5, l) * .8; k += c.rgb * vec3(1., .75, .4) * hot * .30; gl_FragColor = vec4(k, c.a) * seen_; }`;
const { sin, cos, max, min, round } = Math, fract = x => x - Math.floor(x), rnd = (i, k) => fract(sin(i * 127.1 + k * 311.7) * 43758.5453), smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture ' + src)); i.src = src; });
export const TILT = .66; // how far the pot leans over while it pours

export async function createScene(canvas, { pickLevel = () => 1, onLost = () => {}, checks = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: checks }); if (!gl) throw new Error('no WebGL');
  const info = gl.getExtension('WEBGL_debug_renderer_info'), chip = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER); if (/swiftshader|llvmpipe|basic render/i.test(chip) && !checks && !new URLSearchParams(location.search).has('level')) throw new Error('no graphics chip');
  let level = pickLevel(chip), lost = false, W = 1, H = 1; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; onLost(); });
  const build = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); return { p, at: new Proxy({}, { get: (c, n) => c[n] === undefined ? c[n] = gl.getUniformLocation(p, n) : c[n] }) }; };
  const beside = gl.getExtension('KHR_parallel_shader_compile'), room = build(FULL_V, ROOM_F), steam = build(FULL_V, STEAM_F), card = build(CARD_V, CARD_F), all = [room, steam, card];
  let name = layoutFor(innerWidth / innerHeight); const base = new URL('../../assets/', import.meta.url).href, things = Promise.all(['pot', 'cup', 'steam'].map(n => load(`${base}${n}.webp`))), views = n => Promise.all(['rain', 'sip', 'sun', 'open'].map(e => load(`${base}${n}-${e}.webp`))), first = views(name);
  for (let i = 0; beside && i < 200 && !all.every(x => gl.getProgramParameter(x.p, beside.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 30));
  for (const x of all) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw new Error('shader ' + gl.getAttachedShaders(x.p).map(s => gl.getShaderInfoLog(s)).join(' '));
  const full = gl.createBuffer(), unit = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, unit); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const two = n => (n & (n - 1)) === 0, texture = (picture, clear) => { const x = gl.createTexture(), small = clear && two(picture.width) && two(picture.height); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const f = clear ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, picture); if (small) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return x; };
  const [potPic, cupPic, steamPic] = await things, pot = texture(potPic, true), cup = texture(cupPic, true), memories = texture(steamPic, false), potShape = POT.shape, cupShape = CUP.shape, plates = {}, put = (n, all) => { plates[n] = all.map(p => texture(p, false)); }; put(name, await first);
  // the other paintings are fetched only when somebody turns the phone
  const need = n => { if (plates[n] === undefined) { plates[n] = null; views(n).then(p => !lost && put(n, p)).catch(() => {}); } };
  const bind = (i, x) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }, u = card.at, draw = (kind, x, y, w, h, { px = .5, py = .5, angle = 0, seen_ = 1 } = {}) => { gl.uniform1i(u.kind, kind); gl.uniform4f(u.box, x, y, w, h); gl.uniform4f(u.turn, cos(angle), sin(angle), px, py); gl.uniform4f(u.cell, 0, 0, 1, 1); gl.uniform1f(u.seen_, seen_); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const cover = x => { gl.useProgram(x.p); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(x.p, 'p'), 2, gl.FLOAT, false, 0, 0); };
  const scene = {
    chip, get level() { return level; }, get layout() { return LAYOUTS[name]; },
    setLevel(l) { if (l === level) return false; level = l; return true; },
    resize(w, h) { const q = LEVELS[level], k = fitPixels({ ...q, scale: max(q.scale, level < 3 ? 2 : 1), pixels: q.pixels * 1.15 }, w, h, devicePixelRatio || 1); canvas.width = W = max(1, round(w * k)); canvas.height = H = max(1, round(h * k)); const want = layoutFor(w / h); if (want !== name) { need(want); if (plates[want]) name = want; } },
    render(dt, act, { hot = 0, clock = act.clock } = {}) {
      if (lost) return; const want = layoutFor(W / H); if (want !== name && plates[want]) name = want; const L = LAYOUTS[name], P = plates[name], ratio = L.size[0] / L.size[1], c = cropOf(W, H, L.size, L.at), t = clock % 900, boxH = L.tall, boxW = boxH / ratio, sway = .006 * sin(clock * .31);
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); cover(room); const g = room.at; P.forEach((x, i) => bind(i, x)); ['a', 'b', 'c', 'z'].forEach((k, i) => gl.uniform1i(g[k], i)); gl.uniform4fv(g.crop, c); gl.uniform2fv(g.sunAt, L.sun); gl.uniform3f(g.glow, L.steam[0], L.steam[1], 0); for (const [k, x] of Object.entries({ t, sip: act.sip, sun: act.sun, rain: act.rain, gust: act.gust, ratio, form: act.form, fine: level < 3 ? 1 : .0 })) gl.uniform1f(g[k], x); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const spot = (x, y) => [(x - c[0]) / c[2] * W, (y - c[1]) / c[3] * H], unitW = W / c[2];
      gl.useProgram(card.p); gl.bindBuffer(gl.ARRAY_BUFFER, unit); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(card.p, 'p'), 2, gl.FLOAT, false, 0, 0); gl.uniform1i(u.a, 0); gl.uniform2f(u.view, W, H); gl.uniform1f(u.t, t); gl.uniform1f(u.sun, act.sun); gl.uniform1f(u.soft, -.4); gl.uniform1f(u.hot, 0); gl.uniform1f(u.run, act.run); gl.uniform1f(u.lean, 1); gl.uniform4fv(u.rim, CUP.rim);
      // water from the eave, drop by drop, slower and slower after the rain; then petals in the sun
      const [e0, e1, ey] = L.eave, tall = H / c[3]; for (let i = 0; i < 16; i++) { const every = (1.1 + 2.2 * rnd(i, 1)) * (1 + 3 * act.sun), s = fract(clock / every + rnd(i, 2)) * every, fall = s * s * .9; if (ey + fall > L.sill) continue; const [px, py] = spot(e0 + (e1 - e0) * rnd(i, 3), ey + fall), r = tall * .0034; draw(4, px, py, r, r * (1 + min(7, s * 11)), { seen_: .62 * (1 - .5 * act.sun) }); }
      if (act.sun > .3) for (let i = 0; i < 18; i++) { const k = fract(clock * (.035 + .02 * rnd(i, 5)) + rnd(i, 6)), turn = clock * (.8 + rnd(i, 7)) + i, [px, py] = spot(e0 + (e1 - e0) * (rnd(i, 8) * 1.2 - .1) + .06 * k + .012 * sin(turn), ey + .55 * k), s = tall * (.006 + .008 * rnd(i, 9)); draw(6, px, py, s * 1.3, s * (.35 + .65 * Math.abs(sin(turn * 1.3))), { angle: turn, seen_: smooth(.3, .7, act.sun) * smooth(0, .1, k) * smooth(1, .85, k) * .9 }); }
      // the cup, on the table or on its way to him
      const go = act.given, at = [mix(L.cup[0], L.his[0], go * .8), mix(L.cup[1], L.his[1] + .06, go * .75)], show = 1 - smooth(.45, .95, go), [cx, cy] = spot(...at), cw = unitW * L.wide * (1 - .18 * go), ch = cw / cupShape, surface = cy - ch * (CUP.foot - CUP.rim[1]) + ch * CUP.rim[3] * (1 - act.level) * .95, draft = .012 * sin(clock * 1.1);
      // the pot: on the table, lifted, leaning
      const k = act.carry, pw = unitW * L.pot, ph = pw / potShape, [rx, ry] = spot(...L.rest), ang = act.tilt * TILT, [mx, my] = [POT.mouth[0] - POT.grip[0], POT.mouth[1] - POT.grip[1]], mouth = [(mx * pw) * cos(ang) - (my * ph) * sin(ang), (mx * pw) * sin(ang) + (my * ph) * cos(ang)], held = [cx - cw * .30 - mouth[0], cy - ch * .9 - tall * .115 - mouth[1]], lift = smooth(0, 1, k), px = mix(rx, held[0], lift), py = mix(ry, held[1], lift) - Math.sin(lift * Math.PI) * tall * .03 + tall * .0016 * sin(clock * 1.7) * lift;
      if (show > .01) draw(5, cx - cw * .06, cy - ch * .03, cw * .95, cw * .26, { seen_: .62 * show * (1 - go) }); const ground = ry + ph * (1 - POT.grip[1]) - ph * .05; draw(5, px - pw * .02, ground, pw * (1.0 + .15 * lift), pw * .22, { seen_: .66 * (1 - .72 * lift) });
      if (show > .01) { bind(0, cup); gl.uniform1f(u.level, act.level / .7 * .86); gl.uniform1f(u.stir, act.stir); gl.uniform1f(u.hot, hot); draw(1, cx, cy, cw, ch, { py: CUP.foot, seen_: show }); gl.uniform1f(u.hot, 0); }
      bind(0, pot); gl.uniform1f(u.hot, hot * .8); draw(0, px, py, pw, ph, { px: POT.grip[0], py: POT.grip[1], angle: ang }); gl.uniform1f(u.hot, 0);
      if (act.run > .01) { const fx = px + mouth[0], fy = py + mouth[1], dx = cx - cw * .02 - fx, high = surface - fy; gl.uniform1f(u.lean, 1); draw(3, fx - dx * .07 / .86 * 0 , fy, dx / .86, high, { px: 0, py: 0, seen_: min(1, act.run * 1.3) }); draw(2, cx, surface, cw * 1.5, cw * .8, { seen_: .28 * act.run }); }
      // steam over the cup on the table, or over the one he holds
      cover(steam); const s = steam.at; bind(0, memories); gl.uniform1i(s.s, 0); gl.uniform4fv(s.crop, c); gl.uniform4f(s.box, L.steam[0] + sway / ratio, L.steam[1] + .004 * sin(clock * .5), boxW, boxH); const from = act.sip > .5 ? L.his : [at[0], at[1] - L.wide * ratio * .62]; gl.uniform2f(s.cupAt, from[0] + draft * .1, from[1]);
      for (const [kk, x] of Object.entries({ t, form: act.form, warm: act.warm * (act.sip > .5 ? smooth(.5, 1, act.sip) : 1 - smooth(0, .5, act.sip)), which: act.memory, ratio, sun: act.sun, drawn: act.sip, thick: .9 + .2 * act.gust })) gl.uniform1f(s[kk], x); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
  return scene;
}
