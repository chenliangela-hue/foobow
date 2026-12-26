// The flower the visitor touches, the buds that open, and the dew. Shapes come from petals.mjs, so picture and physics agree.
import * as T from '../../../koi-release/vendor/three.js';
import { softly } from '../../../koi-release/src/engine/soft.mjs';
import { U, COMMON, GRAIN, VISTA as LAKE, VERT_WORLD, CLIP } from '../../../koi-release/src/engine/glsl.mjs';
import { morning } from './morning.mjs';
import { PETALS, onPetal, ROOT } from '../petals.mjs';

const VISTA = morning(LAKE);
export const DROPS = 12;                                  // drops that cast light and shade on their petal
const POSES = ['shut', 'half', 'open'];
export const LIGHT = {                                    // shared by everything in this file
  uSunMap: { value: null }, uSunView: { value: new T.Matrix4() }, uDew: { value: Array.from({ length: DROPS }, () => new T.Vector4()) }, uDay: { value: 0 }, uSkin: { value: null },
  uSkyMap: { value: null }, uSkyView: { value: new T.Matrix4() }, uHero: { value: 0 }
};

// All petals, the heart and its stamens in three poses. The shader bends through them.
function build(fine) {
  const A = fine ? 30 : 12, C = fine ? 12 : 6, pos = POSES.map(() => []), nor = POSES.map(() => []), uv = [], info = [], idx = [];
  PETALS.forEach((p, i) => {
    const base = uv.length / 2;
    for (let a = 0; a <= A; a++) for (let c = 0; c <= C; c++) {
      const u = (a / A) ** .92, v = c / C * 2 - 1, e = .012;
      POSES.forEach((pose, k) => {
        const q = onPetal(i, u, v, pose), u0 = onPetal(i, Math.max(0, u - e), v, pose), u1 = onPetal(i, Math.min(.995, u + e), v, pose), v0 = onPetal(i, Math.min(u, .985), Math.max(-1, v - .08), pose), v1 = onPetal(i, Math.min(u, .985), Math.min(1, v + .08), pose);
        const x = u1.map((n, j) => n - u0[j]), z = v1.map((n, j) => n - v0[j]), m = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], l = Math.hypot(...m) || 1;
        pos[k].push(...q); nor[k].push(m[0] / l, m[1] / l, m[2] / l);
      });
      uv.push(u, v); info.push(i, p.azimuth, p.whorl, p.seed);
    }
    for (let a = 0; a < A; a++) for (let c = 0; c < C; c++) { const s = base + a * (C + 1) + c, t = s + C + 1; idx.push(s, t, s + 1, t, t + 1, s + 1); }
  });
  // the seed head: a small golden cup with a dimpled face
  { const base = uv.length / 2, prof = [[.03, .00], [.07, .05], [.105, .14], [.132, .225], [.140, .243], [.133, .256], [.08, .260], [0, .264]], S = 28;
    prof.forEach(([r, y], a) => { for (let j = 0; j <= S; j++) { const f = j / S * 6.28318, up = a >= 5 ? 1 : a === 4 ? .5 : -.12, l = Math.hypot(1, up) , out = a >= 6 ? 0 : 1; POSES.forEach((_, k) => { const n = k === 2 ? 1 : k === 1 ? .9 : .72; pos[k].push(Math.cos(f) * r * n, y, Math.sin(f) * r * n); nor[k].push(Math.cos(f) * out / l, a >= 5 ? 1 : up / l, Math.sin(f) * out / l); }); uv.push(r * Math.cos(f), r * Math.sin(f)); info.push(-1, 0, a >= 5 ? 10 : 11, 0); } });
    for (let a = 0; a < prof.length - 1; a++) for (let j = 0; j < S; j++) { const s = base + a * (S + 1) + j, t = s + S + 1; idx.push(s, t, s + 1, t, t + 1, s + 1); } }
  // stamens: bent threads that end in golden anthers
  for (let k = 0, N = fine ? 190 : 26; k < N; k++) {
    const f = k * 2.39996, wild = s => { const x = Math.sin(k * 41.3 + s * 17.7) * 9871.3; return x - Math.floor(x); }, base = uv.length / 2, S = 4, rings = [[0, .0042], [.34, .0036], [.62, .0036], [.66, .0098], [.80, .0124], [.93, .0105], [1, .003]];
    rings.forEach(([t, w]) => { for (let j = 0; j < S; j++) { const h = j / S * 6.28318;
      POSES.forEach((_, q) => { const open = [.16, .55, 1][q], out = (.01 + .09 * wild(1)) * open, len = .25 + .09 * wild(2), r = .118 + out * t + .10 * open * t * t, y = .06 + len * t * (1 - .30 * open * t * wild(3)), c = Math.cos(f), s = Math.sin(f), ox = Math.cos(h) * w, oy = Math.sin(h) * w;
        pos[q].push(c * (r + ox * .7) - s * oy, y + ox * .7, s * (r + ox * .7) + c * oy); nor[q].push(c * Math.cos(h) * .7 - s * Math.sin(h), .7 * Math.cos(h), s * Math.cos(h) * .7 + c * Math.sin(h)); }); uv.push(t, h); info.push(-1, 0, 12, wild(5)); } });
    for (let a = 0; a < rings.length - 1; a++) for (let j = 0; j < S; j++) { const s = base + a * S + j, n = base + a * S + (j + 1) % S; idx.push(s, s + S, n, n, s + S, n + S); }
  }
  for (let a = 0, b = idx.length - 3; a < b; a += 3, b -= 3) for (let k = 0; k < 3; k++) [idx[a + k], idx[b + k]] = [idx[b + k], idx[a + k]];   // heart first, outer petals last: what is hidden is not painted
  const g = new T.BufferGeometry(), put = (n, s, a) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s));
  put('position', 3, pos[2]); put('normal', 3, nor[2]); put('aHalf', 3, pos[1]); put('aHalfN', 3, nor[1]); put('aShut', 3, pos[0]); put('aShutN', 3, nor[0]); put('uv', 2, uv); put('aInfo', 4, info); g.setIndex(idx); return g;
}

const PLACE = /* glsl */`
#define ROOT_ ${ROOT.toFixed(3)}
attribute vec3 aHalf,aHalfN,aShut,aShutN; attribute vec4 aInfo;
uniform vec4 uSeat; uniform vec4 uPose; uniform float uDip[24];            // uPose: turn, lean x, lean z, tilt
varying vec3 vUp3;
uniform float uOpen;
void petal(out vec3 w,out vec3 n){
  float late=aInfo.z<4.?aInfo.z*.13:.30, o=clamp(uOpen*1.42-late,0.,1.); o=o*o*(3.-2.*o);
  vec3 k=vec3((1.-o)*(1.-2.*o),4.*o*(1.-o),o*(2.*o-1.)); vec3 p=aShut*k.x+aHalf*k.y+position*k.z; n=aShutN*k.x+aHalfN*k.y+normal*k.z;
  if(aInfo.x>-.5){ float d=uDip[int(aInfo.x+.5)]; if(d!=0.){ vec2 e=vec2(cos(aInfo.y),sin(aInfo.y)),t=vec2(-e.y,e.x); float q=-d*(.3+.7*uv.x),c=cos(q),s=sin(q);
    float r=dot(p.xz,e)-ROOT_,a=dot(p.xz,t); vec2 m=vec2(r*c-p.y*s,r*s+p.y*c); p=vec3(e.x*(m.x+ROOT_)+t.x*a,m.y,e.y*(m.x+ROOT_)+t.y*a);
    float nr=dot(n.xz,e),na=dot(n.xz,t); m=vec2(nr*c-n.y*s,nr*s+n.y*c); n=vec3(e.x*m.x+t.x*na,m.y,e.y*m.x+t.y*na); } }
  float c=cos(uPose.x),s=sin(uPose.x); p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c); n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
  float a=uPose.w+uPose.z,ca=cos(a),sa=sin(a); p=vec3(p.x,p.y*ca-p.z*sa,p.y*sa+p.z*ca); n=vec3(n.x,n.y*ca-n.z*sa,n.y*sa+n.z*ca); p.x+=p.y*uPose.y; vUp3=vec3(0.,ca,sa); w=uSeat.xyz+p*uSeat.w; }`;
const VERT = /* glsl */`${COMMON}${VERT_WORLD}${PLACE} varying vec3 vWorld,vNormal; varying vec2 vUv; varying vec4 vInfo; void main(){ petal(vWorld,vNormal); vUv=uv; vInfo=aInfo; gl_Position=toScreen(vWorld); }`;
const SUN_VERT = /* glsl */`precision highp float; uniform mat4 uSunView; ${PLACE} void main(){ vec3 w,n; petal(w,n); gl_Position=uSunView*vec4(w,1.); }`;

// How much sun arrives at a point, after the petals before it.
const SUNLIT = /* glsl */`
uniform sampler2D uSunMap; uniform mat4 uSunView; uniform float uDay;
float sunlit(vec3 w,float bias,float spread){ vec3 q=(uSunView*vec4(w,1.)).xyz*.5+.5; if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998)))) return 1.;
  float turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,s=0.; float n=uLite>.5?4.:8.; for(float i=0.;i<n;i++){ float a=i*2.39996+turn,r=sqrt((i+.5)/n)*spread; s+=step(q.z-bias,textureLod(uSunMap,q.xy+vec2(cos(a),sin(a))*r,0.).r); } return s/n; }
uniform sampler2D uSkyMap; uniform mat4 uSkyView; uniform float uHero;
float openSky(vec3 w){ if(uHero<.5) return 1.; vec3 q=(uSkyView*vec4(w,1.)).xyz*.5+.5; float turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.00583715,.06711056))))*(uLite>.5?.5:.25),s=0.,n=uLite>.5?10.:22.;
  for(float i=0.;i<n;i++){ float a=i*2.39996+turn,r=.006+.062*(i+.5)/n; float near=q.z-textureLod(uSkyMap,q.xy+vec2(cos(a),sin(a))*r,0.).r; s+=smoothstep(.003,.030,near)*(1.-.55*smoothstep(.03,.20,near)); } return 1.-s/n; }
vec3 sunColour(){ return mix(vec3(1.25,.98,.88),vec3(3.6,2.88,2.05),uDay); }
vec3 skyFrom(float y){ y=y*y*(3.-2.*y); return mix(mix(vec3(.22,.21,.22),vec3(.80,.78,.79),y),mix(vec3(.27,.25,.23),vec3(1.06,.98,.91),y),uDay); }`;

const FRAG = /* glsl */`${COMMON}${GRAIN}${VISTA}${SUNLIT}
varying vec3 vWorld,vNormal,vUp3; varying vec2 vUv; varying vec4 vInfo; uniform vec4 uDew[${DROPS}]; uniform vec4 uSeat; uniform sampler2D uSkin; uniform float uOpen;
void main(){ ${CLIP}
  vec3 v=normalize(uCam-vWorld),n=normalize(vNormal); float side=dot(n,v)<0.?-1.:1.; vec3 sun=sunColour(),L=uSunDir,col; bool inner=side>0.;
  vec3 off=(vWorld-uSeat.xyz)/uSeat.w,local; local.y=dot(off,vUp3); { vec3 flat_=off-vUp3*local.y; local.x=length(flat_); local.z=0.; }
  if(vInfo.z<9.){
    float u=vUv.x,s=vUv.y,seed=vInfo.w; vec4 skin=texture(uSkin,vec2(s*.5+.5,u*.98+.01)+vec2(seed*3.,0.));      // r veins, g fibre, b cloud
    float vein=skin.r,tip=smoothstep(.34,1.04,u+.14*(skin.b-.5)+.12*s*s);
    vec3 pale=mix(vec3(.97,.94,.78),vec3(1.,.90,.90),smoothstep(.02,.34,u)); vec3 rose=mix(vec3(.96,.56,.66),vec3(.88,.19,.39),smoothstep(.55,1.04,u));
    vec3 c=mix(pale,rose,tip*(inner?.80:.96)); c=mix(c,rose*vec3(.92,.70,.80),vein*(.20+.34*tip)); c*=.93+.14*skin.g; c=mix(c,vec3(.80,.86,.55),smoothstep(.16,.0,u)*.55);
    c=mix(c,c*vec3(1.,.82,.86),(.5-.5*side)*.35); c=mix(c,vec3(1.,.90,.86),smoothstep(.90,1.,abs(s))*(1.-tip)*.35);
    // fine folds along the petal catch the low sun
    vec3 across=normalize(cross(vUp3,off-vUp3*local.y+1e-4)); n=normalize(n*side+across*((skin.a-.5)*.62+(skin.r-.25)*.10)); float sky_=openSky(vWorld+n*.004); sky_=mix(1.,sky_*sky_*(1.3-.3*sky_),.86);
    float open_=sunlit(vWorld,.0035,.0032), face=max(dot(n,L),0.), through=pow(max(dot(-n,L)*.82+.18,0.),1.25);
    float nest=smoothstep(.02,.62,length(local.xz)*.75+local.y*.55); nest=mix(.55,1.,nest);
    vec3 glow=c*c*vec3(1.08,.90,.84)*(1.-.44*vein);                                                             // light that passed through the flesh
    float thinEdge=.62+.62*smoothstep(.25,1.,abs(s))+.30*smoothstep(.6,1.,u);
    col=c*sun*face*.46*open_+glow*sun*through*.78*mix(.16,1.,open_)*thinEdge+c*skyFrom(n.y*.5+.5)*nest*.70*mix(vec3(1.),vec3(sky_),vec3(.72,1.,.90))+glow*skyFrom(.6)*.50*nest*mix(.45,1.,sky_);
    col+=c*c*rose*(1.-sky_)*.20*(.5+uDay);                                                                  // petals tint the light they pass to one another
    float rim=pow(1.-max(dot(n,v),0.),3.2); vec3 wax=mix(vec3(.62,.62,.66),vec3(1.,.86,.72),uDay); if(uLite<.5) wax=vistaAt(vWorld,reflect(-v,n)*vec3(1.,sign(reflect(-v,n).y),1.),5.5); col+=wax*(.008+.07*rim)*nest;    // a bloom of wax
    vec3 h=normalize(L+v); col+=sun*(pow(max(dot(n,h),0.),22.)*.060+pow(max(dot(n,h),0.),160.)*.10*skin.g)*open_;
    for(int i=0;i<${DROPS};i++){ if(!inner||uLite>.5&&i>3) break; vec4 d=uDew[i]; if(d.w<=0.) continue; vec3 o=vWorld-d.xyz; float q=length(o)/d.w; if(q>3.2) continue;   // each drop: a soft shade, and a spot of gathered sun beyond it
      col*=1.-.46*smoothstep(1.55,.85,q); vec3 f=o+L*dot(o,L)*-.5+vec3(L.x,0.,L.z)*d.w*.95; float g=length(f)/d.w; col+=c*sun*(exp(-g*g*5.)*1.35+exp(-g*g*1.4)*.16)*(.35+.65*open_); }
  } else {
    float open_=sunlit(vWorld,.004,.004); n*=side; vec3 c; float thin=.35;
    if(vInfo.z<10.5){ c=mix(vec3(.60,.60,.17),vec3(.82,.74,.26),noise(vUv*60.)); float hole=1.; for(int k=0;k<13;k++){ float f=float(k)*2.39996,r=.030*sqrt(float(k)); hole=min(hole,length(vUv-vec2(cos(f),sin(f))*r)); } c=mix(c,vec3(.30,.31,.07),smoothstep(.017,.010,hole)*.8); c=mix(c,vec3(.95,.86,.42),smoothstep(.007,.004,hole)); }
    else if(vInfo.z<11.5) c=mix(vec3(.46,.52,.15),vec3(.72,.68,.24),smoothstep(.05,.28,local.y));
    else { float a=smoothstep(.66,.70,vUv.x); c=mix(vec3(1.,.95,.76),mix(vec3(1.,.80,.24),vec3(.98,.62,.12),vInfo.w),a); thin=mix(1.1,.75,a); }
    float face=clamp(dot(n,L)*.6+.4,0.,1.); col=c*sun*face*.58*open_+c*c*sun*pow(max(dot(-v,L)*.5+.5,0.),2.)*thin*.34*mix(.35,1.,open_)+c*skyFrom(n.y*.5+.5)*.80*mix(.50,1.,smoothstep(.08,.42,local.y));
  }
  gl_FragColor=vec4(col,1.); }`;

// The skin of a petal, drawn once: long veins that meet at the tip, fine fibre, clouds of colour, and the folds they make.
export function petalSkin() {
  const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(977);
  const plate = paint => { g.clearRect(0, 0, W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); paint(); return g.getImageData(0, 0, W, H).data; };
  const veins = plate(() => { for (let k = 0; k < 46; k++) { const x = (k + .5) / 46 * W + (rnd() - .5) * 6, major = k % 4 === 1; g.strokeStyle = `rgba(255,255,255,${major ? .72 : .32})`; g.lineWidth = major ? 2.2 : 1.1; g.beginPath(); g.moveTo(x, 0); let px = x; for (let y = 0; y <= H; y += 16) { px += (rnd() - .5) * 2.2; g.lineTo(px, y); } g.stroke(); if (rnd() < .8) { const y = H * (.25 + rnd() * .5); g.lineWidth = .9; g.beginPath(); g.moveTo(px, y); g.quadraticCurveTo(px + 5, y + 50, px + (rnd() < .5 ? -1 : 1) * W / 92, y + 120); g.stroke(); } } });
  const fibre = plate(() => { for (let k = 0; k < 900; k++) { g.strokeStyle = `rgba(255,255,255,${.05 + rnd() * .16})`; g.lineWidth = .6 + rnd(); const x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 5, y + 40 + rnd() * 120); g.stroke(); } });
  const cloud = plate(() => { softly(g, 26, g => { for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,255,${.12 + rnd() * .3})`; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 16 + rnd() * 40, 40 + rnd() * 90, 0, 0, 7); g.fill(); } }); });
  const out = new Uint8Array(W * H * 4), folds = Float32Array.from({ length: W }, (_, x) => .5 + .24 * Math.sin(x / W * 88) * (.6 + .4 * Math.sin(x / W * 23 + 1)) + .16 * Math.sin(x / W * 201 + 2));
  for (let i = 0; i < W * H; i++) { const k = i * 4; out[k] = veins[k]; out[k + 1] = fibre[k]; out[k + 2] = cloud[k]; out[k + 3] = 255 * Math.max(0, Math.min(1, folds[i % W] + (fibre[k] / 255 - .3) * .3)); }
  const t = new T.DataTexture(out, W, H, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.wrapT = T.ClampToEdgeWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

const shapes = {};
export function createBloom({ seat, open = 1, fine = true, hero = false }) {
  LIGHT.uSkin.value ??= petalSkin(); const g = shapes[fine] ??= build(fine), plain = shapes[false] ??= build(false);
  const own = { uSeat: { value: new T.Vector4(seat.x, seat.y, seat.z, seat.size) }, uPose: { value: new T.Vector4(seat.turn || 0, 0, 0, seat.tilt || 0) }, uDip: { value: new Float32Array(24) }, uOpen: { value: open }, uHero: { value: hero ? 1 : 0 } }, uniforms = { ...U, ...LIGHT, ...own };
  const mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide })), shade = new T.Mesh(plain, new T.ShaderMaterial({ uniforms, vertexShader: SUN_VERT, fragmentShader: 'precision highp float; void main(){ gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.); }', side: T.DoubleSide }));
  mesh.frustumCulled = shade.frustumCulled = false; return { mesh, shade, own };
}

// Drops are small lenses: they show the shore upside down, and the petal they lie on.
export function createDrops(count) {
  const s = new T.SphereGeometry(1, 20, 12), g = new T.InstancedBufferGeometry(); g.index = s.index; for (const k of ['position', 'normal']) g.setAttribute(k, s.attributes[k]);
  const at = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4), form = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4), up = new T.InstancedBufferAttribute(new Float32Array(count * 3), 3); g.setAttribute('aAt', at); g.setAttribute('aForm', form); g.setAttribute('aUp', up); g.instanceCount = count;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, ...LIGHT },
    vertexShader: `${COMMON}${VERT_WORLD} attribute vec4 aAt,aForm; attribute vec3 aUp; varying vec3 vWorld,vNormal,vUp; varying float vHeld;   // aForm: stretch, squash, neck, held by a petal
      void main(){ vec3 y=normalize(aUp),x=normalize(cross(y,vec3(.31,.2,.93))),z=cross(x,y); vec3 q=position,n=normal; float r=aAt.w;
        float neck=aForm.z*smoothstep(-.1,1.,q.y); q.xz*=mix(1.,.34,neck)*aForm.y; q.y*=aForm.x*(1.+neck*.55); q.y=q.y<0.?q.y*mix(1.,.80,aForm.w):q.y; n=normalize(vec3(n.x/aForm.y,n.y/aForm.x+neck*.5,n.z/aForm.y));
        vWorld=aAt.xyz+(x*q.x+y*q.y+z*q.z)*r; vNormal=x*n.x+y*n.y+z*n.z; vUp=y; vHeld=aForm.w; gl_Position=r>0.?toScreen(vWorld):vec4(2.,2.,2.,1.); }`,
    fragmentShader: `${COMMON}${GRAIN}${VISTA}${SUNLIT} varying vec3 vWorld,vNormal,vUp; varying float vHeld;
      void main(){ ${CLIP} vec3 n=normalize(vNormal),v=normalize(uCam-vWorld); float nv=max(dot(n,v),0.); vec3 sun=sunColour(),L=uSunDir;
        vec3 i=refract(-v,n,.752); vec3 m=normalize(n-2.*dot(n,i)*i*1.0); vec3 o=refract(i,-normalize(reflect(-n,i)),1.33); if(dot(o,o)<.01) o=reflect(i,n);   // in, across, out: the world turns over
        vec3 far_=vistaAt(vWorld,normalize(vec3(o.x,abs(o.y)+.01,o.z)),1.6); vec3 lake_=mix(vec3(.10,.20,.19),vec3(.22,.36,.32),uDay)*(.7+.3*n.y); vec3 clear=mix(lake_*.55,far_*.92,smoothstep(-.10,.30,o.y));
        vec3 flesh=mix(vec3(.94,.55,.60),vec3(.96,.82,.78),.45)*(skyFrom(.6)*.75+sun*.20); float down=smoothstep(.55,-.30,dot(o,vUp)); clear=mix(clear,flesh,down*vHeld*.90);
        float f=.022+.978*pow(1.-nv,5.); vec3 r=reflect(-v,n); r.y=abs(r.y)+.01; vec3 col=clear*(.80+.20*nv)*mix(1.,.42,pow(1.-nv,1.8))+vistaAt(vWorld,normalize(r),1.2)*f*1.05;
        float open_=mix(1.,sunlit(vWorld+L*.02,.004,.004),.6); vec3 h=normalize(L+v); col+=sun*9.*pow(max(dot(n,h),0.),900.)*open_+sun*.65*pow(max(dot(n,h),0.),70.)*open_;
        col+=sun*mix(.42,.95,vHeld)*pow(max(dot(-n,normalize(L+vUp*.35)),0.)*.5+.5*max(dot(-n,L),0.),6.)*open_*(1.-f);                                                      // the gathered sun on the far wall
        gl_FragColor=vec4(col,1.); }` }));
  m.frustumCulled = false;
  return { mesh: m, show(list) { for (let i = 0; i < count; i++) { const d = list[i]; if (!d) { at.setXYZW(i, 0, -9, 0, 0); continue; } at.setXYZW(i, d.x, d.y, d.z, d.r); form.setXYZW(i, d.tall ?? 1, d.wide ?? 1, d.neck ?? 0, d.held ?? 0); up.setXYZ(i, ...(d.up || [0, 1, 0])); } at.needsUpdate = form.needsUpdate = up.needsUpdate = true; } };
}

// Mist lies where the far water meets the shore, so the lake has no edge.
export function createMist() {
  const m = new T.Mesh(new T.CylinderGeometry(38, 38, 1, 64, 1, true), new T.ShaderMaterial({ uniforms: { ...U, ...LIGHT }, transparent: true, depthWrite: false, side: T.BackSide,
    vertexShader: `${COMMON}${VERT_WORLD} varying vec2 vAt; void main(){ vec3 w=vec3(position.x,(position.y+.5)*7.,position.z); vAt=vec2(atan(w.x,-w.z),w.y); gl_Position=toScreen(w); }`,
    fragmentShader: `${COMMON}${GRAIN} uniform float uDay; varying vec2 vAt; void main(){ float y=vAt.y; float cloud=fbm(vec2(vAt.x*5.+uTime*.010,y*.55-uTime*.012)),wisp=fbm(vec2(vAt.x*13.-uTime*.016,y*1.3)+8.);
      float a=smoothstep(0.,.55,y)*(1.-smoothstep(.3+2.4*cloud,1.4+4.6*cloud,y)); a*=.60+.55*wisp; vec3 c=mix(vec3(.66,.68,.74),vec3(1.0,.90,.80),uDay); gl_FragColor=vec4(c,clamp(a,0.,1.)*mix(.95,.80,uDay)); }` }));
  m.frustumCulled = false; return m;
}

// The shore, out of focus while the visitor looks at the flower.
export function createShore(soft) {
  const m = new T.Mesh(new T.SphereGeometry(90, 48, 24), new T.ShaderMaterial({ uniforms: { ...U, ...LIGHT, uSoft: soft }, side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `${COMMON}${GRAIN}${VISTA} uniform float uSoft,uDay; varying vec3 vDir;
      void main(){ vec3 d=normalize(vDir),c=vec3(0.); float turn=hash1(gl_FragCoord.xy)*6.283,e=.0011*exp2(uSoft); float n=uLite>.5?2.:6.; for(float i=0.;i<n;i++){ float a=i*2.39996+turn,r=sqrt(i/n)*e; c+=vistaAt(uCam,normalize(d+vec3(cos(a)*r,sin(a)*r,0.)),uSoft); } c/=n;
        float az=atan(d.x,-d.z),h=max(d.y,0.); float veil=fbm(vec2(az*3.2+uTime*.008,h*16.-uTime*.002)); veil*=fbm(vec2(az*7.-uTime*.013,h*30.)+4.)*1.7;
        float band=smoothstep(.20,.012,h); vec3 mist=mix(vec3(.60,.62,.66),vec3(1.02,.90,.80),uDay); c=mix(c,mist,band*(.05+.60*smoothstep(.22,.72,veil))*mix(.75,.55,uDay)); gl_FragColor=vec4(c,1.); }` }));
  m.frustumCulled = false; return m;
}
