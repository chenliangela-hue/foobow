// One light for the study: a candle, a hanging lamp, a little moonlight from behind, and gold leaf that gives it all back.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { CANDLE, KEY, SCREEN, LIP, LID, BASIN } from '../place.mjs';
const V = a => `vec3(${a.map(n => n.toFixed(4)).join()})`, F = n => n.toFixed(4);
export const U = {
  uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: new T.Vector3() }, uFlip: { value: 1 }, uLite: { value: 0 }, uFlick: { value: 1 }, uEmber: { value: 0 }, uSea: { value: 0 }, uMark: { value: new T.Vector4(0, 0, 0, 0) }, uOpen: { value: 0 }, uFar: { value: 200 },
  uGrain: { value: grainTexture() }, uKeyView: { value: new T.Matrix4() }, uKeyMap: { value: null }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uFlip,uLite,uFlick,uEmber,uSea,uOpen; uniform vec2 uRes; uniform vec3 uCam; uniform vec4 uMark; uniform sampler2D uKeyMap; uniform mat4 uKeyView;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const vec3 CANDLE=${V(CANDLE)},KEY=${V(KEY)},LIDR=vec3(${F(LID.x)},${F(LID.y)},${F(LID.x)}); const float SCREENZ=${F(SCREEN)},LIP=${F(LIP)},BASINR=${F(BASIN.r)},RIM=${F(BASIN.rim)};
const vec3 MOONL=vec3(-.5600,.5000,-.6600);
float sq(float x){ return x*x; }
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); }
mat2 turn(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }`;
export const LIGHT = /* glsl */`
float ign(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
const vec3 CANDLEC=vec3(1.,.500,.170)*15.,KEYC=vec3(1.,.700,.420)*62.,MOONC=vec3(.40,.56,.95)*.62;
float keyLit(vec3 w,vec3 n){ vec4 h=uKeyView*vec4(w+n*.03,1.); vec3 q=h.xyz/h.w*.5+.5; if(h.w<0.||any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998)))) return 1.; float turn_=ign()*6.283,s=0.,m=uLite>.5?5.:16.; for(float i=0.;i<m;i++){ float a=i*2.39996+turn_,k=sqrt((i+.5)/m)*.0052; s+=step(q.z-.0009,textureLod(uKeyMap,q.xy+vec2(cos(a),sin(a))*k,0.).r); } return s/m; }
// the shadow the censer throws from the candle: a tall soft body
float candleLit(vec3 w){ vec3 d=CANDLE-w; float l=length(d); d/=l; float s=1.; vec4 b[3]; b[0]=vec4(0.,2.25,0.,.72); b[1]=vec4(0.,1.45,0.,.66); b[2]=vec4(0.,.30,0.,1.2); for(int i=0;i<3;i++){ vec3 q=b[i].xyz-w; float t=dot(q,d); if(i==2){ q.y*=3.2; vec3 e=normalize(d*vec3(1.,3.2,1.)); t=dot(q,e); float r=length(q-e*t); if(t>1.25) s*=smoothstep(.94,1.12,r/b[i].w); continue; } float r=length(q-d*t); if(t>b[i].w*1.05&&t<l) s*=smoothstep(.72,1.05+.10*t,r/b[i].w); } return s; }
vec3 leafLight(vec3 q){ vec3 a=CANDLE-q; float x=dot(a,a); vec3 b=KEY-q; float y=dot(b,b); return CANDLEC*uFlick/(x+2.5)*.62+KEYC/y*.34; }
// What a polished thing sees around it.
vec3 room(vec3 w,vec3 d,float rough){ vec3 c=mix(vec3(.010,.007,.007),vec3(.034,.022,.017),smoothstep(-.4,1.,d.y));
  if(d.z<-.02){ float t=(SCREENZ-w.z)/d.z; vec2 q=w.xy+d.xy*t; float e=.05+rough*t*.7; float on=smoothstep(8.3+e,8.3-e,abs(q.x+1.))*smoothstep(6.6+e,6.6-e,q.y)*smoothstep(-.1-e,.1+e,q.y); c=mix(c,vec3(1.,.60,.20)*.17*leafLight(vec3(q,SCREENZ))*(.55+.45*smoothstep(0.,2.5,q.y)),on); }
  else if(d.z>.02){ float t=(8.-w.z)/d.z; vec2 q=w.xy+d.xy*t-vec2(-4.6,4.6),a=abs(q); float e=.10+rough*t*.5; vec2 g=abs(fract(q*.55)-.5); float bars=mix(smoothstep(.5,.40,max(g.x,g.y)),.7,smoothstep(.0,.6,e)); c+=vec3(.50,.36,.26)*.85*(1.-smoothstep(2.6-e,2.6+e,a.x))*(1.-smoothstep(3.0-e,3.0+e,a.y))*bars; q=w.xy+d.xy*t-vec2(7.4,3.2); a=abs(q); c+=vec3(.36,.24,.16)*.8*(1.-smoothstep(.8-e,.8+e,a.x))*(1.-smoothstep(3.4-e,3.4+e,a.y)); }
  if(d.y>.2){ float t=(9.-w.y)/d.y; vec2 q=w.xz+d.xz*t; float e=.4+rough*t*.6; c+=vec3(.34,.22,.13)*(1.-smoothstep(3.-e,3.+e,length(q-vec2(-2.,2.)))); }
  vec3 a=CANDLE-w; float l=length(a),x=acos(clamp(dot(a/l,d),-1.,1.)),s=.13/l; c+=vec3(1.,.56,.20)*34.*uFlick*(1.-smoothstep(s-.01-rough*.4,s+.01+rough*.4,x))*min(1.,sq(s/(s+rough*.42))); return c; }
float ggx(vec3 n,vec3 v,vec3 l,float rough){ float a2=sq(rough*rough+.012); float d=sq(max(dot(n,normalize(l+v)),0.))*(a2-1.)+1.; return min(a2/(3.14*d*d),60.); }
// c: colour of the body. metal: colour of the shine, if it is one. gloss: how much of the room is seen in it. open_: how much of the room reaches it
vec3 indoor(vec3 w,vec3 n,vec3 v,vec3 c,vec3 metal,float rough,float gloss,float open_){ float ks=keyLit(w,n),cs=candleLit(w); float o2=open_*open_; vec3 a=KEY-w,b=CANDLE-w; float x=dot(a,a),y=dot(b,b); a/=sqrt(x); b/=sqrt(y); vec3 kl=KEYC/x*ks,cl=CANDLEC*uFlick/(y+.05)*cs;
  vec3 col=c*((kl*max(dot(n,a),0.)+cl*max((dot(n,b)+.08)/1.08,0.))*mix(.35,1.,open_)+(MOONC*max(dot(n,MOONL),0.)*.8+vec3(.050,.034,.028)+vec3(.13,.070,.026)*max(-n.z,0.)+vec3(.03,.02,.014)*max(n.y,0.))*o2);
  float nv=max(dot(n,v),0.),fr=.045+.955*pow(1.-nv,5.)*(1.-rough*.85); vec3 Fr=(metal+(1.-metal)*fr)*gloss,r=reflect(-v,n); float seen=smoothstep(0.,.75,open_+.18*(1.-rough)*open_); col+=Fr*(uLite>.5&&uFlip<0.?vec3(.030,.020,.015):room(w,r,rough))*seen;
  col+=Fr*(kl*max(dot(n,a),0.)*ggx(n,v,a,max(rough,.24))*.20+cl*max(dot(n,b),0.)*ggx(n,v,b,max(rough,.24))*.20+MOONC*max(dot(n,MOONL),0.)*ggx(n,v,MOONL,max(rough,.34))*.75*open_)*mix(.3,1.,open_); return col; }
// warmth from the ember inside the lid, on what is near an opening
vec3 emberOn(vec3 w,float shut){ return vec3(1.,.27,.045)*uEmber*shut; }`;
export const UNFOLD = 'vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.04); }';
export const fold = frag => frag.replace('void main()', 'void seen()') + '\nvoid main(){ if(uFlip<0.&&vW.y<-.001) discard; seen(); gl_FragColor.rgb=folded(gl_FragColor.rgb); }';
// A thing that can be seen. cast: its twin throws a shadow from the hanging lamp. raw: the shader folds its own light
export function thing(geometry, { vert, frag, own = {}, cast = false, raw = false, twin, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON}${vert}\nvoid main(){ vec3 w=place();\n#ifdef SHADE\n gl_Position=uKeyView*vec4(w,1.);\n#else\n gl_Position=projectionMatrix*viewMatrix*vec4(w.x,uFlip<0.?-w.y:w.y,w.z,1.);\n#endif\n}`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${LIGHT}${raw ? frag : fold(frag)}`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false; mesh.own = uniforms;
  if (cast) { mesh.twin = new T.Mesh(twin || geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', uniforms, defines: { SHADE: 1 }, side: T.DoubleSide })); mesh.twin.frustumCulled = false; }
  return mesh;
}
export const ADD = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor };
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
