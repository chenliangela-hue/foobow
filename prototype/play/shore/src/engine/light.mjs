// The light of one morning, twice: as it is now, grey and without a sun, and as it will be. The mirror already shows the second.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { SUN } from '../place.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const RINGS = 14, POOLS = 6;
export const U = {
  uTime: { value: 0 }, uLite: { value: 0 }, uFlip: { value: 0 }, uWind: { value: .3 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: V(0, 0, 0) },
  uRise: { value: -6 }, uDaySky: { value: 0 }, uAhead: { value: 1 },       // how high the light has climbed; how much of it the sky has; what the mirror shows
  uCast: { value: null }, uSunView: { value: new T.Matrix4() }, uGrain: { value: grainTexture() }, uMirror: { value: null }, uMirrorAir: { value: null },
  uRing: { value: Array.from({ length: RINGS }, () => new T.Vector4(0, 0, 99, 0)) }, uPool: { value: Array.from({ length: POOLS }, () => new T.Vector4(0, 0, 0, 0)) }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uLite,uFlip,uWind,uRise,uDaySky,uAhead; uniform vec2 uRes; uniform vec3 uCam; uniform mat4 uSunView; uniform sampler2D uCast,uMirror,uMirrorAir; uniform vec4 uRing[${RINGS}],uPool[${POOLS}];
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec3 SUN=vec3(${SUN.map(v => v.toFixed(5))}); const vec3 SUNC=vec3(9.2,5.0,1.95);
float sq(float x){ return x*x; } float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
#define swirl() fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); } vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }
// has the morning reached this place yet?
float dayAt(vec3 w){
#ifdef EASY
  if(uLite>.5) return vDay;
#endif
  if(uFlip>.5) return uAhead; return smoothstep(uRise,uRise-7.,w.y+1.6*noise3(w*.21+3.)); }`;
export const HEAVEN = /* glsl */`
float ridge(float a,float f,float s){ return fbm(vec2(a*f+s,s*3.7)); }
vec3 heaven(vec3 d,float day,float fine){ float e=max(asin(clamp(d.y,-1.,1.)),0.); float s=max(dot(d,SUN),0.); vec2 h=normalize(d.xz+1e-5); float to=max(dot(h,normalize(SUN.xz)),0.);
  vec3 a=mix(vec3(.50,.545,.605),vec3(.26,.325,.43),smoothstep(0.,.75,e))*(.80+.26*to*to);
  vec3 b=mix(mix(vec3(.46,.30,.36),vec3(1.30,.62,.30),pow(to,2.5)),mix(vec3(.36,.30,.42),vec3(.86,.50,.36),pow(to,2.)),smoothstep(.0,.26,e)); b=mix(b,vec3(.17,.23,.40),smoothstep(.14,.72,e)); b+=vec3(1.9,.80,.24)*(.50*pow(s,22.)+.16*pow(s,5.));
  if(fine>0.){ vec2 p=d.xz/(max(d.y,0.)+.20); float n=fbm(p*vec2(.55,1.7)+vec2(uTime*.003,2.)),m=fbm(p*vec2(1.9,5.5)+n*2.+9.); float w=smoothstep(.46,.86,n+.30*(m-.5))*smoothstep(.05,.24,e); b=mix(b,vec3(1.55,.72,.42)*(.45+.9*pow(to,2.)),w*.62); a*=1.-.10*w;
    a+=vec3(.33,.31,.28)*smoothstep(.99955,.99975,s)+.10*pow(s,60.); b+=vec3(70.,46.,22.)*smoothstep(.99962,.99978,s)+vec3(5.,2.7,1.)*pow(s,900.)+vec3(1.6,.8,.28)*pow(s,160.); }
  return mix(a,b,day); }
// hills beyond the lake, and the trees of the other shore: paper cuts that the mist takes away
// a tower on the second hill: five floors, five curved roofs
float tower(vec2 q){ q.x=abs(q.x); if(q.x>4.||q.y<-3.||q.y>9.) return 0.; float s=0.,aa=.12; for(int i=0;i<4;i++){ float k=float(i),y=q.y-1.55*k,w=1.75-.30*k; s=max(s,smoothstep(aa,-aa,q.x-w*.72)*step(-3.,y)*smoothstep(1.3+aa,1.3-aa,y)); float roof=1.30-.42*smoothstep(0.,w*1.35,q.x)+.24*smoothstep(w*.8,w*1.35,q.x); s=max(s,smoothstep(aa,-aa,q.x-w*1.35)*smoothstep(aa,-aa,y-roof)*smoothstep(-aa,aa,y-roof+.40)); } s=max(s,smoothstep(.12,-.05,q.x-.16*(8.6-q.y)/2.4)*step(5.,q.y)*step(q.y,8.6)); return s; }
vec3 beyond(vec3 d,float day,float fine){ vec3 c=heaven(d,day,fine); float e=asin(clamp(d.y,-1.,1.)),a=atan(d.x,-d.z); vec3 low=heaven(normalize(vec3(d.x,.035,d.z)),day,0.); vec3 ink=mix(vec3(.20,.245,.33),vec3(.21,.10,.14),day);
  for(int i=0;i<3;i++){ float k=float(i),t=.115-.034*k+.075*(ridge(a,4.2+2.6*k,3.+7.*k)-.5)+(i==0?.050*exp(-sq((a-.62)*5.)):0.); if(i==2) t=.018+.012*noise(vec2(a*90.,2.))+.008*noise(vec2(a*260.,7.)); float in_=smoothstep(.0016,-.0016,e-t); if(i==1) in_=max(in_,tower(vec2(a-.70,e-.070)/.0095)); vec3 h=mix(ink,low,(i==0?.60:i==1?.36:.16)+(i==2?.35:.42)*smoothstep(t,0.,e)); c=mix(c,h,in_); } return c; }
// mist: thick on the water, thin above. What it adds without a sun; the sun's part is worked out ray by ray later
float airTo(vec3 w,float day){ float d=length(w-uCam); float up=max(w.y,0.),ey=max(abs(uCam.y),0.),lo=min(up,ey),hi=max(max(up,ey),lo+.4); float m=(exp(-lo/3.2)-exp(-hi/3.2))*3.2/(hi-lo); return 1.-exp(-d*mix(.0135+.0200*m,.0030+.0075*m,day)); }
vec3 airOf(vec3 w,float day){ vec3 r=normalize(w-uCam); return heaven(normalize(vec3(r.x,.05+.5*max(r.y,0.),r.z)),day,0.)*mix(.90,.62,day); }
vec3 mistOn(vec3 c,vec3 w){
#ifdef EASY
  if(uLite>.5) return mix(c,vAir.rgb,vAir.a);
#endif
  float y=dayAt(w); return mix(c,airOf(w,y),airTo(w,y)); }`;
export const LIGHT = /* glsl */`
float sunAt(vec3 w,float bias,float wide){ vec4 q=uSunView*vec4(w,1.); vec3 p=q.xyz*.5+.5; if(any(lessThan(p,vec3(.002)))||any(greaterThan(p,vec3(.998)))) return 1.; float s=0.,t=swirl()*6.283; int n=uLite>.5?4:12; for(int i=0;i<n;i++){ float a=float(i)*2.39996+t,r=sqrt((float(i)+.5)/float(n))*wide; s+=step(p.z-bias,textureLod(uCast,p.xy+vec2(cos(a),sin(a))*r,0.).r); } return s/float(n); }
vec3 around(vec3 n,float day){ float to=dot(n,normalize(vec3(SUN.x,.25,SUN.z)))*.5+.5; vec3 a=mix(vec3(.105,.115,.140),vec3(.43,.49,.60),n.y*.5+.5); vec3 b=mix(vec3(.070,.036,.036),vec3(.140,.115,.125),n.y*.5+.5)+vec3(.95,.38,.14)*pow(to,4.)*.55; return mix(a,b,day); }
struct Skin{ vec3 c; float rough; float ao; float gloss; vec3 thin; };
float ggx(float nh,float r){ float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d); }
vec3 lit(vec3 w,vec3 n,vec3 v,Skin s,float bias){ float day=dayAt(w); float sun=sunAt(w+n*.03,bias,.00055)*day; vec3 c=mix(vec3(lum(s.c)),s.c,mix(.80,1.,day)); float nl=dot(n,SUN); vec3 col=c*(around(n,day)*s.ao+SUNC*sun*max(nl,0.)*.42); col+=s.thin*(around(-n,day)*.6*s.ao+SUNC*sun*(.30*max(-nl,0.)+.55*pow(max(dot(-v,SUN),0.),6.)+.10));
  float f=.04+max(.90-s.rough,.0)*pow(1.-max(dot(n,v),0.),5.); if(uLite<.5||s.gloss>.25){ vec3 r=reflect(-v,n); r.y=abs(r.y); col+=s.gloss*f*heaven(r,day,0.)*s.ao; } vec3 h=normalize(SUN+v); col+=s.gloss*SUNC*sun*ggx(max(dot(n,h),0.),s.rough)*max(nl,0.)*f*.8; return col; }`;
// For weak devices: how far the morning has come, and the mist, are worked out at the corners of a triangle and not at every dot.
const EASY = 'varying float vDay; varying vec4 vAir;\n', AIR = HEAVEN, CORNER = 'if(uLite>.5){ vDay=dayAt(w); vAir=vec4(airOf(w,vDay),airTo(w,vDay)); } else { vDay=0.; vAir=vec4(0.); }';
// A solid thing. Its caster is what the sun sees of it, drawn once.
export function thing(geometry, { vert, frag, own = {}, cast = true, mask = '', cover = false, easy = true, ...extra }) {
  const uniforms = { ...U, ...own }, vs = (end, more = '') => `${COMMON}${more && EASY}${more && AIR}varying float vClip;\n${vert}\nvoid main(){ vec3 w=place(); vClip=w.y; ${end} ${more} }`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: vs('gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);', easy ? CORNER : ''), fragmentShader: `${easy ? '#define EASY\n' + EASY : ''}${COMMON}${HEAVEN}${LIGHT}varying float vClip;\n${frag.replace('void main()', 'void seen()')}\nvoid main(){ if(uFlip>.5&&vClip<.0) discard; seen(); if(!(dot(gl_FragColor.rgb,vec3(1.))<1e5)) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=folded(gl_FragColor.rgb); }`, uniforms, side: T.DoubleSide, alphaToCoverage: cover, ...extra })); mesh.frustumCulled = false;
  if (cast) { mesh.caster = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: vs('gl_Position=uSunView*vec4(w,1.);'), fragmentShader: `${COMMON}${mask || 'void main(){ gl_FragColor=vec4(1.); }'}`, uniforms, side: T.DoubleSide })); mesh.caster.frustumCulled = false; } return mesh;
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
export function solid({ p, n, u, a, i }) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); if (n) g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); if (u) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); if (a) g.setAttribute('aS', new T.BufferAttribute(new Float32Array(a), 4)); g.setIndex(new T.BufferAttribute(new Uint32Array(i), 1)); return g; }
export const random = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function createSky() {
  const uTan = { value: new T.Vector2(1, 1) };
  const m = thing(new T.PlaneGeometry(2, 2), { cast: false, easy: false, own: { uTan }, depthWrite: false, depthTest: false, vert: 'varying vec3 vD; vec3 place(){ return vec3(0.); }', frag: 'varying vec3 vD; void main(){ vec3 d=normalize(vD); float day=uFlip>.5?uAhead:uDaySky; if(uFlip>.5) d.y=abs(d.y); vec3 c=beyond(d,day,1.); gl_FragColor=vec4(c,1.); }' });
  m.material.vertexShader = `${COMMON}varying float vClip; varying vec3 vD; uniform vec2 uTan; void main(){ vClip=1.; vec3 e=vec3(position.xy*uTan,-1.); vD=transpose(mat3(viewMatrix))*e; gl_Position=vec4(position.xy,.99999,1.); }`; m.renderOrder = -1; return m;
}
