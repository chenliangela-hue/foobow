// The lotus grove: floating pads that ride the same water, raised leaves, blossoms, buds, stems and loose petals.
import * as T from '../../vendor/three.js';
import { U, COMMON, GRAIN, WATER, VISTA, AQUA, VERT_WORLD, CLIP, WORLD } from './glsl.mjs';
import { bedHeight, seeded, fromLoop } from './bed.mjs';
import { swellAt } from './water.mjs';
import { LOOP } from '../camera-path.mjs';

// x, z, radius, height above water (0 floats)
const PADS = [
  [1.62, -1.25, .60, 0], [2.45, -.55, .78, 0], [1.05, -2.55, .46, 0], [2.65, -2.15, .70, 0], [3.35, -1.35, .62, .42], [1.95, -3.35, .56, 0], [3.6, -3.1, .8, 0],
  [-2.75, -2.55, .58, 0], [-3.55, -1.75, .74, 0], [-3.05, -3.75, .50, 0], [-4.3, -2.9, .66, .30], [-1.95, -5.0, .42, 0], [.35, -5.6, .40, 0], [4.4, -4.9, .7, 0], [-4.9, -5.2, .72, 0],
  [3.05, 5.15, .62, .22], [3.95, 4.55, .78, .48], [2.35, 4.35, .50, 0], [4.7, 3.6, .72, .20], [3.35, 3.55, .48, 0], [-3.6, 5.2, .64, .16], [-4.4, 4.5, .74, .42], [-2.85, 4.4, .44, 0], [-3.7, 3.7, .56, 0], [-5.3, 5.3, .7, .30]
];
//  x, z, height, size, openness, turn
const BLOOMS = [[2.12, -1.72, .50, .36, 1, .4], [3.05, -1.95, .74, .30, .52, 2.2], [1.42, -2.02, .33, .20, .06, 1], [-3.75, -2.45, .52, .30, .82, 3], [-4.35, -3.6, .60, .22, .1, 0], [3.42, 5.05, .72, .40, .92, 1.1], [4.45, 4.25, .98, .30, .10, .5], [2.75, 4.0, .34, .28, .6, 2.6], [-3.9, 4.75, .60, .34, .8, .2], [-4.75, 3.9, .44, .22, .08, 2]];

const PAD_VERT = /* glsl */`${COMMON}${GRAIN}${WATER}${VERT_WORLD}
attribute vec4 aPad,aShape; varying vec3 vWorld,vNormal,vUp; varying vec2 vLeaf; varying float vSeed,vRaised;  // x z radius height · seed turn cup lean
uniform float uGust;
vec3 leaf(vec2 q,float seed,float cup){
  float r=length(q),a=atan(q.y,q.x);
  float wave=sin(a*3.+seed*17.)*.035+sin(a*7.+seed*41.)*.020+sin(a*11.-seed*23.)*.012;
  float edge=1.+.030*sin(a*4.+seed*9.)+.015*sin(a*13.+seed*5.);
  float y=r*r*r*wave*(1.+cup*3.)+cup*(.42*r*r-.10*r)-.030*exp(-r*r*50.)+.022*smoothstep(.86,1.,r)*(1.-cup);
  return vec3(q.x*edge,y,q.y*edge);
}
void main(){
  float seed=aShape.x,c=cos(aShape.y),s=sin(aShape.y),cup=aShape.z,R=aPad.z; vec2 q=position.xz;
  vec3 p=leaf(q,seed,cup),px=leaf(q+vec2(.02,0.),seed,cup),pz=leaf(q+vec2(0.,.02),seed,cup);
  vec3 n=normalize(cross(pz-p,px-p));
  p*=R; p.xz=mat2(c,s,-s,c)*p.xz; n.xz=mat2(c,s,-s,c)*n.xz;
  vec3 w=vec3(aPad.x,aPad.w,aPad.y); vec3 l=lake(aPad.xy); vec3 lp=lake(aPad.xy+p.xz);
  float raised=step(.01,aPad.w);
  float sw=sin(uTime*.8+seed*30.),sv=cos(uTime*.63+seed*50.);
  vec2 slope=mix(l.yz*.75,vec2(sw,sv)*.045+aShape.w*vec2(cos(seed*9.),sin(seed*9.)),raised);
  p.y+=dot(p.xz,slope); n=normalize(n-vec3(slope.x,0.,slope.y));
  w+=p; w.y+=mix(mix(l.x,lp.x,.7)+.014,0.,raised); w.xz+=raised*vec2(sw,sv)*.030*aPad.w;
  if(uMode>.5) w.y-=.030*(1.-raised); else if(raised<.5) w.y=max(w.y,.004+.010*length(q));   // a pad never dips through the surface
  vLeaf=q; vWorld=w; vNormal=n; vUp=n; vSeed=seed; vRaised=raised; gl_Position=toScreen(w);
}`;
const LEAF_FRAG = /* glsl */`${COMMON}${GRAIN}${VISTA}${AQUA}
varying vec3 vWorld,vNormal,vUp; varying vec2 vLeaf; varying float vSeed,vRaised;
// x primary ribs, y fine net, z dimple between ribs
vec3 veins(vec2 q){
  float r=length(q),a=atan(q.y,q.x)/6.28318+.5; float N=21.;
  float bend=.012*sin(r*9.+vSeed*20.)+.010*noise(vec2(a*30.,r*4.));
  float x=(a+bend*r)*N,d=abs(fract(x)-.5); d=.5-d;                       // distance to rib
  float w=.050*(1.-r*.55)/max(r,.09)*.5;
  float rib=1.-smoothstep(w*.35,w,d);
  float fork=smoothstep(.50,.70,r); float d2=abs(d-.25*smoothstep(.45,1.05,r)); rib=max(rib*(1.-fork*.55),(1.-smoothstep(w*.25,w*.75,d2))*fork*.9);
  float cross_=abs(fract(r*13.+.8*sin(x*6.28)*.35+noise(vec2(floor(x),3.))*3.)-.5); float net=(1.-smoothstep(.03,.12,.5-cross_))*.6;
  vec2 g=vec2(x*3.2,r*24.),i=floor(g),f=fract(g); float m=1.; for(int yy=-1;yy<=1;yy++) for(int xx=-1;xx<=1;xx++){ vec2 o=vec2(xx,yy),h=hash2(i+o+vSeed*9.); m=min(m,length(o+h-f)); }
  net=max(net,smoothstep(.45,.75,m)*.55);
  return vec3(rib,net*smoothstep(.08,.25,r),smoothstep(0.,.35,d));
}
void main(){
  float r=length(vLeaf); if(uMode>.5&&vRaised>.5) discard;
  vec3 V=veins(vLeaf); vec3 n=normalize(vNormal),v=normalize(uCam-vWorld);
  bool topSide=dot(vUp,v)>0.; if(!topSide) n=-n;
  float patchy=fbm(vLeaf*2.6+vSeed*30.);
  vec3 c=mix(vec3(.014,.062,.026),vec3(.050,.145,.038),patchy); c=mix(c,vec3(.150,.255,.080),V.x*.62); c=mix(c,c*1.35,V.y*.32);
  c=mix(c,vec3(.20,.22,.055),smoothstep(.80,1.02,r)*.35*patchy*1.5); c=mix(c,vec3(.22,.13,.04),smoothstep(.975,1.,r)*.5);
  c=mix(c,vec3(.30,.38,.18),smoothstep(.055,.030,r));
  float torn=smoothstep(.72,.76,noise(vLeaf*7.+vSeed*77.)); c=mix(c,vec3(.24,.17,.05),torn*.16*smoothstep(.5,.9,r));
  vec3 col;
  if(uMode<.5){
    vec2 d=vLeaf/max(r,.001); vec3 m=normalize(n+vec3(d.y,0.,-d.x)*(fract((atan(vLeaf.y,vLeaf.x)/6.28318+.5)*21.)-.5)*.34*smoothstep(.1,.5,r)+vec3(noise(vLeaf*30.)-.5,0.,noise(vLeaf*30.+9.)-.5)*.10);
    // dew gathers in beads
    float bead=0.; vec3 dn=m; vec2 gd=vLeaf*5.5; for(int k=0;k<2;k++){ vec2 i=floor(gd),f=fract(gd); vec2 h=hash2(i+vSeed*13.+float(k)*7.); float rad=.05+.13*h.x*h.x; vec2 o=f-(.25+.5*hash2(i+vSeed*3.+float(k))); float q=length(o)/rad; if(h.y>.74&&q<1.&&r<.93){ bead=1.; dn=normalize(m+vec3(o.x,0.,o.y)/rad*1.35*q); } gd=gd*2.15+3.7; }
    float back=pow(clamp(dot(-v,uSunDir)*.5+.5,0.,1.),4.);
    float s=clamp(dot(m,normalize(uSunDir+vec3(0.,.22,.05))),0.,1.);
    vec3 warm=uSun*(1.-.88*uEvening), sky=mix(vec3(.08,.11,.11),vec3(.40,.35,.40),m.y*.5+.5)*mix(1.,.30,uEvening);
    col=c*(warm*.78*s+sky);
    if(!topSide) col=c*vec3(1.5,1.35,.7)*(warm*(.28+.5*back)+sky*.8);
    else col+=vec3(.20,.34,.035)*(1.-V.x*.45)*warm*back*.16*(.4+vRaised);
    vec3 R=reflect(-v,m); R.y=abs(R.y); float f=.035+.55*pow(clamp(1.-dot(m,v),0.,1.),4.); if(topSide) col+=vistaAt(vWorld,R,5.2)*f*.62;
    if(bead>.5&&topSide){ vec3 br=reflect(-v,dn); br.y=abs(br.y)+.05; float bf=.05+.95*pow(clamp(1.-dot(dn,v),0.,1.),3.); vec3 inside=c*(sky+warm*.9*pow(clamp(dot(-dn,normalize(uSunDir+vec3(0.,.8,0.)))*.5+.6,0.,1.),3.))*1.5; col=mix(inside,vistaAt(vWorld,normalize(br),3.),bf*.8); col+=warm*1.3*pow(max(dot(dn,normalize(uSunDir+v)),0.),90.); }
  } else {
    // from below the leaf is a lantern: sun through the blade, dark ribs, dancing net on its underside
    vec3 glow=mix(vec3(.060,.150,.050),vec3(.230,.300,.080),patchy)*(1.-V.x*.62)*(1.-V.y*.25);
    glow=mix(glow,vec3(.50,.34,.12),smoothstep(.86,1.,r)*.6);
    vec3 dance=caustic(vec3(vWorld.x*1.7,-.6,vWorld.z*1.7),.6);
    col=glow*uSun*(.19+.070*min(dance*dance,vec3(5.)))*mix(1.,.16,uEvening)+c*vec3(.10,.17,.10);
    col+=c*uSun*.16*dance*(1.-uEvening*.85);
    col=throughWater(col,vWorld);
  }
  gl_FragColor=vec4(col,1.);
}`;

const STEM_VERT = /* glsl */`${COMMON}${WATER}${VERT_WORLD}
attribute vec4 aFrom,aTo; varying vec3 vWorld,vNormal; varying vec2 vUv;
void main(){ float t=uv.y; vec3 a=aFrom.xyz,b=aTo.xyz; float k=aFrom.w,raised=aTo.w;
  vec3 l=lake(b.xz); b.y+=(1.-raised)*(l.x-.01); b.xz+=raised*vec2(sin(uTime*.8+k*30.),cos(uTime*.63+k*50.))*.030*b.y;
  vec3 p=mix(a,b,t); vec2 bow=vec2(cos(k*40.),sin(k*40.)); p.xz+=bow*sin(t*3.14159)*(.10+.16*fract(k*7.))+bow.yx*sin(t*3.14159)*.03*sin(uTime*.6+k*20.);
  float r=mix(.021,.0125,t)*(.8+.5*fract(k*13.)); vec3 o=vec3(position.x,0.,position.z); vWorld=p+o*r; vNormal=o; vUv=uv; gl_Position=toScreen(vWorld); }`;
const STEM_FRAG = /* glsl */`${COMMON}${GRAIN}${VISTA}${AQUA} varying vec3 vWorld,vNormal; varying vec2 vUv;
void main(){ ${CLIP} vec3 n=normalize(vNormal); vec3 c=mix(vec3(.13,.20,.045),vec3(.30,.36,.10),noise(vec2(vUv.x*9.,vWorld.y*8.))); c=mix(c,vec3(.10,.075,.03),step(.80,noise(vec2(vUv.x*30.,vWorld.y*70.)))*.7);
  vec3 col; if(vWorld.y>0.&&uMode<.5){ vec3 v=normalize(uCam-vWorld); col=c*.62*(uSun*(.24+.4*pow(max(dot(-v,uSunDir),0.),2.))*(1.-.85*uEvening)+vec3(.36,.32,.33)*mix(1.,.35,uEvening)); } else col=lit(c,n,vWorld,.5,24.,.25,1.);
  gl_FragColor=vec4(throughWater(col,vWorld),1.); }`;

// A blossom: three whorls of spoon-shaped petals around a golden heart.
function blossom(open) {
  const p = [], n = [], uv = [], part = [], index = [];
  const petal = (turn, lift, len, wide, cup, whorl) => {
    const base = p.length / 3, A = 12, B = 8, grid = [], ct = Math.cos(turn), st = Math.sin(turn);
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
      const t = i / A, s = j / B * 2 - 1, w = wide * Math.sin(Math.min(1, t * 1.02) ** .78 * Math.PI) ** .72 * (1 - .22 * t) + .012;
      // rise steeply, open outward, tip curls back in
      const tilt = lift + .55 * t * cup - .30 * t * t * (1 - open) - .35 * (1 - t) * cup;
      const x = len * t * Math.cos(tilt) + .045, y = len * t * Math.sin(tilt) + s * s * w * .62 * (1 - .4 * t), z = s * w;
      const lean = Math.sin(lift) * s * s * w * .5;
      grid.push([(x - lean) * ct - z * st, y, (x - lean) * st + z * ct]);
    }
    const at = (i, j) => grid[Math.max(0, Math.min(A, i)) * (B + 1) + Math.max(0, Math.min(B, j))];
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
      const a = at(i + 1, j), b = at(i - 1, j), c = at(i, j + 1), d = at(i, j - 1), e = a.map((q, k) => q - b[k]), f = c.map((q, k) => q - d[k]);
      const m = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], l = Math.hypot(...m) || 1;
      p.push(...at(i, j)); n.push(...m.map(q => q / l)); uv.push(i / A, j / B); part.push(whorl);
    }
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = base + i * (B + 1) + j, b = a + B + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  };
  const lift = (o, i) => (1 - o) * 1.46 + o * [.16, .52, .88][i];
  for (let i = 0; i < 8; i++) petal(i / 8 * 6.283 + .1 * Math.sin(i * 5), lift(open, 0) + .05 * Math.sin(i * 3), 1, .30, .75, 0);
  for (let i = 0; i < 8; i++) petal((i + .5) / 8 * 6.283, lift(open, 1) + .06 * Math.sin(i * 7), .92, .29, .75, .5);
  for (let i = 0; i < 6; i++) petal((i + .25) / 6 * 6.283, lift(open, 2) + .05 * Math.sin(i * 4), .78, .26, .7, 1);
  // seed head and stamens
  if (open > .3) {
    const base = p.length / 3, A = 6, B = 20, prof = [[.02, .05], [.10, .10], [.155, .24], [.165, .30], [.150, .315], [.08, .322], [0, .325]];
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const f = j / B * 6.283, [r, y] = prof[i]; p.push(Math.cos(f) * r, y, Math.sin(f) * r); const up = i > 3 ? 1 : .1; const l = Math.hypot(1 - up + .01, up); n.push(Math.cos(f) * (1 - up + .01) / l, up / l, Math.sin(f) * (1 - up + .01) / l); uv.push(r * Math.cos(f) * 5, r * Math.sin(f) * 5); part.push(i > 3 ? 2 : 2.4); }
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = base + i * (B + 1) + j, b = a + B + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
    for (let k = 0; k < 74; k++) { const f = k * 2.39996, q = .16 + .06 * Math.sin(k * 7), len = .24 + .06 * Math.sin(k * 3.7), o = .25 + .22 * ((k * .618) % 1), b0 = p.length / 3; const c = Math.cos(f), s = Math.sin(f);
      for (const [t, w] of [[0, .006], [.72, .006], [.74, .015], [1, .010]]) for (const sd of [-1, 1]) { const r = .13 + (q + o * .5) * t * .75, y = .06 + len * t * (1.1 - .2 * t); p.push(c * r - s * w * sd, y, s * r + c * w * sd); n.push(c * .4, .9, s * .4); uv.push(t, 0); part.push(t < .73 ? 3 : 3.4); }
      for (let i = 0; i < 3; i++) { const a = b0 + i * 2; index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  }
  const g = new T.BufferGeometry();
  for (const [k, s, a] of [['position', 3, p], ['normal', 3, n], ['uv', 2, uv], ['aPart', 1, part]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), s));
  g.setIndex(index); return g;
}
const BLOOM_VERT = /* glsl */`${COMMON}${VERT_WORLD} attribute float aPart; varying vec3 vWorld,vNormal; varying vec2 vUv; varying float vPart; uniform vec4 uPlace; uniform vec2 uTurn;
void main(){ float k=uTurn.y; vec3 p=position*uPlace.w; float c=cos(uTurn.x),s=sin(uTurn.x); p.xz=mat2(c,s,-s,c)*p.xz; vec3 n=normal; n.xz=mat2(c,s,-s,c)*n.xz;
  vec2 sw=vec2(sin(uTime*.8+k*30.),cos(uTime*.63+k*50.)); p.x+=p.y*(sw.x*.05+.10*cos(k*9.)); p.z+=p.y*(sw.y*.05+.10*sin(k*9.)); p.xz+=sw*.030*uPlace.y;
  vWorld=p+uPlace.xyz; vNormal=n; vUv=uv; vPart=aPart; gl_Position=toScreen(vWorld); }`;
const BLOOM_FRAG = /* glsl */`${COMMON}${GRAIN}${VISTA} varying vec3 vWorld,vNormal; varying vec2 vUv; varying float vPart; uniform vec4 uPlace;
void main(){ ${CLIP} vec3 n=normalize(vNormal),v=normalize(uCam-vWorld); if(dot(n,v)<0.) n=-n; vec3 c; float thin=1.;
  if(vPart<1.5){ float t=vUv.x,s=abs(vUv.y-.5)*2.; float vein=.5+.5*sin(vUv.y*70.+noise(vec2(vUv.y*20.,t*3.))*3.);
    c=mix(vec3(.88,.78,.56),vec3(.92,.66,.68),smoothstep(.05,.42,t)); c=mix(c,vec3(.78,.105,.215),pow(clamp(t,0.,1.),1.9)*.88); c=mix(c,vec3(.74,.11,.24),smoothstep(.75,1.,s)*t*.35); c*=.93+.07*vein; }
  else if(vPart<2.9){ thin=.2; c=vPart<2.2?mix(vec3(.62,.56,.13),vec3(.86,.74,.22),noise(vUv*9.)):vec3(.52,.55,.16); if(vPart<2.2){ vec2 g=vUv*3.2; vec2 f=fract(g)-.5; c=mix(c,vec3(.24,.22,.05),smoothstep(.26,.16,length(f))*step(length(vUv),.72)); } }
  else { thin=.7; c=vPart<3.2?vec3(1.,.90,.62):vec3(1.,.66,.12); }
  vec3 warm=uSun*(1.-.86*uEvening); float s=clamp((dot(n,normalize(uSunDir+vec3(0.,.25,.2)))+.35)/1.35,0.,1.);
  float back=pow(clamp(dot(-v,uSunDir)*.5+.5,0.,1.),2.5); vec3 sky=mix(vec3(.13,.14,.15),vec3(.42,.36,.41),n.y*.5+.5)*mix(1.,.36,uEvening);
  float deep=.38+.62*smoothstep(-.02,.42,length((vWorld-uPlace.xyz).xz)/uPlace.w+.35*(vWorld.y-uPlace.y)/uPlace.w);
  vec3 col=c*(warm*.40*s+sky)*mix(deep,1.,.12)+c*c*vec3(1.1,.72,.60)*warm*back*.20*thin;
  float f=pow(clamp(1.-dot(n,v),0.,1.),3.); col+=vec3(.55,.40,.38)*f*.16*mix(1.,.3,uEvening);
  gl_FragColor=vec4(col,1.); }`;

const LOOSE_VERT = /* glsl */`${COMMON}${WATER}${VERT_WORLD} attribute vec4 aDrift; attribute vec2 aLook; varying vec3 vWorld,vNormal; varying vec2 vUv; varying float vKind;
void main(){ float c=cos(aDrift.z),s=sin(aDrift.z); vec2 q=position.xz; float w=sin(uv.x*3.14159)*(1.-.25*uv.x); q.y*=w; vec3 p=vec3(q.x,.22*q.x*q.x+.55*q.y*q.y,q.y)*aLook.x; p.xz=mat2(c,s,-s,c)*p.xz;
  vec3 l=lake(aDrift.xy); vec3 n=normalize(vec3(-.5*q.x,1.,-1.2*q.y)); n.xz=mat2(c,s,-s,c)*n.xz; n=normalize(n-vec3(l.y,0.,l.z)); p.y+=dot(p.xz,l.yz)*.9;
  vWorld=vec3(aDrift.x,l.x+.013,aDrift.y)+p; if(uMode>.5) vWorld.y-=.02; else vWorld.y=max(vWorld.y,.003); vNormal=n; vUv=uv; vKind=aLook.y; gl_Position=toScreen(vWorld); }`;
const LOOSE_FRAG = /* glsl */`${COMMON}${AQUA} varying vec3 vWorld,vNormal; varying vec2 vUv; varying float vKind;
void main(){ vec3 c=mix(vec3(.97,.80,.78),vec3(.90,.27,.42),pow(clamp(vUv.x,0.,1.),1.8)*.9); if(vKind>.5) c=mix(vec3(.93,.52,.12),vec3(.80,.11,.04),vUv.x);
  vec3 n=normalize(vNormal); vec3 col;
  if(uMode<.5){ float s=clamp(dot(n,normalize(uSunDir+vec3(0.,.4,.1))),0.,1.); col=c*(uSun*.40*s*(1.-.86*uEvening)+vec3(.50,.42,.46)*mix(1.,.34,uEvening)); }
  else col=throughWater(c*uSun*.22*mix(1.,.2,uEvening),vWorld);
  gl_FragColor=vec4(col,1.); }`;

// Another place on the lake may bring its own leaves and flowers. Without them this is the koi's lake.
export function createLotus({ leaves: seats = PADS, blooms = BLOOMS } = {}) {
  const air = [], both = [], R = seeded(771), pads = seats.map(p => [...p]);
  // the grove along the swimmer's loop: some leaves hang right over the path so light and shade alternate
  for (let i = 0; i < 62; i++) {
    const a = -1.45 + i / 62 * 6.0 + (R() - .5) * .08, off = (R() - .5) * (R() < .35 ? 1.6 : 8.5), r = LOOP + off;
    const x = LOOP - Math.cos(a + 1.45) * r, z = .6 - Math.sin(a + 1.45) * r, rad = .45 + R() * .65;
    if (Math.hypot(x, z) < 6.5 && z > -5.5) continue;
    if (pads.some(p => Math.hypot(p[0] - x, p[1] - z) < (p[2] + rad) * .86)) continue;
    pads.push([x, z, rad, 0]);
  }
  const N = pads.length, disc = new T.InstancedBufferGeometry(), pos = [], idx = [], A = 44, K = 7;
  for (let i = 0; i <= K; i++) for (let j = 0; j <= A; j++) { const r = (i / K) ** .85, f = j / A * 6.28318; pos.push(Math.cos(f) * r, 0, Math.sin(f) * r); }
  for (let i = 0; i < K; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  disc.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); disc.setIndex(idx); disc.instanceCount = N;
  const aPad = [], aShape = [], from = [], to = [];
  const stem = (x, z, top, seed, raised) => { const bx = x + (R() - .5) * .7, bz = z + (R() - .5) * .7; from.push(bx, bedHeight(bx, bz) - .05, bz, seed); to.push(x, top, z, raised); };
  pads.forEach(([x, z, r, h]) => { const seed = R(); aPad.push(x, z, r, h); aShape.push(seed, R() * 6.28, h ? .35 + .5 * R() : 0, h ? .16 + .2 * R() : 0); stem(x, z, h ? h - .01 : -.03, seed, h ? 1 : 0); });
  disc.setAttribute('aPad', new T.InstancedBufferAttribute(new Float32Array(aPad), 4)); disc.setAttribute('aShape', new T.InstancedBufferAttribute(new Float32Array(aShape), 4));
  const leaves = new T.Mesh(disc, new T.ShaderMaterial({ uniforms: U, vertexShader: PAD_VERT, fragmentShader: LEAF_FRAG, side: T.DoubleSide })); leaves.frustumCulled = false;

  const shapes = new Map();
  for (const [x, z, h, size, open, turn] of blooms) {
    const key = open.toFixed(2); if (!shapes.has(key)) shapes.set(key, blossom(open));
    const seed = R();
    const m = new T.Mesh(shapes.get(key), new T.ShaderMaterial({ uniforms: { ...U, uPlace: { value: new T.Vector4(x, h, z, size) }, uTurn: { value: new T.Vector2(turn, seed) } }, vertexShader: BLOOM_VERT, fragmentShader: BLOOM_FRAG, side: T.DoubleSide }));
    m.frustumCulled = false; air.push(m); stem(x, z, h + .02, seed, 1);
  }
  const tube = new T.InstancedBufferGeometry(), c = new T.CylinderGeometry(1, 1, 1, 7, 10, true);
  tube.index = c.index; for (const k of ['position', 'normal', 'uv']) tube.setAttribute(k, c.attributes[k]);
  tube.setAttribute('aFrom', new T.InstancedBufferAttribute(new Float32Array(from), 4)); tube.setAttribute('aTo', new T.InstancedBufferAttribute(new Float32Array(to), 4)); tube.instanceCount = from.length / 4;
  const stems = new T.Mesh(tube, new T.ShaderMaterial({ uniforms: U, vertexShader: STEM_VERT, fragmentShader: STEM_FRAG, side: T.DoubleSide })); stems.frustumCulled = false; both.push(stems);

  // petals adrift; a touch on the water nudges them
  const COUNT = 26, sheet = new T.PlaneGeometry(1, 1, 7, 5), loose = new T.InstancedBufferGeometry(); sheet.rotateX(-Math.PI / 2);
  loose.index = sheet.index; loose.setAttribute('position', sheet.attributes.position); loose.setAttribute('uv', sheet.attributes.uv); loose.setAttribute('normal', sheet.attributes.normal);
  const petals = Array.from({ length: COUNT }, (_, i) => ({ x: (R() - .5) * (i < 14 ? 5.6 : 11), z: i < 14 ? 1.6 - R() * 5.6 : 6 - R() * 13, a: R() * 6.28, vx: 0, vz: 0, spin: 0 }));
  const drift = new T.InstancedBufferAttribute(new Float32Array(COUNT * 4), 4), lookAt = new T.InstancedBufferAttribute(new Float32Array(petals.flatMap(() => [.085 + R() * .055, R() < .18 ? 1 : 0])), 2);
  loose.setAttribute('aDrift', drift); loose.setAttribute('aLook', lookAt); loose.instanceCount = COUNT;
  const petalMesh = new T.Mesh(loose, new T.ShaderMaterial({ uniforms: U, vertexShader: LOOSE_VERT, fragmentShader: LOOSE_FRAG, side: T.DoubleSide })); petalMesh.frustumCulled = false;

  return {
    pads, reflecting: [leaves, ...air], leaves, both, floating: petalMesh,
    nudge(x, z, force) { for (const p of petals) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) + .05; if (d < 2.2) { const k = force * .32 / (d + .35) * (1 - d / 2.2); p.vx += dx / d * k; p.vz += dz / d * k; p.spin += (Math.sin(p.a * 7) > 0 ? 1 : -1) * k * 2.4; } } },
    drift(dt, t) {
      petals.forEach((p, i) => {
        const s = swellAt(p.x, p.z, t), damp = Math.exp(-dt * .9);
        p.vx = p.vx * damp - s.sx * .03 * dt; p.vz = p.vz * damp - s.sz * .03 * dt; p.spin *= damp;
        p.x += (p.vx + .012) * dt; p.z += (p.vz + .006 * Math.sin(t * .1 + i)) * dt; p.a += (p.spin + .02) * dt;
        for (const [x, z, r, h] of pads) { if (h) continue; const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = r + .06; if (d < m && d > 0) { p.x = x + dx / d * m; p.z = z + dz / d * m; } }
        if (p.x > 6.5) p.x -= 13;
        drift.setXYZW(i, p.x, p.z, p.a, 0);
      });
      drift.needsUpdate = true;
    }
  };
}

// Which parts of the lake lie in leaf shade, drawn once from above.
export function shadeMap(pads) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N);
  const k = N / (WORLD.half * 2), X = x => (x - WORLD.x + WORLD.half) * k, Y = z => (z - WORLD.z + WORLD.half) * k;
  for (const [x, z, r, h] of pads) { const R0 = r * k * (h ? .9 : 1), grad = g.createRadialGradient(X(x), Y(z), R0 * .82, X(x), Y(z), R0 * 1.16 + 1.5); const a = h ? .45 : .80; grad.addColorStop(0, `rgba(22,26,22,${a})`); grad.addColorStop(1, 'rgba(22,26,22,0)'); g.fillStyle = grad; g.beginPath(); g.arc(X(x), Y(z), R0 * 1.3 + 2, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.colorSpace = T.NoColorSpace; return t;
}
