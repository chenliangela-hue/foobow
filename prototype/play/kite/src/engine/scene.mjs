// Two painted lights, a stone and thin paper. Plain WebGL 1; the numbers that move them live in act.mjs.
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { LAYOUTS, TEARS, PAPERS, SHAPE, layoutFor, cropOf, kitePoint } from '../place.mjs';
const NOISE = `float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }`;
const FULL_V = 'attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }';
const SKY_F = `precision highp float; varying vec2 v; uniform sampler2D a, b, c, z; uniform vec4 crop; uniform vec2 sun; uniform float t, sink, sky, wind, fine, ratio, moving;
${NOISE}
void main(){
  vec2 q = crop.xy + v * crop.zw, w = q; vec3 mask = texture2D(z, q).rgb;
  // The masks stay put. Both ends of a displaced sample must be well inside one region, or it stays painted.
  if (moving > .0 && mask.r > .96) {
    float far = n(vec2(q.x * 6. * ratio - t * .018, q.y * 22. + t * .012)) - .5;
    float near = fine > .5 ? n(vec2(q.x * 13. * ratio + t * .025, q.y * 38. - t * .020)) - .5 : .0;
    vec2 d = vec2(far * .009 + near * .003, far * .0018 + near * .0012) * moving;
    float safe = smoothstep(.96, 1., mask.r) * smoothstep(.96, 1., texture2D(z, q + d * 2.).r); w += d * safe;
  }
  if (moving > .0 && mask.b > .96) {
    vec2 d = vec2(.0018 * sin(t * 1.4 + q.x * 31. + q.y * 17.) * (.3 + wind), .0005 * sin(t + q.x * 19.)) * moving;
    w += d * smoothstep(.96, 1., texture2D(z, q + d * 2.).b) * smoothstep(.96, 1., mask.b);
  }
  vec3 day = texture2D(a, w).rgb, dusk = texture2D(b, w).rgb;
  // A fixed spatial front: when sink grows, every pixel can only become more evening.
  float distance = length((q - sun) * vec2(ratio, 1.)), evening = smoothstep(.0, .22, sink * 2.3 - distance * 1.05);
  vec3 colour = mix(day, dusk, evening);
  if (mask.g > .96) {
    float open = smoothstep(.96, 1., mask.g);
    colour += vec3(1., .73, .40) * exp(-distance * 8.) * (.018 + .009 * sin(t * .63) * moving) * (1. - evening) * open;
    if (fine > .5 && moving > .0) {
      float cloud = n(vec2(q.x * 4. * ratio - t * .006, q.y * 51. + n(q * 3.) * 2.));
      colour = mix(colour, mix(vec3(.99, .93, .82), vec3(.89, .63, .63), evening), smoothstep(.72, .91, cloud) * .055 * open);
    }
  }
  gl_FragColor = vec4(mix(texture2D(c, q).rgb, colour, sky), 1.);
}`;
const CARD_V = `attribute vec2 p; uniform vec4 box, turn, cell, parent; uniform vec2 view; uniform float bend, wing, t; varying vec2 v, w;
void main(){
  vec2 q = (p - .5) * box.zw; float x = abs(parent.x + p.x * parent.z - .5) * 2.;
  q.y += sin(t * 1.6 + x * 1.5) * x * x * bend * wing * .018;
  q = vec2(q.x * turn.x - q.y * turn.y, q.x * turn.y + q.y * turn.x); vec2 s = (box.xy + q) / view;
  w = p; v = cell.xy + p * cell.zw; gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.);
}`;
const CARD_F = `precision highp float; varying vec2 v, w; uniform sampler2D a; uniform vec4 cell; uniform float seen_, t, sink, light, hot, laid, nearSun, next, moving; uniform int kind;
void main(){
  if (kind == 3) { vec2 d = w * 2. - 1.; float glow = pow(max(.0, 1. - length(d)), 2.5); gl_FragColor = vec4(vec3(1., .62, .24) * glow * seen_, .0); return; }
  if (kind == 4) { vec2 d = w * 2. - 1.; float edge = 1. - smoothstep(.70, 1., length(d * vec2(1., 1.35 + .20 * d.x))); gl_FragColor = vec4(vec3(1., .86, .77), 1.) * edge * seen_; return; }
  vec4 colour = texture2D(a, v);
  if (kind == 1) {
    float alpha = colour.a * .35 + texture2D(a, clamp(v + cell.zw * vec2(.014, .009), cell.xy, cell.xy + cell.zw)).a * .325 + texture2D(a, clamp(v - cell.zw * vec2(.014, .009), cell.xy, cell.xy + cell.zw)).a * .325;
    gl_FragColor = vec4(vec3(.10, .055, .025), 1.) * alpha * seen_; return;
  }
  if (kind == 0) {
    // Warm light passes through the fibres. The bamboo remains a dark, delicate cross.
    float spine = 1. - smoothstep(.002, .005, abs(w.x - .50)), spar = 1. - smoothstep(.002, .005, abs(w.y - (.275 + .055 * pow(abs(w.x - .5) * 2., 2.))));
    vec3 paper = colour.rgb * mix(vec3(1., .94, .82), vec3(.46, .42, .54), sink);
    paper += colour.rgb * vec3(.95, .50, .14) * nearSun * (1. - sink * .55); paper += vec3(.30, .11, .03) * sink * smoothstep(.2, 1., w.x) * colour.a;
    paper *= 1. - max(spine, spar * .8) * .30;
    if (next < 2.5 && moving > .0) {
      vec2 tear = next < .5 ? vec2(.192, .356) : next < 1.5 ? vec2(.810, .356) : vec2(.504, .588);
      float around = texture2D(a, v + vec2(.004, .0)).a + texture2D(a, v - vec2(.004, .0)).a + texture2D(a, v + vec2(.0, .004)).a + texture2D(a, v - vec2(.0, .004)).a;
      float torn = clamp(around * .25 - colour.a, .0, 1.) * (1. - smoothstep(.065, .09, length(w - tear)));
      paper += vec3(1., .65, .24) * torn * (.45 + .15 * sin(t * 1.2));
    }
    gl_FragColor = vec4(paper, colour.a) * seen_; return;
  }
  // Four nearby alpha samples pick out the scalloped edge; no rectangular glow around an atlas cell.
  vec2 d = cell.zw * .012, lo = cell.xy + cell.zw * .001, hi = cell.xy + cell.zw * .999;
  float around = texture2D(a, clamp(v + vec2(d.x, .0), lo, hi)).a + texture2D(a, clamp(v - vec2(d.x, .0), lo, hi)).a + texture2D(a, clamp(v + vec2(.0, d.y), lo, hi)).a + texture2D(a, clamp(v - vec2(.0, d.y), lo, hi)).a;
  float edge = clamp(abs(colour.a - around * .25) * 3., .0, 1.);
  float angle = (atan(w.y - .5, w.x - .5) + 3.141593) / 6.283186, along = max(.0, 1. - abs(angle - laid) * 14.);
  float seam = edge * (hot * (.5 + .25 * sin(t * 1.2)) + light * along * 2.);
  vec3 paper = colour.rgb * mix(vec3(1., .96, .87), vec3(.85, .62, .40), sink);
  paper += colour.rgb * vec3(1.9, .86, .24) * (nearSun * .80 + sink * .95) * step(.999, laid);
  gl_FragColor = vec4(paper + vec3(1., .68, .28) * seam, colour.a) * seen_;
}`;
const THREAD_V = 'attribute vec4 p; varying vec2 v; void main(){ v = p.zw; gl_Position = vec4(p.xy, 0., 1.); }';
const THREAD_F = `precision highp float; varying vec2 v; uniform vec3 tint; uniform float t, seen_, silk;
void main(){
  float edge = 1. - smoothstep(.63, 1., abs(v.x)), fold = .63 + .25 * sin(v.y * 19. - t * 1.2 + v.x * 2.);
  float sun = pow(max(.0, 1. - abs(v.y - fract(t * .09)) * 8.), 3.);
  vec3 colour = tint * mix(1., fold, silk) + vec3(1., .82, .48) * (sun * .65 + silk * pow(max(.0, 1. - abs(v.x + .3) * 2.), 3.) * .25);
  gl_FragColor = vec4(colour, 1.) * edge * seen_;
}`;
const MIST_F = `precision highp float; varying vec2 v; uniform float t, mist, ratio, fine; ${NOISE}
void main(){
  float a = n(vec2(v.x * 3. * ratio - t * .08, v.y * 5. + t * .04)), b = fine > .5 ? n(vec2(v.x * 7. * ratio + t * .06, v.y * 9.)) : .5;
  float alpha = mist * (.78 + .14 * a + .06 * b); vec3 colour = mix(vec3(.82, .82, .77), vec3(.99, .91, .75), a);
  gl_FragColor = vec4(colour, 1.) * alpha;
}`;
const { max, min, round, sin, cos, hypot } = Math, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), fract = x => x - Math.floor(x), rnd = i => fract(sin(i * 127.1 + 14.7) * 43758.5453);
// A soft curve through the points of the silk (Catmull-Rom), four pieces to each.
const smooth = p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[max(0, i - 1)], b = p[i], c = p[i + 1], d = p[min(p.length - 1, i + 2)]; for (let j = 0; j < 4; j++) { const u = j / 4, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); o.push({ x: f('x'), y: f('y') }); } } o.push(p[p.length - 1]); return o; };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('kite picture unavailable')); i.src = src; });

export async function createScene(canvas, { pickLevel = () => 1, onLost = () => {}, checks = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: checks }); if (!gl) throw new Error('no WebGL');
  const info = gl.getExtension('WEBGL_debug_renderer_info'), chip = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  if (/swiftshader|llvmpipe|software|basic render/i.test(chip) && !checks) throw new Error('no graphics chip');
  let level = clamp(Math.round(pickLevel(chip)) || 0, 0, LEVELS.length - 1), lost = false, W = 1, H = 1, width = 1, height = 1, latest = null;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; onLost(); });
  const build = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return { p, at: new Proxy({}, { get: (c, n) => c[n] === undefined ? c[n] = gl.getUniformLocation(p, n) : c[n] }) }; };
  const beside = gl.getExtension('KHR_parallel_shader_compile'), sky = build(FULL_V, SKY_F), card = build(CARD_V, CARD_F), thread = build(THREAD_V, THREAD_F), mist = build(FULL_V, MIST_F), all = [sky, card, thread, mist];
  let name = layoutFor((canvas.clientWidth || innerWidth) / (canvas.clientHeight || innerHeight));
  const base = new URL('../../assets/', import.meta.url).href, views = n => Promise.all(['day', 'dusk', 'mend', 'open'].map(e => load(`${base}${n}-${e}.webp`)));
  // Attach rejection handlers immediately: a failed picture must not become an unhandled promise while shaders finish.
  const pictures = Promise.all([Promise.all(['kite', 'papers'].map(n => load(`${base}${n}.webp`))), views(name)]); pictures.catch(() => {});
  for (let i = 0; !lost && beside && i < 200 && !all.every(x => gl.getProgramParameter(x.p, beside.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 30));
  if (lost) throw new Error('graphics context lost');
  for (const x of all) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw new Error('kite shader ' + gl.getAttachedShaders(x.p).map(s => gl.getShaderInfoLog(s)).join(' '));
  const full = gl.createBuffer(), unit = gl.createBuffer(), mesh = gl.createBuffer(), line = gl.createBuffer();
  const buffer = (b, data) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); };
  buffer(full, [-1, -1, 3, -1, -1, 3]); buffer(unit, [0, 0, 1, 0, 0, 1, 1, 1]);
  const grid = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) grid.push((x + dx) / 24, (y + dy) / 16); buffer(mesh, grid);
  const two = n => (n & (n - 1)) === 0, texture = (picture, clear) => {
    const x = gl.createTexture(), small = clear && two(picture.width) && two(picture.height); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const f = clear ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, picture);
    if (small) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return x;
  };
  const [[kitePic, paperPic], first] = await pictures; if (lost) throw new Error('graphics context lost');
  const kite = texture(kitePic, true), papers = texture(paperPic, true), plates = {}, put = (n, p) => { plates[n] = p.map(i => texture(i, false)); }; put(name, first);
  // No second layout is fetched until the window changes shape. A failed fetch keeps the current painting and can retry.
  const need = n => { if (plates[n] === undefined) { plates[n] = null; views(n).then(p => { if (!lost) { put(n, p); const view = current(); if (latest) latest.view = view; } }).catch(() => { delete plates[n]; }); } };
  const bind = (i, x) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); };
  const use = (program, b, count = 2) => { gl.useProgram(program.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, count, gl.FLOAT, false, 0, 0); };
  const current = () => { const want = layoutFor(width / height); if (want !== name && plates[want]) name = want; return { layout: LAYOUTS[name], crop: cropOf(width, height, LAYOUTS[name].size, LAYOUTS[name].at) }; };
  const scene = {
    chip, get level() { return level; }, get layout() { return LAYOUTS[name]; },
    setLevel(l) { l = clamp(Math.round(l) || 0, 0, LEVELS.length - 1); if (l === level) return false; level = l; return true; },
    resize(w, h) {
      width = max(1, w); height = max(1, h); const q = LEVELS[level], k = fitPixels(q, width, height, globalThis.devicePixelRatio || 1);
      canvas.width = W = max(1, round(width * k)); canvas.height = H = max(1, round(height * k)); const want = layoutFor(width / height); if (want !== name) need(want);
      const view = current(); if (latest) latest.view = view; return view;
    },
    near(x, y) {
      if (!latest || lost || !['arrive', 'mend'].includes(latest._phase)) return { paper: false, tear: false };
      const i = latest._mended; if (i >= 3) return { paper: false, tear: false };
      const { layout: L, crop: c } = current(), rect = canvas.getBoundingClientRect(), sx = rect.width / c[2], sy = rect.height / c[3], point = (x, y) => [rect.left + (x - c[0]) * sx, rect.top + (y - c[1]) * sy];
      const loose = point(...L.papers[i]), tear = point(...kitePoint(L, latest.kite, TEARS[i].at)), size = L.paper * sx, laid = latest.kite.scale * TEARS[i].wide * sx;
      const hit = (p, r) => hypot(x - p[0], y - p[1]) <= max(22, r);
      return { paper: hit(loose, size * .65), tear: hit(tear, max(44, laid * 1.6)) };
    },
    render(dt, act, { hot = 0 } = {}) {
      if (lost) return; latest = act; const view = current(); act.view = view;
      const { layout: L, crop: c } = view, P = plates[name], ratio = L.size[0] / L.size[1], t = act.clock % 900, moving = act._still ? 0 : 1, k = act.kite, scale = W / c[2];
      const spot = (x, y) => [(x - c[0]) / c[2] * W, (y - c[1]) / c[3] * H];
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); use(sky, full); const g = sky.at;
      P.forEach((x, i) => bind(i, x)); ['a', 'b', 'c', 'z'].forEach((key, i) => gl.uniform1i(g[key], i)); gl.uniform4fv(g.crop, c); gl.uniform2fv(g.sun, L.sun);
      for (const [key, x] of Object.entries({ t, sink: act.sink, sky: act.sky, wind: act.wind, fine: level < 3 ? 1 : 0, ratio, moving })) gl.uniform1f(g[key], x); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const u = card.at, cards = () => { use(card, unit); gl.uniform1i(u.a, 0); gl.uniform2f(u.view, W, H); gl.uniform1f(u.t, t); gl.uniform1f(u.sink, act.sink); gl.uniform1f(u.next, act._mended); gl.uniform1f(u.moving, moving); };
      const draw = (kind, x, y, w, h, { angle = 0, cell = [0, 0, 1, 1], parent = [.5, .5, 0, 0], seen = 1, light = 0, hot = 0, laid = 0, nearSun = 0, bend = 0, wing = 0, grid = false } = {}) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, grid ? mesh : unit); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform1i(u.kind, kind); gl.uniform4f(u.box, x, y, w, h); gl.uniform4f(u.turn, cos(angle), sin(angle), 0, 0); gl.uniform4fv(u.cell, cell); gl.uniform4fv(u.parent, parent);
        for (const [key, value] of Object.entries({ seen_: seen, light, hot, laid, nearSun, bend, wing })) gl.uniform1f(u[key], value);
        gl.drawArrays(grid ? gl.TRIANGLES : gl.TRIANGLE_STRIP, 0, grid ? gridCount : 4);
      };
      const gridCount = grid.length / 2;
      // The string and silk are narrow strips, not driver-dependent wide GL lines.
      const ribbon = (points, width, tint, silk, seen) => {
        if (points.length < 2 || seen <= 0) return; if (silk) points = smooth(points); const data = [];
        for (let i = 0; i < points.length; i++) {
          const [x, y] = spot(points[i].x, points[i].y), before = points[max(0, i - 1)], after = points[min(points.length - 1, i + 1)], [ax, ay] = spot(before.x, before.y), [bx, by] = spot(after.x, after.y), dx = bx - ax, dy = by - ay, length = hypot(dx, dy) || 1, along = i / (points.length - 1);
          const half = width * .5 * (silk ? (1 - along * .45) * (.34 + .66 * Math.abs(cos(along * 9. - t * 1.3))) : 1);
          for (const side of [-1, 1]) data.push((x - dy / length * half * side) / W * 2 - 1, 1 - (y + dx / length * half * side) / H * 2, side, along);
        }
        use(thread, line, 4); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW); gl.uniform3fv(thread.at.tint, tint); gl.uniform1f(thread.at.t, t); gl.uniform1f(thread.at.seen_, seen); gl.uniform1f(thread.at.silk, silk); gl.drawArrays(gl.TRIANGLE_STRIP, 0, points.length * 2);
      };
      const up = act.lift > 0 ? 1 : 0, here = up || 1 - clamp((act.away - .42) / .2), flight = act.sky * up, nearSun = (.22 + .78 * Math.exp(-hypot((k.x - L.sun[0]) * ratio, k.y - L.sun[1]) * 3.2)) * flight, [kx, ky] = spot(k.x, k.y), kw = k.scale * scale, kh = kw / SHAPE;
      ribbon(act.string.points, max(.7, W / width * 1.05), [.65, .52, .34], 0, flight * .88);
      for (let j = 0; j < act.tails.length; j++) ribbon(act.tails[j].points, L.flying * scale * .078, j ? [.93, .66, .28] : [.78, .17, .12], 1, flight * .94);
      cards(); bind(0, kite);
      if (act.lift < .48 && here > 0) draw(1, kx + kw * .018, ky + kh * (.018 + act.lift * .4), kw * 1.02, kh * 1.02, { seen: .28 * (1 - act.lift * 2) * here, angle: k.angle });
      // The halo is small and warm. Only the mended windows shine at evening.
      for (let i = 0; i < 3; i++) if (act.papers[i].laid === 1 && flight > 0) { const [x, y] = spot(...kitePoint(L, k, TEARS[i].at)); draw(3, x, y, kw * .78, kw * .78, { seen: (nearSun * .55 + act.sink * .75) * act.glow }); }
      bind(0, kite); if (here > 0) draw(0, kx, ky, kw, kh, { seen: here, angle: k.angle, nearSun, bend: act.bend, wing: kw, parent: [0, 0, 1, 1], grid: true });
      bind(0, papers);
      for (let i = 0; i < 3 && here > 0; i++) {
        const p = act.papers[i], [x, y] = spot(p.x, p.y), laid = i < act._mended, w = (laid ? k.scale * TEARS[i].wide : L.paper * (1 + p.lift * .16)) * scale, angle = laid ? k.angle + p.tilt : p.tilt;
        if (!laid || p.laid < 1) draw(1, x + w * .035, y + w * (.035 + p.lift * .22), w * 1.06, w * 1.06, { cell: PAPERS[i], seen: (.25 - p.lift * .10) * here, angle });
        draw(2, x, y, w, w, { seen: here, cell: PAPERS[i], angle, light: p.light, hot: moving * (i === act._mended ? .5 + hot * .5 : act._mended === 3 ? .18 : 0), laid: p.laid, nearSun: laid ? nearSun : 0, bend: laid ? act.bend : 0, wing: kw, parent: laid ? [TEARS[i].at[0] - .0825, TEARS[i].at[1] - .0825, .165, .165] : [.5, .5, 0, 0] });
        if (p.light > 0 && laid && moving) for (let j = 0; j < (level < 3 ? 7 : 3); j++) { const life = p.laid, a = j * 2.4; draw(3, x + cos(a) * w * (.3 + life * .35), y + sin(a) * w * .25 - life * w * .65, w * .06, w * .06, { seen: p.light * .5 }); }
        if (i === act._mended && !laid && moving) { const [x, y] = spot(...kitePoint(L, k, TEARS[i].at)); draw(2, x, y, kw * .165, kw * .165, { cell: PAPERS[i], seen: (.07 + .025 * sin(t * 1.2)) * here, hot: 1, angle: k.angle }); }
      }
      // Tiny drifting blossom petals, and a few distant strokes of wings. No extra full-screen layer.
      if (act.sky > 0 && moving) {
        for (let i = 0; i < (level < 3 ? 13 : 5); i++) { const life = fract(t * (.018 + rnd(i) * .014) + rnd(i + 20)), x = .01 + life * .90 + sin(t * .5 + i) * .012, y = .40 + rnd(i + 40) * .32 + life * .14, [px, py] = spot(x, y), s = scale * (.003 + rnd(i + 60) * .003); draw(4, px, py, s * 1.4, s * (.35 + .65 * Math.abs(sin(t * .7 + i))), { angle: t * .35 + i, seen: act.sky * .65 * sin(life * Math.PI) }); }
        for (let i = 0; i < 3; i++) { const x = .40 + fract(t * .006 + i * .19) * .45, y = .26 + i * .036, beat = sin(t * 1.8 + i) * .0016; ribbon([{ x: x - .003, y: y + beat }, { x, y: y + .0015 }, { x: x + .003, y: y + beat }], max(.7, W / width * .75), [.26, .27, .30], 0, act.sky * .5); }
      }
      if (act.mist > .001) { use(mist, full); gl.uniform1f(mist.at.t, t); gl.uniform1f(mist.at.mist, act.mist); gl.uniform1f(mist.at.ratio, W / H); gl.uniform1f(mist.at.fine, level < 3 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    }
  };
  scene.resize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight); return scene;
}
