// The light of one morning in the mountains. The sun comes up behind the visitor: first it finds the highest snow, then it walks down the
// mountain and over the clouds, and at last it reaches the terrace. The far view was painted once (see the note in place.mjs); its light is not in the
// painting but beside it: for every point the painting also knows how strongly the sun can shine on it, and how high the sun must stand to do so.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { pass, target, once } from '../../../koi-release/src/engine/forge.mjs';
import { DRUM, SUN, TAU } from '../place.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z), F = n => n.toFixed(5), sunLength = Math.hypot(...SUN);
export const U = {
  uTime: { value: 0 }, uLight: { value: 0 }, uNear: { value: 0 }, uLite: { value: 0 }, uInside: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: V(0, 0, 0) }, uBlow: { value: 0 }, uWind: { value: .4 }, uTurn: { value: 0 }, uAway: { value: 0 }, uSpin: { value: 0 }, uGlow: { value: 1 },
  uKeyDir: { value: V(...SUN).multiplyScalar(1 / sunLength) }, uKeyCol: { value: V(0, 0, 0) }, uKeyView: { value: new T.Matrix4() }, uKeyMap: { value: null }, uAo: { value: null },
  uZen: { value: V(0, 0, 0) }, uMid: { value: V(0, 0, 0) }, uBelt: { value: V(0, 0, 0) }, uLow: { value: V(0, 0, 0) }, uEast: { value: V(0, 0, 0) }, uFarSun: { value: V(0, 0, 0) }, uFarAmb: { value: V(0, 0, 0) }, uHaze: { value: V(0, 0, 0) }, uSunAt: { value: new T.Vector4(0, 0, 0, 0) },
  uGrain: { value: grainTexture() }, uRange: { value: null }, uWhen: { value: null }, uDeck: { value: null }, uEnv: { value: null }, uRoom: { value: null }, uGold: { value: null }, uPrint: { value: null }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uLight,uNear,uLite,uInside,uBlow,uWind,uTurn,uSpin,uGlow,uAway; uniform vec2 uRes; uniform vec3 uCam,uKeyDir,uKeyCol,uZen,uMid,uBelt,uLow,uEast,uFarSun,uFarAmb,uHaze; uniform vec4 uSunAt; uniform mat4 uKeyView; uniform sampler2D uKeyMap,uAo,uRange,uWhen,uDeck,uEnv,uRoom,uGold,uPrint;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec3 SUNH=vec3(-.5475,0.,.8368);
float sq(float x){ return x*x; }
float fbm3(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise3(p); p=p*2.03+vec3(7.3,3.1,5.7); a*=.5; } return s; }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec2 ballUv(vec3 d){ return vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/PI+.5); }
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); } vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }`;
// sky, mountains and clouds in one direction
export const FAR = /* glsl */`
vec3 heaven(vec3 d,float fine){ float e=max(asin(clamp(d.y,-1.,1.)),0.),b=uSunAt.y; vec3 h=normalize(vec3(d.x,0.,d.z)+1e-5); float west=max(dot(h,-SUNH),0.),east=max(dot(h,SUNH),0.);
  vec3 c=mix(uLow,uBelt*(.72+.28*west),smoothstep(b*.10,b*.95,e)); c=mix(c,uMid,smoothstep(b*.90,b*2.6+.14,e)); c=mix(c,uZen,smoothstep(.20,1.25,e)); c+=uEast*(pow(east,3.)*exp(-e*3.4)+.35*pow(east,24.)*exp(-e*6.));
  if(fine>0.){ vec2 p=d.xz/(max(d.y,0.)+.16); p=mat2(.92,-.39,.39,.92)*p; float n=fbm(p*vec2(.55,2.3)+vec2(uTime*.0022,3.)),m=fbm(p*vec2(1.7,8.)+vec2(uTime*.003,9.)+n*2.),w=smoothstep(.50,.86,n+.22*(m-.5))*smoothstep(.05,.20,e)*smoothstep(1.3,.5,e); c=mix(c,mix(uMid,uBelt*1.18+uFarSun*.055,.35+.65*smoothstep(.0,.35,uLight))*(.85+.4*m),w*.62);
    float dark=smoothstep(.45,.0,uLight); if(dark>0.){ vec2 s=vec2(atan(d.x,-d.z)*cos(e),e)*64.; vec2 g=floor(s),k=hash2(g); float r=length(fract(s)-.25-k.yx*.5); c+=step(.80,k.x)*(smoothstep(.10,.0,r)+.25*smoothstep(.3,.0,r)*step(.985,k.x))*(.6+.4*sin(uTime*(1.+k.y*2.5)+k.x*40.))*dark*smoothstep(.10,.5,e)*vec3(.50,.56,.72)*(.3+k.y)*(1.-w); } }
  return c; }
vec3 distance_(vec3 d,float lod,float fine){ vec3 c=heaven(d,fine); float a=atan(d.x,-d.z)-uAway,e=asin(clamp(d.y,-1.,1.)); a-=6.2831853*floor(a/6.2831853+.5); vec2 uv=vec2(a/2.1642+.5,(e+.2793)/.8116); float side=smoothstep(.0,.025,uv.x)*smoothstep(1.,.975,uv.x);
  if(e<.0) c=mix(c,uHaze,smoothstep(.0,-.05,e));
  if(uv.y>0.&&uv.y<1.&&side>0.){ vec4 r=textureLod(uRange,uv,lod),w=textureLod(uWhen,uv,lod); vec3 day=r.rgb*r.rgb*(r.rgb*.3+.7)/.72; float sun=w.r*w.r,when_=(w.g-.5)*.125; float on=smoothstep(-uSunAt.z,uSunAt.z,uSunAt.x-when_); vec3 m=day*uFarAmb+uFarSun*sun*on*mix(vec3(1.),day/max(lum(day),.02)*.8,.35); m+=uFarSun*day*.045*smoothstep(-.01,.03,uSunAt.x); m=mix(m,uHaze,clamp(w.b*.92,0.,1.)); { float t_=uTime*.0022,veil=fbm(vec2(a*7.+t_,e*34.))*.75+.35*fbm(vec2(a*19.-t_*2.,e*90.)); float low=smoothstep(.115,-.015,e+(veil-.5)*.085); vec3 mist=uHaze*.62+uFarAmb*.42+uFarSun*.085*smoothstep(.02,.045,uSunAt.x); m=mix(m,mist,low*low*(.35+.65*smoothstep(.30,.62,veil))*.92); } c=mix(c,m,r.a*side); }
  // the near clouds drift: the picture is carried along in two turns that take over from each other
  float v=uv.y*3.; if(v<1.&&uv.y>0.){ float dist=.62/max(tan(-min(e,-.012)),.012),sp=.0036/dist*2.6; vec2 q=vec2(uv.x,v); float T=46.,t=uTime/T; vec4 k=vec4(0.); for(int i=0;i<2;i++){ float f=fract(t+float(i)*.5),z=1.-abs(f*2.-1.); vec2 o=q; o.x+=(f-.5)*T*sp; o.x=1.-abs(1.-abs(o.x)); k+=z*textureLod(uDeck,o,lod*.8); } float al=k.b*smoothstep(1.,.93,v); float amb=k.r*k.r/.9,s=k.g*k.g; float on=smoothstep(.024,.040,uSunAt.x+(s-.4)*.012); vec3 m=amb*uFarAmb*vec3(.92,.97,1.02)+uFarSun*s*on*1.02; m=mix(m,uHaze,(1.-exp(-dist*.040))*.9); c=mix(c,m,al); }
  else if(uv.y<=0.){ float al=smoothstep(.0,.01,-uv.y); vec4 k=textureLod(uDeck,vec2(uv.x,.02),5.); c=mix(k.r*uFarAmb*.7+uFarSun*k.g*.5*smoothstep(.02,.04,uSunAt.x),c,0.); }
  return c; }`;
export const LIGHT = /* glsl */`
float ggx(vec3 n,vec3 v,vec3 l,float rough){ float a2=sq(rough*rough+.0015); float d=sq(max(dot(n,normalize(l+v)),0.))*(a2-1.)+1.; return a2/(PI*d*d); }
float swirl(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
// the edge of the sunlight comes down over the house like a slow curtain
float reached(vec3 w){ float y=w.y+.22*w.x+.05*sin(w.x*1.7+w.z); return smoothstep(0.,1.,(uNear*7.2-(5.6-y))/1.3); }
float sunlit(vec3 w,float bias,float spread){ float r_=reached(w); if(r_<=0.) return 0.; vec4 h=uKeyView*vec4(w,1.); vec3 q=h.xyz*.5+.5; float edge=max(abs(h.x),abs(h.y)); if(edge>.99||q.z>1.) return r_; float turn=swirl()*6.283,s=0.,n=uLite>.5?6.:14.; for(float i=0.;i<n;i++){ float a=i*2.39996+turn,r=sqrt((i+.5)/n)*spread; s+=step(q.z-bias,textureLod(uKeyMap,q.xy+vec2(cos(a),sin(a))*r,0.).r); } return r_*mix(s/n,1.,smoothstep(.88,.99,edge)); }
vec3 around(vec3 n){ vec3 c=textureLod(uEnv,ballUv(n),5.).rgb*.75+textureLod(uEnv,ballUv(n),6.).rgb*.25; return c; }
// how far under the roof a point is
float under(vec3 w){ return smoothstep(1.35,.55,max(abs(w.x)*.62,abs(w.z)*1.05))*smoothstep(3.3,2.8,w.y); }
vec3 fire(vec3 w,vec3 n,float wrap){ vec3 s=vec3(0.); for(int i=0;i<3;i++){ float x=float(i); vec3 p=vec3(-.75+x*.375,.36,1.0); float f=.90+.10*sin(uTime*(7.+x*2.3)+x*4.)*sin(uTime*3.1+x); vec3 l=p-w; float d2=dot(l,l); s+=vec3(1.,.43,.115)*f*max((dot(n,l)/sqrt(d2)+wrap)/(1.+wrap),0.)/(d2+.014); } return s*.155*uGlow; }
// gold keeps its warmth in the blue hour, as it does for the eye
vec3 warmly(vec3 e){ return mix(e,vec3(lum(e))*vec3(1.30,.95,.62),.62-.30*uNear); }
// light thrown back by the turning gold: soft coins that wander over wood, stone and cloth
vec3 thrown(vec3 w,vec3 n){ if(uNear<.55) return vec3(0.); float r=length(w.xz); if(r<${F(DRUM.r + .05)}) return vec3(0.); vec2 o=w.xz/r; float b=atan(o.x,o.y),s=-.5796,a=(b+s)*.5; float face=max(cos(a-s),0.); if(cos(b-s)<-.75) face=0.; float d=r-${F(DRUM.r)},y=w.y+d*.36,in_=smoothstep(.76,.90,y)*smoothstep(1.80,1.66,y); if(in_*face<=0.) return vec3(0.); vec2 uv=vec2((a+uTurn)/PI,1.-(y-.78)); vec2 g=vec2(textureLod(uGold,uv,5.4).b,textureLod(uGold,uv+vec2(.03,.01),4.4).b); float k=smoothstep(.10,.40,g.x*.6+g.y*.5); k=.10+1.5*k*k; vec3 l=normalize(vec3(-o.x,.25,-o.y)); return vec3(1.,.62,.22)*uKeyCol*k*in_*face*max(dot(n,l)*.8+.2,0.)*.115/(1.+d*2.6)*smoothstep(.55,1.,uNear); }
struct Skin{ vec3 c; float rough; float metal; float ao; float soft; };
vec3 lit(vec3 w,vec3 n,vec3 v,Skin s){ vec3 L=uKeyDir; float ao=s.ao; if(uInside<.5) ao*=textureLod(uAo,gl_FragCoord.xy/uRes,0.).r; float in_=under(w); vec3 flat_=normalize(vec3(n.x,n.y*.25-.05,n.z)); vec3 amb=mix(around(n),around(flat_)*mix(.62,.30,smoothstep(.2,1.,abs(n.y))),in_)*ao; amb+=uKeyCol*vec3(1.,.72,.45)*.030*uNear*in_*(.6-.4*n.y)*ao;
  float sun=dot(n,L)>-s.soft?sunlit(w+n*.006,.0012,.0016):0.; vec3 key=uKeyCol*sun; float nl=max(dot(n,L),0.),nv=max(dot(n,v),.02); vec3 warm=fire(w,n,.15)*mix(ao,1.,.4); vec3 th=thrown(w,n)*ao;
  vec3 col=s.c*(1.-s.metal)*(key*max((dot(n,L)+s.soft)/(1.+s.soft),0.)+amb+warm+th)+s.c*s.metal*key*nl*.17; vec3 f0=mix(vec3(.04),s.c,s.metal),fr=f0+(max(vec3(1.-s.rough),f0)-f0)*pow(1.-nv,5.); vec3 r=reflect(-v,n); vec3 env=textureLod(uEnv,ballUv(r),s.rough*6.).rgb*mix(1.,.34,in_*smoothstep(-.1,.5,r.y)); env=mix(env,amb*1.2,smoothstep(.75,1.,s.rough)*.5); if(s.metal>.5) env=warmly(env);
  col+=env*fr*mix(1.,ao,.8)*(s.metal>.5?1.:(1.-s.rough*.75)); float d=ggx(n,v,L,max(s.rough,.09)); col+=key*nl*min(d,60.)*mix(vec3(.05),f0,s.metal)*.25/max(.25+nv,.3); { vec3 lp=normalize(vec3(-.42,.36,1.00)-w); col+=fire(w,n,.0)*min(ggx(n,v,lp,max(s.rough,.12)),30.)*mix(vec3(.05),f0,s.metal)*.30; } return col; }`;
// A solid thing, and its twin that only the sun and the shade see.
export function thing(geometry, { vert, frag, own = {}, cast = true, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON}${vert}\nvoid main(){ vec3 w=place();\n#ifdef SHADE\n gl_Position=uKeyView*vec4(w,1.);\n#else\n gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);\n#endif\n}`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${LIGHT}${frag.replace('void main()', 'void seen()')}\nvoid main(){ seen(); if(!(dot(gl_FragColor.rgb,vec3(1.))<1e5)) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=folded(gl_FragColor.rgb); }`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false; mesh.own = uniforms;
  if (cast) { mesh.twin = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}void main(){ gl_FragColor=vec4(1.); }`, uniforms, defines: { SHADE: 1 }, side: T.DoubleSide })); mesh.twin.frustumCulled = false; } return mesh;
}

// ---------------------------------------------------------------- the hours
// zenith, middle, the rosy band opposite the sun, below it, the glow in the east, the sun on the snow, shade on the snow, haze · how high the sun stands for the mountains, where the band is, how soft the edge
const HOURS = [
  [[.010, .020, .070], [.030, .052, .150], [.105, .085, .190], [.040, .062, .150], [.075, .050, .085], [0, 0, 0], [.082, .112, .215], [.046, .064, .135], [-.055, .30, .004]],
  [[.022, .044, .145], [.080, .115, .285], [.395, .195, .235], [.085, .115, .250], [.420, .170, .110], [3.4, .62, .26], [.115, .155, .300], [.110, .125, .245], [-.034, .24, .005]],
  [[.040, .085, .250], [.160, .230, .470], [.720, .370, .360], [.190, .225, .390], [1.05, .440, .170], [4.2, 1.35, .42], [.150, .215, .420], [.235, .235, .370], [-.006, .19, .006]],
  [[.060, .130, .350], [.250, .370, .640], [.900, .560, .440], [.400, .400, .520], [1.70, .850, .330], [4.6, 2.15, .78], [.205, .280, .500], [.420, .370, .440], [.030, .14, .007]],
  [[.050, .135, .400], [.210, .360, .680], [.780, .560, .470], [.440, .440, .540], [2.40, 1.25, .480], [4.0, 2.35, 1.02], [.170, .275, .560], [.440, .400, .450], [.050, .11, .008]]
];
export function hour(light, near) { const x = Math.min(3.9999, light * 3 + near), i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f), a = HOURS[i], b = HOURS[i + 1]; const m = j => a[j].map((v, q) => v + (b[j][q] - v) * k); [U.uZen, U.uMid, U.uBelt, U.uLow, U.uEast, U.uFarSun, U.uFarAmb, U.uHaze, U.uSunAt].forEach((u, j) => { const v = m(j); u.value.set(...v, 0); }); U.uSunAt.value.w = 0; const s = Math.min(1, near * 1.2); U.uKeyCol.value.set(4.9 * s, 2.86 * s, 1.22 * s); U.uLight.value = light; U.uNear.value = near; U.uGlow.value = 1 - .45 * near; }

// ---------------------------------------------------------------- painted once, and the sky in a small ball
export async function pictures(renderer) {
  const load = async (n, o = {}) => { const b = await createImageBitmap(await (await fetch(new URL(`../../assets/${n}.webp`, import.meta.url))).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'flipY' }); const t = new T.Texture(b); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = T.NoColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return Object.assign(t, o); };
  const [day, sun, when, veil, deck, relief, print] = await Promise.all(['range-day', 'range-sun', 'range-when', 'range-veil', 'clouds', 'relief', 'flag'].map(n => load(n))); const mips = { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, type: T.UnsignedByteType };
  const W = day.image.width, H = day.image.height, range = target(W, H, mips), times = target(W, H, mips), clouds = target(deck.image.width, deck.image.height / 3, { ...mips, wrapS: T.MirroredRepeatWrapping }), gold = target(2048, 1536, { ...mips, type: T.HalfFloatType, wrapS: T.RepeatWrapping }), a = target(2048, 1536, { wrapS: T.RepeatWrapping }), b = target(2048, 1536, { wrapS: T.RepeatWrapping }), c = target(2048, 1536, { wrapS: T.RepeatWrapping }); gold.texture.anisotropy = 16; relief.wrapS = T.RepeatWrapping; print.generateMipmaps = true; print.minFilter = T.LinearMipmapLinearFilter; print.anisotropy = 8; U.uPrint.value = print;
  const head = 'precision highp float; varying vec2 vUv; ', one = pass(`${head}uniform sampler2D a,b; void main(){ float m=texture2D(b,vec2(vUv.x,vUv.y*.5+.5)).r; gl_FragColor=vec4(texture2D(a,vUv).rgb,m); }`, { a: { value: day }, b: { value: veil } }), two = pass(`${head}uniform sampler2D a,b,c; void main(){ gl_FragColor=vec4(texture2D(a,vUv).r,texture2D(b,vUv).r,texture2D(c,vec2(vUv.x,vUv.y*.5)).r,1.); }`, { a: { value: sun }, b: { value: when }, c: { value: veil } }), three = pass(`${head}uniform sampler2D a; void main(){ float y=clamp(vUv.y,.002,.998)/3.; gl_FragColor=vec4(texture2D(a,vec2(vUv.x,y+.66667)).r,texture2D(a,vec2(vUv.x,y+.33333)).r,texture2D(a,vec2(vUv.x,y)).r,1.); }`, { a: { value: deck } });
  const blur = pass(`${head}uniform sampler2D a; uniform vec2 d; uniform float s; void main(){ vec4 c=vec4(0.); float w=0.; for(float i=-16.;i<=16.;i++){ float k=exp(-i*i/(2.*s*s)); c+=k*texture2D(a,vUv+d*i); w+=k; } gl_FragColor=c/w; }`, { a: { value: null }, d: { value: new T.Vector2() }, s: { value: 1 } }), smear = (from, s, tmp, to) => { blur.uniforms.a.value = from; blur.uniforms.s.value = s; blur.uniforms.d.value.set(1 / 2048, 0); blur.run(renderer, tmp); blur.uniforms.a.value = tmp.texture; blur.uniforms.d.value.set(0, 1 / 1536); blur.run(renderer, to); };
  // beaten gold: a sharp edge, a round edge and a full body, with a ground of small punched rings behind the letters. rg: slopes, b: height, a: ground
  const beat = pass(`${head}uniform sampler2D r,s,t; float ring(vec2 p){ vec2 g=vec2(1.,1.7320508),h=g*.5,a=mod(p,g)-h,b=mod(p-h,g)-h; float l=min(length(a),length(b)); return exp(-pow((l-.29)/.10,2.))*.8; } float H(vec2 uv){ vec3 a=texture2D(r,uv).rgb,b=texture2D(s,uv).rgb,c=texture2D(t,uv).rgb; float g=smoothstep(.12,.0,c.r+c.g+c.b); return a.r*.30+b.r*.52+c.r*.22+a.g*.20+b.g*.36+a.b*.10+b.b*.12+c.b*.44+.060*g*ring(uv*vec2(2048.,1536.)/13.); } void main(){ vec2 e=vec2(1./2048.,1./1536.); float x=H(vUv+vec2(e.x,0.))-H(vUv-vec2(e.x,0.)),y=H(vUv+vec2(0.,e.y))-H(vUv-vec2(0.,e.y)); vec3 c=texture2D(t,vUv).rgb; gl_FragColor=vec4(x*4.6,y*4.6,H(vUv),smoothstep(.12,.0,c.r+c.g+c.b)); }`, { r: { value: relief }, s: { value: b.texture }, t: { value: c.texture } });
  once(() => { one.run(renderer, range); two.run(renderer, times); three.run(renderer, clouds); smear(relief, 2.3, a, b); smear(relief, 6, a, c); beat.run(renderer, gold); for (const t of [day, sun, when, veil, deck, relief]) { t.dispose(); t.image.close?.(); } for (const t of [a, b, c]) t.dispose(); }); U.uRange.value = range.texture; U.uWhen.value = times.texture; U.uDeck.value = clouds.texture; U.uGold.value = gold.texture;
  const ball = target(256, 128, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping }), roll = pass(`${COMMON}${FAR} varying vec2 vUv; void main(){ float a=(vUv.x-.5)*6.2831853,e=(vUv.y-.5)*PI; vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)); vec3 c=distance_(d,3.5,0.); float here=smoothstep(-.10,-.36,d.y+.16*smoothstep(.2,-.6,d.z)); vec3 ground=(uZen*.5+uMid*.5+uBelt*.12+uKeyCol*.035*uNear)*vec3(.34,.32,.32); c=mix(c,ground,here); gl_FragColor=vec4(min(c,vec3(20.)),1.); }`, U);
  return { sky() { roll.run(renderer, ball); U.uEnv.value = ball.texture; }, range, clouds, gold, ball, off() { U.uEnv.value = null; } };
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
export { TAU };
