// One light for the tearoom and the garden: two warm lamps inside, the blue hour outside, a lantern or two in the rain, later the moon.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { easier } from '../../../ease.mjs';
import { WINDOW, TABLE, LAMP, KEY, HUNG, STONE, MOON, FISH, LATE, LATE_STEP, SPEED } from '../place.mjs';
const V = a => `vec3(${a.map(n => n.toFixed(4)).join()})`, F = n => n.toFixed(4), v3 = a => new T.Vector3(...a);
export const U = {
  uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: new T.Vector3() }, uFlip: { value: 1 }, uPlane: { value: 0 }, uLite: { value: 0 }, uCalm: { value: 0 }, uRain: { value: 1 }, uMoon: { value: 0 }, uWind: { value: .3 },
  uFall: { value: 0 }, uLate: { value: new Float32Array(LATE + 1) }, uKnock: { value: Array.from({ length: 4 }, () => new T.Vector4(0, 0, 0, 99)) }, uInside: { value: 0 }, uGlow: { value: new T.Vector3() }, uKick: { value: new T.Vector2() }, uFlick: { value: 1 }, uTurns: { value: new T.Vector3() },
  uGrain: { value: grainTexture() }, uKeyView: { value: new T.Matrix4() }, uKeyMap: { value: null }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uFlip,uPlane,uLite,uCalm,uRain,uMoon,uWind,uFall,uInside,uFlick; uniform float uLate[${LATE + 1}]; uniform vec2 uRes,uKick; uniform vec3 uCam,uGlow; uniform vec4 uKnock[4]; uniform sampler2D uKeyMap; uniform mat4 uKeyView;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const vec3 EYE=${V([WINDOW.x, WINDOW.y, 0])}; const float EYER=${F(WINDOW.r)}; const vec3 LAMP=${V(LAMP)},KEY=${V(KEY)},HUNG=${V(HUNG)},STONE=${V(STONE)},MOON=${V(MOON)};
float sq(float x){ return x*x; }
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); }
mat2 turn(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
// How far the rain is held back at a distance d from the knock, and how fast it falls there (1 as ever, 0 not at all).
vec2 heldAt(float d){ float i=clamp(d/${F(SPEED * LATE_STEP)},0.,${F(LATE - 1.01)}); int k=int(i); float f=i-float(k),a=uLate[k],b=uLate[k+1],c=uLate[min(k+2,${LATE})]; return vec2(mix(a,b,f),clamp(1.-mix(a-b,b-c,f)/${F(LATE_STEP * 3.1)},0.,1.)); }
float origin(vec3 w){ vec3 o=uKnock[0].xyz; float y=uKnock[0].w; for(int i=1;i<4;i++) if(uKnock[i].w<y){ y=uKnock[i].w; o=uKnock[i].xyz; } return length(w-o); }
// The sound as it passes: x the front, y the glow it leaves behind, z which way it pushes (distance from the front)
vec3 passing(vec3 w){ vec3 s=vec3(0.,0.,9.); for(int i=0;i<4;i++){ float a=uKnock[i].w; if(a>7.) continue; float d=length(w-uKnock[i].xyz),r=a*${F(SPEED)},x=d-r,k=exp(-a*.42)*smoothstep(0.,.06,a),b=.030+.075*r; s.x+=k*exp(-sq(x/b)); if(x<0.) s.y+=k*exp(x*1.1); if(abs(x)<abs(s.z)) s.z=x; } return s; }
const vec3 GOLD=vec3(1.,.58,.17);`;
export const LIGHT = /* glsl */`
float ign(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
// ---------------- outside
vec3 dusk(vec3 d){ float y=max(d.y,0.); vec3 rain=mix(mix(vec3(.40,.44,.60),vec3(.26,.335,.50),smoothstep(0.,.22,y)),vec3(.095,.140,.265),smoothstep(.10,.75,y)); float west=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(.62,0.,-1.))),0.),5.); rain+=vec3(.42,.19,.13)*west*smoothstep(.34,.0,y)*.62;
  vec3 clear=mix(mix(vec3(.175,.225,.400),vec3(.075,.115,.245),smoothstep(0.,.25,y)),vec3(.014,.028,.085),smoothstep(.12,.8,y)); clear+=vec3(.10,.055,.06)*west*smoothstep(.25,.0,y); float m=max(dot(normalize(d),MOON),0.); clear+=vec3(.55,.60,.72)*uMoon*(.055*pow(m,9.)+.20*pow(m,90.)); return mix(rain*vec3(.46,.50,.60),clear*.92,smoothstep(.15,.95,uCalm)); }
vec3 mist(vec3 c,vec3 w){ vec3 d=w-uCam; float l=length(d); d/=l; float out_=l*clamp(-w.z/max(uCam.z-w.z,.01),0.,1.); float k=1.-exp(-max(out_-1.5,0.)*mix(.040,.022,uCalm)); k*=smoothstep(4.5,.0,w.y)*.65+.35; return mix(c,dusk(normalize(vec3(d.x,.04,d.z)))*vec3(.92,.95,1.),k); }
vec3 lanterns(vec3 w,vec3 n){ vec3 a=HUNG-w,b=STONE-w; float x=dot(a,a),y=dot(b,b); return uFlick*(vec3(1.,.46,.15)*.62*(max(dot(n,a)/sqrt(x),0.)*.8+.2)/(x+.06)+vec3(1.,.52,.19)*1.5*(max(dot(n,b)/sqrt(y),0.)*.8+.2)/(y*.85+.10)); }
// light on something that stands in the garden
vec3 garden(vec3 w,vec3 n,vec3 c,float wet){ vec3 v=normalize(uCam-w); vec3 s=mix(dusk(vec3(0.,.02,-1.))*.42,dusk(normalize(vec3(n.x*.4,1.,n.z*.4)))*1.15,n.y*.5+.5); s+=vec3(.55,.62,.78)*uMoon*.34*max(dot(n,MOON),0.); vec3 col=c*(s+lanterns(w,n)); vec3 r=reflect(-v,n); float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.); col+=wet*fr*(dusk(vec3(r.x,abs(r.y),r.z))*.9+vec3(.5,.56,.7)*uMoon*pow(max(dot(r,MOON),0.),40.)*2.); vec3 p=passing(w); col+=(c*2.0+.035)*GOLD*(p.x*1.7+p.y*.22); return col; }
// ---------------- inside
float fishShade(vec3 w,vec3 l,float far_){ float s=1.; ${FISH.map(f => `{ vec3 q=(${V([f.x, f.y + .8 * f.s, f.z])}-w)/${F(f.s)}; q.y/=.86; vec3 e=normalize(vec3(l.x,l.y/.86,l.z)); float t=dot(q,e); float d=length(q-e*t); if(t>.9&&t*${F(f.s)}<far_) s*=smoothstep(.80,1.0+.22*t,d); }`).join(' ')} return s; }
float keyLit(vec3 w,vec3 n){ vec4 h=uKeyView*vec4(w+n*.004,1.); vec3 q=h.xyz/h.w*.5+.5; if(h.w<0.||any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998)))) return 1.; float turn_=ign()*6.283,s=0.,m=uLite>.5?5.:16.; for(float i=0.;i<m;i++){ float a=i*2.39996+turn_,k=sqrt((i+.5)/m)*.0060; s+=step(q.z-.0011,textureLod(uKeyMap,q.xy+vec2(cos(a),sin(a))*k,0.).r); } return s/m; }
const vec3 KEYC=vec3(1.,.640,.335)*6.6,LAMPC=vec3(1.,.470,.155)*.36;
// the round window as a lamp: a cool disc
vec3 windowLight(vec3 w,vec3 n){ vec3 d=EYE-vec3(0.,0.,.12)-w; float l2=dot(d,d),l=sqrt(l2); vec3 u=d/l; float c=max((dot(n,u)+.30)/1.30,0.)*clamp(-u.z+.06,0.,1.); return mix(vec3(.30,.40,.62),vec3(.17,.25,.46)+vec3(.20,.24,.32)*uMoon,uCalm)*c*2.84/(3.14*l2+1.6)*2.1; }
vec3 lamps(vec3 w,vec3 n,out float ks,out float ls){ vec3 a=KEY-w,b=LAMP-w; float x=dot(a,a),y=dot(b,b); a/=sqrt(x); b/=sqrt(y); ks=keyLit(w,n); ls=fishShade(w,b,sqrt(y)); return KEYC*max(dot(n,a),0.)/x*ks+LAMPC*uFlick*max((dot(n,b)+.15)/1.15,0.)/(y+.012)*ls; }
vec3 ambient(vec3 n){ return mix(vec3(.080,.040,.022),vec3(.052,.042,.040),n.y*.5+.5)+vec3(.03,.018,.01)*max(n.z,0.); }
float disc(vec2 q,float e){ return 1.-smoothstep(EYER-e,EYER+e,length(q-EYE.xy)); }
// What a polished thing sees around it.
vec3 room(vec3 w,vec3 d,float rough){ vec3 c=mix(vec3(.012,.008,.007),vec3(.050,.032,.022),smoothstep(-.6,.9,d.y));
  if(d.z<-.02){ float t=-w.z/d.z; vec2 q=w.xy+d.xy*t; float e=.012+rough*t*.75; vec3 wall_=vec3(.050,.034,.026)+vec3(.30,.13,.045)*.22/(1.+6.*dot(q-LAMP.xy,q-LAMP.xy)); vec3 out_=dusk(normalize(vec3(d.x,max(d.y,.02),d.z)))*1.10+vec3(1.,.5,.17)*.9*exp(-dot(q-HUNG.xy*vec2(.8,.92),q-HUNG.xy*vec2(.8,.92))/(.006+rough*.2))+vec3(.8,.86,1.)*uMoon*3.*exp(-(1.-dot(d,MOON))/(.0010+rough*rough*.3)); out_*=mix(.55,1.,smoothstep(.55,1.15,q.y)); float rim=smoothstep(.05+e,.0,abs(length(q-EYE.xy)-EYER-.03)); c=mix(mix(wall_,vec3(.03,.012,.007),rim),out_,disc(q,e)); }
  else if(d.z>.02){ float t=(4.6-w.z)/d.z; vec2 q=w.xy+d.xy*t-vec2(-.5,1.35); vec2 a=abs(q),g=abs(fract(q*vec2(2.2,2.2))-.5); float e=.02+rough*t*.35; float pane=(1.-smoothstep(1.55-e,1.55+e,a.x))*(1.-smoothstep(1.05-e,1.05+e,a.y)),bars=mix(smoothstep(.5,.5-.07-e,max(g.x,g.y)),.72,smoothstep(.0,.35,e)); c+=vec3(.40,.215,.090)*pane*bars*(.75+.4*smoothstep(1.2,-.6,q.y)); }
  if(d.y<-.01&&w.y>${F(TABLE.y - .02)}){ float t=(${F(TABLE.y)}-w.y)/d.y; vec3 q=w+d*max(t,0.); float e=.02+rough*t*.6; float on=smoothstep(${F(TABLE.x)}+e,${F(TABLE.x)}-e,abs(q.x))*smoothstep(${F(TABLE.back)}-e,${F(TABLE.back)}+e,q.z)*smoothstep(${F(TABLE.front)}+e,${F(TABLE.front)}-e,q.z); vec3 a=KEY-q; vec3 tc=vec3(.034,.014,.008)*(KEYC*a.y/pow(dot(a,a),1.5)*1.2+LAMPC*.18/(sq(length(q-LAMP))*sqrt(sq(length(q-LAMP)))+.03))+vec3(.030,.038,.055)*smoothstep(1.,.2,q.z)*pow(1.+d.y,2.); c=mix(c,tc,on); }
  { vec3 a=LAMP-w; float l=length(a),x=acos(clamp(dot(a/l,d),-1.,1.)),s=.068/l; c+=vec3(1.,.50,.17)*2.5*uFlick*(1.-smoothstep(s-.01-rough*.5,s+.01+rough*.5,x))*min(1.,s/(s+rough*.5)); a=KEY-w; l=length(a); x=acos(clamp(dot(a/l,d),-1.,1.)); s=.105/l; c+=vec3(1.,.70,.40)*6.*(1.-smoothstep(s-.008-rough*.4,s+.008+rough*.4,x))*min(1.,s/(s+rough*.5)); } return c; }
float ggx(vec3 n,vec3 v,vec3 l,float rough){ float a2=sq(rough*rough+.012); float d=sq(max(dot(n,normalize(l+v)),0.))*(a2-1.)+1.; return min(a2/(3.14*d*d),60.); }
// c: colour of the body. metal: colour of the shine, if it is one. gloss: how much of the room is seen in it. open_: how much of the room reaches it
vec3 indoor(vec3 w,vec3 n,vec3 v,vec3 c,vec3 metal,float rough,float gloss,float open_){ float ks,ls; vec3 l=lamps(w,n,ks,ls); float o2=open_*open_; vec3 col=c*(l*mix(.35,1.,open_)+(windowLight(w,n)+ambient(n))*o2);
  float nv=max(dot(n,v),0.),fr=.045+.955*pow(1.-nv,5.)*(1.-rough*.85); vec3 F=(metal+(1.-metal)*fr)*gloss,r=reflect(-v,n); vec3 h=uLite>.5&&uFlip<0.?vec3(.036,.026,.020):room(w,r,rough); float seen=smoothstep(0.,.75,open_+.18*(1.-rough)*open_); col+=F*h*seen;
  vec3 a=KEY-w; float x=dot(a,a); a/=sqrt(x); col+=F*KEYC/x*max(dot(n,a),0.)*ks*ggx(n,v,a,max(rough,.22))*.11; a=LAMP-w; x=dot(a,a); a/=sqrt(x); col+=F*LAMPC*uFlick/(x+.012)*max(dot(n,a),0.)*ls*ggx(n,v,a,max(rough,.25))*.14;
  vec3 p=passing(w); col+=GOLD*(p.x*1.5+p.y*.10)*(c*2.2+F*.7+.010)*open_; return col; }`;
export const UNFOLD = 'vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.04); }';
export const fold = frag => frag.replace('void main()', 'void seen()') + '\nvoid main(){ if(uFlip<0.&&vW.y<uPlane-.001) discard; seen(); gl_FragColor.rgb=folded(gl_FragColor.rgb); }';
// A thing that can be seen. cast: its twin throws a shadow from the hanging lamp. raw: the shader folds its own light
export function thing(geometry, { vert, frag, own = {}, cast = false, raw = false, twin, simple, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON}${vert}\nvoid main(){ vec3 w=place();\n#ifdef SHADE\n gl_Position=uKeyView*vec4(w,1.);\n#else\n gl_Position=projectionMatrix*viewMatrix*vec4(w.x,uFlip<0.?2.*uPlane-w.y:w.y,w.z,1.);\n#endif\n}`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${LIGHT}${raw ? frag : fold(frag)}`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false; mesh.own = uniforms;
  if (cast) { mesh.twin = new T.Mesh(twin || geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', uniforms, defines: { SHADE: 1 }, side: T.DoubleSide })); mesh.twin.frustumCulled = false; }
  if (simple) easier(mesh, simple); return mesh;
}
export const ADD = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor };
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
