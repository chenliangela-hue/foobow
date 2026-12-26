// The koi. A lofted body with measured proportions, a painted and embossed skin baked once on the GPU,
// ray-finned membranes, and one spine that bends everything together.
//
// Local space: the head looks along +X, up is +Y, one unit is one fish length.
import * as T from '../../vendor/three.js';
import { U, COMMON, NOISE, GRAIN, AQUA, VERT_WORLD, CLIP } from './glsl.mjs';
import { pass, once } from './forge.mjs';

const NOSE = .47, LENGTH = .80;                      // nose position, snout to tail root
//            u     top    bottom width
const PROFILE = [
  [0.000, .000, .000, .000], [0.006, .0145, .0125, .0170], [0.020, .0265, .0225, .0310], [0.050, .0430, .0370, .0475],
  [0.095, .0610, .0540, .0605], [0.150, .0780, .0700, .0700], [0.220, .0940, .0850, .0790], [0.300, .1050, .0950, .0850],
  [0.400, .1090, .0970, .0855], [0.500, .1030, .0900, .0790], [0.600, .0900, .0770, .0670], [0.700, .0730, .0610, .0520],
  [0.800, .0560, .0470, .0370], [0.900, .0440, .0390, .0250], [1.000, .0400, .0370, .0170]
];
function profile(u) {
  const w = Math.sqrt(Math.max(0, Math.min(1, u))), P = PROFILE, n = P.length;
  let i = 0; while (i < n - 2 && w > Math.sqrt(P[i + 1][0])) i++;
  const x0 = Math.sqrt(P[i][0]), x1 = Math.sqrt(P[i + 1][0]), t = (w - x0) / (x1 - x0);
  return [1, 2, 3].map(c => {
    const d = j => (P[j + 1][c] - P[j][c]) / (Math.sqrt(P[j + 1][0]) - Math.sqrt(P[j][0]));
    const m = j => j === 0 ? d(0) : j === n - 1 ? d(n - 2) : d(j - 1) * d(j) <= 0 ? 0 : 2 * d(j - 1) * d(j) / (d(j - 1) + d(j));
    const h = x1 - x0, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P[i][c] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * P[i + 1][c] + (t3 - t2) * h * m(i + 1);
  });
}
const pow = (x, e) => Math.sign(x) * Math.abs(x) ** e;
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

// Angle 0 is the back, ±π the belly.
export function surface(u, a) {
  const [top, bottom, width] = profile(u), c = Math.cos(a), s = Math.sin(a);
  const e = 2 / (2.12 + .38 * bump(u, .10, .10));
  let y = c > 0 ? pow(c, e) * top : pow(c, e) * bottom, z = pow(s, e) * width;
  y += -.012 * (1 - Math.min(1, u / .28)) ** 2;                            // the mouth sits low
  const side = Math.abs(a);
  const cheek = bump(u, .175, .055) * bump(side, 1.75, .75) * .0055;       // gill covers
  const brow = bump(u, .105, .030) * bump(side, 1.05, .30) * .0040;        // over the eyes
  const crown = bump(u, .07, .05) * bump(side, 0, .55) * -.0030;           // slight dish behind the nose
  const lip = bump(u, .012, .012) * bump(side, 1.9, .9) * .0035;
  const out = cheek + brow + crown + lip, len = Math.hypot(y, z) || 1;
  y += y / len * out; z += z / len * out;
  return [NOSE - LENGTH * u, y, z];
}

function geometry(data) {
  const g = new T.BufferGeometry();
  for (const [name, size, array] of data.attributes) g.setAttribute(name, new T.BufferAttribute(new Float32Array(array), size));
  g.setIndex(data.index);
  return g;
}
function bodyGeometry(rings, around) {
  const p = [], n = [], uv = [], index = [], e = 1e-3;
  for (let i = 0; i <= rings; i++) {
    const u = (i / rings) ** 1.45;
    for (let j = 0; j <= around; j++) {
      const a = (j / around - .5) * 2 * Math.PI, q = surface(u, a);
      const u0 = Math.max(.0008, u - e), u1 = Math.min(1, u0 + 2 * e);
      const A = surface(u0, a), B = surface(u1, a), C = surface(Math.max(.0008, u), a - e * 6), D = surface(Math.max(.0008, u), a + e * 6);
      const du = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], da = [D[0] - C[0], D[1] - C[1], D[2] - C[2]];
      let m = [da[1] * du[2] - da[2] * du[1], da[2] * du[0] - da[0] * du[2], da[0] * du[1] - da[1] * du[0]];
      let len = Math.hypot(...m) || 1; m = m.map(v => v / len);
      if (m[1] * q[1] + m[2] * q[2] + (u < .01 ? m[0] * .02 : 0) < 0) m = m.map(v => -v);
      if (i === 0) m = [1, 0, 0];
      p.push(...q); n.push(...m); uv.push(u, j / around);
    }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) {
    const a = i * (around + 1) + j, b = a + around + 1;
    index.push(a, a + 1, b, b, a + 1, b + 1);
  }
  return geometry({ attributes: [['position', 3, p], ['normal', 3, n], ['uv', 2, uv]], index });
}

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// Every fin is the same idea: a root line on the body, a direction and a length for each ray.
function finGeometry(fins) {
  const p = [], n = [], uv = [], hinge = [], kind = [], index = [];
  for (const f of fins) {
    const R = f.along ?? 12, S = f.across ?? 18, base = p.length / 3, grid = [];
    for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) {
      const r = i / R, s = j / S; grid.push(f.at(r, s));
    }
    const at = (i, j) => grid[Math.min(R, Math.max(0, i)) * (S + 1) + Math.min(S, Math.max(0, j))];
    for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) {
      const a = add(at(i + 1, j), at(i - 1, j), -1), b = add(at(i, j + 1), at(i, j - 1), -1);
      p.push(...at(i, j)); n.push(...unit([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]));
      uv.push(i / R, j / S); hinge.push(...f.hinge); kind.push(f.kind, f.rays, f.side ?? 0, f.dense ?? 1);
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = base + i * (S + 1) + j, b = a + S + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  return geometry({ attributes: [['position', 3, p], ['normal', 3, n], ['uv', 2, uv], ['aHinge', 3, hinge], ['aKind', 4, kind]], index });
}
function fins(detail) {
  const list = [], D = Math.PI / 180, q = n => Math.max(4, Math.round(n * detail));
  // Tail: two soft lobes, long trailing tips.
  list.push({
    kind: 1, rays: 26, along: q(18), across: q(30), hinge: [NOSE - LENGTH, 0, 0], dense: 1.05,
    at(r, s) {
      const k = 2 * s - 1, a = k * 47 * D, lobe = .62 + .38 * Math.abs(k) ** 1.6 - .10 * Math.max(0, Math.abs(k) - .86) / .14;
      const len = .395 * lobe, bend = a * (1 - .52 * r);
      return [NOSE - LENGTH + .018 - Math.cos(bend) * len * r, -.0015 - k * .036 * (1 - r * .15) - Math.sin(bend) * len * r + .012 * r * r * k, 0];
    }
  });
  // Dorsal: starts tall just ahead of the middle, sweeps down toward the tail.
  list.push({
    kind: 2, rays: 21, along: q(9), across: q(30), hinge: [.1, .1, 0],
    at(r, s) {
      const u = lerp(.335, .690, s), [x, y] = surface(u, 0);
      const tall = Math.max(.03, 1) * .122 * Math.min(1, .22 + (s / .07) ** .6) * (1 - .62 * Math.min(1, s * 1.25)) + .030 * s * s;
      const d = unit([-.62 - .42 * s, 1, 0]);
      return [x + d[0] * tall * r, y - .005 + d[1] * tall * r, .004 * r * Math.sin(s * 9)];
    }
  });
  for (const side of [-1, 1]) {
    const paddle = (u, angle, length, out, back, kind, rays, width) => {
      const root = surface(u, side * angle);
      list.push({
        kind, rays, side, along: q(12), across: q(16), hinge: [root[0], root[1], root[2] * .92],
        at(r, s) {
          const o = [out[0], out[1], out[2] * side], b = [back[0], back[1], back[2] * side];
          const d = unit(lerp3(o, b, s ** .9)), len = length * (.70 + .30 * Math.sin(Math.PI * (s * .78 + .14))) * (1 - .16 * s);
          const start = [root[0] - width * s, root[1] - .002 * s, root[2] * .92];
          const cup = -.05 * length * Math.sin(Math.PI * s) * r * r;
          return [start[0] + d[0] * len * r, start[1] + d[1] * len * r + cup * 4 * (s - .4) + .10 * length * r * r * (1 - s) * -.4, start[2] + d[2] * len * r];
        }
      });
    };
    paddle(.232, 2.02, .240, [-.42, -.20, 1], [-1, -.16, .10], 3, 15, .030);     // pectoral
    paddle(.520, 2.55, .122, [-.75, -.42, .72], [-1, -.12, .04], 4, 10, .026);   // pelvic
  }
  // Anal fin
  list.push({
    kind: 5, rays: 8, along: q(8), across: q(10), hinge: [-.12, -.05, 0],
    at(r, s) {
      const u = lerp(.735, .815, s), [x, y] = surface(u, Math.PI), len = .098 * (1 - .52 * s) * Math.min(1, (s / .08 + .55));
      const d = unit([-.85 - .3 * s, -1, 0]); return [x + d[0] * len * r, y + .004 + d[1] * len * r, 0];
    }
  });
  return finGeometry(list);
}
// Eyes, whiskers and lips share one small mesh.
function details() {
  const p = [], n = [], uv = [], kind = [], index = [];
  function blob(at, radius, normal, k, flat) {
    const base = p.length / 3, A = 14, B = 18, N = unit(normal), X = unit(add([1, 0, 0], N, -N[0])), Y = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]];
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
      const t = i / A * Math.PI, f = j / B * 2 * Math.PI, c = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)];
      const v = add(add(X.map(x => x * c[0]), Y, c[1]), N, c[2] * flat);
      p.push(...add(at, v, radius)); n.push(...unit(v)); uv.push(Math.sin(t), c[2]); kind.push(k);
    }
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = base + i * (B + 1) + j, b = a + B + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  function tube(points, r0, k) {
    const base = p.length / 3, M = 7, L = points.length;
    points.forEach((q, i) => {
      const dir = unit(add(points[Math.min(L - 1, i + 1)], points[Math.max(0, i - 1)], -1)), X = unit([dir[1], -dir[0], .001]), Y = [dir[1] * X[2] - dir[2] * X[1], dir[2] * X[0] - dir[0] * X[2], dir[0] * X[1] - dir[1] * X[0]];
      for (let j = 0; j <= M; j++) { const f = j / M * 2 * Math.PI, v = add(X.map(x => x * Math.cos(f)), Y, Math.sin(f)); p.push(...add(q, v, r0 * (1 - .8 * i / (L - 1)))); n.push(...v); uv.push(i / (L - 1), 0); kind.push(k); }
    });
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j, b = a + M + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  for (const side of [-1, 1]) {
    const u = .098, a = 1.13 * side, e = surface(u, a), o = surface(u, a * .98), eps = surface(u, a * 1.02);
    const nrm = unit([.30, .28, side]);
    blob([e[0], e[1], e[2] - side * .0020], .0128, nrm, 0, .62);
    for (const [uu, aa, len, drop] of [[.040, 1.95, .052, .030], [.022, 1.55, .026, .012]]) {
      const s = surface(uu, aa * side), pts = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([s[0] - .002 + len * .30 * t - len * .5 * t * t, s[1] - drop * t * (1.2 - .2 * t), s[2] * .96 + side * len * (.75 * t - .18 * t * t)]); }
      tube(pts, .0026, 1);
    }
  }
  const lip = [];
  for (let i = 0; i <= 14; i++) { const t = (i / 14 - .5) * 2.5; lip.push([NOSE - .0050 - .0105 * (1 - Math.cos(t)), -.0165 - .0012 * Math.cos(t * 2), Math.sin(t) * .0165]); }
  { const base = p.length / 3, M = 8, L = lip.length; lip.forEach((q, i) => { for (let j = 0; j <= M; j++) { const f = j / M * 2 * Math.PI, v = [Math.cos(f) * .9, Math.sin(f), .15 * Math.sign(q[2])]; p.push(...add(q, v, .0046 * (1 - .55 * Math.abs(i / (L - 1) * 2 - 1) ** 2))); n.push(...unit(v)); uv.push(i / (L - 1), j / M); kind.push(2); } });
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j, b = a + M + 1; index.push(a, b, a + 1, b, b + 1, a + 1); } }
  return geometry({ attributes: [['position', 3, p], ['normal', 3, n], ['uv', 2, uv], ['aPart', 1, kind]], index });
}

// ---------------------------------------------------------------- skin, baked once
// 0 kohaku (white and red) · 1 yamabuki ogon (gold) · 2 tancho (white with one red sun)
const SKIN = /* glsl */`
varying vec2 vUv; uniform float uVariety;
const float PI=3.14159265;
float reach(float u,float a){                         // how far down the flank the red comes
  float r=0.;
  if(uVariety<.5){
    r=max(r,1.02*smoothstep(.060,.082,u)*(1.-smoothstep(.150,.176,u)));
    r=max(r,1.95*smoothstep(.232,.262,u)*(1.-smoothstep(.418,.462,u))*(.80+.20*sin(u*31.+a)));
    r=max(r,1.42*smoothstep(.535,.572,u)*(1.-smoothstep(.735,.785,u))*(.86+.22*sin(u*24.-a*1.6)));
    r=max(r,1.10*smoothstep(.856,.872,u)*(1.-smoothstep(.925,.945,u)));
  } else if(uVariety>1.5){
    vec2 d=vec2((u-.112)/.050,a/.80); r=length(d)<1.?3.:0.;
  }
  return r;
}
float pattern(float u,float a){
  if(uVariety>.5&&uVariety<1.5) return 0.;
  float w=(noise(vec2(u*24.,a*2.6+9.))-.5)*.034+(noise(vec2(u*60.,a*7.))-.5)*.012;
  if(uVariety>1.5) w*=.35;
  float r=reach(u+w,a);
  return r<=0.?0.:smoothstep(-.10,.10,r-abs(a)*(1.+.25*(noise(vec2(u*30.,a*3.+3.))-.5)));
}
// One overlapping row of scales. Returns height, edge, and the centre each scale takes its colour from.
vec4 scales(vec2 uv){
  float s=(uv.x-.205)/.795; s=1.-pow(max(1.-s,0.),1.16);        // scales shrink toward the tail
  vec2 g=vec2(s*31.,uv.y*36.);
  vec4 best=vec4(0.,0.,uv); float order=1e3;
  float col=floor(g.x);
  for(float i=-2.;i<=1.;i++) for(float j=-1.;j<=1.;j++){
    float cx=col+i; float shift=mod(cx,2.)*.5;
    float cy=floor(g.y-shift+.5)+j+shift;
    vec2 c=vec2(cx,cy), d=(g-c)/vec2(1.52,.70);
    float r=length(d*vec2(1.,1.)); if(r>1.||d.x<-.4) continue;
    if(cx<order){ order=cx; float edge=smoothstep(.72,1.,r);
      float dome=.42+.58*smoothstep(-.4,.9,d.x)-.95*pow(r,7.);
      float cs=1.-pow(max(1.-c.x/31.,0.),1./1.16);
      best=vec4(dome,edge,cs*.795+.205,c.y/36.); }
  }
  return best;
}
`;
const BAKE_COLOUR = /* glsl */`precision highp float; ${NOISE}${SKIN}
void main(){
  float u=vUv.x,a=(vUv.y-.5)*2.*PI,side=abs(a);
  float body=smoothstep(.195,.225,u+.012*cos(side*1.3));
  vec4 s=scales(vUv); float ca=(s.w-.5)*2.*PI;
  float red=mix(pattern(u,a),pattern(s.z,ca),body);
  red=clamp(red,0.,1.);
  float grain=noise(vec2(u*190.,vUv.y*260.));
  vec3 white=mix(vec3(.93,.90,.85),vec3(.99,.975,.945),noise(vec2(u*9.,a*1.7)));
  white=mix(white,vec3(.97,.86,.79),.30*(1.-body)*smoothstep(.09,0.,u));           // blush at the nose
  white=mix(white,vec3(.95,.90,.82),smoothstep(1.9,3.1,side)*.5);
  vec3 deep=vec3(.60,.010,.006),bright=vec3(.86,.042,.014);
  vec3 hi=mix(deep,bright,.35+.45*noise(vec2(u*16.,a*3.)));
  vec3 gold=mix(vec3(.86,.47,.075),vec3(1.,.72,.24),.5+.5*sin(side*1.3+u*4.));
  if(uVariety>.5&&uVariety<1.5){ white=gold; }
  vec3 col=mix(white,hi,red);
  // each scale: soft shadow at its root, a pale free edge
  float dome=s.x,edge=s.y;
  vec3 rim=mix(mix(vec3(.70,.70,.72),white,.25),vec3(.98,.20,.06),red);
  if(uVariety>.5&&uVariety<1.5) rim=vec3(1.,.86,.50);
  col=mix(col,col*mix(vec3(.80,.79,.80),vec3(.60,.50,.50),red),body*(1.-smoothstep(.15,.62,dome))*.85);
  col=mix(col,rim,body*edge*(red>.5?.46:.40));
  // gill cover, mouth and nostril are drawn into the skin
  float gillU=.196+.020*cos((side-1.55)*1.25);
  float gill=smoothstep(.0055,0.,abs(u-gillU))*smoothstep(.45,.9,side)*(1.-smoothstep(2.35,2.8,side));
  col=mix(col,vec3(.62,.25,.20),gill*.55);
  float mouth=smoothstep(.0030,0.,abs(u-.0125-.012*pow(max(side-1.6,0.),2.)))*smoothstep(1.35,1.7,side)*(1.-smoothstep(2.5,2.9,side));
  col=mix(col,vec3(.50,.22,.18),mouth*.7);
  vec2 nos=vec2((u-.050)/.0060,(side-.62)/.085); col=mix(col,vec3(.22,.12,.10),smoothstep(1.,.35,length(nos))*.8);
  vec2 eye=vec2((u-.098)/.026,(side-1.13)/.25); col=mix(col,vec3(.80,.66,.58)*mix(vec3(1.),vec3(1.,.5,.4),red),smoothstep(1.1,.6,length(eye))*.45);
  col*=.965+.07*grain;
  float pearl=body*(uVariety>.5&&uVariety<1.5?1.:mix(.55,.35,red));
  gl_FragColor=vec4(pow(col,vec3(1./2.2)),pearl);
}`;
const BAKE_HEIGHT = /* glsl */`precision highp float; ${NOISE}${SKIN}
void main(){
  float u=vUv.x,a=(vUv.y-.5)*2.*PI,side=abs(a);
  float body=smoothstep(.195,.235,u+.012*cos(side*1.3));
  float h=scales(vUv).x*body*.0040*mix(1.,.55,smoothstep(.6,1.,u));
  float gillU=.196+.020*cos((side-1.55)*1.25), g=smoothstep(.45,.9,side)*(1.-smoothstep(2.35,2.8,side));
  h+=.0062*g*(smoothstep(.120,gillU-.006,u)*(1.-smoothstep(gillU-.003,gillU+.004,u)));
  h-=.0016*(1.-body)*smoothstep(.004,0.,abs(u-.150-.012*cos(side*2.)))*g;
  float mouth=smoothstep(.0045,0.,abs(u-.0125-.012*pow(max(side-1.6,0.),2.)))*smoothstep(1.35,1.7,side); h-=.0030*mouth;
  vec2 nos=vec2((u-.050)/.0070,(side-.62)/.10); h-=.0035*smoothstep(1.,.2,length(nos));
  h+=.0009*smoothstep(.12,.0,abs(side-1.62+.10*sin(u*5.)))*body*step(.5,fract(u*62.));      // lateral line
  h+=.00035*noise(vec2(u*300.,vUv.y*400.))*(1.-body);
  gl_FragColor=vec4(h,0.,0.,1.);
}`;
const BAKE_NORMAL = /* glsl */`precision highp float; varying vec2 vUv; uniform sampler2D uHeight; uniform vec2 uTexel;
void main(){
  float l=texture(uHeight,vUv-vec2(uTexel.x,0.)).r,r=texture(uHeight,vUv+vec2(uTexel.x,0.)).r,d=texture(uHeight,vUv-vec2(0.,uTexel.y)).r,t=texture(uHeight,vUv+vec2(0.,uTexel.y)).r;
  float girth=mix(.20,.56,smoothstep(0.,.28,vUv.x))*mix(1.,.36,smoothstep(.42,1.,vUv.x));
  vec2 g=vec2((r-l)/(2.*uTexel.x*${LENGTH.toFixed(2)}),(t-d)/(2.*uTexel.y*girth));
  gl_FragColor=vec4(clamp(g*.32+.5,0.,1.),texture(uHeight,vUv).r*120.,1.);
}`;
function bakeSkins(renderer) {
  const W = 2048, H = 1024;
  const o = { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapT: T.RepeatWrapping, anisotropy: 8 };
  const height = new T.WebGLRenderTarget(W, H, { depthBuffer: false, type: T.HalfFloatType, wrapT: T.RepeatWrapping });
  const rise = pass(BAKE_HEIGHT, { uVariety: { value: 0 } });
  const relief = new T.WebGLRenderTarget(W, H, o);
  const turn = pass(BAKE_NORMAL, { uHeight: { value: height.texture }, uTexel: { value: new T.Vector2(1 / W, 1 / H) } });
  once(() => { rise.run(renderer, height); turn.run(renderer, relief); height.dispose(); });
  const colours = [0, 1, 2].map(v => {
    const t = new T.WebGLRenderTarget(v ? W / 2 : W, v ? H / 2 : H, o);
    const coat = pass(BAKE_COLOUR, { uVariety: { value: v } }); once(() => coat.run(renderer, t));
    return t.texture;
  });
  return { relief: relief.texture, colours };
}

// ---------------------------------------------------------------- the shared spine
const SPINE = /* glsl */`
uniform vec4 uSwim;      // phase, amplitude, curvature, fins 0..1
uniform float uKoiTime;
// Sideways displacement of the spine at distance a behind the nose, and its slope.
vec2 spineWave(float a){
  float k=5.4, A=uSwim.y*(.010+.150*a*a), dA=uSwim.y*.30*a, f=uSwim.x-a*k;
  return vec2(A*sin(f),dA*sin(f)-A*k*cos(f));
}
void bendSpine(inout vec3 p,inout vec3 n){
  float a=${NOSE.toFixed(2)}-p.x;
  vec2 w=spineWave(max(a,0.));
  // the head stays rigid; behind the gills the body follows an arc of curvature c
  float l=max(a-.26,0.), c=uSwim.z, g=c*l, lead=a-l;
  vec2 centre=abs(c)<1e-3?vec2(${NOSE.toFixed(2)}-lead-l,0.):vec2(${NOSE.toFixed(2)}-lead-sin(g)/c,(1.-cos(g))/c);
  vec2 back=vec2(-cos(g),sin(g)),across=vec2(sin(g),cos(g));
  float ts=atan(w.y),cz=cos(ts),sz=sin(ts);
  vec2 t=back*cz+across*sz,q=across*cz-back*sz;
  vec2 pos=centre+across*w.x+q*p.z, m=-t*n.x+q*n.z;
  p=vec3(pos.x,p.y,pos.y); n=vec3(m.x,n.y,m.y);
}`;
const BODY_VERT = /* glsl */`${COMMON}${SPINE}${VERT_WORLD}
varying vec3 vWorld,vNormal,vAlong; varying vec2 vUv;
uniform float uMouth;
void main(){
  vec3 p=position,n=normal,t=vec3(-1.,0.,0.);
  float open=uMouth*smoothstep(.045,0.,uv.x); p.y-=open*.010*step(p.y,-.010); p.x+=open*.004;
  vec3 p2=p; bendSpine(p,n); bendSpine(p2,t);
  vUv=uv; vec4 w=modelMatrix*vec4(p,1.); vWorld=w.xyz;
  vNormal=normalize(mat3(modelMatrix)*n); vAlong=normalize(mat3(modelMatrix)*t);
  gl_Position=toScreen(vWorld);
}`;
const BODY_FRAG = /* glsl */`${COMMON}${AQUA}
varying vec3 vWorld,vNormal,vAlong; varying vec2 vUv; uniform sampler2D uColour,uRelief; uniform float uMetal;
void main(){
  ${CLIP}
  vec4 skin=texture(uColour,vUv); vec3 col=skin.rgb*skin.rgb*(skin.rgb*.2+.8);
  vec2 g=(texture(uRelief,vUv).xy-.5)/.32;
  vec3 n=normalize(vNormal),t=normalize(vAlong-n*dot(vAlong,n)),b=cross(t,n);
  vec3 m=normalize(n-t*g.x*.62+b*g.y*.62);
  vec3 v=normalize(uCam-vWorld);
  float self=.62+.38*smoothstep(-.9,.35,n.y);
  vec3 c=lit(col*mix(1.25,1.75,uMode),m,vWorld,.36,mix(20.,46.,skin.a),.12+skin.a*.80+uMetal*.9,1.)*self;
  // light that enters the flesh and glows back at the edge
  float rim=pow(clamp(1.-dot(n,v),0.,1.),2.6);
  c+=col*vec3(1.,.62,.45)*rim*.16*exp(-uExt*max(-vWorld.y,0.));
  // pearl: a faint shift from rose to jade as a scale turns
  float sh=dot(m,v); c+=skin.a*vec3(.05,.045,.040)*(.5+.5*cos(vec3(0.,2.1,4.2)+sh*9.))*exp(-uExt*max(-vWorld.y,0.));
  c+=uMetal*col*pow(max(dot(reflect(-v,m),vec3(0.,1.,0.)),0.),4.)*.55*exp(-uExt*max(-vWorld.y,0.));
  gl_FragColor=vec4(throughWater(c,vWorld),1.);
}`;
const FIN_VERT = /* glsl */`${COMMON}${SPINE}${VERT_WORLD}
attribute vec3 aHinge; attribute vec4 aKind; varying vec3 vWorld,vNormal; varying vec2 vUv; varying vec4 vKind;
mat3 turn(vec3 k,float a){ float c=cos(a),s=sin(a); return mat3(c)+(1.-c)*mat3(k*k.x,k*k.y,k*k.z)+s*mat3(0.,k.z,-k.y,-k.z,0.,k.x,k.y,-k.x,0.); }
void main(){
  vec3 p=position,n=normal; float r=uv.x,s=uv.y,kind=aKind.x,side=aKind.z,time=uKoiTime;
  if(kind<1.5){                                              // tail: the wave keeps travelling and the lobes open sideways
    float lag=uSwim.x-(${NOSE.toFixed(2)}-p.x)*6.4; float k=s*2.-1.;
    p.z+=r*r*.030*uSwim.y*sin(lag-1.3+k*.8);
    // the lobes roll open, so the fan reads from above as well as from the side
    float roll=mix(.34,1.02,uSwim.w)+.22*sin(uSwim.x*.5-r); float y0=p.y+.0015; float cr=cos(roll*r),sr=sin(roll*r); p.z+=y0*sr; p.y=y0*cr-.0015-.020*r*r*uSwim.w;
    p.z+=.010*r*sin(s*22.+time*1.6)*r;
    n=normalize(n+vec3(0.,.35*k,0.));
  } else if(kind<2.5){                                       // dorsal: leans and ripples
    float fold=mix(.62,1.,uSwim.w); p.y=mix(aHinge.y,p.y,1.); p.x-=r*(1.-fold)*.030; p.y-=r*(1.-fold)*.022;
    p.z+=r*r*.016*sin(uSwim.x-s*4.2)*(.4+uSwim.y)+.003*r*sin(s*30.+time*2.);
  } else if(kind<4.5){                                       // paired fins: scull when open, fold back when gliding
    float open=uSwim.w, beat=sin(time*2.7+side*.5+(kind>3.5?1.2:0.));
    float amt=kind>3.5?.45:1.;
    vec3 d=p-aHinge;
    d=turn(vec3(0.,1.,0.),-side*mix(.92,.04+.20*beat*amt,open))*d;                 // fold toward the tail
    d=turn(vec3(1.,0.,0.),side*(mix(.18,-.10,open)+.30*beat*amt*open))*d;         // up and down
    d.y+=-.045*r*r*sin(time*2.7+side*.5-r*1.5)*open*amt+.004*sin(s*18.+time*2.)*r;
    p=aHinge+d; n=turn(vec3(0.,1.,0.),-side*mix(.92,.04,open))*n;
  } else { p.z+=r*.02*sin(uSwim.x-3.6); }
  bendSpine(p,n);
  vUv=uv; vKind=aKind; vec4 w=modelMatrix*vec4(p,1.); vWorld=w.xyz; vNormal=normalize(mat3(modelMatrix)*n);
  gl_Position=toScreen(vWorld);
}`;
const FIN_FRAG = /* glsl */`${COMMON}${GRAIN}${AQUA}
varying vec3 vWorld,vNormal; varying vec2 vUv; varying vec4 vKind; uniform vec3 uFin,uFinRoot;
void main(){
  ${CLIP}
  float r=vUv.x,s=vUv.y,kind=vKind.x,rays=vKind.y;
  float wobble=(noise(vec2(s*rays*.5,r*3.))-.5)*.10;
  float x=s*rays+wobble;
  float split=smoothstep(.34,.72,r);                          // rays fork toward the edge
  float ray=abs(fract(x)-.5)*2.; float a=smoothstep(.52,1.,1.-ray);
  float f2=abs(fract(x*2.+.5)-.5)*2.; float b=smoothstep(.45,1.,1.-f2);
  float line=mix(a,max(a*.35,b),split);
  float joints=.82+.18*smoothstep(.2,.8,abs(fract(r*26.+floor(x)*.37)-.5)*2.);
  float edge=1.-smoothstep(.93-.10*noise(vec2(s*rays*1.3,2.)),1.,r+.03*line-.02);
  float ends=smoothstep(0.,.02,s)*smoothstep(0.,.02,1.-s);
  vec3 n=normalize(vNormal); vec3 v=normalize(uCam-vWorld); if(dot(n,v)<0.) n=-n;
  n=normalize(n+.25*vec3(0.,0.,1.)*(fract(x)-.5));
  float membrane=mix(.72,.30,smoothstep(0.,.95,r))*vKind.w;
  float alpha=clamp(membrane+line*mix(.55,.42,r)*joints,0.,1.)*edge*mix(.7,1.,ends);
  alpha=mix(alpha,1.,smoothstep(.10,0.,r)*.85);
  vec3 col=mix(uFin,vec3(1.,.985,.95),line*.35);
  float root=smoothstep(kind<1.5?.16:.42,0.,r+.10*(noise(vec2(s*9.,1.))-.5))*(kind<2.5&&kind>1.5?smoothstep(.0,.05,s)*(1.-smoothstep(.45,.62,s)):kind<1.5?.0:.18);
  col=mix(col,uFinRoot,root);
  // thin membranes are lit from both sides
  vec3 c=lit(col*1.05,n,vWorld,1.,30.,.30,1.); c=c/(1.+.35*dot(c,vec3(.3333)));
  c+=col*uSun*.15*exp(-uExt*max(-vWorld.y,0.))*pow(max(dot(-v,-uRay),0.)*.5+.5,3.)*(.5+line)*mix(1.,.2,uEvening);
  gl_FragColor=vec4(throughWater(c,vWorld),alpha);
}`;
const DETAIL_VERT = /* glsl */`${COMMON}${SPINE}${VERT_WORLD}
attribute float aPart; varying vec3 vWorld,vNormal; varying vec2 vUv; varying float vPart; uniform float uMouth;
void main(){ vec3 p=position,n=normal;
  if(aPart>.5&&aPart<1.5){ p.z+=sign(p.z)*uv.x*uv.x*.006*sin(uKoiTime*1.8+sign(p.z)); p.y+=uv.x*uv.x*.006*sin(uKoiTime*1.4); }
  if(aPart>1.5) { p.y-=uMouth*.008; p.x+=uMouth*.006; }
  bendSpine(p,n); vUv=uv; vPart=aPart; vec4 w=modelMatrix*vec4(p,1.); vWorld=w.xyz; vNormal=normalize(mat3(modelMatrix)*n); gl_Position=toScreen(vWorld); }`;
const DETAIL_FRAG = /* glsl */`${COMMON}${AQUA}
varying vec3 vWorld,vNormal; varying vec2 vUv; varying float vPart; uniform vec3 uFin;
void main(){
  ${CLIP}
  vec3 n=normalize(vNormal),v=normalize(uCam-vWorld),c;
  if(vPart<.5){
    float r=vUv.x*step(0.,vUv.y)+step(vUv.y,0.);
    vec3 iris=mix(vec3(.55,.33,.10),vec3(.92,.72,.36),smoothstep(.50,.78,r)); iris=mix(iris,vec3(.80,.74,.66),smoothstep(.86,.97,r));
    vec3 col=mix(vec3(.004,.005,.008),iris,smoothstep(.50,.56,r));
    c=lit(col,n,vWorld,.5,90.,1.2,1.);
    vec3 h=normalize(vec3(.1,1.,.25)+v); c+=vec3(1.7,1.6,1.4)*pow(max(dot(n,h),0.),110.);
  } else { vec3 col=vPart<1.5?mix(uFin,vec3(.90,.62,.50),.45):mix(uFin,vec3(.88,.58,.48),.40); c=lit(col,n,vWorld,.8,20.,.3,1.); }
  gl_FragColor=vec4(throughWater(c,vWorld),1.);
}`;

const VARIETY = [
  { fin: [.97, .95, .91], root: [.86, .09, .02], metal: 0 },
  { fin: [1, .80, .42], root: [.93, .55, .10], metal: 1 },
  { fin: [.97, .96, .94], root: [.95, .93, .90], metal: .12 }
];
export function createKoiMaker(renderer) {
  const skins = bakeSkins(renderer);
  // the visitor's koi is seen from a hand's width away; its companions never are
  const hero = { body: bodyGeometry(96, 56), fins: fins(1.5), details: details() }, friend = { body: bodyGeometry(56, 32), fins: fins(1), details: hero.details };
  return function koi(variety = 0, size = 1) {
    const look = VARIETY[variety], full = variety ? friend : hero;
    const own = {
      uSwim: { value: new T.Vector4(0, .5, 0, .4) }, uKoiTime: { value: 0 }, uMouth: { value: 0 },
      uColour: { value: skins.colours[variety] }, uRelief: { value: skins.relief }, uMetal: { value: look.metal },
      uFin: { value: new T.Vector3(...look.fin) }, uFinRoot: { value: new T.Vector3(...look.root) }
    };
    const uniforms = { ...U, ...own };
    const group = new T.Object3D(); group.rotation.order = 'YZX'; group.scale.setScalar(size);
    const make = (geo, vertexShader, fragmentShader, extra) => {
      const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side: T.DoubleSide, ...extra }));
      m.frustumCulled = false; group.add(m); return m;
    };
    make(full.body, BODY_VERT, BODY_FRAG);
    make(full.details, DETAIL_VERT, DETAIL_FRAG);
    make(full.fins, FIN_VERT, FIN_FRAG, { transparent: true, depthWrite: false }).renderOrder = 5;
    return {
      group, size,
      // k is the plain object from koi-brain.mjs
      show(k) {
        group.position.set(k.x, k.y, k.z);
        group.rotation.set(k.roll, -k.heading, k.pitch);
        own.uSwim.value.set(k.phase, k.amp, Math.max(-1.45, Math.min(1.45, k.turn * .85)), k.fins);
        own.uKoiTime.value = k.age;
        const sip = k.mood === 'near' ? Math.max(0, Math.sin(k.age * 2.3)) ** 6 : 0;
        own.uMouth.value += (sip - own.uMouth.value) * .2;
      }
    };
  };
}
