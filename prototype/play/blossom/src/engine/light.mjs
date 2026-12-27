// The light of one morning, twice: grey after the rain, and then with the sun in it. Blossom and light arrive together, wherever a thing was picked up.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { SUN, LAKE } from '../place.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const RINGS = 6, POOLS = 6;
export const U = {
  uTime: { value: 0 }, uLite: { value: 0 }, uFlip: { value: 0 }, uWind: { value: .3 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: V(0, 0, 0) },
  uDaySky: { value: 0 }, uPlane: { value: 0 }, uFall: { value: 0 },       // how much of the morning the sky has; what is mirrored: the wet path, or later the lake; how many petals are in the air
  uCast: { value: null }, uSunView: { value: new T.Matrix4() }, uGrain: { value: grainTexture() }, uMirror: { value: null }, uMirrorAir: { value: null },
  uRing: { value: Array.from({ length: RINGS }, () => new T.Vector4(0, 0, 99, 0)) }, uBlob: { value: Array.from({ length: 5 }, () => new T.Vector4(0, 0, 1, 0)) }, uPool: { value: Array.from({ length: POOLS }, () => new T.Vector4(0, 0, 0, 0)) }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uLite,uFlip,uWind,uDaySky,uPlane,uFall; uniform vec2 uRes; uniform vec3 uCam; uniform mat4 uSunView; uniform sampler2D uCast,uMirror,uMirrorAir; uniform vec4 uRing[${RINGS}],uPool[${POOLS}],uBlob[5];
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec3 SUN=vec3(${SUN.map(v => v.toFixed(5))}); const vec3 SUNC=vec3(9.6,6.6,3.9);
float sq(float x){ return x*x; } float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
#define swirl() fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); } vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }
// how far has the spring come here? .x blossom, .y the light that follows it
vec2 known=vec2(-1.);          // a surface that asks more than once may keep the first answer here
vec2 springAt(vec3 w){
#ifdef EASY
  if(uLite>.5) return vSpring;
#endif
  if(known.x>=0.) return known; if(uDaySky>.999) return vec2(1.); float n=1.5*noise3(w*.55+3.)+.7*noise3(w*1.9),o=-9.; for(int i=0;i<${POOLS};i++){ vec4 q=uPool[i]; if(q.z>0.) o=max(o,q.z-length(w.xz-q.xy)-max(w.y,0.)*.55-n+1.1); } return max(vec2(smoothstep(0.,1.5,o),smoothstep(.2,3.4,o)),vec2(smoothstep(.35,.9,uDaySky),uDaySky)); }
float dayAt(vec3 w){ return springAt(w).y; }`;
const PETALS = /* glsl */`
// single petals lying about: how much of this spot they cover (.x), their light and dark (.y). d: how densely they lie
float onePetal(vec2 q){ q.x=abs(q.x); float w=.40*pow(max(1.-sq(q.y*1.05),0.),.62)*(1.+.35*q.y); return smoothstep(0.,.12,w-q.x)*smoothstep(1.,.93,q.y+.30*smoothstep(.14,0.,q.x)*step(0.,q.y)); }
vec2 petalsAt(vec2 p,float d){ if(d<.004) return vec2(0.); float px=max(length(dFdx(p)),length(dFdy(p))); vec2 r=vec2(0.,1.); float mean=min(d*.56,.9),far=smoothstep(.008,.022,px); if(far<1.) for(int l=0;l<4;l++){ float k=float(l); vec2 g=mat2(.8,.6,-.6,.8)*p*(13.5+2.5*k)+k*17.3; mat2 m=mat2(cos(k*1.1),sin(k*1.1),-sin(k*1.1),cos(k*1.1)); g=m*g; vec2 c=floor(g),h=hash2(c+k*31.); if(hash1(c+k*7.7+3.)>min(d*1.35,1.)) continue; vec2 q=fract(g)-.5-(h-.5)*.34; float a=h.x*37.; q=mat2(cos(a),-sin(a),sin(a),cos(a))*q/(.31+.06*h.y); float f=onePetal(q); r.y=mix(r.y,.80+.28*h.y+.16*q.y-.20*smoothstep(.25,.0,abs(q.x))*step(q.y,.2),f); r.x=max(r.x,f); } r=mix(r,vec2(mean,.93),far); return r; }
vec3 petalTone(float t){ vec3 c=mix(vec3(.52,.050,.15),vec3(.86,.38,.52),smoothstep(0.,.28,t)); c=mix(c,vec3(.95,.765,.835),smoothstep(.22,.52,t)); return mix(c,vec3(.985,.945,.955),smoothstep(.48,.86,t)); }
`, AIR = /* glsl */`
float ridge(float a,float f,float s){ return fbm(vec2(a*f+s,s*3.7)); }
vec3 heaven(vec3 d,float day,float fine){ float e=max(asin(clamp(d.y,-1.,1.)),0.); float s=max(dot(d,SUN),0.); vec2 h=normalize(d.xz+1e-5); float to=max(dot(h,normalize(SUN.xz)),0.);
  vec3 a=mix(vec3(.53,.555,.60),vec3(.30,.345,.42),smoothstep(0.,.9,e))*(.84+.20*to*to);
  vec3 b=mix(mix(vec3(.44,.53,.78),vec3(1.08,.76,.62),pow(to,3.)),mix(vec3(.34,.50,.86),vec3(.62,.66,.88),pow(to,2.)),smoothstep(.0,.30,e)); b=mix(b,vec3(.105,.245,.60),smoothstep(.20,.95,e)); b+=vec3(1.9,1.32,.88)*(.36*pow(s,60.)+.085*pow(s,9.));
  if(fine>0.){ vec2 p=d.xz/(max(d.y,0.)+.24); float n=fbm(p*vec2(.65,1.15)+vec2(uTime*.004,2.)),m=fbm(p*vec2(2.3,3.9)+n*2.+9.); float w=smoothstep(.44,.80,n+.34*(m-.5))*smoothstep(.04,.22,e); b=mix(b,mix(vec3(.95,.86,.96),vec3(1.60,1.25,1.08),pow(to,2.)),w*.66); a*=1.-.13*w+.07*m;
    a+=vec3(.30,.30,.29)*smoothstep(.9994,.99985,s)*.5+.10*pow(s,60.); b+=vec3(72.,56.,38.)*smoothstep(.99965,.9998,s)+vec3(5.,3.6,2.2)*pow(s,900.)+vec3(1.6,1.1,.65)*pow(s,160.); }
  return mix(a,b*.80,day); }
// hills beyond the lake, and the trees of the other shore: paper cuts that the mist takes away
vec3 beyond(vec3 d,float day,float fine){ vec3 c=heaven(d,day,fine); float e=asin(clamp(d.y,-1.,1.)),a=atan(d.x,-d.z); vec3 low=heaven(normalize(vec3(d.x,.035,d.z)),day,0.); vec3 ink=mix(vec3(.22,.26,.33),vec3(.105,.165,.315),day);
  for(int i=0;i<3;i++){ float k=float(i),t=.115-.034*k+.075*(ridge(a,4.2+2.6*k,3.+7.*k)-.5)+(i==0?.050*exp(-sq((a-.62)*5.)):0.); if(i==2) t=.017+.011*noise(vec2(a*48.,2.))+.005*noise(vec2(a*130.,7.))+.0022*noise(vec2(a*420.,5.)); float in_=smoothstep(.0016,-.0016,e-t); vec3 h=mix(ink,low,(i==0?.58:i==1?.36:.18)+(i==2?.35:.42)*smoothstep(t,0.,e)); c=mix(c,h,in_); } return c; }
// mist: thick on the water, thin above. What it adds without a sun; the sun's part is worked out ray by ray later
float airTo(vec3 w,float day){ float d=length(w-uCam); float up=max(w.y,0.),ey=max(abs(uCam.y),0.),lo=min(up,ey),hi=max(max(up,ey),lo+.4); float m=(exp(-lo/3.2)-exp(-hi/3.2))*3.2/(hi-lo); return 1.-exp(-d*mix(.0125+.0170*m,.0022+.0060*m,day)); }
vec3 airOf(vec3 w,float day){ vec3 r=normalize(w-uCam); return heaven(normalize(vec3(r.x,.05+.5*max(r.y,0.),r.z)),day,0.)*mix(.90,.62,day); }
vec3 mistOn(vec3 c,vec3 w){
#ifdef EASY
  if(uLite>.5) return mix(c,vAir.rgb,vAir.a);
#endif
  float y=dayAt(w); return mix(c,airOf(w,y),airTo(w,y)); }`;
export const HEAVEN = PETALS + AIR;
export const LIGHT = /* glsl */`
float sunAt(vec3 w,float bias,float wide){ vec4 q=uSunView*vec4(w,1.); vec3 p=q.xyz*.5+.5; if(any(lessThan(p,vec3(.002)))||any(greaterThan(p,vec3(.998)))) return 1.; float s=0.,t=swirl()*6.283; int n=uLite>.5?4:12; for(int i=0;i<n;i++){ float a=float(i)*2.39996+t,r=sqrt((float(i)+.5)/float(n))*wide; s+=step(p.z-bias,textureLod(uCast,p.xy+vec2(cos(a),sin(a))*r,0.).r); } return s/float(n); }
// what comes from everywhere else: grey cloud before; blue sky, and the pink of ten thousand blossoms after
vec3 around(vec3 n,float day){ float to=dot(n,normalize(vec3(SUN.x,.25,SUN.z)))*.5+.5; vec3 a=mix(vec3(.105,.110,.120),vec3(.42,.455,.53),n.y*.5+.5); vec3 b=mix(vec3(.335,.275,.345),vec3(.47,.53,.76),n.y*.5+.5)+vec3(.95,.66,.48)*pow(to,3.)*.42; return mix(a,b,day); }
struct Skin{ vec3 c; float rough; float ao; float gloss; vec3 thin; };
float ggx(float nh,float r){ float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d); }
vec3 lit(vec3 w,vec3 n,vec3 v,Skin s,float bias){ float day=dayAt(w); float sun=sunAt(w+n*.03,bias,.00055)*day; vec3 c=mix(vec3(lum(s.c)),s.c,mix(.80,1.,day)); float nl=dot(n,SUN); vec3 col=c*(around(n,day)*s.ao+SUNC*sun*max(nl,0.)*.42); col+=s.thin*(around(-n,day)*.6*s.ao+SUNC*sun*(.30*max(-nl,0.)+.55*pow(max(dot(-v,SUN),0.),6.)+.10));
  float f=.04+max(.90-s.rough,.0)*pow(1.-max(dot(n,v),0.),5.); if(uLite<.5||s.gloss>.25){ vec3 r=reflect(-v,n); r.y=abs(r.y); col+=s.gloss*f*heaven(r,day,0.)*s.ao; } vec3 h=normalize(SUN+v); col+=s.gloss*SUNC*sun*ggx(max(dot(n,h),0.),s.rough)*max(nl,0.)*f*.8; return col; }`;
// For weak devices: how far the spring has come, and the mist, are worked out at the corners of a triangle and not at every dot.
const EASY = 'varying vec2 vSpring; varying vec4 vAir;\n', CORNER = 'if(uLite>.5){ vSpring=springAt(w); vAir=vec4(airOf(w,vSpring.y),airTo(w,vSpring.y)); } else { vSpring=vec2(0.); vAir=vec4(0.); }';
// A solid thing. Its caster is what the sun sees of it, drawn once.
export function thing(geometry, { vert, frag, own = {}, cast = true, mask = '', cover = false, bias = 0, easy = true, ...extra }) {
  const uniforms = { ...U, ...own }, vs = (end, more = '') => `${COMMON}${more && EASY}${more && AIR}varying float vClip;\n${vert}\nvoid main(){ vec3 w=place(); vClip=w.y; ${end} ${more} }`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: vs('gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);', easy ? CORNER : ''), fragmentShader: `${easy ? '#define EASY\n' + EASY : ''}${COMMON}${HEAVEN}${LIGHT}varying float vClip;\n${frag.replace('void main()', 'void seen()')}\nvoid main(){ if(uFlip>.5&&vClip<uPlane) discard; seen(); if(!(dot(gl_FragColor.rgb,vec3(1.))<1e5)) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=folded(gl_FragColor.rgb); }`, uniforms, side: T.DoubleSide, alphaToCoverage: cover, ...extra })); mesh.frustumCulled = false;
  if (cast) { mesh.caster = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: vs('gl_Position=uSunView*vec4(w,1.);'), fragmentShader: `${COMMON}${mask || 'void main(){ gl_FragColor=vec4(1.); }'}`, uniforms, side: T.DoubleSide })); mesh.caster.frustumCulled = false; } return mesh;
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
export function solid({ p, n, u, a, i }) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); if (n) g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); if (u) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); if (a) g.setAttribute('aS', new T.BufferAttribute(new Float32Array(a), 4)); g.setIndex(new T.BufferAttribute(new Uint32Array(i), 1)); return g; }
export const random = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function createSky() {
  const uTan = { value: new T.Vector2(1, 1) };
  const m = thing(new T.PlaneGeometry(2, 2), { cast: false, easy: false, own: { uTan }, depthWrite: false, depthTest: false, vert: 'varying vec3 vD; vec3 place(){ return vec3(0.); }', frag: 'varying vec3 vD; void main(){ vec3 d=normalize(vD); float day=uDaySky; if(uFlip>.5) d.y=abs(d.y); vec3 c=beyond(d,day,1.); gl_FragColor=vec4(c,1.); }' });
  m.material.vertexShader = `${COMMON}varying float vClip; varying vec3 vD; uniform vec2 uTan; void main(){ vClip=1.; vec3 e=vec3(position.xy*uTan,-1.); vD=transpose(mat3(viewMatrix))*e; gl_Position=vec4(position.xy,.99999,1.); }`; m.renderOrder = -1; return m;
}
