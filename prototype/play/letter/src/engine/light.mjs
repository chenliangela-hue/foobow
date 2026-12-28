// Two hours of one place: sunrise, when a letter leaves (uNight 0), and the full moon, when it arrives (uNight 1).
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { SUN, MOON, CLOUD, LAMP } from '../place.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const U = {
  uTime: { value: 0 }, uLite: { value: 0 }, uWind: { value: .3 }, uDrift: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: V(0, 0, 0) }, uNight: { value: 0 },
  uLamp: { value: new T.Vector4(...LAMP, 1) }, uKey: { value: V(...SUN) }, uCast: { value: null }, uSunView: { value: new T.Matrix4() }, uOwn: { value: null }, uOwnView: { value: new T.Matrix4() }, uGrain: { value: grainTexture() }
};
const v3 = v => `vec3(${v.map(n => n.toFixed(5))})`;
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uLite,uWind,uDrift,uNight; uniform vec2 uRes; uniform vec3 uCam,uKey; uniform vec4 uLamp; uniform mat4 uSunView,uOwnView; uniform sampler2D uCast,uOwn;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec3 SUN=${v3(SUN)}; const vec3 MOON=${v3(MOON)}; const float CLOUD=${CLOUD.toFixed(3)}; const vec3 LAMPC=vec3(4.6,1.95,.52);
#define KEYC mix(vec3(11.5,5.7,2.05),vec3(1.02,1.24,1.66),uNight)*abs(1.-2.*uNight)
float sq(float x){ return x*x; } float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
#define swirl() fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); } vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }`;
export const HEAVEN = /* glsl */`
vec3 dawnSky(vec3 d,float fine){ float e=asin(clamp(d.y,-1.,1.)),up=max(e,0.),s=max(dot(d,SUN),0.),to=max(dot(normalize(d.xz+1e-5),normalize(SUN.xz)),0.);
  vec3 low=mix(vec3(.60,.40,.46),vec3(1.62,.74,.27),pow(to,6.)),mid=mix(vec3(.30,.33,.58),vec3(.92,.55,.44),pow(to,4.)),high=vec3(.085,.165,.37);
  vec3 r=mix(low,mid,smoothstep(0.,.17,up)); r=mix(r,high,smoothstep(.05,.62,up)*(1.-.35*pow(to,5.))); r*=.80;
  r+=vec3(2.6,1.02,.28)*(.52*pow(s,60.)+.10*pow(s,8.));
  if(fine>0.){ if(e>.054){ vec2 p=d.xz/(max(d.y,0.)+.16); float n=fbm(p*vec2(.42,1.7)+vec2(uTime*.002,5.)),m=fbm(p*vec2(1.5,6.4)+n*2.2+9.),k=fbm(p*vec2(5.,17.)+m*3.);
    float w=smoothstep(.46,.86,n+.34*(m-.5)+.10*(k-.5))*smoothstep(.055,.24,e); r=mix(r,mix(vec3(.82,.50,.54),vec3(2.3,1.02,.46),pow(to,3.))*(.55+.75*pow(to,2.)),w*.66); }
    r+=vec3(88.,52.,22.)*smoothstep(.99935,.99962,s)+vec3(6.,2.7,.8)*pow(s,1100.)+vec3(1.3,.55,.16)*pow(s,190.); }
  return r; }
vec3 moonSky(vec3 d,float fine){ float e=asin(clamp(d.y,-1.,1.)),up=max(e,0.),s=max(dot(d,MOON),0.),to=max(dot(normalize(d.xz+1e-5),normalize(MOON.xz)),0.);
  vec3 r=mix(mix(vec3(.052,.080,.150),vec3(.115,.150,.235),pow(to,3.)),vec3(.0075,.0165,.052),smoothstep(-.02,.72,up)); r+=vec3(.26,.32,.44)*(.55*pow(s,26.)+.16*pow(s,5.));
  if(fine>0.){ vec2 p=d.xz/(max(d.y,0.)+.18); float n=fbm(p*vec2(.45,1.5)+vec2(uTime*.003,2.)),m=fbm(p*vec2(1.6,5.8)+n*2.+4.),w=smoothstep(.50,.90,n+.34*(m-.5))*smoothstep(.05,.24,e);
    vec2 g=vec2(atan(d.x,-d.z),e)*150.,c=floor(g); vec2 h=hash2(c); float tw=.75+.25*sin(uTime*(1.+3.*h.x)+h.y*40.); r+=vec3(.85,.93,1.1)*smoothstep(.10,.0,length(fract(g)-.2-.6*h))*step(.962,hash1(c+7.))*pow(hash1(c+3.),2.)*2.2*tw*(1.-w)*smoothstep(.03,.2,e)*(1.-.85*pow(s,14.));
    float a=acos(clamp(dot(d,MOON),-1.,1.))/.052; if(a<1.06){ vec3 x=normalize(cross(vec3(0.,1.,0.),MOON)),y=cross(MOON,x); vec2 q=vec2(dot(d,x),dot(d,y))/.052; float sea=smoothstep(.44,.66,fbm(q*1.25+vec2(3.2,8.4))+.10*(fbm(q*5.)-.5)),rim=sqrt(max(1.-a*a,0.)); vec3 face=vec3(3.5,3.25,2.70)*(1.-.40*sea)*(.80+.20*rim)*(1.+.12*(fbm(q*9.+4.)-.5)); r=mix(r,face,smoothstep(1.02,.985,a)); }
    r=mix(r,vec3(.24,.29,.40)*(.35+1.5*pow(s,18.)),w*.55); r+=vec3(.9,.95,1.)*.34*pow(s,420.)+vec3(.34,.40,.52)*.30*pow(s,90.); }
  return r; }
vec3 heaven(vec3 d,float fine){ if(uNight<.001) return dawnSky(d,fine); if(uNight>.999) return moonSky(d,fine); return mix(dawnSky(d,fine),moonSky(d,fine),uNight); }
// far ranges: paper cuts, each paler than the one before it
vec3 beyond(vec3 d,float fine){ float e=asin(clamp(d.y,-1.,1.)),a=atan(d.x,-d.z); vec3 low=heaven(normalize(vec3(d.x,.03,d.z)),0.); vec3 ink=mix(vec3(.17,.155,.29),vec3(.020,.032,.066),uNight); if(e<-.03) return mix(ink,low,.78); // below the ranges only the nearest one is seen
  vec3 c=heaven(d,fine);
  for(int i=0;i<3;i++){ float k=float(i),q=5.+3.6*k,s=3.+7.*k,b=fbm(vec2(a*q+s,s)),j=1.-abs(2.*noise(vec2(a*q*2.3+s,s*2.))-1.); float t=.030-.010*k+(.070-.012*k)*(.62*b+.38*j*b*1.5-.34); float in_=smoothstep(.0012,-.0012,e-t); vec3 h=mix(ink,low,.70-.17*k+.42*smoothstep(t,-.03,e)); c=mix(c,h,in_); } return c; }
// what lies between the eye and a place
float airTo(vec3 w){ float d=length(w-uCam); float lo=min(w.y,uCam.y)-CLOUD,hi=max(max(w.y,uCam.y)-CLOUD,lo+.5); float m=(exp(-max(lo,-4.)/7.)-exp(-max(hi,-3.5)/7.))*7./(hi-lo); return 1.-exp(-d*(.00125+.0052*m)); }
vec3 airOf(vec3 w){ vec3 r=normalize(w-uCam); return heaven(normalize(vec3(r.x,.035+.6*max(r.y,0.),r.z)),0.)*mix(.86,1.05,uNight); }
vec3 mistOn(vec3 c,vec3 w){ return mix(c,airOf(w),airTo(w)); }`;
export const LIGHT = /* glsl */`
float hidden(sampler2D m,vec3 p,float bias,float wide,int n){ float s=0.,t=swirl()*6.283; for(int i=0;i<n;i++){ float a=float(i)*2.39996+t,r=sqrt((float(i)+.5)/float(n))*wide; s+=step(p.z-bias,textureLod(m,p.xy+vec2(cos(a),sin(a))*r,0.).r); } return s/float(n); }
float sunAt(vec3 w,float bias){ float s=1.; vec3 p=(uSunView*vec4(w,1.)).xyz*.5+.5; if(all(greaterThan(p,vec3(.002)))&&all(lessThan(p,vec3(.998)))) s=hidden(uCast,p,bias,.0011,uLite>.5?4:14); vec3 o=(uOwnView*vec4(w,1.)).xyz*.5+.5; if(all(greaterThan(o,vec3(.004)))&&all(lessThan(o,vec3(.996)))) s*=hidden(uOwn,o,bias*1.3,.010,uLite>.5?5:16); return s; }
vec3 around(vec3 n){ vec3 k=normalize(vec3(uKey.x,.22,uKey.z)); float to=dot(n,k)*.5+.5; vec3 a=mix(vec3(.150,.105,.115),vec3(.235,.270,.420),n.y*.5+.5)+vec3(1.10,.52,.24)*pow(to,3.)*.52,b=mix(vec3(.014,.018,.030),vec3(.030,.046,.088),n.y*.5+.5)+vec3(.085,.110,.160)*pow(to,3.)*.6; return mix(a,b,uNight); }
struct Skin{ vec3 c; float rough; float ao; float gloss; vec3 thin; };
float ggx(float nh,float r){ float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d); }
vec3 lit(vec3 w,vec3 n,vec3 v,Skin s,float bias){ float sun=sunAt(w+n*.004,bias),nl=dot(n,uKey); vec3 K=KEYC,col=s.c*(around(n)*s.ao+K*sun*max(nl,0.)*.40); col+=s.thin*(around(-n)*.55*s.ao+K*sun*(.30*max(-nl,0.)+.55*pow(max(dot(-v,uKey),0.),7.)*step(nl,.25)));
  float f=.04+max(.92-s.rough,0.)*pow(1.-max(dot(n,v),0.),5.); if(uLite<.5||s.gloss>.3){ vec3 r=reflect(-v,n); r.y=abs(r.y); col+=s.gloss*f*heaven(r,0.)*s.ao; } vec3 h=normalize(uKey+v); col+=s.gloss*K*sun*ggx(max(dot(n,h),0.),s.rough)*max(nl,0.)*f*.8;
  vec3 l=uLamp.xyz-w; float d2=dot(l,l); if(d2<40.){ l/=sqrt(d2); float k=uLamp.w/(d2+.035)*mix(.22,1.,uNight); col+=LAMPC*k*(s.c*max(dot(n,l),0.)+s.thin*.30*max(-dot(n,l),0.))*s.ao*.115; vec3 h2=normalize(l+v); col+=LAMPC*k*s.gloss*ggx(max(dot(n,h2),0.),max(s.rough,.22))*max(dot(n,l),0.)*f*.05; } return col; }`;
export function thing(geometry, { vert, frag, own = {}, cast = true, mask = '', cover = false, air = true, ...extra }) {
  const uniforms = { ...U, ...own }, vs = end => `${COMMON}\n${vert}\nvoid main(){ vec3 w=place(); ${end} }`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: vs('gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);'), fragmentShader: `${COMMON}${HEAVEN}${LIGHT}\n${frag.replace('void main()', 'void seen()')}\nvoid main(){ seen(); if(!(dot(gl_FragColor.rgb,vec3(1.))<1e5)) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=folded(gl_FragColor.rgb); }`, uniforms, side: T.DoubleSide, alphaToCoverage: cover, ...extra })); mesh.frustumCulled = false;
  if (cast) { const view = cast === 'own' ? 'uOwnView' : 'uSunView'; mesh.caster = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: vs(`gl_Position=${view}*vec4(w,1.);`), fragmentShader: `${COMMON}${mask || 'void main(){ gl_FragColor=vec4(1.); }'}`, uniforms, side: T.DoubleSide })); mesh.caster.frustumCulled = false; mesh.caster.own = cast === 'own'; } return mesh;
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
export function solid({ p, n, u, a, i }) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); if (n) g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); if (u) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); if (a) g.setAttribute('aS', new T.BufferAttribute(new Float32Array(a), 4)); g.setIndex(new T.BufferAttribute(new Uint32Array(i), 1)); return g; }
export function createSky() {
  const uTan = { value: new T.Vector2(1, 1) };
  const m = thing(new T.PlaneGeometry(2, 2), { cast: false, own: { uTan }, depthWrite: false, depthTest: false, vert: 'varying vec3 vD; vec3 place(){ return vec3(0.); }', frag: 'varying vec3 vD; void main(){ vec3 d=normalize(vD); gl_FragColor=vec4(beyond(d,1.),1.); }' });
  m.material.vertexShader = `${COMMON}varying vec3 vD; uniform vec2 uTan; void main(){ vec3 e=vec3(position.xy*uTan,-1.); vD=transpose(mat3(viewMatrix))*e; gl_Position=vec4(position.xy,.99999,1.); }`; m.renderOrder = -1; return m;
}
