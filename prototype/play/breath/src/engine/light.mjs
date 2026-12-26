// The light of the bay: a sky that turns from blue hour to night, a far shore, one paper lantern, and the glow of the sea itself.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { SEA, SLOPE, DEEP } from '../place.mjs';
const F = n => n.toFixed(5);
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uLite: { value: 0 }, uOpen: { value: 0 }, uFlip: { value: 1 }, uLevel: { value: 0 }, uFlick: { value: 1 }, uAir: { value: 0 }, uCalm: { value: 0 },
  uRes: { value: new T.Vector2(1, 1) }, uCam: { value: new T.Vector3() }, uLamp: { value: new T.Vector3() }, uBoat: { value: new T.Matrix4() }, uBoatIn: { value: new T.Matrix4() }, uWhale: { value: new T.Vector4(0, 0, 0, 0) },
  uGrain: { value: grainTexture() }, uHeaven: { value: null }, uSea: { value: null }, uFoam: { value: null }, uWay: { value: null }, uPano: { value: null }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uNight,uLite,uOpen,uFlip,uLevel,uFlick,uAir,uCalm; uniform vec2 uRes; uniform vec3 uCam,uLamp; uniform mat4 uBoat,uBoatIn; uniform vec4 uWhale; uniform sampler2D uHeaven,uSea,uFoam,uWay;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec4 SEA=vec4(${[SEA.x0, SEA.z0, SEA.x1 - SEA.x0, SEA.z1 - SEA.z0].map(F).join()}); const float G=9.81;
float sq(float x){ return x*x; }
mat2 turn(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
vec2 seaUv(vec2 p){ return (p-SEA.xy)/SEA.zw; }
float fbm3(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise3(p); p=p*2.03+vec3(7.3,3.1,5.7); a*=.5; } return s; }
// the beach: it rises slowly, with shallow scallops along the water's edge
float bedAt(vec2 p){ float z=p.y+.30*sin(p.x*.55+.8)+.16*sin(p.x*1.27+2.); float b=z>-4.?${F(SLOPE)}*z:max(-${F(DEEP)},${F(SLOPE * -4)}+(z+4.)*.125); b+=.012*sin(p.x*.9+p.y*1.7)*smoothstep(-6.,1.,z); return mix(b,-1.15,uOpen); }
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); }`;
export const UNFOLD = 'vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }';
export const SKY = /* glsl */`
vec2 heavenUv(vec3 d){ return vec2(atan(d.x,-d.z)/(2.*PI)+.5,asin(clamp(d.y,0.,1.))/(PI*.5)); }
float azimuth(vec3 d){ return atan(d.x,-d.z); }
// how high the far shore stands, in radians: an arm of hills to the left, islands to the right, open water between them
float farLand(float a){ float n=noise(vec2(a*9.,3.))*.5+noise(vec2(a*23.,9.))*.22+noise(vec2(a*61.,5.))*.08; float l=smoothstep(-.10,-.95,a)*(.030+.085*n)*smoothstep(-.06,-.30,a); float r=(smoothstep(.30,.42,a)*smoothstep(.86,.62,a)*(.016+.050*n)+smoothstep(.80,.98,a)*(.02+.07*n)); return max(l,r)*(1.-uOpen); }
float nearLand(float a){ float n=noise(vec2(a*6.+4.,13.))*.5+noise(vec2(a*17.,19.))*.25+noise(vec2(a*70.,15.))*.05; return (smoothstep(-.42,-1.05,a)*(.02+.15*n)+smoothstep(.62,1.1,a)*(.01+.11*n))*(1.-uOpen); }
vec3 dusk(vec3 d){ float e=max(d.y,0.),a=azimuth(d),n=clamp(uNight,0.,1.),m=1.-n; vec3 zen=mix(vec3(.0085,.0215,.082),vec3(.0016,.0034,.0118),n),mid=mix(vec3(.024,.062,.195),vec3(.0030,.0074,.0250),n),hor=mix(vec3(.078,.128,.262),vec3(.0085,.0195,.0500),n);
  vec3 c=mix(mid,zen,smoothstep(.08,.75,e)); c=mix(c,hor,exp(-e*7.5)); float w=exp(-sq((a-.10)/.44));
  c+=(vec3(1.,.40,.17)*.70*exp(-e*24.)+vec3(.78,.22,.30)*.17*exp(-e*8.5))*w*m*sqrt(m); c+=vec3(.05,.09,.20)*exp(-e*10.)*n*.18; return c; }
// thin cloud near the horizon, lit from below while there is still light
vec4 veilCloud(vec3 d){ if(d.y<.01) return vec4(0.); vec2 q=d.xz/(d.y+.10); float n=fbm(q*vec2(.55,1.9)+vec2(uTime*.004,3.)); n=smoothstep(.52,.86,n)*smoothstep(.02,.10,d.y)*smoothstep(.62,.16,d.y); float w=exp(-sq((azimuth(d)-.06)/.8)),m=1.-clamp(uNight,0.,1.); return vec4(mix(vec3(.010,.018,.044),vec3(.040,.062,.140)+vec3(.95,.32,.22)*.40*w*exp(-d.y*5.),m*m),n*mix(.35,.75,m)); }
vec3 landColour(float up,float near_){ vec3 h=mix(vec3(.050,.080,.170),vec3(.0062,.0130,.0330),clamp(uNight,0.,1.)); return mix(h,h*.36,near_)*(1.-.35*up); }
float starsOut(){ return smoothstep(.10,.92,uNight); }
vec3 skyAt(vec3 d,float lod){ vec3 c=dusk(d); vec4 k=veilCloud(d); c+=textureLod(uHeaven,heavenUv(d),lod).rgb*starsOut()*smoothstep(.0,.16,d.y)*(1.-k.a*.8); c=mix(c,k.rgb,k.a); return c; }
// what still water sees. rough: how far the picture is smeared, up and down
#ifdef PANORAMA
uniform sampler2D uPano;
#endif
vec3 mirrored(vec3 r,float rough){
#ifdef PANORAMA
  // a weak device reads the sky from the little panorama that sky.mjs painted for this picture
  if(uLite>.5){ vec3 c=vec3(0.); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),a=azimuth(r)/(2.*PI)+.5; for(float i=0.;i<3.;i++){ vec3 d=r; d.y=abs(d.y+((i+j)/3.-.5)*rough*3.2); c+=textureLod(uPano,vec2(a,sqrt(asin(clamp(d.y/length(d),0.,1.))/(PI*.5))),0.).rgb; } return c/3.; }
#endif
  vec3 c=vec3(0.); float n=uLite>.5?3.:6.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float lod=log2(1.+rough*1100.); for(float i=0.;i<n;i++){ float o=((i+j)/n-.5)*2.; vec3 d=r; d.y=abs(d.y+o*rough*1.6); d=normalize(d); float a=azimuth(d); vec3 s=dusk(d); vec4 k=veilCloud(d); s=mix(s,k.rgb,k.a)+textureLod(uHeaven,heavenUv(d),lod).rgb*starsOut()*smoothstep(.0,.16,d.y); float e=asin(clamp(d.y,0.,1.)),f=farLand(a),g=nearLand(a); s=mix(s,landColour(e/max(f,.001),0.),smoothstep(.004+rough*.3,-.004,e-f)); s=mix(s,landColour(0.,1.),smoothstep(.004+rough*.3,-.004,e-g)); c+=s; } return c/n; }
const vec3 LAMPC=vec3(1.,.50,.16)*2.7;
vec3 seaBlue(float g){ g=max(g,0.); return vec3(.010,.150,.900)*g+vec3(.030,.560,1.050)*g*g*.85+vec3(.60,.95,1.)*g*g*g*.42; }`;
export const LIGHT = /* glsl */`
float ggx(vec3 n,vec3 v,vec3 l,float rough){ float a2=sq(rough*rough+.004); float d=sq(max(dot(n,normalize(l+v)),0.))*(a2-1.)+1.; return a2/(PI*d*d); }
vec3 glowNear(vec3 w){ vec2 q=seaUv(w.xz); vec3 g=textureLod(uFoam,q,5.).rgb*.5+textureLod(uFoam,q,6.5).rgb*.5; return seaBlue(g.g*.95)*exp(-max(w.y-uLevel,0.)*1.5); }
// light on a solid thing that stands in the bay
vec3 outside(vec3 w,vec3 n,vec3 v,vec3 c,float rough,float gloss,float open_){ vec3 up=dusk(vec3(0.,1.,0.)),side=dusk(normalize(vec3(n.x,.12,min(n.z,-.05)))); vec3 amb=mix(side*.55,up*1.9,n.y*.5+.5)*open_; vec3 west=dusk(vec3(.06,.05,-1.)); amb+=west*max(-n.z,0.)*.55*open_;
  vec3 a=uLamp-w; float r2=dot(a,a); a/=sqrt(r2); float nl=max((dot(n,a)+.12)/1.12,0.); vec3 lamp=LAMPC*uFlick/(r2+.06); vec3 col=c*(amb+lamp*nl+glowNear(w)*vec3(.7,.75,1.)*(.62-.38*n.y)*.72);
  float nv=max(dot(n,v),0.),fr=(.04+.96*pow(1.-nv,5.))*gloss; vec3 r=reflect(-v,n); vec3 e=r.y>0.?dusk(normalize(vec3(r.x,max(r.y,.02),r.z))):dusk(normalize(vec3(r.x,.05,r.z)))*.5; col+=fr*e*open_*(1.-rough*.6)+lamp*nl*ggx(n,v,a,max(rough,.22))*gloss*.14; return col; }`;
export const fold = frag => frag.replace('void main()', 'void seen()') + '\nvoid main(){ if(uFlip<0.&&vW.y<uLevel-.004) discard; seen(); gl_FragColor.rgb=folded(gl_FragColor.rgb); }';
// A solid thing. Its mirror image is the same thing turned over at the level of the sea.
export function thing(geometry, { vert, frag, own = {}, raw = false, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON}${vert}\nvoid main(){ vec3 w=place(); gl_Position=projectionMatrix*viewMatrix*vec4(w.x,uFlip<0.?2.*uLevel-w.y:w.y,w.z,1.); }`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${SKY}${LIGHT}${raw ? frag : fold(frag)}`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false; mesh.own = uniforms; return mesh;
}
export const ADD = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor };
