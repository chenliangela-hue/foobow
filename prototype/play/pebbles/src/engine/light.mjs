// The light of the valley: late sun through maples, then dusk, then a moon. One key light at a time, and a painted valley that lights everything else.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { pass, target, once } from '../../../koi-release/src/engine/forge.mjs';
import { easier } from '../../../ease.mjs';
import { FIELD, STONES, ROCK, BOULDERS, bed } from '../place.mjs';
const F = n => n.toFixed(5), LAND = { x: -7, z: -15, w: 14, d: 19.5, nx: 336, nz: 468 };
const land = (() => { const { nx, nz } = LAND, a = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = bed(LAND.x + i / (nx - 1) * LAND.w, LAND.z + j / (nz - 1) * LAND.d); const t = new T.DataTexture(a, nx, nz, T.RedFormat, T.FloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
export { LAND };
export const U = {
  uTime: { value: 0 }, uEve: { value: 0 }, uNight: { value: 0 }, uLite: { value: 0 }, uFlip: { value: 1 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: new T.Vector3() },
  uKeyDir: { value: new T.Vector3(0, 1, 0) }, uKeyCol: { value: new T.Vector3() }, uKeyView: { value: new T.Matrix4() }, uKeyMap: { value: null }, uMoon: { value: new T.Vector4(0, 0, -1, .045) }, uMoonOn: { value: 0 },
  uGrain: { value: grainTexture() }, uVista: { value: null }, uLand: { value: land }, uSkin: { value: null }, uCaus: { value: null }, uFlow: { value: null }, uRip: { value: null }, uGravel: { value: null }, uAir: { value: null }, uSides: { value: null },
  uStone: { value: STONES.map(() => new T.Vector4()) }, uStoneR: { value: STONES.map(s => new T.Vector3(...s.r)) }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uEve,uNight,uLite,uFlip,uMoonOn; uniform vec2 uRes; uniform vec3 uCam,uKeyDir,uKeyCol; uniform mat4 uKeyView; uniform vec4 uMoon,uStone[5]; uniform vec3 uStoneR[5]; uniform sampler2D uKeyMap,uVista,uLand,uSkin,uCaus,uFlow,uRip,uGravel,uAir,uSides;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265,G=9.81; const vec4 FIELD=vec4(${[FIELD.x0, FIELD.z0, FIELD.x1 - FIELD.x0, FIELD.z1 - FIELD.z0].map(F).join()});
float sq(float x){ return x*x; }
float fbm3(vec3 p){ float a=.5,s=0.; if(uLite>.5){ for(int i=0;i<3;i++){ s+=a*noise3(p); p=p*2.03+vec3(7.3,3.1,5.7); a*=.5; } return s+.047; } for(int i=0;i<5;i++){ s+=a*noise3(p); p=p*2.03+vec3(7.3,3.1,5.7); a*=.5; } return s; }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec2 fieldUv(vec2 p){ return (p-FIELD.xy)/FIELD.zw; }
float inField(vec2 p){ vec2 q=abs(fieldUv(p)-.5)*2.; return 1.-smoothstep(.86,.99,max(q.x,q.y)); }
float bedAt(vec2 p){ return textureLod(uLand,(p-vec2(${F(LAND.x)},${F(LAND.z)}))/vec2(${F(LAND.w)},${F(LAND.d)}),0.).r; }
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); }`;
export const UNFOLD = 'vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.03); }';
// the painted valley: once by day, and from that also at dusk and by the moon
export const VISTA = /* glsl */`
vec4 painted(vec3 d,float lod){ float a=atan(d.x,-d.z),e=asin(clamp(d.y,-1.,1.)); a=abs(a)>1.6?sign(a)*(3.2-abs(a)):a; return textureLod(uVista,vec2(a/3.2+.5,clamp((e+.25)/1.55,.004,.996)),lod); }
float moonGlow(vec3 d){ float c=max(dot(d,uMoon.xyz),0.); return pow(c,30.)*.085+pow(c,240.)*.20+pow(c,6.)*.022; }
vec3 wholeVista(vec3 d,float lod){ vec4 t=painted(d,lod); if(uNight>0.) t.a=mix(t.a,smoothstep(.1,.9,painted(d,max(lod,2.6)).a),uNight); float l=lum(t.rgb),e=clamp(d.y,0.,1.),a=atan(d.x,-d.z),w=exp(-sq((a-.05)/.75));
  vec3 sun=mix(t.rgb,t.rgb*vec3(1.05,.72,.50)*.86,smoothstep(0.,.55,uEve));
  vec3 late=mix(vec3(l),t.rgb,.55)*vec3(.150,.088,.122)*(1.-.35*smoothstep(.6,1.,uEve)); vec3 heaven=mix(mix(vec3(.36,.20,.27),vec3(1.35,.47,.22),w*exp(-e*7.)),vec3(.085,.095,.225),smoothstep(.02,.62,e))*1.05; late=mix(late,heaven,t.a);
  vec3 night=vec3(l)*vec3(.0082,.0135,.0240)+vec3(.0010,.0018,.0038); vec3 dark=mix(vec3(.0165,.0290,.0640),vec3(.0045,.0090,.0260),smoothstep(.0,.7,e)); night=mix(night,dark,t.a)+moonGlow(d)*uMoonOn*vec3(.55,.52,.46)*mix(.55,1.,t.a);
  return mix(mix(sun,late,smoothstep(.30,.95,uEve)),night,uNight); }
// On weak devices the valley and its light are painted small, once a frame, and only looked up here.
vec3 vista(vec3 d,float lod){ if(uLite>.5&&lod>.9) return textureLod(uAir,vec2(atan(d.x,-d.z)/6.2831853+.5,(asin(clamp(d.y,-1.,1.))+.25)/1.83),max(lod-2.,0.)).rgb; return wholeVista(d,lod); }
// what falls on a surface from all sides
vec3 around(vec3 n){ vec3 up,back,front; if(uLite>.5){ float x=n.x*.484375+.5; up=textureLod(uSides,vec2(x,.1666),0.).rgb; back=textureLod(uSides,vec2(x,.5),0.).rgb; front=textureLod(uSides,vec2(x,.8333),0.).rgb; } else { up=wholeVista(vec3(0.,1.,.02),8.); back=wholeVista(normalize(vec3(n.x*.8,.22,-1.)),7.); front=wholeVista(normalize(vec3(n.x,.35,.9)),8.); } float u=n.y*.5+.5; vec3 c=mix(front*.30,up*.95,u*u)+back*sq(max(-n.z,0.))*.55*(1.-.35*max(n.y,0.))+front*max(n.z,0.)*.62; return c*1.05; }`;
export const LIGHT = /* glsl */`
float ggx(vec3 n,vec3 v,vec3 l,float rough){ float a2=sq(rough*rough+.002); float d=sq(max(dot(n,normalize(l+v)),0.))*(a2-1.)+1.; return a2/(PI*d*d); }
float swirl(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
float sunlit(vec3 w,float bias,float spread){ vec4 h=uKeyView*vec4(w,1.); vec3 q=h.xyz*.5+.5; float edge=max(abs(h.x),abs(h.y)); if(edge>.99||q.z>1.) return 1.; if(spread<=0.) return mix(step(q.z-bias,textureLod(uKeyMap,q.xy,0.).r),1.,smoothstep(.88,.99,edge)); float turn=swirl()*6.283,s=0.,n=uLite>.5?4.:14.; for(float i=0.;i<n;i++){ float a=i*2.39996+turn,r=sqrt((i+.5)/n)*spread; s+=step(q.z-bias,textureLod(uKeyMap,q.xy+vec2(cos(a),sin(a))*r,0.).r); } return mix(s/n,1.,smoothstep(.88,.99,edge)); }
// sun that has come through the leaves high above: soft coins of light that wander
float dapple(vec3 w){ vec2 p=w.xz-uKeyDir.xz/max(uKeyDir.y,.12)*w.y; p+=.035*vec2(sin(uTime*.6+p.y*2.),cos(uTime*.47+p.x*2.)); float n=noise(p*1.15+vec2(2.3,8.1))*.66+noise(p*3.6)*.34+.15*exp(-dot(p-vec2(.05,.75),p-vec2(.05,.75))/1.3)*(1.-uNight); return mix(.14,1.,smoothstep(.36,.56,n)); }
const vec3 WATER=vec3(1.05,.50,.62);                          // how quickly the stream drinks red, green and blue
vec3 net(vec3 w){ vec3 L=refract(-uKeyDir,vec3(0.,1.,0.),.75); vec2 p=w.xz-L.xz/L.y*w.y; float m=inField(p); vec2 q=fieldUv(p),o=uKeyDir.xz*.0013; float lod=clamp(log2(length(w-uCam)*.55),0.,4.); o*=1.-uNight; vec3 c=vec3(textureLod(uCaus,q-o,lod).r,textureLod(uCaus,q,lod).r,textureLod(uCaus,q+o,lod).r); c=mix(c,c*c,.35); return mix(vec3(1.),c,m*smoothstep(.0,.06,-w.y)); }
// stones keep the sky from what lies close to them
float shut(vec3 w,vec3 n,int own){ float o=1.; for(int i=0;i<5;i++){ if(i==own) continue; vec3 r=uStoneR[i],c=uStone[i].xyz-w; vec3 s=c/r; float l2=max(dot(s,s),1.); if(l2>30.) continue; float k=max(dot(n,normalize(c))*.75+.25,0.); o*=1.-.80*k/(l2*sqrt(l2)*.55+.45); } if(own!=-2){ vec3 c=vec3(0.,-.10,0.)-w,s=c/vec3(.70,.27,.52); float l2=max(dot(s,s),1.); o*=1.-.78*max(dot(n,normalize(c))*.75+.25,0.)/(l2*l2); } return o; }
struct Skin{ vec3 c; float rough; float coat; float ao; vec3 glow; };
vec3 lit(vec3 w,vec3 n,vec3 v,Skin s,int own){ bool under=w.y<0.; float deep_=max(-w.y,0.); vec3 L=under?-refract(-uKeyDir,vec3(0.,1.,0.),.75):uKeyDir; float o=s.ao*shut(w,n,own); float sun=sunlit(w+n*.004,.0010,.0026)*dapple(w); vec3 key=uKeyCol*sun; vec3 amb=around(n)*o; if(under){ key*=net(w)*exp(-WATER*deep_*.9); amb*=exp(-WATER*deep_*.8)*.92; }
  if(uNight>.01){ for(int i=0;i<2;i++){ vec3 a=(i==0?vec3(-.62,.42,.85):vec3(.66,.62,.60))+vec3(sin(uTime*.31+float(i)*2.)*.12,sin(uTime*.23)*.05,0.)-w; amb+=vec3(1.,.55,.17)*uNight*.050*max(dot(n,normalize(a))*.7+.3,0.)/(dot(a,a)+.16)*o; } }
  float nl=dot(n,L); vec3 col=s.c*(key*max(nl,0.)+amb); col+=s.glow*key*(pow(max(dot(-v,L),0.),3.)*.55+max(-nl*.6+.35,0.)*.35)+s.glow*amb*.35;
  if(!under&&s.coat>0.){ float nv=max(dot(n,v),0.),fr=.04+.96*pow(1.-nv,5.)*(1.-s.rough*.6); vec3 r=reflect(-v,n); r.y=r.y<0.?-r.y*.6:r.y; col*=1.-fr*s.coat; col+=(vista(normalize(r),1.5+s.rough*7.)*smoothstep(.15,.75,o)*fr+key*ggx(n,v,L,max(s.rough,.10))*max(nl,0.)*(.04+.96*pow(1.-max(dot(v,normalize(v+L)),0.),5.))*.8)*s.coat; }
  return col; }`;
// The small paintings for weak devices: the valley all round, and what comes from above, behind and in front.
export function createAir() {
  const air = target(768, 256, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping }), sides = target(32, 3, { magFilter: T.LinearFilter }); U.uAir.value = air.texture; U.uSides.value = sides.texture;
  const own = { ...U, uAir: { value: null }, uSides: { value: null } }, all = pass(`${COMMON}${VISTA} varying vec2 vUv; void main(){ float a=(vUv.x-.5)*6.2831853,e=vUv.y*1.83-.25; gl_FragColor=vec4(wholeVista(vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)),2.),1.); }`, own);
  const three = pass(`${COMMON}${VISTA} varying vec2 vUv; void main(){ float x=(vUv.x-.5)/.484375; gl_FragColor=vec4(vUv.y<.33?wholeVista(vec3(0.,1.,.02),8.):vUv.y<.66?wholeVista(normalize(vec3(x*.8,.22,-1.)),7.):wholeVista(normalize(vec3(x,.35,.9)),8.),1.); }`, own);
  return renderer => { all.run(renderer, air); three.run(renderer, sides); };
}
export const fold = frag => frag.replace('void main()', 'void seen()') + '\nvoid main(){ if(uFlip<0.&&vW.y<-.004) discard; seen(); gl_FragColor.rgb=folded(gl_FragColor.rgb); }';
// A solid thing, its picture upside down in the stream, and its twin that only the sun sees.
export function thing(geometry, { vert, frag, own = {}, cast = true, simple, leafy = false, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON}${vert}\nvoid main(){ vec3 w=place();\n#ifdef SHADE\n gl_Position=uKeyView*vec4(w,1.);\n#else\n gl_Position=projectionMatrix*viewMatrix*vec4(w.x,uFlip*w.y,w.z,1.);\n#endif\n}`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${VISTA}${LIGHT}${fold(frag)}`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false; mesh.own = uniforms;
  if (cast) { mesh.twin = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}void main(){ gl_FragColor=vec4(1.); }`, uniforms, defines: { SHADE: 1 }, side: T.DoubleSide })); mesh.twin.frustumCulled = false; }
  if (simple) easier(mesh, simple);
  // On a weak device a solid thing hides its own far side, so nobody needs to light it. In the mirror near and far change places.
  mesh.face = (lite, mirrored) => { if (!leafy) mesh.material.side = lite ? mirrored ? T.BackSide : T.FrontSide : T.DoubleSide; };
  return mesh;
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }

// ---------------------------------------------------------------- painted once
export function paintings(renderer) {
  const mips = { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }, valley = target(3072, 1536, mips), gravel = target(1536, 1536, { ...mips, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }), rip = target(768, 768, { ...mips, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
  U.uVista.value = valley.texture; U.uGravel.value = gravel.texture; U.uRip.value = rip.texture; for (const t of [gravel, rip]) t.texture.anisotropy = 8;
  const own = { uGrain: U.uGrain, uTime: U.uTime };
  // The valley: a gap with hazy hills, and on both sides wood behind wood, gold far away and red close by.
  const paint = pass(`${COMMON} varying vec2 vUv;
    vec3 tint(float h){ vec3 c=mix(vec3(.62,.36,.050),vec3(.86,.50,.055),smoothstep(.15,.40,h)); c=mix(c,vec3(.84,.25,.030),smoothstep(.42,.60,h)); c=mix(c,vec3(.58,.060,.018),smoothstep(.62,.80,h)); return mix(c,vec3(.23,.23,.045),smoothstep(.20,.06,h)); }
    void main(){ float a=(vUv.x-.5)*3.2,e=vUv.y*1.55-.25; vec2 p=vec2(a,e); vec2 sunAt=vec2(-.40,.50); float ds=length((p-sunAt)*vec2(1.,1.1)),mid=a-.09;
      vec3 haze=mix(vec3(1.15,.74,.36),vec3(2.9,2.05,1.12),exp(-sq(ds/.62))); vec3 c=mix(vec3(1.75,1.28,.78),vec3(.62,.74,.86),smoothstep(.10,.95,e))+vec3(5.,3.6,1.9)*exp(-sq(ds/.20))+vec3(1.2,.75,.32)*exp(-sq(ds/.55)); float clear_=1.;
      for(int i=0;i<3;i++){ float f=float(i),h=.105-.030*f+.075*(fbm(vec2(a*(2.2+f*1.7)+f*7.,f*3.))-.45)+.10*abs(mid)*(1.+f); float m=smoothstep(.004,-.004,e-h); float tex=.80+.40*fbm(vec2(a*26.,e*40.)+f*9.); vec3 k=mix(vec3(.95,.70,.46),vec3(.80,.44,.16),f/2.)*tex*(.80+.2*f*.2); c=mix(c,mix(k,haze*.72,.62-.17*f),m); clear_*=1.-m; }
      for(int i=0;i<6;i++){ float f=float(i),k=f/5.,s=mix(30.,8.5,k); vec2 q=p*s+f*17.3; float edge=fbm(p*mix(9.,4.,k)+f*5.1)*.30+fbm(p*mix(40.,20.,k)+f)*.09; float half_=mix(.075,.35,k)+max(e-.04,0.)*mix(.42,.62,k)*(1.-smoothstep(.45,1.1,e)*.9*k); float in_=abs(mid)+edge-.17-half_-.02*sin(f*2.1); float m=smoothstep(-.006,.012,in_)*smoothstep(.075,.10,abs(mid)+(edge-.17)*.9+.02*sin(e*9.+a*4.))*smoothstep(.055,.072,abs(mid)+.01*fbm(p*40.));
        float roof=smoothstep(mix(.42,1.02,k),mix(.30,.72,k),e-edge*1.4+.12); m*=mix(roof,1.,k*step(4.5,f)); if(m<.002) continue;
        float big=fbm(q*.55),fine_=noise(q*3.1),tiny=noise(q*8.3+3.); float hue=.22+.62*fbm(p*3.1+f*4.7)+.22*(k-.4)+(fine_-.5)*.18; vec3 leaf=tint(hue)*(.13+1.35*smoothstep(.27,.72,big)*(.35+.9*fine_)); float back=exp(-sq(ds/(.95)))*.9+.25; leaf*=.50+1.9*back;
        float hole=smoothstep(mix(.60,.70,k),.80,fbm(q*.9+4.)*.72+tiny*.33); float spark=step(.80,hash1(floor(q*2.6)))*smoothstep(.36,.10,length(fract(q*2.6)-.5))*smoothstep(.42,.66,big);
        float under=smoothstep(.16+.05*k,-.02,e+edge*.35-.10); leaf=mix(leaf,vec3(.20,.115,.045)*(.5+big),under*.75);
        float w=mix(.055,.20,k),cell=floor((a+f*.37)/w),r=hash1(vec2(cell,f+3.)),x=(fract((a+f*.37)/w)-.5-(r-.5)*.55)*w+(e-.1)*(r-.5)*.12+.004*sin(e*30.+r*20.),tw=mix(.0022,.0085,k)*(.5+r)*(1.-.45*smoothstep(.0,.7,e)); float tr=smoothstep(tw,tw*.62,abs(x))*step(.30,r)*smoothstep(.95,.55,big*.4+max(e,0.)*1.0+.18*tiny)*step(-.2,e); vec3 wood_=vec3(.070,.042,.030)*(.7+.8*smoothstep(-tw,tw*.9,-x*sign(a-sunAt.x)))*(.8+.5*back);
        vec3 l=leaf+vec3(3.4,2.3,.95)*spark*back*(1.-under)*1.5; l=mix(l,haze*mix(1.25,2.2,back),hole*(1.-under)*mix(.85,.62,k)*roof); l=mix(l,wood_,tr*.92); l=mix(l,haze*mix(.72,.60,k),mix(.56,.0,pow(k,.55))); c=mix(c,l,m); clear_*=1.-m*(1.-hole*(1.-under)*.6); }
      float low=smoothstep(.02,-.05,e+.02*fbm(p*20.)); c=mix(c,vec3(.36,.215,.095)*(.6+.8*fbm(p*vec2(18.,40.))),low*.86); clear_*=1.-low; gl_FragColor=vec4(c,clear_); }`, own);
  // River gravel, seen from above: every pebble a small dome with a colour of its own. a: height
  const stones = pass(`${COMMON} varying vec2 vUv; float h1(vec2 c,float n,float s){ return hash1(mod(c,n)+s*17.); }
    vec3 colour(float r,float t){ vec3 c=vec3(.20,.185,.165); if(r>.18) c=vec3(.30,.275,.235); if(r>.34) c=vec3(.105,.105,.110); if(r>.48) c=vec3(.40,.27,.150); if(r>.60) c=vec3(.31,.125,.070); if(r>.70) c=vec3(.145,.165,.150); if(r>.80) c=vec3(.56,.51,.43); if(r>.90) c=vec3(.37,.32,.275); return c*(.72+.56*t); }
    void main(){ vec3 c=vec3(.115,.088,.058)*(.6+.8*noise(vUv*220.)); float H=0.; for(int k=0;k<3;k++){ float n=k==0?52.:k==1?25.:11.,s=float(k)*3.+1.; vec2 q=vUv*n,g=floor(q); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 o=g+vec2(i,j); float r=h1(o,n,s); if(k==2&&r<.55) continue; if(k==1&&r<.22) continue; vec2 at_=o+.5+(vec2(h1(o,n,s+1.),h1(o,n,s+2.))-.5)*.52; vec2 d=q-at_; float t=h1(o,n,s+3.)*6.283; d=mat2(cos(t),sin(t),-sin(t),cos(t))*d; d.y*=1.25+.55*h1(o,n,s+4.); d+=(vec2(noise(vUv*n*2.+r*9.),noise(vUv*n*2.+r*5.+4.))-.5)*.16; float l=length(d)/(.50+.12*h1(o,n,s+5.)); if(l<1.){ float y=sqrt(1.-l*l)*(k==0?.26:k==1?.55:1.); y=pow(y,.8); if(y>H){ H=y; float kind=h1(o,n,s+6.),v=noise(vUv*n*7.+r*40.),b=abs(fract(dot(d,vec2(.4,1.))*(2.+4.*r)+v*.5)-.5); c=colour(kind,h1(o,n,s+7.)); c*=.80+.40*v; c=mix(c,vec3(.62,.58,.50),smoothstep(.055,.02,b)*step(.72,h1(o,n,s+8.))*.7); c*=.82+.36*noise(vUv*900.); } } } } gl_FragColor=vec4(c,H); }`, own);
  // Small ripples that repeat without a seam: many little waves, most of them lying across the current. rg: slope, b: height
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, list = []; for (let i = 0; i < 44; i++) { const n = 2 + Math.floor(12 * R() ** 1.4), t = (R() - .5) * 2.3 + (R() < .25 ? 1.3 : 0), x = Math.round(Math.sin(t) * n), y = Math.round(Math.cos(t) * n), k = Math.hypot(x, y) || 1; list.push(`w(vec2(${x}.,${y || 1}.),${(R() * 6.28).toFixed(3)},${(1.05 / k ** 1.45).toFixed(4)});`); }
  const ripple = pass(`${COMMON} varying vec2 vUv; vec3 S; void w(vec2 k,float f,float a){ float q=dot(k,vUv)*2.*PI+f; S.xy+=k*cos(q)*a; S.z+=sin(q)*a; } void main(){ S=vec3(0.); ${list.join(' ')} gl_FragColor=vec4(S.xy*.10,S.z,1.); }`, own);
  once(() => { paint.run(renderer, valley); stones.run(renderer, gravel); ripple.run(renderer, rip); });
}
export { BOULDERS, ROCK, STONES };
