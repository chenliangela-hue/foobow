// The study opens onto a river. Plain WebGL 1; all movement belongs to act.mjs.
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { LAYOUTS, layoutFor, cropOf, riverOf, onRiver, paperSpot, cornerPath } from '../place.mjs';
import { paperPoint, rise } from '../act.mjs';
import { craneMesh, FLOATS, ELBOW, HINGE } from '../paper.mjs';
const { max, min, round, sin, cos, hypot, PI } = Math, clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const NOISE = `float h(vec2 p){ p = fract(p * vec2(123.34,456.21)); p += dot(p,p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i),h(i + vec2(1.,0.)),f.x),mix(h(i + vec2(0.,1.)),h(i + 1.),f.x),f.y); }`;
const FULL_V = 'attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x * .5 + .5,.5 - p.y * .5); gl_Position = vec4(p,0.,1.); }';
const SKY_F = `precision highp float; varying vec2 v; uniform sampler2D room, night, dawn, river;
uniform vec4 crop, ring, eye; uniform vec3 place; uniform vec2 moon, flame; uniform float desk, t, sink, through, ratio, water, moving, fine;
${NOISE}
void main(){
  vec2 q = crop.xy + v * crop.zw, k = vec2(1.,1. / ratio);
  // The room comes nearer and passes by. Behind its round window always lies the one river, so there is nothing to change over.
  vec2 r = ring.xy + (q - eye.xy) / eye.z;
  float glass = (1. - smoothstep(ring.z - .0012,ring.z + .0004,length((r - ring.xy) * k))) * (1. - smoothstep(desk - .0016,desk,r.y));
  glass = max(glass,smoothstep(.96,1.,through));
  vec3 colour = vec3(0.);
  if (glass > .001) {
    vec2 nq = (q - place.xy) / place.z; nq = 1. - abs(1. - abs(nq));
    vec3 rm = texture2D(river,nq).rgb; vec2 nw = nq;
    // Neither a displaced sample nor its filter footprint may cross a painted mask edge.
    if (moving > .5 && rm.r > .97) {
      float wave = sin(nq.y * 690. + sin(nq.x * 26. - t * .17) * 2. - t * .7), detail = fine > .5 ? sin(nq.y * 1300. + nq.x * 46. + t * 1.2) : 0.;
      vec2 d = vec2((wave + detail * .3) * .0019,sin(nq.x * 190. + t * .8) * .00045);
      nw += d * smoothstep(.97,1.,rm.r) * smoothstep(.97,1.,texture2D(river,nq + d * 3.).r);
    }
    vec3 dark = texture2D(night,nw).rgb, outside = dark; float morning = 0.;
    // A spatial front from the far bank. At any fixed pixel the morning can only grow.
    if (sink > 0.) { morning = smoothstep(.0,.20,sink * 1.6 - abs(nq.y - water) * 1.25); outside = mix(dark,texture2D(dawn,nw).rgb,morning); }
    if (moving > .5) {
      if (rm.r > .97) {
        float path = exp(-abs(nq.x - moon.x) * 20.), glitter = pow(max(0.,sin(nq.y * 840. + sin(nq.x * 58.) - t * .83)),14.);
        outside += vec3(.040,.046,.056) * glitter * path * (1. - morning * .65) * smoothstep(.97,1.,rm.r);
        if (fine > .5 && abs(nq.y - water) < .07) { float mist = n(vec2(nq.x * 8. - t * .012,nq.y * 60. + t * .022)); outside += vec3(.030,.036,.046) * mist * exp(-abs(nq.y - water) * 38.); }
      }
      if (rm.g > .97) {
        float far = length((nq - moon) * k), away = smoothstep(.09,.16,far);
        outside += vec3(.040,.046,.058) * exp(-max(0.,far - .05) * 9.) * (.55 + .12 * sin(t * .35)) * (1. - morning) * away;
        if (fine > .5) { float cloud = n(vec2(nq.x * 4. - t * .005,nq.y * 52. + n(nq * 5.) * 1.7)); outside += vec3(.028,.032,.043) * smoothstep(.67,.91,cloud) * away * (1. - morning); }
        float star = smoothstep(.55,.90,max(dark.r,max(dark.g,dark.b))); outside += vec3(.018,.021,.030) * star * away * sin(t * .47 + nq.x * 31.) * (1. - morning);
      }
    }
    // The one window: hard gold by night, a soft amber once they have come.
    outside += vec3(.20,.10,.02) * rm.b * (1. - sink) * (.8 + .2 * sin(t * .9) * moving) + vec3(.16,.062,.006) * rm.b * sink;
    colour = outside;
  }
  if (glass < .999) {
    vec3 inside = texture2D(room,clamp(r,0.,1.)).rgb; vec2 f = (r - flame) * k;
    float lamp = .86 + (.08 * sin(t * 7.1) + .05 * sin(t * 11.3) + .04 * sin(t * 3.3)) * moving;
    inside += vec3(.34,.16,.045) * exp(-dot(f,f) * 90.) * (lamp - .72) * 1.3;
    colour = mix(inside,colour,glass);
  }
  gl_FragColor = vec4(colour,1.);
}`;
const PAPER_V = `attribute vec4 p; attribute vec2 uv; attribute vec3 normal; varying vec2 v; varying vec3 norm; uniform vec4 desk; uniform float shadow;
void main(){ v = uv; norm = normal; gl_Position = p; if (shadow > .5) gl_Position.y = desk.z * p.w + (p.y - desk.y * p.w) * .20; }`;
const PAPER_F = `precision highp float; varying vec2 v; varying vec3 norm; uniform sampler2D front, back; uniform vec3 folds; uniform float seen_, shadow, hot, t, moving, rise_;
float h(vec2 p){ p = fract(p * vec2(123.34,456.21)); p += dot(p,p + 45.32); return fract(p.x * p.y); }
void main(){
  float edgeway = min(min(v.x,1. - v.x),min(v.y,1. - v.y));
  if (shadow > .5) { gl_FragColor = vec4(.010,.008,.012,1.) * smoothstep(.0,.22,edgeway + folds.x * .2) * seen_ * .62 * (1. - rise_); return; }
  vec3 N = normalize(norm); if (!gl_FrontFacing) N = -N;
  // The plain gold side lies up. Each fold brings the flowered side over it, as with real paper.
  vec3 colour = gl_FrontFacing ? texture2D(back,v).rgb * vec3(1.,.93,.80) : texture2D(front,v).rgb * vec3(1.02,.99,.95);
  // x right, y down, z to the eye: a warm lamp at the right, the moon behind and above.
  vec3 lampWay = normalize(vec3(.74,.06,.50)), moonWay = normalize(vec3(.22,-.66,-.62)), skyWay = normalize(vec3(-.35,-.55,.62));
  float lamp = max(0.,dot(N,lampWay)), sky = max(0.,dot(N,skyWay)), layers = 1. + folds.x + folds.y * 2., behind = max(0.,dot(-N,moonWay)) / layers;
  float across = (v.x - v.y) * .5 + .5; across = mix(across,1. - across * .5,folds.y * .6);
  float from = smoothstep(.0,1.,across); vec3 light = vec3(.13,.16,.25) + vec3(.25,.31,.46) * sky * (1.15 - from * .45) + vec3(1.02,.64,.31) * lamp * (.22 + .95 * from * from);
  vec3 shade = colour * light + colour * vec3(.30,.38,.56) * behind;
  // Fibres and a little gold leaf catch the lamp.
  float grain = h(floor(v * 420.)); shade *= .965 + .07 * h(floor(v * vec2(900.,70.))); shade += vec3(.55,.38,.14) * step(.9965,grain) * lamp * (.6 + .4 * sin(t * 1.3 + grain * 900.) * moving);
  float first = exp(-abs(v.x + v.y - 1.) * 90.) * folds.x, second = exp(-abs(v.x - v.y) * 90.) * folds.y;
  shade *= 1. + max(first,second) * .22;
  shade += vec3(.30,.24,.16) * (1. - smoothstep(.0,.006,edgeway)) * (.25 + lamp * .5);
  float tip = folds.y > .999 ? (1. - v.x + 1. - v.y) * .5 : folds.x > .999 ? (1. - v.x + v.y) * .5 : (v.x + v.y) * .5;
  shade += vec3(.62,.38,.12) * pow(max(0.,tip),9.) * hot * (.62 + .30 * sin(t * 1.8) * moving);
  gl_FragColor = vec4(shade,1.) * seen_;
}`;
// A crane: body, neck and tail stand as they are, the wings turn about their hinges, the outer half a little later.
// place: x, y, size, depth · turn: yaw, pitch, bank, wing · look: bend, light within, nearness, seen · form: open, mirror
const CRANE_V = `attribute vec4 pos, nor, uvs, fold, place, turn, look; attribute vec2 form; varying vec2 v; varying vec3 N, edge; varying vec4 L, tint; varying vec2 at;
uniform vec4 crop; uniform vec2 ta, tb, tc; uniform float ratio;
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s,p.x * s + p.y * c); }
void main(){
  vec3 p = pos.xyz, n = nor.xyz; float thin = 0.;
  if (pos.w >= 0.) {
    float side = pos.z, inner = min(pos.w,${ELBOW}), outer = pos.w - inner, a = turn.w, b = turn.w + look.x; thin = 1.;
    vec2 q = rot(vec2(inner,0.),a) + rot(vec2(outer,pos.y),b);
    p = vec3(pos.x,${HINGE[0]} + q.y,side * (${HINGE[1]} + q.x));
    vec2 m = rot(vec2(n.z * side,n.y),nor.w > .5 ? b : a); n = vec3(n.x,m.y,m.x * side);
  }
  p.xy = rot(p.xy,turn.y); n.xy = rot(n.xy,turn.y);
  p.zy = rot(p.zy,turn.z); n.zy = rot(n.zy,turn.z);
  p.xz = rot(p.xz,turn.x); n.xz = rot(n.xz,turn.x);
  p.zy = rot(p.zy,-.20); n.zy = rot(n.zy,-.20);
  float s = place.z * .62, near = 1. / (1. - p.z * .22);
  vec2 q = place.xy + vec2(p.x,-p.y * form.y * ratio) * s * near;
  float e = form.x >= 1. ? 1. : smoothstep(fold.w,fold.w + .70,form.x);
  q = mix(tb + uvs.z * (ta - tb) + uvs.w * (tc - tb),q,e); n = normalize(mix(vec3(0.,0.,1.),n,e));
  v = uvs.xy; N = n; edge = fold.xyz; at = q; L = look; tint = vec4(thin,e,form.y,place.z);
  vec2 c = (q - crop.xy) / crop.zw * 2. - 1.; gl_Position = vec4(c.x,-c.y,.9 - place.w * 1.5 - p.z * s * e * .55,1.);
}`;
const CRANE_F = `precision highp float; varying vec2 v; varying vec3 N, edge; varying vec4 L, tint; varying vec2 at;
uniform sampler2D paper, mask; uniform vec3 moon; uniform float ratio, outside, sink, t;
void main(){
  vec3 n = normalize(N); if (n.z < 0.) n = -n;
  vec3 colour = texture2D(paper,v).rgb; vec2 k = vec2(1.,1. / ratio), m = (moon.xy - at) * k; float away = length(m);
  // In the room: lamp at the right, moon behind. Outside each crane has the moon on its own side.
  vec3 key = normalize(mix(vec3(.25,.60,-.60),vec3(m.x,-m.y,-.10 - away * .35) / max(away,.02),outside)), lampWay = normalize(vec3(.80,.10,.46));
  float shine = max(0.,dot(n,key)), behind = max(0.,dot(-n,key)) * tint.x, up = n.y * .5 + .5, face = max(0.,dot(n,normalize(vec3(-.35,.45,.82))));
  vec3 night = vec3(.20,.24,.37) + vec3(.34,.37,.42) * up * up + vec3(.56,.46,.32) * face * L.z + vec3(1.16,1.0,.76) * shine + vec3(1.05,.74,.34) * behind;
  vec3 room = vec3(.14,.17,.26) + vec3(.22,.27,.40) * face + vec3(.92,.58,.28) * max(0.,dot(n,lampWay)) + vec3(.26,.31,.44) * behind;
  vec3 dawn = vec3(.56,.50,.58) + vec3(.44,.36,.34) * up + vec3(.24,.18,.12) * face + vec3(.30,.20,.10) * behind;
  vec3 lit = colour * mix(room,mix(night,dawn,sink),outside);
  // Thin paper before the moon: the folded body dark, the single wings like small lit screens.
  float disc = (1. - smoothstep(moon.z * .985,moon.z * 1.015,away)) * outside * (1. - sink * .75);
  vec3 before = colour * mix(vec3(.13,.13,.19) + vec3(.10,.08,.05) * face,vec3(.80,.52,.24) * (.50 + .75 * up),tint.x);
  lit = mix(lit,before,disc);
  lit = mix(lit,vec3(.36,.49,.78) * (.30 + .75 * dot(lit,vec3(.33))),(1. - L.z) * .50 * outside * (1. - disc) * (1. - sink * .6));
  lit += colour * vec3(1.0,.52,.15) * L.y * (.22 + .55 * tint.x * (1. - face * .4)) * mix(.5,1.,sink);
  // Fold lines, only where the crane is large enough to show them.
  float line = min(edge.x,min(edge.y,edge.z)); lit += vec3(.26,.22,.15) * (1. - smoothstep(.0,.030,line)) * smoothstep(.06,.14,tint.w) * (.4 + shine + face * .5) * tint.y;
  // The opening triangle: a seam of gold where it comes apart.
  float opening = tint.y * (1. - tint.y) * 4.; lit += vec3(.62,.36,.10) * opening * (.06 + .55 * (1. - smoothstep(.0,.025,line)));
  float alpha = L.w;
  if (tint.z < 0.) { alpha *= smoothstep(.9,1.,texture2D(mask,at).r) * (.62 + .38 * sin(at.y * 1500. + sin(at.x * 90.) + t * 1.3)); lit = mix(lit,vec3(.23,.33,.50),.35 * (1. - sink)); }
  gl_FragColor = vec4(lit,1.) * alpha;
}`;
const DUST_V = 'attribute vec2 p, uv; attribute vec4 tone; varying vec2 v; varying vec4 c; void main(){ v = uv; c = tone; gl_Position = vec4(p,0.,1.); }';
const DUST_F = 'precision mediump float; varying vec2 v; varying vec4 c; void main(){ float a = max(0.,1. - dot(v,v)); gl_FragColor = c * a * a; }';
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('crane picture unavailable')); i.src = src; });

export async function createScene(canvas, { pickLevel = () => 1, onLost = () => {}, checks = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: checks });
  if (!gl) throw new Error('no WebGL');
  const info = gl.getExtension('WEBGL_debug_renderer_info'), chip = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  if (/swiftshader|llvmpipe|software|basic render/i.test(chip) && !checks) throw new Error('no graphics chip');
  let level = clamp(round(pickLevel(chip)) || 0, 0, LEVELS.length - 1), lost = false, W = 1, H = 1, width = 1, height = 1, latest = null;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) return; lost = true; onLost(); });
  const build = (v, f, attributes) => {
    const p = gl.createProgram(); for (const [kind, source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]) { const s = gl.createShader(kind); gl.shaderSource(s,source); gl.compileShader(s); gl.attachShader(p,s); }
    attributes.forEach((n, i) => gl.bindAttribLocation(p,i,n)); gl.linkProgram(p);
    return { p, at: new Proxy({}, { get: (o, n) => o[n] === undefined ? o[n] = gl.getUniformLocation(p,n) : o[n] }) };
  };
  const parallel = gl.getExtension('KHR_parallel_shader_compile'), sky = build(FULL_V,SKY_F,['p']), paper = build(PAPER_V,PAPER_F,['p','uv','normal']), birds = build(CRANE_V,CRANE_F,['pos','nor','uvs','fold','place','turn','look','form']), dust = build(DUST_V,DUST_F,['p','uv','tone']), all = [sky,paper,birds,dust], many = gl.getExtension('ANGLE_instanced_arrays');
  let name = layoutFor((canvas.clientWidth || globalThis.innerWidth || 1440) / (canvas.clientHeight || globalThis.innerHeight || 900));
  const base = new URL('../../assets/',import.meta.url).href, views = n => Promise.all(['moon','night','dawn','river'].map(e => load(`${base}${n}-${e}.webp`)));
  const pictures = Promise.all([Promise.all(['front','back'].map(n => load(`${base}${n}.webp`))),views(name)]); pictures.catch(() => {});
  let ready = !parallel;
  for (let i = 0; !lost && !ready && i < 200; i++) { ready = all.every(x => gl.getProgramParameter(x.p,parallel.COMPLETION_STATUS_KHR)); if (!ready) await new Promise(r => setTimeout(r,30)); }
  if (lost) throw new Error('graphics context lost'); if (!ready) throw new Error('crane shaders unavailable');
  for (const x of all) if (!gl.getProgramParameter(x.p,gl.LINK_STATUS)) throw new Error('crane shader ' + gl.getAttachedShaders(x.p).map(s => gl.getShaderInfoLog(s)).join(' '));
  const full = gl.createBuffer(), mesh = gl.createBuffer(), indices = gl.createBuffer(), crane = gl.createBuffer(), flock = gl.createBuffer(), motes = gl.createBuffer(), model = craneMesh();
  gl.bindBuffer(gl.ARRAY_BUFFER,crane); gl.bufferData(gl.ARRAY_BUFFER,model,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,full); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  // Every little square has a middle point, so that both diagonals, the two creases, run along edges of the mesh.
  const GRID = 28, side = GRID + 1, spots = [], elements = [];
  for (let y = 0; y <= GRID; y++) for (let x = 0; x <= GRID; x++) spots.push([x / GRID,y / GRID]);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const i = y * side + x, m = spots.length; spots.push([(x + .5) / GRID,(y + .5) / GRID]); elements.push(i,i + 1,m,i + 1,i + side + 1,m,i + side + 1,i + side,m,i + side,i,m); }
  const vertices = new Float32Array(spots.length * 9);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(elements),gl.STATIC_DRAW);
  // WebGL 1 needs power-of-two storage for mipmaps. Resampling preserves the entire image and its UVs.
  const power = n => 2 ** Math.ceil(Math.log2(n)), texture = (picture, clear) => {
    const w = power(picture.width), h = power(picture.height); let source = picture;
    if (w !== picture.width || h !== picture.height) {
      source = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w,h) : globalThis.document?.createElement('canvas');
      if (!source) throw new Error('picture resampling unavailable'); source.width = w; source.height = h;
      const context = source.getContext('2d'); if (!context) throw new Error('picture resampling unavailable'); context.drawImage(picture,0,0,w,h);
    }
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,clear);
    for (const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); const format = clear ? gl.RGBA : gl.RGB;
    gl.texImage2D(gl.TEXTURE_2D,0,format,format,gl.UNSIGNED_BYTE,source); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); return x;
  };
  const [[frontPic,backPic],first] = await pictures; if (lost) throw new Error('graphics context lost');
  const front = texture(frontPic,false), back = texture(backPic,false), plates = {};
  const put = (n, p) => { const made = []; try { for (const i of p) made.push(texture(i,false)); plates[n] = made; } catch (error) { made.forEach(x => gl.deleteTexture(x)); throw error; } }; put(name,first);
  const current = () => { const want = layoutFor(width / height); if (plates[want]) name = want; const layout = LAYOUTS[name]; return { layout, crop: cropOf(width,height,layout.size,layout.at) }; };
  const need = n => { if (plates[n] === undefined) { plates[n] = null; views(n).then(p => { if (!lost) { put(n,p); const view = current(); if (latest) latest.view = view; } }).catch(() => { delete plates[n]; }); } };
  const bind = (i, x) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D,x); };
  const use = (p, b, fields) => { gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER,b); const stride = fields.reduce((s,x) => s + x,0) * 4; let offset = 0; for (let i = 0; i < 4; i++) { if (i < fields.length) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,fields[i],gl.FLOAT,false,stride,offset); offset += fields[i] * 4; } else gl.disableVertexAttribArray(i); } };
  // One row of numbers for each crane and each mirror image; the folded form itself never leaves the graphics chip.
  const ROW = 14, rows = new Float32Array(91 * 2 * ROW), FORM = [[4,0],[4,4],[4,8],[4,12]], EACH = [[4,0],[4,4],[4,8],[2,12]], specks = new Float32Array(200 * 6 * 8);
  function flyAll(count) {
    gl.useProgram(birds.p); gl.bindBuffer(gl.ARRAY_BUFFER,crane); FORM.forEach(([n,o],i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,n,gl.FLOAT,false,FLOATS * 4,o * 4); });
    if (many) {
      gl.bindBuffer(gl.ARRAY_BUFFER,flock); gl.bufferData(gl.ARRAY_BUFFER,rows.subarray(0,count * ROW),gl.DYNAMIC_DRAW);
      EACH.forEach(([n,o],i) => { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i,n,gl.FLOAT,false,ROW * 4,o * 4); many.vertexAttribDivisorANGLE(4 + i,1); });
      many.drawArraysInstancedANGLE(gl.TRIANGLES,0,model.length / FLOATS,count); EACH.forEach((_,i) => { many.vertexAttribDivisorANGLE(4 + i,0); gl.disableVertexAttribArray(4 + i); });
    } else for (let k = 0; k < count; k++) { EACH.forEach(([n,o],i) => { const a = rows.subarray(k * ROW + o,k * ROW + o + n); gl.disableVertexAttribArray(4 + i); n === 4 ? gl.vertexAttrib4f(4 + i,...a) : gl.vertexAttrib2f(4 + i,...a); }); gl.drawArrays(gl.TRIANGLES,0,model.length / FLOATS); }
  }
  const scene = {
    chip, get level() { return level; }, get layout() { return LAYOUTS[name]; },
    setLevel(l) { l = clamp(round(l) || 0,0,LEVELS.length - 1); if (l === level) return false; level = l; return true; },
    resize(w,h) {
      width = Number.isFinite(w) ? max(1,w) : 1; height = Number.isFinite(h) ? max(1,h) : 1; const k = fitPixels(LEVELS[level],width,height,globalThis.devicePixelRatio || 1);
      canvas.width = W = max(1,round(width * k)); canvas.height = H = max(1,round(height * k)); const want = layoutFor(width / height); if (!lost && want !== name) need(want);
      const view = current(); if (latest) latest.view = view; return view;
    },
    near(x,y) {
      if (lost || !latest || latest._phase !== 'fold' || latest._folded >= 3 || !Number.isFinite(x) || !Number.isFinite(y)) return { paper: false };
      const rect = canvas.getBoundingClientRect(), { layout: L, crop: c } = current(), s = latest.sheet, sx = rect.width / c[2], sy = rect.height / c[3];
      const points = [[0,0],[1,0],[0,1],[1,1],[.5,.5]].map(p => paperSpot(L,s,paperPoint(...p,s))).map(p => [rect.left + (p[0] - c[0]) * sx,rect.top + (p[1] - c[1]) * sy]);
      const xs = points.map(p => p[0]), ys = points.map(p => p[1]); return { paper: x >= min(...xs) - 22 && x <= max(...xs) + 22 && y >= min(...ys) - 22 && y <= max(...ys) + 22 };
    },
    pullAt(x,y) {
      if (lost || !latest || latest._phase !== 'fold' || latest._folded >= 3 || !Number.isFinite(x) || !Number.isFinite(y)) return 0;
      const rect = canvas.getBoundingClientRect(), { layout: L, crop: c } = current(), path = cornerPath(L,latest.sheet,latest._folded).map(p => [rect.left + (p[0] - c[0]) / c[2] * rect.width,rect.top + (p[1] - c[1]) / c[3] * rect.height]);
      const [a,b] = path, dx = b[0] - a[0], dy = b[1] - a[1]; return clamp(((x - a[0]) * dx + (y - a[1]) * dy) / max(1,dx * dx + dy * dy));
    },
    render(dt,a,{ hot = 0 } = {}) {
      if (lost) return; latest = a; const V = current(); a.view = V;
      const { layout: L, crop: c } = V, P = plates[name], ratio = L.size[0] / L.size[1], t = a.clock, moving = a._still ? 0 : 1;
      // Level changes bound the simulation too, so sound and the picture describe the same flock.
      const count = level >= 4 ? 28 : level >= 3 ? 50 : 90;
      if (a.birds.length > count) a.birds.length = count;
      gl.viewport(0,0,W,H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); use(sky,full,[2]);
      // Going out: the room grows past the eye, quicker and quicker; the river comes up to its full size behind it.
      const go = a.through, R = riverOf(L,go), zoom = Math.exp(go ** 1.35 * 1.75), eye = L.room.ring.map((n,i) => n + (c[i] + c[i + 2] * .5 - n) * go), moon = onRiver(L,go,L.moon), moonRadius = L.moonRadius * R.scale;
      P.forEach((p,i) => bind(i,p)); ['room','night','dawn','river'].forEach((key,i) => gl.uniform1i(sky.at[key],i));
      gl.uniform4fv(sky.at.crop,c); gl.uniform4f(sky.at.ring,...L.room.ring,L.room.radius,0); gl.uniform4f(sky.at.eye,...eye,zoom,0); gl.uniform3f(sky.at.place,...R.at,R.scale); gl.uniform2fv(sky.at.moon,L.moon); gl.uniform2fv(sky.at.flame,L.room.flame);
      for (const [key,x] of Object.entries({ t,sink:a.sink,through:go,desk:L.room.desk,ratio,water:L.water,moving,fine:level < 3 ? 1 : 0 })) gl.uniform1f(sky.at[key],x); gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      const open = clamp(a.sheet.fold3 * 1.02), folding = ['arrive','fold'].includes(a._phase), sheetSeen = folding ? 1 - rise(.02,.16,open) : 0;
      let n = 0;
      const speck = (x, y, w, tone, flat = 1) => { if (n > 199) return; [[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]].forEach(([u,v],i) => specks.set([((x + u * w - c[0]) / c[2]) * 2 - 1,1 - ((y + v * w * flat * ratio - c[1]) / c[3]) * 2,u,v,...tone],n * 48 + i * 8)); n++; };
      const shine = (from, to) => { if (to > from) { use(dust,motes,[2,2,4]); gl.bufferData(gl.ARRAY_BUFFER,specks.subarray(from * 48,to * 48),gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES,0,(to - from) * 6); } };
      if (sheetSeen > .001) {
        // Its soft shadow lies on the desk below it, drawn first.
        for (const w of [.62,.40]) speck(a.sheet.x,L.desk[1] + .012,a.sheet.size * w,[0,0,.008,.42 * a.sheet.rise * sheetSeen],.16); shine(0,n); n = 0;
        // The same developable surface tested by Node is the surface uploaded to the driver.
        spots.forEach(([u,v],k) => {
          const p = paperPoint(u,v,a.sheet), e = u > .5 ? -.0003 : .0003, g = v > .5 ? -.0003 : .0003, px = paperPoint(u + e,v,a.sheet), py = paperPoint(u,v + g,a.sheet);
          const dx = px.map((n,i) => (n - p[i]) / e), dy = py.map((n,i) => (n - p[i]) / g), normal = [dx[1] * dy[2] - dx[2] * dy[1],dx[2] * dy[0] - dx[0] * dy[2],dx[0] * dy[1] - dx[1] * dy[0]], length = hypot(...normal) || 1;
          const q = paperSpot(L,a.sheet,p), perspective = q[3];
          vertices.set([((q[0] - c[0]) / c[2] * 2 - 1) * perspective,(1 - (q[1] - c[1]) / c[3] * 2) * perspective,q[2] * .1,perspective,u,v,...normal.map(n => n / length)],k * 9);
        });
        use(paper,mesh,[4,2,3]); gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices); bind(0,front); bind(1,back); gl.uniform1i(paper.at.front,0); gl.uniform1i(paper.at.back,1);
        gl.uniform3f(paper.at.folds,a.sheet.fold1,a.sheet.fold2,a.sheet.fold3); gl.uniform1f(paper.at.seen_,sheetSeen); gl.uniform1f(paper.at.t,t); gl.uniform1f(paper.at.moving,moving); gl.uniform1f(paper.at.hot,moving * (.35 + clamp(hot) * .65));
        gl.uniform4f(paper.at.desk,0,1 - (a.sheet.y - c[1]) / c[3] * 2,1 - (L.desk[1] - c[1]) / c[3] * 2,0);
        gl.uniform1f(paper.at.rise_,a.sheet.rise); gl.uniform1f(paper.at.shadow,1); gl.drawElements(gl.TRIANGLES,elements.length,gl.UNSIGNED_SHORT,0);
        gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.frontFace(gl.CW); gl.uniform1f(paper.at.shadow,0); gl.drawElements(gl.TRIANGLES,elements.length,gl.UNSIGNED_SHORT,0); gl.frontFace(gl.CCW); gl.disable(gl.DEPTH_TEST);
      }
      const leadSeen = folding ? (a.sheet.fold3 > .001 ? 1 : 0) : 1, crowd = ['fly','settle','shore'].includes(a._phase) ? a.birds.filter(p => p.seen > .002).sort((x,y) => x.z - y.z) : [];
      let used = 0;
      const put3 = (p, y, seen, near, mirror) => {
        if (seen < .003) return; const o = used++ * ROW, up = (1 - clamp(p.wing,0,2)) * 1.12 + .06;
        rows[o] = p.x; rows[o + 1] = y; rows[o + 2] = p.size; rows[o + 3] = mirror < 0 ? 0 : p === a.crane ? 1 : .05 + (near + (clamp((p.y - L.water) * 5) - near) * p.rest) * .9; rows[o + 4] = p.yaw; rows[o + 5] = p.pitch; rows[o + 6] = p.lean; rows[o + 7] = up;
        rows[o + 8] = p.bend * (1 - p.rest); rows[o + 9] = p.light; rows[o + 10] = p === a.crane ? 1 : near; rows[o + 11] = seen; rows[o + 12] = p === a.crane && folding ? open : 1; rows[o + 13] = mirror;
      };
      const all = leadSeen ? [...crowd,a.crane] : crowd;
      // Mirror images: far and faint under those in the air, close and clear under those that rest on the water.
      if (go > .98) for (const p of all) { const swims = p.y > L.water && p.rest ? p.rest : 0, high = L.water + max(.012,L.water - p.y) * .48, close = p.y + p.size * .25 * ratio; put3(p,high + (close - high) * swims,(p === a.crane ? 1 : p.seen) * (.16 + swims * .26),p === a.crane ? 1 : p.z,-.8 - swims * .1); }
      for (const p of all) put3(p,p.y,p === a.crane ? 1 : p.seen,p === a.crane ? 1 : p.z,1);
      // Light: a soft glow round each resting crane, a little gold dust behind the first, motes in the moonlight of the room.
      const glow = (p, k) => speck(p.x,p.y,p.size * 1.25,[.95 * k,.55 * k,.20 * k,0]);
      if (folding || a._phase === 'wake') { const k = folding ? rise(.5,1,a.sheet.fold3) : 1 - rise(1.5,3,go * 7); if (k > .01) for (const w of [.36,.24]) speck(a.crane.x,L.stand[1] + ratio * a.sheet.size * .140,a.crane.size * w,[.0,.0,.01 * k,.46 * k],.30); }
      if (!folding && a._phase !== 'wake') for (const p of crowd) if (p.rest > .01) glow(p,p.rest * .075 * p.seen);
      if (go > .5) glow(a.crane,.13 + .10 * a.crane.rest);
      const under = n;
      if (moving) for (let i = 0, many_ = level < 3 ? 26 : 8; i < many_; i++) {
        const life = (t * (.05 + (i % 4) * .012) + i * .61803398875) % 1, b = a.crane, w = .0011 + (i % 3) * .0006, k = sin(life * PI);
        if (folding) speck(L.room.ring[0] + cos(i * 2.4) * .19 + sin(t * .12 + i) * .012,L.room.ring[1] + .05 + life * .34,w,[.30 * k,.34 * k,.44 * k,0]);
        else { const back = cos(b.yaw) > 0 ? -1 : 1; const g = k * (1 - a.sink * .8); speck(b.x + back * (life * .10 + .01) + cos(i * 2.4) * .018,b.y + life * .07 + sin(i * 3.7) * .020,w,[.85 * g,.56 * g,.20 * g,0]); }
      }
      shine(0,under);
      if (used) {
        gl.useProgram(birds.p); bind(0,front); bind(1,P[3]); gl.uniform1i(birds.at.paper,0); gl.uniform1i(birds.at.mask,1); gl.uniform4fv(birds.at.crop,c); gl.uniform3f(birds.at.moon,...moon,moonRadius);
        const triangle = [[Math.SQRT1_2,0,0],[0,0,0],[0,-Math.SQRT1_2,0]].map(p => paperSpot(L,a.sheet,p)); ['ta','tb','tc'].forEach((key,i) => gl.uniform2f(birds.at[key],triangle[i][0],triangle[i][1]));
        for (const [key,x] of Object.entries({ ratio,outside:folding ? 0 : rise(.10,.75,go),sink:a.sink,t })) gl.uniform1f(birds.at[key],x);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); flyAll(used); gl.disable(gl.DEPTH_TEST);
      }
      shine(under,n);
    }
  };
  scene.resize(canvas.clientWidth || globalThis.innerWidth || 1440,canvas.clientHeight || globalThis.innerHeight || 900); return scene;
}
