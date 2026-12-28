// The light of one night on a lake: stars, a thin mist, and as many small flames as there are people. At the end, first light.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { pass, target, once } from '../../../koi-release/src/engine/forge.mjs';
import { FLOWER, FIELD } from '../place.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const U = {
  uTime: { value: 0 }, uDawn: { value: 0 }, uLite: { value: 0 }, uFlip: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: V(0, 0, 0) },
  uZen: { value: V(0, 0, 0) }, uMid: { value: V(0, 0, 0) }, uBelt: { value: V(0, 0, 0) }, uAfter: { value: V(0, 0, 0) }, uHaze: { value: V(0, 0, 0) }, uAmb: { value: V(0, 0, 0) }, uStars: { value: 0 },
  uHand: { value: new T.Vector4(0, .12, -1.4, 0) }, uField: { value: null }, uHeaven: { value: null }, uMirror: { value: null }, uGrain: { value: grainTexture() }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uDawn,uLite,uFlip,uStars; uniform vec2 uRes; uniform vec3 uCam,uZen,uMid,uBelt,uAfter,uHaze,uAmb; uniform vec4 uHand; uniform sampler2D uField,uHeaven,uMirror;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec3 FIRE=vec3(1.,.50,.17),ROSE=vec3(1.,.40,.26);
float sq(float x){ return x*x; }
float fbm3(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise3(p); p=p*2.03+vec3(7.3,3.1,5.7); a*=.5; } return s; }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
#define swirl() fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); } vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }
// all the lamps on the water, seen from above: how much light falls on a place, and how wide it spreads
vec3 field(vec2 p,float lod){ vec2 u=(p-vec2(${FLOWER[0].toFixed(1)},${FLOWER[1].toFixed(1)}))/${(FIELD * 2).toFixed(1)}+.5; vec2 e=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(1.),vec2(.96),u); return textureLod(uField,vec2(u.x,1.-u.y),lod).rgb*e.x*e.y; }
vec3 ramp(float k,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){ return k<1.?mix(a,b,k):k<2.?mix(b,c,k-1.):k<3.?mix(c,d,k-2.):mix(d,e,clamp(k-3.,0.,1.)); }
vec3 paperBase(float k){ return ramp(k,vec3(.997,.88,.60),vec3(.99,.78,.54),vec3(.99,.72,.60),vec3(.985,.68,.68),vec3(.96,.66,.80)); }
vec3 paperTip(float k){ return ramp(k,vec3(.99,.50,.21),vec3(.985,.46,.27),vec3(.97,.34,.34),vec3(.94,.27,.44),vec3(.82,.27,.60)); }
vec3 hand(vec3 w,vec3 n,float wrap){ vec3 l=uHand.xyz-w; float d2=dot(l,l); return FIRE*uHand.w*max((dot(n,l)*inversesqrt(d2)+wrap)/(1.+wrap),0.)*.115/(d2+.012); }`;
const HEAVEN = /* glsl */`
vec3 veil(vec3 d,float e,float west){ vec3 c=mix(uBelt*(.50+.50*west*west),uMid,smoothstep(.0,.34,e)); c=mix(c,uZen,smoothstep(.2,1.1,e)); return c+uAfter*(pow(west,5.)*exp(-e*7.)+.32*pow(west,1.6)*exp(-e*3.2)); }
vec3 heaven(vec3 d,float fine){ float e=max(asin(clamp(d.y,-1.,1.)),0.); vec3 h=normalize(vec3(d.x,0.,d.z)+1e-5); float west=max(dot(h,normalize(vec3(.20,0.,-1.))),0.),w=0.; vec3 c=veil(d,e,west);
  if(e>.02&&e<1.3&&(uLite<.5||fine<2.5)){ vec2 p=d.xz/(max(d.y,0.)+.13); p=mat2(.96,.28,-.28,.96)*p; float t=uTime*.0014,n=fbm(p*vec2(.40,1.7)+vec2(t,3.)),m=fbm(p*vec2(1.5,6.)+vec2(t*2.,9.)+n*2.); w=smoothstep(.50,.92,n+.28*(m-.5))*smoothstep(.02,.12,e)*smoothstep(1.3,.4,e)*mix(.42,.95,uDawn); }
  if(uStars>0.) c+=textureLod(uHeaven,vec2(atan(d.x,-d.z)/6.2831853+.5,e/PI*2.),fine).rgb*uStars*smoothstep(.0,.20,e)*(1.-w*.9)*1.25;
  return mix(c,mix(uMid*.9,uAfter*.8+uBelt*.7,(.25+.75*pow(west,3.))*exp(-e*2.2)),w*.62); }`;
export const SKY = HEAVEN + /* glsl */`
float airTo(vec3 w){ float d=length(w-uCam),up=max(w.y,0.),lo=min(up,abs(uCam.y)),hi=max(max(up,abs(uCam.y)),lo+.5); float mean=(exp(-lo/9.)-exp(-hi/9.))*9./(hi-lo); return 1.-exp(-d*(.0007+.0058*mean)); }
vec3 airy(vec3 col,vec3 w,float k){ return mix(col,uHaze+field(w.xz,5.)*.10*exp(-max(w.y,0.)*.3),airTo(w)*k); }`;
// A solid thing. Below the water line the upside-down world ends.
export function thing(geometry, { vert, frag, own = {}, head = '', ...extra }) {
  const uniforms = { ...U, ...own };
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ uniforms, side: T.DoubleSide, vertexShader: `${COMMON}varying vec3 vW;\n${vert}\nvoid main(){ vW=place(); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`, fragmentShader: `${COMMON}${SKY}varying vec3 vW;\n${frag.replace('void main()', 'void seen()')}\nvoid main(){ if(uFlip>.5&&vW.y<.002) discard; seen(); if(!(dot(gl_FragColor.rgb,vec3(1.))<1e5)) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=folded(gl_FragColor.rgb); }`, ...extra }));
  mesh.frustumCulled = false; return mesh;
}
// ---------------------------------------------------------------- the hours: zenith, middle, horizon, glow, haze, light from all sides
const HOURS = [
  [[.0028, .0062, .0260], [.0095, .0170, .0560], [.0330, .0330, .0820], [.060, .030, .052], [.0180, .0215, .0540], [.0130, .0190, .0520]],
  [[.0300, .0560, .1550], [.1050, .1150, .2500], [.4000, .2350, .2900], [.900, .380, .200], [.1750, .1450, .2350], [.0950, .1050, .1900]],
  [[.1100, .1900, .3900], [.2900, .2900, .4700], [.8200, .5200, .4800], [1.70, .800, .400], [.4700, .3700, .4400], [.2700, .2600, .3700]]
];
export function hour(dawn) { const x = Math.min(1.9999, Math.max(0, dawn) * 2), i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); [U.uZen, U.uMid, U.uBelt, U.uAfter, U.uHaze, U.uAmb].forEach((u, j) => u.value.set(...HOURS[i][j].map((v, q) => v + (HOURS[i + 1][j][q] - v) * k))); U.uDawn.value = dawn; const s = Math.max(0, 1 - dawn / .55); U.uStars.value = s * s; }
// ---------------------------------------------------------------- the river of stars, painted once (after the bay of the breathing visit)
export function createHeaven(renderer) {
  const dir = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(n => n / l); }, S = a => `vec3(${a.map(n => n.toFixed(5)).join()})`;
  const CORE = dir(.02, .34), POLE = unit(cross(CORE, dir(1.05, 1.0))), ALONG = cross(POLE, CORE), heaven = target(4096, 1024, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); heaven.texture.wrapS = T.RepeatWrapping;
  const paint = pass(`${COMMON} varying vec2 vUv; const vec3 CORE=${S(CORE)},POLE=${S(POLE)},ALONG=${S(ALONG)};
    void main(){ float a=(vUv.x-.5)*2.*PI,e=vUv.y*PI*.5; vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)); float b=asin(clamp(dot(d,POLE),-1.,1.)),l=atan(dot(d,ALONG),dot(d,CORE)); vec3 warp=vec3(fbm3(d*3.4+3.),fbm3(d*3.4+11.),fbm3(d*3.4+19.))-.5; float heart=exp(-sq(l/.46)),w=.090+.095*heart; b+=warp.x*.05+.012*sin(l*4.);
      float s1=fbm3(d*6.+31.),s2=fbm3(d*21.+5.); float band=exp(-pow(abs(b)/w,1.35))*(.34+1.15*heart)+.07*exp(-sq(b/(w*2.4)))*(.4+heart); band*=smoothstep(.12,.82,s1*.62+s2*.38)*1.5+.10; float line_=b+.030*sin(l*3.3+.8)+warp.y*.085; float river=exp(-sq(line_/(w*.17)))*(.55+.75*fbm3(d*16.+3.)); float t1=fbm3(vec3(l*5.,b*13.,2.)+warp*2.4),t2=fbm3(vec3(l*12.,b*27.,7.)+warp*3.); float dust=river*1.9+smoothstep(.50,.72,t1*.62+t2*.38)*exp(-sq(line_/(w*.62)))*1.7;
      vec3 c=mix(vec3(.46,.58,1.),vec3(1.,.72,.60),clamp(heart*exp(-sq(b/(w*.95)))*1.1+.06,0.,1.))*band; c*=exp(-dust*vec3(.90,1.15,1.40)); c+=vec3(1.,.26,.42)*smoothstep(.62,.80,fbm3(d*9.+71.))*exp(-sq(b/(w*.9)))*.16*(.4+heart);
      gl_FragColor=vec4(c*.12,1.); }`, { ...U });
  let seed = 7; const rnd = () => { seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };
  const N = 16000, at = new Float32Array(N * 3), light = new Float32Array(N * 4), all = []; for (let i = 0; i < N;) { const e = Math.asin(rnd()), a = (rnd() - .5) * 2 * Math.PI, d = dir(a, e), b = Math.abs(d[0] * POLE[0] + d[1] * POLE[1] + d[2] * POLE[2]); if (rnd() > .42 + .58 * Math.exp(-((b / .3) ** 2))) continue; const m = Math.min(1, .0125 * Math.pow(Math.max(rnd(), 1e-5), -.60)), k = rnd(), c = k < .16 ? [1, .74, .50] : k < .42 ? [1, .92, .80] : k < .8 ? [.86, .92, 1] : [.64, .78, 1]; all.push([d, [...c, m]]); i++; }
  all.sort((a, b) => b[1][3] - a[1][3]).forEach(([d, l], i) => { at.set(d, i * 3); light.set(l, i * 4); }); // the brightest first: a weak device leaves out the faintest
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(at, 3)); g.setAttribute('aLight', new T.BufferAttribute(light, 4));
  once(() => { paint.run(renderer, heaven); U.uHeaven.value = heaven.texture; });
  // near the edge of the land stars are single points of light. They also stand in the water, and there they tremble
  const stars = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, vertexShader: `${COMMON} attribute vec4 aLight; varying vec4 vL; void main(){ vec3 d=position; float e=asin(d.y),m=aLight.a; float tw=1.+.35*sin(uTime*(2.+fract(m*917.)*4.)+m*4000.)*(1.-smoothstep(.2,1.,e)); vL=vec4(aLight.rgb,pow(m,.72)*smoothstep(.03,.26,e)*uStars*tw*(uFlip>.5?.62:1.5)); float s=max((uFlip>.5?.62:1.)*uRes.y/900.,.7); gl_Position=projectionMatrix*viewMatrix*vec4(uCam+d*2000.,1.); gl_PointSize=(1.25+3.6*m)*s*2.4; if(vL.a<.004) gl_Position=vec4(2.,2.,2.,1.); }`, fragmentShader: `precision highp float; varying vec4 vL; void main(){ vec2 q=(gl_PointCoord-.5)*2.; float r=dot(q,q); gl_FragColor=vec4(vL.rgb*vL.a*(exp(-r*9.)+.06*exp(-r*2.6))*smoothstep(1.,.7,r),0.); }` })); stars.frustumCulled = false;
  stars.first = part => g.setDrawRange(0, Math.round(N * part)); return stars;
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
