// The light of one morning, from the blue hour to the first sun, and the mist that hides it. Where a sound was heard, the mist has opened.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { SUN, SOUNDS } from '../place.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const RINGS = 14;
export const U = {
  uTime: { value: 0 }, uLite: { value: 0 }, uFlip: { value: 0 }, uWind: { value: .3 }, uDrift: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: V(0, 0, 0) },
  uDay: { value: 0 }, uSun: { value: 0 }, uAll: { value: 0 }, uOpen: { value: V(0, 0, 0) }, uLook: { value: new T.Vector2(0, 0) },        // the hour; the sun; the mist: gone everywhere, gone at each sound, thinner where somebody looks
  uLamp: { value: new T.Vector4(-2, 1, -3, 1) },
  uCast: { value: null }, uSunView: { value: new T.Matrix4() }, uGrain: { value: grainTexture() }, uMirror: { value: null }, uMirrorAir: { value: null },
  uRing: { value: Array.from({ length: RINGS }, () => new T.Vector4(0, 0, 99, 0)) }
};
const f = n => n.toFixed(4), open = SOUNDS.map((s, i) => `o=max(o,uOpen.${'xyz'[i]}*smoothstep(${f(s.wide + .16)},${f(s.wide - .20)},away(az-(${f(s.at)}),${['-1.', '0.', '1.'][i]})+n));`).join(' ');
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uLite,uFlip,uWind,uDrift,uDay,uSun,uAll; uniform vec2 uRes,uLook; uniform vec3 uCam,uOpen; uniform vec4 uLamp; uniform mat4 uSunView; uniform sampler2D uCast,uMirror,uMirrorAir; uniform vec4 uRing[${RINGS}];
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec3 SUN=vec3(${SUN.map(v => v.toFixed(5))}); const vec3 SUNC=vec3(10.5,5.6,2.15); const vec3 LAMPC=vec3(5.2,2.05,.52);
float sq(float x){ return x*x; } float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
#define swirl() fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); } vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }`;
export const HEAVEN = /* glsl */`
float ridge(float a,float q,float s){ return fbm(vec2(a*q+s,s*3.7)); }
vec3 heaven(vec3 d,float fine){ float e=max(asin(clamp(d.y,-1.,1.)),0.),s=max(dot(d,SUN),0.),to=max(dot(normalize(d.xz+1e-5),normalize(SUN.xz)),0.),k1=smoothstep(0.,.52,uDay),k2=smoothstep(.50,1.,uDay);
  vec3 a=mix(vec3(.135,.205,.335)*(.85+.45*to*to),vec3(.026,.052,.125),smoothstep(0.,.80,e));
  vec3 b=mix(mix(vec3(.36,.34,.50),vec3(1.02,.47,.38),pow(to,3.)),mix(vec3(.24,.27,.45),vec3(.56,.38,.45),pow(to,2.)),smoothstep(0.,.20,e)); b=mix(b,vec3(.085,.135,.29),smoothstep(.12,.80,e));
  vec3 c=mix(mix(vec3(.40,.33,.43),vec3(1.12,.50,.22),pow(to,5.)),mix(vec3(.31,.34,.50),vec3(.80,.50,.38),pow(to,3.)),smoothstep(0.,.22,e)); c=mix(c,vec3(.115,.20,.42),smoothstep(.08,.66,e)); c*=.86; c+=vec3(2.1,.86,.26)*(.46*pow(s,44.)+.075*pow(s,7.));
  vec3 r=mix(mix(a,b,k1),c,k2);
  if(fine>0.){ vec2 p=d.xz/(max(d.y,0.)+.20); float n=fbm(p*vec2(.50,1.6)+vec2(uTime*.003,5.)),m=fbm(p*vec2(1.7,5.2)+n*2.+9.),w=smoothstep(.45,.84,n+.32*(m-.5))*smoothstep(.05,.24,e); r=mix(r,mix(mix(vec3(.10,.13,.22),vec3(1.05,.46,.42)*(.35+.8*pow(to,2.)),k1),vec3(1.65,.80,.46)*(.45+.9*pow(to,2.)),k2),w*.55);
    r+=smoothstep(.0,.35,uSun)*(vec3(70.,42.,18.)*smoothstep(.99955,.99974,s)+vec3(4.,1.9,.6)*pow(s,900.)+vec3(1.0,.45,.14)*pow(s,160.)); r+=vec3(1.7,1.75,1.8)*(smoothstep(.9999945,.9999985,dot(d,normalize(vec3(.16,.265,-1.))))+.10*pow(max(dot(d,normalize(vec3(.16,.265,-1.))),0.),90000.))*(1.-k2)*uOpen.y; }
  return r; }
// a tower on the second hill: five floors, five curved roofs
float tower(vec2 q){ q.x=abs(q.x); if(q.x>4.||q.y<-3.||q.y>9.) return 0.; float s=0.,aa=.12; for(int i=0;i<4;i++){ float k=float(i),y=q.y-1.55*k,w=1.75-.30*k; s=max(s,smoothstep(aa,-aa,q.x-w*.72)*step(-3.,y)*smoothstep(1.3+aa,1.3-aa,y)); float roof=1.30-.42*smoothstep(0.,w*1.35,q.x)+.24*smoothstep(w*.8,w*1.35,q.x); s=max(s,smoothstep(aa,-aa,q.x-w*1.35)*smoothstep(aa,-aa,y-roof)*smoothstep(-aa,aa,y-roof+.40)); } s=max(s,smoothstep(.12,-.05,q.x-.16*(8.6-q.y)/2.4)*step(5.,q.y)*step(q.y,8.6)); return s; }
// hills beyond the lake, and the trees of the other shore: paper cuts that the mist takes away
vec3 beyond(vec3 d,float fine){ vec3 c=heaven(d,fine); float e=asin(clamp(d.y,-1.,1.)),a=atan(d.x,-d.z); vec3 low=heaven(normalize(vec3(d.x,.035,d.z)),0.); vec3 ink=mix(vec3(.030,.052,.105),mix(vec3(.125,.090,.170),vec3(.23,.12,.15),smoothstep(.5,1.,uDay)),smoothstep(0.,.5,uDay));
  for(int i=0;i<3;i++){ float k=float(i),t=.105-.032*k+.080*(ridge(a,4.2+2.6*k,3.+7.*k)-.5)+(i==0?.046*exp(-sq((a+.30)*4.)):0.)+(i==1?.020*exp(-sq((a-.10)*7.)):0.); if(i==2) t=.016+.012*noise(vec2(a*90.,2.))+.008*noise(vec2(a*260.,7.)); float in_=smoothstep(.0016,-.0016,e-t); if(i==1) in_=max(in_,tower(vec2(a-.115,e-.082)/.0088)); vec3 h=mix(ink,low,(i==0?.60:i==1?.34:.14)+(i==2?.35:.42)*smoothstep(t,0.,e)); c=mix(c,h,in_); } return c; }
// how far the mist has opened in this direction, 0..1
// (beyond the first and the last sound it stays open: there is nothing more to find there)
float away(float a,float s){ return abs(a)*(a*s>0.?.35:1.); }
float openTo(vec3 r){ float az=atan(r.x,-r.z),n=(noise3(vec3(az*3.2,r.y*4.+uTime*.05,uDrift*.10))-.5)*.34+(noise3(vec3(az*9.,r.y*9.-uTime*.04,uDrift*.16+4.))-.5)*.10,o=0.; ${open}
  o=max(o,max(min(uOpen.x,uOpen.y)*smoothstep(.70,.38,abs(az+.49)+n),min(uOpen.y,uOpen.z)*smoothstep(.70,.38,abs(az-.46)+n))); o=max(o,uLook.y*smoothstep(.62,.0,abs(az-uLook.x)+n)); return max(o,uAll); }
// what lies between the eye and a place: x how much of it is hidden, by a mist that is thickest on the water
float airTo(vec3 w,float o){ float d=length(w-uCam),up=max(w.y,0.),ey=max(abs(uCam.y),0.),lo=min(up,ey),hi=max(max(up,ey),lo+.4); float m=(exp(-lo/4.2)-exp(-hi/4.2))*4.2/(hi-lo); return 1.-exp(-d*m*.200*pow(mix(.0165,.0070,uDay)/.200,o)); }
vec3 airOf(vec3 w,float o){ vec3 v=w-uCam; float d=length(v); vec3 r=v/d; vec3 c=heaven(normalize(vec3(r.x,.06+.55*max(r.y,0.),r.z)),0.)*mix(mix(1.30,.92,smoothstep(0.,.5,uDay)),.54,smoothstep(.5,1.,uDay)); c=mix(c,vec3(lum(c))*vec3(.92,1.,1.12),.22*(1.-o));
  // the little lamp, seen as a glow in the mist around it
  vec3 l=uLamp.xyz-uCam; float b=dot(l,r),h=sqrt(max(dot(l,l)-b*b,.004)); float g=(atan((min(d,60.)-b)/h)+atan(b/h))/h; return c+LAMPC*uLamp.w*g*mix(.0225,.0065,o); }
vec3 mistOn(vec3 c,vec3 w){
#ifdef EASY
  if(uLite>.5) return mix(c,vAir.rgb,vAir.a);
#endif
  float o=openTo(normalize(w-uCam)); return mix(c,airOf(w,o),airTo(w,o)); }`;
export const LIGHT = /* glsl */`
float sunAt(vec3 w,float bias,float wide){ if(uSun<.01) return 0.; vec4 q=uSunView*vec4(w,1.); vec3 p=q.xyz*.5+.5; if(any(lessThan(p,vec3(.002)))||any(greaterThan(p,vec3(.998)))) return 1.; float s=0.,t=swirl()*6.283; int n=uLite>.5?4:12; for(int i=0;i<n;i++){ float a=float(i)*2.39996+t,r=sqrt((float(i)+.5)/float(n))*wide; s+=step(p.z-bias,textureLod(uCast,p.xy+vec2(cos(a),sin(a))*r,0.).r); } return s/float(n); }
vec3 around(vec3 n){ float to=dot(n,normalize(vec3(SUN.x,.25,SUN.z)))*.5+.5,k1=smoothstep(0.,.52,uDay),k2=smoothstep(.50,1.,uDay); vec3 a=mix(vec3(.030,.044,.075),vec3(.115,.170,.285),n.y*.5+.5),b=mix(vec3(.060,.052,.078),vec3(.215,.225,.36),n.y*.5+.5)+vec3(.44,.20,.17)*pow(to,4.)*.75,c=mix(vec3(.080,.050,.050),vec3(.20,.18,.21),n.y*.5+.5)+vec3(1.05,.46,.19)*pow(to,4.)*.60; return mix(mix(a,b,k1),c,k2); }
struct Skin{ vec3 c; float rough; float ao; float gloss; vec3 thin; };
float ggx(float nh,float r){ float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d); }
vec3 lit(vec3 w,vec3 n,vec3 v,Skin s,float bias){ float sun=sunAt(w+n*.03,bias,.00055)*uSun,nl=dot(n,SUN); vec3 col=s.c*(around(n)*s.ao+SUNC*sun*max(nl,0.)*.42); col+=s.thin*(around(-n)*.6*s.ao+SUNC*sun*(.30*max(-nl,0.)+.62*pow(max(dot(-v,SUN),0.),6.)+.10));
  float f=.04+max(.90-s.rough,.0)*pow(1.-max(dot(n,v),0.),5.); if(uLite<.5||s.gloss>.25){ vec3 r=reflect(-v,n); r.y=abs(r.y); col+=s.gloss*f*heaven(r,0.)*s.ao; } vec3 h=normalize(SUN+v); col+=s.gloss*SUNC*sun*ggx(max(dot(n,h),0.),s.rough)*max(nl,0.)*f*.8;
  // the lamp on the boat
  vec3 l=uLamp.xyz-w; float d2=dot(l,l); if(d2<60.){ l/=sqrt(d2); float k=uLamp.w/(d2+.10); col+=LAMPC*k*(s.c*max(dot(n,l),0.)+s.thin*.35*(.4+max(-dot(n,l),0.)))*s.ao*.36; vec3 h2=normalize(l+v); col+=LAMPC*k*s.gloss*ggx(max(dot(n,h2),0.),max(s.rough,.2))*max(dot(n,l),0.)*f*.16; } return col; }`;
// For weak devices: the mist is worked out at the corners of a triangle and not at every dot.
const EASY = 'varying vec4 vAir;\n', CORNER = 'if(uLite>.5){ float o_=openTo(normalize(w-uCam)); vAir=vec4(airOf(w,o_),airTo(w,o_)); } else vAir=vec4(0.);';
// A solid thing. Its caster is what the sun sees of it, drawn once.
export function thing(geometry, { vert, frag, own = {}, cast = true, mask = '', cover = false, easy = true, ...extra }) {
  const uniforms = { ...U, ...own }, vs = (end, more = '') => `${COMMON}${more && EASY}${more && HEAVEN}varying float vClip;\n${vert}\nvoid main(){ vec3 w=place(); vClip=w.y; ${end} ${more} }`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: vs('gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);', easy ? CORNER : ''), fragmentShader: `${easy ? '#define EASY\n' + EASY : ''}${COMMON}${HEAVEN}${LIGHT}varying float vClip;\n${frag.replace('void main()', 'void seen()')}\nvoid main(){ if(uFlip>.5&&vClip<.0) discard; seen(); if(!(dot(gl_FragColor.rgb,vec3(1.))<1e5)) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=folded(gl_FragColor.rgb); }`, uniforms, side: T.DoubleSide, alphaToCoverage: cover, ...extra })); mesh.frustumCulled = false;
  if (cast) { mesh.caster = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: vs('gl_Position=uSunView*vec4(w,1.);'), fragmentShader: `${COMMON}${mask || 'void main(){ gl_FragColor=vec4(1.); }'}`, uniforms, side: T.DoubleSide })); mesh.caster.frustumCulled = false; } return mesh;
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
export function solid({ p, n, u, a, i }) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); if (n) g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); if (u) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); if (a) g.setAttribute('aS', new T.BufferAttribute(new Float32Array(a), 4)); g.setIndex(new T.BufferAttribute(new Uint32Array(i), 1)); return g; }
export const random = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function createSky() {
  const uTan = { value: new T.Vector2(1, 1) };
  const m = thing(new T.PlaneGeometry(2, 2), { cast: false, easy: false, own: { uTan }, depthWrite: false, depthTest: false, vert: 'varying vec3 vD; vec3 place(){ return vec3(0.); }', frag: 'varying vec3 vD; void main(){ vec3 d=normalize(vD); if(uFlip>.5) d.y=abs(d.y); vec3 c=beyond(d,1.); gl_FragColor=vec4(mistOn(c,uCam+vec3(d.x,max(d.y,.0),d.z)*400.),1.); }' });
  m.material.vertexShader = `${COMMON}varying float vClip; varying vec3 vD; uniform vec2 uTan; void main(){ vClip=1.; vec3 e=vec3(position.xy*uTan,-1.); vD=transpose(mat3(viewMatrix))*e; gl_Position=vec4(position.xy,.99999,1.); }`; m.renderOrder = -1; return m;
}
