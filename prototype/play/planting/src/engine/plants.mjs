// Everything that grows: the maple's wood and leaves, the grass, ferns and small flowers.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, attribute, instanced } from './light.mjs';
import { random, grow, point, FIRST, firstLeaf } from '../tree.mjs';
import { hill, noise } from '../earth.mjs'; import { thinner, sized } from '../../../ease.mjs';
const { sin, cos, PI, max, min, hypot } = Math, still = new T.Vector4(0, 0, 0, 0);

// ---------------------------------------------------------------- one maple leaf: seven fingers from one point
export function leafGeometry(M, teeth) {
  // heading, length, and how broad; the web between two fingers reaches WEB of the way out
  const LOBES = [[0, 1, .215], [.70, .90, .205], [-.70, .90, .205], [1.42, .66, .170], [-1.42, .66, .170], [2.16, .34, .105], [-2.16, .34, .105]].sort((a, b) => a[0] - b[0]), WEB = [.17, .34, .44, .44, .34, .17], pos = [], info = [], idx = [];
  LOBES.forEach(([a, L, B], k) => {
    const lo = k ? (LOBES[k - 1][0] + a) / 2 : a - .62, hi = k < 6 ? (LOBES[k + 1][0] + a) / 2 : a + .62, wl = k ? WEB[k - 1] : .05, wh = k < 6 ? WEB[k] : .05, base = pos.length / 3, K = max(1, Math.round(M * .34)), at = (i, web) => { const e = web * .80 / L; return i <= K ? e * i / K : e + (1 - e) * (i - K) / (M - K); }, ax = sin(a), az = cos(a);
    for (let i = 0; i <= M; i++) {
      for (const s of [-1, 0, 1]) {
        const t = s ? at(i, s > 0 ? wh : wl) : (at(i, wl) + at(i, wh)) / 2, r = t * L; let x = ax * r, z = az * r, rise = 1; const lim = s > 0 ? hi : lo, web = s > 0 ? wh : wl, split = web * .80 / L;
        if (s && i <= K) { const q = web * t / split; x = sin(lim) * q; z = cos(lim) * q; }
        else if (s) { const u = min(1, (t - split) / (1 - split)); rise = 1 - u; const x0 = sin(lim) * web - ax * web * .80, z0 = cos(lim) * web - az * web * .80, w0 = Math.abs(x0 * az - z0 * ax), f0 = x0 * ax + z0 * az, belly = B * sin(PI * min(1, u * 1.02) ** .80) * .62, saw = teeth && u < .93 ? .017 * (i % 2 ? 1 : -.6) * (1 - .5 * u) : 0, w = w0 * (1 - u) ** 1.7 + belly * (1 - u) ** .55 + saw * (u > .02), f = f0 * (1 - u) ** 2; x = ax * (r + f) + az * w * s; z = az * (r + f) - ax * w * s; }
        const d = hypot(x, z); pos.push(x, .046 * Math.abs(s) * rise * sin(min(1, d * 1.4) * PI * .8) - .16 * d * d + .05 * d, z); info.push(t, s, a, L);
      }
    }
    for (let i = 0; i < M; i++) for (let s = 0; s < 2; s++) { const p = base + i * 3 + s, q = p + 3; idx.push(p, q, p + 1, q, q + 1, p + 1); }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aLeaf', new T.BufferAttribute(new Float32Array(info), 4)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// the same leaf for weak devices, without the triangles that have no size
export function plainLeaf(M) { const g = leafGeometry(M, false); g.setIndex(sized(g.attributes.position.array, g.index.array)); return g; }
// aSeat: where the blade begins, and its length. aHang: heading, how far it hangs, roll, seed
const LEAF_VERT = /* glsl */`
attribute vec4 aLeaf,aSeat,aHang; attribute float aTone; uniform vec4 uBase; uniform float uFlutter; varying vec3 vW,vN; varying vec4 vL; varying vec2 vT;
vec3 place(){ float t=uTime,seed=aHang.w*40.; vec3 root=uBase.xyz+aSeat.xyz*uBase.w; float gust=(.5+.5*sin(t*.55+root.x*.7+root.z*.4))*uWind; float stir=uFlutter*(sin(t*(1.6+aHang.w*1.7)+seed)*.5+sin(t*(3.1+aHang.w)+seed*1.7)*.22)*(.35+gust);
  float h=aHang.y+stir*.40,ro=aHang.z+stir*.65*(aHang.w-.5),y=aHang.x+stir*.12; vec3 o=vec3(cos(y),0.,sin(y)); vec3 f=cos(h)*o-vec3(0.,sin(h),0.),n=sin(h)*o+vec3(0.,cos(h),0.),s=cross(n,f); vec3 s2=s*cos(ro)+n*sin(ro),n2=n*cos(ro)-s*sin(ro);
  vec3 p=position; p.y+=.05*(aHang.w-.5)*p.z; float k=aSeat.w*uBase.w; if(uFlutter<.001) k*=1.-smoothstep(.02,.35,earthMask(root.xz)); vN=normalize(s2*normal.x+n2*normal.y+f*normal.z); vL=aLeaf; vT=vec2(aHang.w,aTone); root.x+=uFlutter*gust*.030*max(aSeat.y,0.)*uBase.w; vW=root+(s2*p.x+n2*p.y+f*p.z)*k; return vW; }`;
const LEAF_FRAG = /* glsl */`
varying vec3 vW,vN; varying vec4 vL; varying vec2 vT; uniform float uFine,uOwnSeason,uDense;
void main(){ vec3 v=normalize(uCam-vW),n=normalize(vN); if(dot(n,v)<0.) n=-n; float t=vL.x,s=abs(vL.y);
  float se=clamp((uOwnSeason<0.?uSeason:uOwnSeason)*1.10+(vT.x-.5)*.66*smoothstep(0.,.25,uOwnSeason<0.?uSeason:uOwnSeason)+vT.y,0.,1.); vec3 c=maple(se); c*=.80+.45*fract(vT.x*7.3);
  c=mix(c,vec3(.42,.105,.022),smoothstep(.80,1.02,s*.45+t*.62)*.55*(1.-se)); // young leaves are touched with red at their tips
  float rib=smoothstep(.085,.0,s*(1.15-t)),side_=abs(fract(t*8.5-s*1.15)-.5); float vein=max(rib,smoothstep(.12,.0,side_)*.62*smoothstep(1.,.6,s)*uFine);
  if(uFine>.5){ float g=noise(vW.xz*420.+vW.y*300.); c*=.88+.24*g; vec3 r=normalize(cross(n,vec3(.3,1.,.2))); n=normalize(n+r*(side_-.25)*.34+(g-.5)*.10); }
  float lit_=sunlit(vW,.0016,.0030)*mix(1.,dapple(vW),.40)*mix(1.,smoothstep(.15,1.,fract(vT.x*13.7)+vT.y*1.6),uDense); vec3 L=uSunDir,sun=sunColour(); float face=max(dot(n,L),0.),through=max(dot(-n,L),0.);
  vec3 glow=pow(c,vec3(.64))*mix(vec3(1.16,1.02,.26),vec3(1.22,.74,.30),smoothstep(.1,.6,se)); glow*=1.-.50*vein;
  float ahead=pow(max(dot(-v,uDisc),0.),4.);
  float depth_=.72+.55*smoothstep(.0,.9,t)*(.6+.4*s); glow*=depth_; vec3 col=c*sun*face*.34*lit_+glow*sun*(through*.42+.10+.16*ahead)*mix(.10,1.,lit_)*.35+mix(c,c*1.5+.02,vein*.5)*skyFrom(n)*mix(.95,.34+.42*lit_,uDense)+glow*skyFrom(-n)*.10+pow(1.-abs(dot(n,v)),3.)*sun*glow*.22*lit_*(1.-uDense);
  vec3 h=normalize(L+v); float fr=.03+.5*pow(1.-max(dot(n,v),0.),4.); vec3 r=reflect(-v,n); col+=vista(vec3(r.x,abs(r.y),r.z),5.5)*fr*.34*(1.-.85*uDense)+sun*pow(max(dot(n,h),0.),44.)*.10*lit_;
  gl_FragColor=vec4(air(col*mix(1.,.60,step(.8,uDense)),vW),1.); }`;
export function createLeaves({ geometry, count, fine = 0, base, flutter = 1, season = -1, cast = true, dense = 0, plain }) {
  const g = instanced(geometry, count), seat = attribute(g, 'aSeat', 4, new Float32Array(count * 4)), hang = attribute(g, 'aHang', 4, new Float32Array(count * 4)), tone = attribute(g, 'aTone', 1, new Float32Array(count));
  const mesh = thing(g, { vert: LEAF_VERT, frag: LEAF_FRAG, own: { uBase: { value: base }, uFlutter: { value: flutter }, uFine: { value: fine }, uOwnSeason: { value: season }, uDense: { value: dense } }, cast }); if (plain) thinner(mesh, plain); return { mesh, geometry: g, seat, hang, tone };
}

// ---------------------------------------------------------------- wood: rounded links from joint to joint
const WOOD_VERT = /* glsl */`
attribute vec4 aA,aB; attribute vec3 aTa,aTb; attribute float aRef; uniform vec4 uBase; uniform float uFlutter; varying vec3 vW,vN,vS; varying vec4 vC;
vec3 place(){ vec4 a=aA,b=aB; float y=position.y; vec3 t=normalize(mix(aTa,aTb,y)),r0=aRef>.5?vec3(1.,0.,0.):vec3(0.,0.,1.),s=normalize(cross(t,r0)),u=cross(s,t); float r=mix(a.w,b.w,y); vec3 n=s*position.x+u*position.z; vec3 p=mix(a.xyz,b.xyz,y); float an=atan(position.z,position.x);
  float knob=1.+smoothstep(.02,.10,r)*(.10*sin(an*3.+p.y*4.)+.07*sin(an*5.-p.y*7.))+.34*exp(-max(p.y,0.)*uBase.w/(.03+1.6*r*uBase.w))*sin(an*5.+1.)*smoothstep(.03,.09,r); vC=vec4(an,p.y,r*uBase.w,aRef); vec3 w=uBase.xyz+(p+n*r*knob)*uBase.w; float gust=(.5+.5*sin(uTime*.55+w.x*.7+w.z*.4))*uWind; w.x+=uFlutter*gust*.030*max(p.y,0.)*uBase.w; vN=n; vS=u*position.x-s*position.z; vW=w; return w; }`;
const WOOD_FRAG = /* glsl */`
varying vec3 vW,vN,vS; varying vec4 vC; uniform float uMoss,uYoung;
float bark(float an,float y){ vec2 k=vec2(cos(an),sin(an)); float w=noise3(vec3(k*1.6,y*2.2))*2.; float a=noise3(vec3(k*3.4,y*3.4)+w),b=noise3(vec3(k*8.5,y*13.)+w*1.7),c=noise3(vec3(k*24.,y*62.)); return clamp(smoothstep(.0,.52,abs(2.*a-1.))*.52+smoothstep(.0,.60,abs(2.*b-1.))*.34+c*.24,0.,1.); }
void main(){ vec3 n=normalize(vN),v=normalize(uCam-vW); float old=smoothstep(.010,.045,vC.z); float f=bark(vC.x,vC.y),g=noise3(vW*110.)*.6+noise3(vW*310.)*.4,near_=smoothstep(.16,.02,length(uCam-vW)*.0013/max(vC.z,.004));
  vec3 young=mix(vec3(.27,.075,.030),vec3(.16,.15,.040),smoothstep(.3,.8,noise(vec2(vC.y*26.,vC.x)))*.55); young*=.75+.5*g; vec3 rind=mix(vec3(.040,.026,.019),vec3(.215,.150,.105),smoothstep(.10,.55,f)); rind=mix(rind,vec3(.330,.262,.200),smoothstep(.55,.95,f)); rind*=.70+.60*g; vec3 c=mix(young,rind,old); c=mix(c,vec3(.33,.036,.020),uYoung);
  float mossy=uMoss*smoothstep(.42,.70,noise3(vW*3.3)+.34*n.y-.10*n.x+.20*smoothstep(1.4,.1,vC.y))*old; c=mix(c,mix(vec3(.055,.085,.012),vec3(.16,.19,.028),g),mossy);
  vec3 side=normalize(vS),along=cross(side,n); vec2 slope=vec2(bark(vC.x+.03,vC.y)-f,(bark(vC.x,vC.y+.006)-f)*.55*sign(along.y+.001))/.03*.105; n=normalize(n-(side*clamp(slope.x,-1.1,1.1)+along*clamp(slope.y,-.8,.8))*old*near_*(1.-.75*mossy)+vec3(g-.5)*(.18+.5*mossy)*near_);
  float s=mix(sunlit(vW,.0022,.0032)*mix(1.,dapple(vW),.4),.7,uYoung*.8),rim=pow(1.-max(dot(n,v),0.),3.); vec3 sun=sunColour(); vec3 col=c*(sun*max(dot(n,uSunDir),0.)*.62*s+skyFrom(n)*.95)+c*sun*rim*.35*s*max(dot(-v,uDisc),0.)+sun*pow(max(dot(n,normalize(uSunDir+v)),0.),26.)*.05*s*(1.-old);
  col+=mossy*vec3(.10,.12,.02)*sun*rim*.16*s; gl_FragColor=vec4(air(col,vW),1.); }`;
const tubeOf = (sides, rings) => { const tube = new T.CylinderGeometry(1, 1, 1, sides, rings, true), p = tube.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .5); return tube; };
export function createWood({ count, base, sides = 10, flutter = 1, moss = 0, stalk = 0, cast = true, plain }) {
  const g = instanced(tubeOf(sides, 2), count), put = (n, s) => attribute(g, n, s, new Float32Array(count * s)), at = { a: put('aA', 4), b: put('aB', 4), ta: put('aTa', 3), tb: put('aTb', 3), ref: put('aRef', 1) };
  const mesh = thing(g, { vert: WOOD_VERT, frag: WOOD_FRAG, own: { uBase: { value: base }, uFlutter: { value: flutter }, uMoss: { value: moss }, uYoung: { value: stalk } }, cast }); if (plain) thinner(mesh, () => tubeOf(...plain));
  return { mesh, geometry: g, at, n: 0, begin() { this.n = 0; }, end() { g.instanceCount = this.n; for (const k in at) at[k].needsUpdate = true; },
    // one branch: points and radii in a row
    link(pts, r, n) { const p = i => [pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]], t = i => { const a = p(max(0, i - 1)), b = p(min(n, i + 1)), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d) || 1; return [d[0] / l, d[1] / l, d[2] / l]; }, mid = t(n >> 1), ref = Math.abs(mid[2]) > .75 ? 1 : 0;
      for (let i = 0; i < n && this.n < count; i++) { const k = this.n++; at.a.array.set([...p(i), r[i]], k * 4); at.b.array.set([...p(i + 1), r[i + 1]], k * 4); at.ta.array.set(t(i), k * 3); at.tb.array.set(t(i + 1), k * 3); at.ref.array[k] = ref; } } };
}

// ---------------------------------------------------------------- a whole maple, at any age
export function createMaple(tree, { base = new T.Vector4(0, 0, 0, 1), hero = false, moss = 0, flutter = 1, season = -1, cast = true, dense = 0, far = false, fold } = {}) {
  const wood = createWood({ count: 3400, base, flutter, moss, cast, sides: far ? 8 : 18, plain: far ? [5, 1] : [9, 2] }), leaves = createLeaves({ geometry: leafGeometry(hero ? 6 : far ? 3 : 4, false), count: tree.leaves.length, base, flutter, season, cast, dense: hero ? .4 : dense, plain: () => plainLeaf(hero ? 3 : 2) });
  const stalks = hero && createWood({ count: FIRST.length * 5, base, flutter, stalk: 1, sides: 8 }), first = hero && createLeaves({ geometry: leafGeometry(26, true), count: FIRST.length, base, fine: 1, flutter: .55 }), dip = FIRST.map(() => ({ a: 0, v: 0 })), blades = FIRST.map(() => ({ seat: [0, 0, 0], size: 0, yaw: 0, hang: 0, roll: 0 }));
  let shown = -1;
  // where a limb leaves the wood it grew from, it swells into it instead of meeting it like a cut pipe
  function collar({ pts, r, n }) { const d = [0, 1, 2].map(k => pts[3 + k] - pts[k]), l = hypot(...d) || 1, p = [...pts], q = [...r]; q[0] *= .8; [[.42, 1.4, 1.42], [.92, 3.6, 1]].forEach(([most, far, k], i) => { const u = min(most, far * r[0] / l); p.splice(3 + i * 3, 0, ...d.map((v, j) => pts[j] + v * u)); q.splice(1 + i, 0, (r[0] + (r[1] - r[0]) * u) * k); }); wood.link(p, q, n + 2); }
  function pose(life, force) {
    if (life !== shown || force) { shown = life; grow(tree, life); wood.begin(); const flare = (y, r) => r * (1 + .62 * Math.exp(-max(0, y) / (.03 + .95 * r)) * min(1, r * 14));
      for (const b of tree.branches) { if (b.len < .004) continue; if (!b.level) { const r = b.r.map((n, i) => flare(b.pts[i * 3 + 1], n)); wood.link([b.pts[0] - .01, b.pts[1] - .07 - .3 * life, b.pts[2], b.pts[0], b.pts[1], b.pts[2]], [r[0] * 1.25, r[0]], 1); wood.link(b.pts, r, b.n); } else collar(b); } wood.end();
      let n = 0, every = 0; for (const l of tree.leaves) { if (far && every++ % 2) continue; const s = max(0, min(1, (life - l.born) / .13)) * (l.dies ? max(0, min(1, (l.dies - life) / .08)) : 1); if (s <= 0 || l.on.len < .01) continue; const p = point(l.on, l.at), k = l.size * s * (2 - s) * (far ? 1.36 : 1); leaves.seat.array.set([p[0] + cos(l.yaw) * l.out * s, p[1] - .2 * l.out * s, p[2] + sin(l.yaw) * l.out * s, k], n * 4); leaves.hang.array.set([l.yaw, l.down, l.roll, l.seed], n * 4); leaves.tone.array[n] = (p[1] / 3.4 - .5) * .22; n++; }
      leaves.geometry.instanceCount = n; leaves.seat.needsUpdate = leaves.hang.needsUpdate = leaves.tone.needsUpdate = true; }
    if (!hero) return; const k = firstLeaf(life); stalks.begin();
    FIRST.forEach((f, i) => { const p = point(tree.trunk, f.at), d = dip[i], c = cos(f.yaw), s = sin(f.yaw), L = f.stalk * k * (fold ? fold() : 1), pts = [], r = []; for (let j = 0; j <= 4; j++) { const u = j / 4; pts.push(p[0] + c * L * u, p[1] + L * (f.rise * u - (.30 + .8 * d.a) * u * u), p[2] + s * L * u); r.push(.0023 - .0009 * u + .0008 * max(0, u - .7)); }
      if (k > .01) stalks.link(pts, r, 4); const b = blades[i]; b.seat = pts.slice(-3); b.size = f.size * k; b.yaw = f.yaw; b.hang = f.hang + d.a * 1.1; b.roll = .72 * Math.sign(cos(f.yaw)) * min(1, Math.abs(cos(f.yaw)) * 1.6) + .10 * sin(i * 2.1); b.seed = (i * .37 + .21) % 1; first.seat.array.set([...b.seat, b.size], i * 4); first.hang.array.set([b.yaw, b.hang, b.roll, b.seed], i * 4); first.tone.array[i] = i < 2 ? .10 : 0; });
    stalks.end(); first.seat.needsUpdate = first.hang.needsUpdate = first.tone.needsUpdate = true;
  }
  return { base, pose, dip, blades, meshes: [wood.mesh, leaves.mesh, ...(hero ? [stalks.mesh, first.mesh] : [])] };
}
// The same blade as the wind holds it now: the sums of LEAF_VERT, so that dew stays on its leaf.
export function inWind(b, base, t, wind, flutter = .55) { const w = b.seed, seed = w * 40, x = base.x + b.seat[0], z = base.z + b.seat[2], gust = (.5 + .5 * sin(t * .55 + x * .7 + z * .4)) * wind, stir = flutter * (sin(t * (1.6 + w * 1.7) + seed) * .5 + sin(t * (3.1 + w) + seed * 1.7) * .22) * (.35 + gust); return { size: b.size, seed: w, seat: [b.seat[0] + flutter * gust * .030 * max(b.seat[1], 0), b.seat[1], b.seat[2]], yaw: b.yaw + stir * .12, hang: b.hang + stir * .40, roll: b.roll + stir * .65 * (w - .5) }; }
// Where a point of a blade is.
export function onBlade(b, x, z) { const c = cos(b.yaw), s = sin(b.yaw), ch = cos(b.hang), sh = sin(b.hang), f = [ch * c, -sh, ch * s], n = [sh * c, ch, sh * s], q = [n[1] * f[2] - n[2] * f[1], n[2] * f[0] - n[0] * f[2], n[0] * f[1] - n[1] * f[0]], cr = cos(b.roll), sr = sin(b.roll), d = hypot(x, z), y = -.16 * d * d + .05 * d + .05 * ((b.seed ?? .5) - .5) * z; return [0, 1, 2].map(k => b.seat[k] + ((q[k] * cr + n[k] * sr) * x + (n[k] * cr - q[k] * sr) * y + f[k] * z) * b.size); }

// A bough that reaches into the picture from the old maple.
export function createBough({ from, to, sag = .2, seed = 5, twigs = 16, size = .15, season = -1 }) {
  const rnd = random(seed), base = new T.Vector4(0, 0, 0, 1), wood = createWood({ count: 400, base, sides: 12, flutter: .8 }), at = u => from.map((n, k) => n + (to[k] - n) * u + (k === 1 ? -sag * u * u + .05 * sin(u * 9) : k === 2 ? .08 * sin(u * 7) : 0)), list = []; wood.begin();
  const run = (p, n, r0, r1) => wood.link(Array.from({ length: n + 1 }, (_, i) => p(i / n)).flat(), Array.from({ length: n + 1 }, (_, i) => r0 + (r1 - r0) * i / n), n); run(at, 14, .030, .005);
  for (let i = 0; i < twigs; i++) { const u = .16 + .84 * i / (twigs - 1), o = at(u), a = (i % 2 ? 1 : -1) * (.5 + rnd() * .9) + Math.atan2(to[2] - from[2], to[0] - from[0]), L = .16 + rnd() * .30, down = .1 + rnd() * .5, p = t => [o[0] + cos(a) * L * t, o[1] - down * L * t * t + .02 * t, o[2] + sin(a) * L * t]; run(p, 4, .0052, .0014);
    const m = 5 + (rnd() * 4 | 0); for (let j = 0; j < m; j++) { const t = .3 + .7 * j / (m - 1), q = p(t), y = a + (j % 2 ? 1 : -1) * (.3 + rnd()); list.push([q[0] + cos(y) * .04, q[1] - .012, q[2] + sin(y) * .04, size * (.75 + rnd() * .5), y, .25 + rnd() * .7, (rnd() - .5) * .7, rnd()]); } }
  wood.end(); const leaves = createLeaves({ geometry: leafGeometry(16, true), count: list.length, base, fine: 1, flutter: 1, season }); list.forEach((l, i) => { leaves.seat.array.set(l.slice(0, 4), i * 4); leaves.hang.array.set(l.slice(4), i * 4); }); return { meshes: [wood.mesh, leaves.mesh] };
}
// Leaves of other autumns, lying on the ground, and leaves that drift down while the years go by.
export function createFallen(count = 120) {
  const rnd = random(31), leaves = createLeaves({ geometry: leafGeometry(8, true), count, base: new T.Vector4(0, 0, 0, 1), flutter: 0, season: .7, fine: 1, dense: .35 }); let n = 0;
  while (n < count) { const x = (rnd() - .5) * 6.4 - .5, z = 2.4 - rnd() * 4.4; if (rnd() > (x < -.4 ? 1 : .34)) continue; const e = .05, y = hill(x, z), sl = (hill(x + e, z) - hill(x - e, z)) / (2 * e); leaves.seat.array.set([x, y + .022 + rnd() * .022, z, .085 + rnd() * .055], n * 4); leaves.hang.array.set([rnd() * 6.28, -.10 + rnd() * .3, sl + (rnd() - .5) * .6, rnd()], n * 4); leaves.tone.array[n] = -.32 + rnd() * .55; n++; }
  return leaves.mesh;
}
export function createDrift(count = 90) {
  const g = instanced(leafGeometry(8, true), count), rnd = random(8); attribute(g, 'aSeat', 4, Float32Array.from({ length: count * 4 }, () => rnd())); attribute(g, 'aHang', 4, Float32Array.from({ length: count * 4 }, () => rnd())); attribute(g, 'aTone', 1, Float32Array.from({ length: count }, () => rnd() * .4 - .2));
  const vert = LEAF_VERT.replace(/vec3 place\(\)\{[\s\S]*/, `uniform float uShow; vec3 place(){ vec4 q=aSeat,h=aHang; float life=fract(q.w+uTime*(.030+.022*h.w)); vec3 c=uBase.xyz+vec3((q.x-.5)*4.6-life*1.5+.34*sin(uTime*.9+h.x*30.),3.2*(1.-life)+.02,(q.z-.5)*3.6+.3*cos(uTime*.7+h.y*30.)); c.y=max(c.y,land(c.xz)+.02);
    float a=uTime*(.7+h.x)+h.y*20.,b=uTime*(.9+h.z)+h.w*20.; vec3 f=vec3(cos(a),.5*sin(b),sin(a)); f=normalize(f); vec3 s=normalize(cross(vec3(.2*sin(b),1.,.3*cos(b)),f)),n=cross(f,s); vN=normalize(s*normal.x+n*normal.y+f*normal.z); vL=aLeaf; vT=vec2(h.w,aTone); float k=(.085+.05*h.z)*uShow*step(h.y,uShow)*smoothstep(0.,.08,life)*smoothstep(1.,.96,life); vW=c+(s*position.x+n*position.y+f*position.z)*k; return vW; }`);
  return thing(g, { vert, frag: LEAF_FRAG, own: { uBase: { value: new T.Vector4(0, 0, 0, 1) }, uFlutter: { value: 1 }, uFine: { value: 1 }, uOwnSeason: { value: -1 }, uDense: { value: 0 }, uShow: { value: 0 } } });
}

// ---------------------------------------------------------------- grass, ferns, flowers
const BLADES = /* glsl */`
attribute vec4 aSeat; attribute vec2 aHang; varying vec3 vW,vN; varying vec3 vG;
vec3 place(){ vec2 c=aSeat.xy; float y=aHang.x,k=aSeat.z; float m=earthMask(c); k*=1.-smoothstep(.15,.65,m); vec3 p=position; float cs=cos(y),sn=sin(y); p.xz=mat2(cs,sn,-sn,cs)*p.xz; vec3 n=normal; n.xz=mat2(cs,sn,-sn,cs)*n.xz; vec2 q=c+p.xz*k*vec2(1.); float t=uv.y; float gust=noise(c*.9+vec2(uTime*.45,uTime*.2))*uWind; vec2 bend=vec2(.34,.10)*(gust-.45)+.30*(vec2(fract(aHang.y*17.),fract(aHang.y*31.))-.5)+.10*vec2(sin(uTime*2.1+c.x*9.),cos(uTime*1.7+c.y*9.))*uWind; q+=bend*k*t*t*.62; float h=land(q); vW=vec3(q.x,h+p.y*k-.004,q.y); vN=n; vG=vec3(t,aSeat.w,aHang.y); return vW; }`;
const BLADES_FRAG = /* glsl */`
varying vec3 vW,vN,vG; void main(){ vec3 v=normalize(uCam-vW),n=normalize(vN); if(dot(n,v)<0.) n=-n; n=normalize(n+vec3(0.,.7,0.)); float t=vG.x; vec3 c=mix(vec3(.052,.068,.012),mix(vec3(.070,.110,.014),vec3(.170,.175,.026),vG.y),smoothstep(.05,1.,t)); c=mix(c,vec3(.36,.24,.085),smoothstep(.84,.97,vG.z)*t); c=mix(c,vec3(.34,.20,.045),uSeason*.42*t);
  float s=sunlit(vW,.0030,.0040)*dapple(vW); vec3 sun=sunColour(); float ahead=pow(max(dot(-v,uDisc),0.),3.); vec3 glow=pow(c,vec3(.72))*vec3(1.05,1.,.42); vec3 col=c*(sun*max(dot(n,uSunDir),0.)*.52*s+skyFrom(n)*(.60+.45*t))+glow*sun*(.10+.34*ahead)*t*s*.62; gl_FragColor=vec4(air(col,vW),1.); }`;
function blades(n, spread, wide, tall, seg, seed, lean) { const rnd = random(seed), pos = [], nor = [], uv = [], idx = []; for (let b = 0; b < n; b++) { const a = rnd() * 6.283, r = spread * Math.sqrt(rnd()), x = cos(a) * r, z = sin(a) * r, f = rnd() * 6.283, h = tall * (.45 + rnd() * .75), w = wide * (.7 + rnd() * .6), l = lean * (.2 + rnd()), base = uv.length / 2, c = cos(f), s = sin(f);
    for (let i = 0; i <= seg; i++) { const t = i / seg, o = l * h * t * t, y = h * (t - .18 * l * t * t), k = w * (1 - t ** 1.6) ; for (const q of i === seg ? [0] : [-1, 1]) { pos.push(x + c * o - s * k * q, y, z + s * o + c * k * q); const ny = 2 * l * t, d = hypot(1, ny); nor.push(-c / d + -s * q * .5, ny / d, -s / d + c * q * .5); uv.push(q, t); } }
    for (let i = 0; i < seg; i++) { const p = base + i * 2; if (i === seg - 1) idx.push(p, p + 1, p + 2); else idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); return g; }
export function createGrass(count, kind = 'lawn') {
  const rnd = random({ lawn: 3, tuft: 4, edge: 6 }[kind]), g = instanced(kind !== 'tuft' ? blades(12, .046, .0019, .054, 3, 21, .55) : blades(16, .035, .0030, .17, 5, 22, 1.1), count), seat = new Float32Array(count * 4), hang = new Float32Array(count * 2); let n = 0;
  while (n < count) { if (kind === 'edge') { const x = (rnd() * 2 - 1) * 7.8, z = 6.6 - rnd() * 9; if (z < 3 && Math.abs(x) < 1.0 + (3.7 - z) * .72) continue; seat.set([x, z, .9 + .8 * rnd(), rnd()], n * 4); hang.set([rnd() * 6.28, rnd()], n * 2); n++; continue; } const z = 3.4 - rnd() ** .8 * 7.4, half = 1.0 + (3.7 - z) * .72, x = (rnd() * 2 - 1) * min(6.5, half + .4); const patchy = noise(x * 1.9 + 5, z * 1.9), k = kind === 'lawn' ? .55 + .9 * patchy : .5 + .7 * rnd(); if (kind !== 'lawn' && (rnd() > smooth(.55, .8, noise(x * 1.1, z * 1.1 + 8)) || hypot(x, z) < 1.05)) continue; seat.set([x, z, k, rnd()], n * 4); hang.set([rnd() * 6.28, rnd()], n * 2); n++; }
  attribute(g, 'aSeat', 4, seat); attribute(g, 'aHang', 2, hang); const mesh = thing(g, { vert: BLADES, frag: BLADES_FRAG, cast: kind === 'tuft' });
  return kind === 'tuft' ? mesh : thinner(mesh, () => blades(12, .046, .0019, .054, 2, 21, .55));
}
const smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function createFerns(spots) {                       // each fern: a crown of arched fronds, each frond a feather of toothed leaflets
  const rnd = random(12), pos = [], nor = [], uv = [], idx = []; const tri = (...p) => { const b = uv.length / 2, a = p.map(q => q.p), u = [a[1][0] - a[0][0], a[1][1] - a[0][1], a[1][2] - a[0][2]], v = [a[2][0] - a[0][0], a[2][1] - a[0][1], a[2][2] - a[0][2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n) || 1, s = n[1] < 0 ? -1 : 1; p.forEach(q => { pos.push(...q.p); nor.push(n[0] / l * s, n[1] / l * s, n[2] / l * s); uv.push(q.t, q.e); }); idx.push(b, b + 1, b + 2); };
  for (const [X, Z, size] of spots) { const Y = hill(X, Z), N = 9; for (let f = 0; f < N; f++) { const a = f / N * 6.283 + rnd() * .5, L = size * (.75 + rnd() * .4), rise = 1.75 + rnd() * .5, at = t => { const o = L * (t * .30 + .72 * t * t), y = L * (rise * t - 1.30 * t * t); return [X + cos(a) * o, Y + y * .8, Z + sin(a) * o]; }, side = [-sin(a), 0, cos(a)], P = 24;
      for (let i = 1; i < P; i++) { const t = i / P, o = at(t), o2 = at(t + .5 / P), len = L * .27 * sin(PI * min(1, .10 + t * .92)) ** .8, fwd = [o2[0] - o[0], o2[1] - o[1], o2[2] - o[2]], l = hypot(...fwd); for (const s of [-1, 1]) { const tip = [0, 1, 2].map(k => o[k] + side[k] * s * len + fwd[k] / l * len * .34 - (k === 1 ? len * .26 : 0)), T_ = 5; const wide = q => L / P * .43 * (1 - q ** 1.8) * (q < .05 ? .55 : 1), c = q => o.map((n, k) => n + (tip[k] - n) * q - (k === 1 ? len * .10 * q * q : 0)), edge = (q, d) => c(q).map((n, k) => n + d * fwd[k] / l * wide(q) - (k === 1 ? wide(q) * .35 : 0)); for (let j = 0; j < T_; j++) { const u = j / T_, u2 = (j + 1) / T_, A = { p: c(u), t, e: 0 }, B = { p: c(u2), t, e: 0 }; for (const d of [-1, 1]) { const a2 = { p: edge(u, d), t, e: 1 }, b2 = { p: edge(u2, d), t, e: 1 }; tri(A, B, a2); tri(a2, B, b2); } } } } } }
  const g = new T.BufferGeometry(), put = (n, s, a) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)); put('position', 3, pos); put('normal', 3, nor); put('uv', 2, uv); g.setIndex(idx);
  return thing(g, { vert: `varying vec3 vW,vN; varying vec2 vF; vec3 place(){ vW=position; vW.xy+=vec2(.018,.010)*uv.x*(sin(uTime*1.1+position.x*3.)+.5*sin(uTime*2.3+position.z*5.))*uWind; vN=normal; vF=uv; return vW; }`,
    frag: `varying vec3 vW,vN; varying vec2 vF; void main(){ vec3 v=normalize(uCam-vW),n=normalize(vN); if(dot(n,v)<0.) n=-n; vec3 c=mix(vec3(.060,.100,.014),vec3(.130,.165,.022),vF.x*.7+.3*vF.y); c=mix(c,vec3(.40,.20,.04),uSeason*.4*vF.x); float s=sunlit(vW,.003,.004)*dapple(vW); vec3 sun=sunColour(); vec3 glow=pow(c,vec3(.68))*vec3(1.,1.05,.4); gl_FragColor=vec4(air(c*(sun*abs(dot(n,uSunDir))*.4*s+skyFrom(n)*.85)+glow*sun*(max(dot(-n,uSunDir),0.)*.30+.12)*s*.7,vW),1.); }` });
}
export function createFlowers(count = 150) {
  const pos = [], uv = [], idx = [], nor = []; for (let p = 0; p < 5; p++) { const a = p / 5 * 6.283, b = uv.length / 2; for (const [r, s] of [[.1, 0], [.62, -.36], [.66, .36], [1, 0]]) { pos.push(cos(a + s) * r, .10 + .30 * r * r, sin(a + s) * r); nor.push(-cos(a) * .4, .9, -sin(a) * .4); uv.push(r, 1); } idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } { const b = uv.length / 2; for (let k = 0; k < 7; k++) { pos.push(cos(k) * .16, .16, sin(k) * .16); nor.push(0, 1, 0); uv.push(0, 2); } for (let k = 1; k < 6; k++) idx.push(b, b + k, b + k + 1); const c = uv.length / 2; for (const [x, y] of [[-.05, 0], [.05, 0], [-.04, -7], [.04, -7]]) { pos.push(x, y, 0); nor.push(0, .6, .8); uv.push(0, 0); } idx.push(c, c + 1, c + 2, c + 1, c + 3, c + 2); }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); b.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); b.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); b.setIndex(idx);
  const g = instanced(b, count), rnd = random(66), seat = new Float32Array(count * 4), hang = new Float32Array(count * 2); let n = 0; while (n < count) { const c = [(rnd() - .5) * 5.6, 1.9 - rnd() * 3.6], m = 3 + rnd() * 6 | 0; if (hypot(...c) < .75) continue; for (let i = 0; i < m && n < count; i++) { seat.set([c[0] + (rnd() - .5) * .34, c[1] + (rnd() - .5) * .34, .0085 + rnd() * .006, rnd()], n * 4); hang.set([rnd() * 6.28, rnd()], n * 2); n++; } }
  attribute(g, 'aSeat', 4, seat); attribute(g, 'aHang', 2, hang);
  return thing(g, { vert: `attribute vec4 aSeat; attribute vec2 aHang; varying vec3 vW,vN; varying vec3 vG; vec3 place(){ float c=cos(aHang.x),s=sin(aHang.x),k=aSeat.z*(1.-smoothstep(.1,.5,earthMask(aSeat.xy))); vec3 p=position; p.xz=mat2(c,s,-s,c)*p.xz; if(p.y>0.) p.z+=p.y*.0; vec2 q=aSeat.xy; vW=vec3(q.x,land(q)+.055+.03*aHang.y,q.y)+p*k; vW.x+=.006*sin(uTime*1.6+aHang.y*20.)*uWind; vN=normal; vG=vec3(uv,aSeat.w); return vW; }`,
    frag: `varying vec3 vW,vN,vG; void main(){ vec3 n=normalize(vN),c=vG.y<.5?vec3(.10,.14,.02):vG.y>1.5?vec3(.48,.27,.04):mix(vec3(.46,.43,.36),vec3(.50,.40,.24),vG.z); float s=sunlit(vW,.003,.004)*dapple(vW); gl_FragColor=vec4(air(c*(sunColour()*.22*s+skyFrom(n)*.85),vW),1.); }`, cast: false });
}
