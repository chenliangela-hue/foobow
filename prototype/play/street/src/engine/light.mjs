// The light of one evening after rain: a blue sky between the roofs, warm rooms, a moon, and five enamel lamps that wait at five doors.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { pass, target } from '../../../koi-release/src/engine/forge.mjs';
import { DOORS } from '../place.mjs'; import { SPILL } from './spill.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const GLOWS = 18, WIDE = 3.4;             // WIDE: how far a lamp shines to the side for every metre it hangs above
export const U = {
  uTime: { value: 0 }, uLite: { value: 0 }, uFlip: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: V(0, 0, 0) }, uAll: { value: 0 }, uWind: { value: .3 },
  uLamp: { value: Array.from({ length: DOORS }, () => new T.Vector4()) }, uGlow: { value: Array.from({ length: GLOWS }, () => new T.Vector4()) }, uGlowTo: { value: Array.from({ length: GLOWS }, () => new T.Vector4()) }, uGroup: { value: new Float32Array(8) },
  uView: { value: new T.Matrix4() }, uAo: { value: null }, uSpill: { value: null }, uCast: { value: null }, uMirror: { value: null }, uGrain: { value: grainTexture() }, uMoon: { value: V(-.035, .255, -.966).normalize() }, uPaper: { value: null }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uLite,uFlip,uAll,uWind,uGroup[8]; uniform vec2 uRes; uniform vec3 uCam,uMoon; uniform vec4 uLamp[${DOORS}],uGlow[${GLOWS}],uGlowTo[${GLOWS}]; uniform mat4 uView; uniform sampler2D uSpill,uAo,uCast,uMirror,uPaper;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec3 WARM=vec3(1.,.615,.285); const vec3 ROOM=vec3(1.,.52,.19);
float sq(float x){ return x*x; } float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
float fbm3(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise3(p); p=p*2.03+vec3(7.3,3.1,5.7); a*=.5; } return s; }
float swirl(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); } vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }`;
export const HEAVEN = /* glsl */`
const vec3 ZENITH=vec3(.0105,.0300,.0860),MIDDLE=vec3(.030,.070,.150),BELOW=vec3(.150,.150,.195),EMBER=vec3(.62,.235,.090);
vec3 heaven(vec3 d,float fine){ float e=max(d.y,0.),far=max(dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(-.32,0.,-1.))),0.); vec3 c=mix(BELOW*(.45+.55*far),MIDDLE,smoothstep(.0,.30,e)); c=mix(c,ZENITH,smoothstep(.20,.85,e)); c+=EMBER*pow(far,7.)*exp(-e*8.5);
  float m=dot(d,uMoon); if(fine>0.){ vec2 p=d.xz/(e+.22); float t=uTime*.0022,n=fbm(p*vec2(.9,2.3)+vec2(t,1.)),k=fbm(p*vec2(2.6,6.)+n*2.+vec2(t*2.,5.)),w=smoothstep(.46,.86,n+.32*(k-.5)); vec3 cl=mix(BELOW*.60,EMBER*.42,pow(far,3.)*exp(-e*4.))+vec3(.42,.47,.55)*(.30*pow(max(m,0.),24.)+.10*pow(max(m,0.),5.)); float veil=w*smoothstep(.02,.16,e); c=mix(c,cl*(.65+.6*k),veil*.70);
    vec2 s=d.xz/(e+.35)*52.,g=floor(s),r=hash2(g+3.); float on=step(.90,r.x),l=length(fract(s)-.25-r.yx*.5); c+=on*smoothstep(.11,.0,l)*(.25+pow(fract(r.x*91.),6.)*1.6)*vec3(.75,.85,1.)*.5*(1.-veil)*smoothstep(.18,.45,e)*(.75+.25*sin(uTime*(1.+2.*r.y)+r.x*30.));
    float disc=smoothstep(cos(.0165),cos(.0150),m); vec3 q=normalize(cross(uMoon,vec3(0.,1.,0.))); vec2 f=vec2(dot(d,q),dot(d,cross(q,uMoon)))*60.; float sea=smoothstep(.40,.60,fbm(f*2.1+9.))*.36; c=mix(c,vec3(.86,.79,.64)*(1.-1.35*sea),disc*(1.-.45*veil)); }
  c+=vec3(.55,.60,.68)*(pow(max(m,0.),900.)*.50+pow(max(m,0.),90.)*.10+pow(max(m,0.),12.)*.022); return c; }`;
export const LIGHT = /* glsl */`${SPILL}
float ggx(vec3 n,vec3 h,float rough){ float a2=sq(rough*rough+.0015),d=sq(max(dot(n,h),0.))*(a2-1.)+1.; return a2/(PI*d*d); }
float castTap(vec2 t,int i,float dep){ vec2 a=clamp(t*.5+.5,.004,.996); a=(a+vec2(float(i%3),float(i/3)))/vec2(3.,2.); return step(dep,textureLod(uCast,a,0.).r); }
// how much of lamp i reaches a place: the rim of the shade first, then whatever stands between
float reach(vec3 w,int i,float soft,int taps){ vec3 q=w-uLamp[i].xyz; float dep=-q.y; if(dep<.004) return 0.; vec2 t=q.xz/(dep+.075); float r=length(t),rim=smoothstep(2.75,2.05,r); if(rim<=0.) return 0.; t=q.xz/dep/${WIDE.toFixed(2)}; if(max(abs(t.x),abs(t.y))>.995) return 0.; float z=dep-.012-.010*r,s=0.; if(taps<2) return rim*castTap(t,i,z);
  float a0=swirl()*6.283; for(int k=0;k<taps;k++){ float f=float(k)*2.39996+a0,u=sqrt((float(k)+.5)/float(taps)); s+=castTap(t+vec2(cos(f),sin(f))*u*soft,i,z); } return rim*s/float(taps); }
vec3 around(vec3 n,vec3 w){ float up=clamp(w.y/7.,0.,1.),open=mix(.42,1.,up*up); float e=n.y*.5+.5; vec3 sky=mix(vec3(.040,.060,.094),vec3(.110,.200,.345),e)*open*(.35+.65*e); vec3 end=mix(BELOW,EMBER,.35)*pow(max(dot(n,normalize(vec3(-.25,.15,-1.))),0.),1.5)*.42; return sky+end*open; }
// what a smooth thing sees when it looks along d
vec3 about(vec3 d,vec3 w){ float h=(7.-w.y)/max(length(d.xz),.05); float side=abs(d.x); float sky=smoothstep(.0,.35,d.y-mix(.02,1.05,side)*.9); vec3 wall=vec3(.012,.015,.022)+WARM*.055*uAll; vec3 c=mix(wall,heaven(vec3(d.x,abs(d.y),d.z),0.),sky); for(int i=0;i<${DOORS};i++){ vec3 l=uLamp[i].xyz-w; float k=max(dot(normalize(l),d),0.); c+=WARM*uLamp[i].w*.02*pow(k,40.)/(1.+.05*dot(l,l)); } return c; }
struct Skin{ vec3 c; float rough; float ao; float metal; vec3 thin; };
vec3 lit(vec3 w,vec3 n,vec3 v,Skin s){ float ao=s.ao; if(uFlip<.5) ao*=textureLod(uAo,gl_FragCoord.xy/uRes,0.).r; vec3 E=around(n,w)*ao,shine=vec3(0.),thr=vec3(0.); float nv=max(dot(n,v),.04); vec3 f0=mix(vec3(.04),s.c,s.metal);
  for(int i=0;i<${DOORS};i++){ float P=uLamp[i].w; if(P<.003) continue; vec3 l=uLamp[i].xyz+vec3(0.,.05,0.)-w; float d2=dot(l,l); if(d2>190.) continue; float d=sqrt(d2); l/=d; float nl=dot(n,l),far=smoothstep(190.,90.,d2);
    float sh=(nl>0.||s.thin.r>0.)?reach(w+(nl>0.?n:l)*.022,i,d2<9.?.006:.012,uFlip>.5||uLite>.5?1:(d2<9.?22:d2<60.?14:5)):0.; float e=P*far/(d2+.03); E+=WARM*e*max(nl,0.)*sh*mix(ao,1.,.5); thr+=WARM*e*max(-nl,0.)*sh; if(sh>0.&&nl>0.) shine+=WARM*e*nl*sh*min(ggx(n,normalize(l+v),max(s.rough,.14)),14.);
    // the bright ground below the lamp lights the wall back, and so does the wall behind it
    vec3 g=vec3(uLamp[i].x,.05,uLamp[i].z)-w; float g2=dot(g,g); E+=vec3(1.,.50,.18)*P*far*.105*(max(dot(n,g)*inversesqrt(g2),0.)*.8+.2)/(g2+1.6)*ao; }
  if(uLite>.5){ vec4 k=spillAt(w); float one=length(k.xyz)/max(k.a,1e-5),to=dot(n,k.xyz); E+=ROOM*max(to*.85+k.a*mix(.294,.15,one),0.)*mix(ao,1.,.3); thr+=ROOM*max(-to+k.a*.25*(1.-one),0.); }
  else for(int i=0;i<${GLOWS};i++){ float P=uGlow[i].w; if(P<.003) continue; vec3 l=uGlow[i].xyz-w; float d2=dot(l,l); if(d2>120.) continue; float k=inversesqrt(d2),out_=max(-(l.x*uGlowTo[i].x+l.z*uGlowTo[i].y)*k,0.),nl=dot(n,l)*k; float e=P*out_*smoothstep(120.,50.,d2)/(d2+.55); E+=ROOM*e*max(nl*.85+.15,0.)*mix(ao,1.,.3); thr+=ROOM*e*max(-nl,0.); }
  vec3 col=s.c*(1.-s.metal)*E+s.thin*(thr+around(-n,w)*.6*ao); vec3 fr=f0+(max(vec3(1.-s.rough),f0)-f0)*pow(1.-nv,5.); col+=shine*fr*.8*ao; vec3 r=reflect(-v,n); col+=about(r,w)*fr*ao*sq(1.-s.rough*.8); return col; }
// evening haze after rain. It carries the blue of the sky and the warmth of the lane
vec3 haze(vec3 c,vec3 w){ float d=length(w-uCam),k=1.-exp(-d*.0088*exp(-max(w.y,0.)*.10)); vec3 a=mix(vec3(.040,.062,.120),vec3(.20,.135,.125),pow(max(-normalize(w-uCam).z,0.),8.)*.60)+WARM*.018*uAll; return mix(c,a,k); }`;
export const VERT = 'varying vec3 vW,vN;';
// A solid thing, and its twin, which only casts shade: for the corners (SHADE) and for the lamps (CAST).
export function thing(geometry, { vert, frag, own = {}, cast = true, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON.replace('gl_FragCoord.xy', 'vec2(0.)')}varying float vClip; uniform vec4 uFrom;\n${vert}\nvoid main(){ vec3 w=place(); vClip=w.y;\n#ifdef CAST\n vec3 q=w-uFrom.xyz; gl_Position=vec4(q.xz/${WIDE.toFixed(2)},-q.y*1.00445-.04009,-q.y); vClip=-q.y;\n#elif defined(SHADE)\n gl_Position=uView*vec4(w,1.);\n#else\n gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);\n#endif\n}`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${HEAVEN}${LIGHT}varying float vClip;\n${frag.replace('void main()', 'void seen()')}\nvoid main(){ if(uFlip>.5&&vClip<.012) discard; seen(); if(!(dot(gl_FragColor.rgb,vec3(1.))<1e5)) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=folded(gl_FragColor.rgb); }`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false;
  if (cast) { const twin = (def, f, o = {}) => { const m = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}varying float vClip; void main(){ ${f} }`, uniforms: { ...uniforms, ...o }, defines: { [def]: 1 }, side: T.DoubleSide })); m.frustumCulled = false; return m; }; mesh.twin = twin('SHADE', 'gl_FragColor=vec4(1.);'); mesh.caster = twin('CAST', 'if(vClip<.02) discard; gl_FragColor=vec4(vClip,0.,0.,1.);', { uFrom: FROM }); } return mesh;
}
export const FROM = { value: new T.Vector4() };
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
export const solid = k => { const g = new T.BufferGeometry(); const f = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)); f('position', k.p, 3); f('normal', k.n, 3); if (k.u) f('uv', k.u, 2); if (k.c) f('aTint', k.c, 4); g.setIndex(new T.BufferAttribute(new Uint32Array(k.i), 1)); return g; };
