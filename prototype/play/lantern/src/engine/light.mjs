// The light of one evening on a lake. First the last glow behind the peaks, then night, and then the lanterns: ours, which is a light one could
// touch, and all the others, which are gathered into twelve soft lights for the hills, the mist and the clouds.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { pass, target } from '../../../koi-release/src/engine/forge.mjs';
import { LAMP } from '../place.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const KIN = 12;
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uMany: { value: 0 }, uLite: { value: 0 }, uFlip: { value: 0 }, uSky: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: V(0, 0, 0) }, uWind: { value: .3 }, uLamp: { value: 1 },
  uHero: { value: new T.Vector4(0, 1.3, 0, 0) }, uHoop: { value: new T.Vector4(0, .8, 0, 0) }, uKin: { value: Array.from({ length: KIN }, () => new T.Vector4(0, 40, -300, 0)) }, uView: { value: new T.Matrix4() }, uAo: { value: null }, uEnv: { value: null },
  uZen: { value: V(0, 0, 0) }, uMid: { value: V(0, 0, 0) }, uBelt: { value: V(0, 0, 0) }, uAfter: { value: V(0, 0, 0) }, uHaze: { value: V(0, 0, 0) }, uAmb: { value: V(0, 0, 0) }, uStars: { value: 0 },
  uGrain: { value: grainTexture() }, uForm: { value: null }, uEdge: { value: null }, uRock: { value: null }, uBamboo: { value: null }, uInk: { value: null }, uMirror: { value: null }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uNight,uMany,uLite,uFlip,uSky,uWind,uLamp,uStars; uniform vec2 uRes; uniform vec3 uCam,uZen,uMid,uBelt,uAfter,uHaze,uAmb; uniform vec4 uHero,uHoop,uKin[${KIN}]; uniform mat4 uView; uniform sampler2D uAo,uEnv,uForm,uEdge,uRock,uBamboo,uInk,uMirror;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
const float PI=3.14159265; const vec3 FIRE=vec3(1.,.47,.135);
float sq(float x){ return x*x; }
float fbm3(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise3(p); p=p*2.03+vec3(7.3,3.1,5.7); a*=.5; } return s; }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec2 ballUv(vec3 d){ return vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/PI+.5); }
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); } vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }`;
// the many lanterns, as they light a surface, and as they light the air along a look
export const KINLIGHT = /* glsl */`
vec3 kin(vec3 w,vec3 n,float wrap){ float s=0.; for(int i=0;i<${KIN};i++){ vec3 l=uKin[i].xyz-w; float d2=dot(l,l); s+=uKin[i].w*max((dot(n,l)*inversesqrt(d2)+wrap)/(1.+wrap),0.)/(d2+4200.); } return FIRE*s*30000.; }
float along(vec3 o,vec3 d,vec3 p,float end,float soft){ vec3 q=p-o; float b=dot(q,d),h=sqrt(max(dot(q,q)-b*b,0.)+soft*soft); return (atan((end-b)/h)+atan(b/h))/h; }
vec3 kinair(vec3 o,vec3 d,float end){ float s=0.; for(int i=0;i<${KIN};i++) s+=uKin[i].w*along(o,d,uKin[i].xyz,end,46.); return FIRE*s; }`;
export const HEAVEN = /* glsl */`
vec3 heaven(vec3 d,float fine){ float e=max(asin(clamp(d.y,-1.,1.)),0.); vec3 h=normalize(vec3(d.x,0.,d.z)+1e-5); float west=max(dot(h,normalize(vec3(-.30,0.,-1.))),0.);
  vec3 c=mix(uBelt*(.42+.58*west*west),uMid,smoothstep(.02,.40,e)); c=mix(c,uZen,smoothstep(.24,1.15,e)); c+=uAfter*(pow(west,5.)*exp(-e*6.5)+.30*pow(west,2.)*exp(-e*3.4));
  if(fine>0.){ vec2 p=d.xz/(max(d.y,0.)+.14); p=mat2(.95,.31,-.31,.95)*p; float t=uTime*.0016,n=fbm(p*vec2(.42,1.9)+vec2(t,3.)),m=fbm(p*vec2(1.6,7.)+vec2(t*2.,9.)+n*2.),w=smoothstep(.52,.90,n+.26*(m-.5))*smoothstep(.03,.14,e)*smoothstep(1.2,.4,e)*(1.-.55*uNight);
    c=mix(c,mix(uMid*.75,uAfter*.9+uBelt*.5,(.25+.75*pow(west,3.))*exp(-e*2.6)),w*.78);
    // the river of stars leans over the lake from the lower left to the upper right
    if(uStars>0.){ vec3 pole=normalize(vec3(.62,.52,.42)); float b=dot(d,pole); vec3 u=normalize(cross(pole,vec3(0.,1.,0.))),v=cross(pole,u); float along_=atan(dot(d,u),dot(d,v)); vec2 q=vec2(along_*3.2,b*9.); float cloud=fbm(q*vec2(1.,1.5)+4.),dust=fbm(q*vec2(2.1,3.4)+cloud*1.6+20.); float band=exp(-b*b*30.)*(.45+1.1*cloud),core=exp(-b*b*150.); float dark=smoothstep(.46,.70,dust)*exp(-sq(b-.015)*170.); vec3 milk=mix(vec3(.34,.42,.62),vec3(.86,.70,.56),core*.8)*(band*band*.95+core*.22*cloud)*(1.-.80*dark);
      float low=smoothstep(.03,.30,e)*(1.-w); c+=milk*uStars*.085*low;
      vec2 s=vec2(atan(d.x,-d.z)*cos(e),e); for(int k=0;k<2;k++){ float f=k==0?58.:135.; vec2 a=s*f+float(k)*17.,g=floor(a),r=hash2(g+3.1); float keep=k==0?.80:mix(.86,.55,band),l=length(fract(a)-.25-r.yx*.5); float on=step(keep,r.x),big=pow(fract(r.x*37.7),9.); vec3 tint=mix(vec3(.62,.75,1.),vec3(1.,.80,.60),fract(r.y*13.)); float tw=.72+.28*sin(uTime*(1.2+r.y*3.)+r.x*40.); c+=on*tint*tw*uStars*low*(k==0?(smoothstep(.085+.07*big,.0,l)*(.35+2.6*big)+.10*big*exp(-l*9.)):smoothstep(.13,.0,l)*.30); } } }
  return c; }
// how much of a thing the evening air takes away, and what it puts there instead. The mist lies low and thick on the water
float airTo(vec3 w){ float d=length(w-uCam); float up=max(w.y,0.),lo=min(up,uCam.y),hi=max(max(up,uCam.y),lo+.5); float mean=(exp(-lo/34.)-exp(-hi/34.))*34./(hi-lo); return 1.-exp(-d*(.00026+.0021*mean)*(1.-.30*uNight)); }`;
export const LIGHT = /* glsl */`
float ggx(vec3 n,vec3 v,vec3 l,float rough){ float a2=sq(rough*rough+.0015); float d=sq(max(dot(n,normalize(l+v)),0.))*(a2-1.)+1.; return a2/(PI*d*d); }
float swirl(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
vec3 around(vec3 n){ return textureLod(uEnv,ballUv(n),5.).rgb*.75+textureLod(uEnv,ballUv(n),6.).rgb*.25; }
// our lantern as a lamp: the whole glowing paper from every side, and the bare flame through the opening below, with the hoop and its wires drawn on the ground
vec3 near_(vec3 w,vec3 n,float wrap){ if(uHero.w<=0.) return vec3(0.); vec3 l=uHero.xyz-w; float d2=dot(l,l),d=sqrt(d2); float nl=max((dot(n,l)/d+wrap)/(1.+wrap),0.); float e=nl*.40/(d2+.10); vec3 q=uHoop.xyz-w; if(q.y>0.){ float d3=dot(q,q)+.02; vec2 c=-q.xz/max(q.y,.02)*.13; float r=length(c),cone=smoothstep(.34,.20,r)*(1.-.35*smoothstep(.012,.0,min(abs(c.x),abs(c.y)))); e+=cone*max(dot(n,normalize(q)),0.)*.34/d3; } return FIRE*e*uHero.w*6.2; }
vec3 lampAt(vec3 w,vec3 n,float wrap){ vec3 l=vec3(${LAMP[0]},${(LAMP[1] + .15).toFixed(3)},${LAMP[2]})-w; float d2=dot(l,l); return vec3(1.,.42,.11)*uLamp*max((dot(n,l)*inversesqrt(d2)+wrap)/(1.+wrap),0.)/(d2+.02)*.115; }
struct Skin{ vec3 c; float rough; float metal; float ao; };
vec3 lit(vec3 w,vec3 n,vec3 v,Skin s){ float ao=s.ao; if(uFlip<.5) ao*=textureLod(uAo,gl_FragCoord.xy/uRes,0.).r; float nv=max(dot(n,v),.03); vec3 e=around(n)*ao+near_(w,n,.12)*mix(ao,1.,.6)+lampAt(w,n,.1)*mix(ao,1.,.5)+kin(w,n,.4)*ao; vec3 col=s.c*(1.-s.metal)*e;
  vec3 f0=mix(vec3(.04),s.c,s.metal),fr=f0+(max(vec3(1.-s.rough),f0)-f0)*pow(1.-nv,5.); vec3 r=reflect(-v,n); col+=textureLod(uEnv,ballUv(r),s.rough*6.).rgb*fr*ao*(s.metal>.5?1.:1.-s.rough*.7);
  vec3 l1=normalize(uHero.xyz-w),l2=normalize(vec3(${LAMP[0]},${(LAMP[1] + .15).toFixed(3)},${LAMP[2]})-w); col+=(near_(w,n,0.)*min(ggx(n,v,l1,max(s.rough,.30)),12.)+lampAt(w,n,0.)*min(ggx(n,v,l2,max(s.rough,.16)),24.))*fr*.7*ao; return col; }`;
// A solid thing, and its twin that only the shade in the corners sees.
export function thing(geometry, { vert, frag, own = {}, cast = true, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON}varying float vClip;\n${vert}\nvoid main(){ vec3 w=place(); vClip=w.y;\n#ifdef SHADE\n gl_Position=uView*vec4(w,1.);\n#else\n gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);\n#endif\n}`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${KINLIGHT}${HEAVEN}${LIGHT}varying float vClip;\n${frag.replace('void main()', 'void seen()')}\nvoid main(){ if(uFlip>.5&&vClip<.004) discard; seen(); if(!(dot(gl_FragColor.rgb,vec3(1.))<1e5)) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=folded(gl_FragColor.rgb); }`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false;
  if (cast) { mesh.twin = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}void main(){ gl_FragColor=vec4(1.); }`, uniforms, defines: { SHADE: 1 }, side: T.DoubleSide })); mesh.twin.frustumCulled = false; } return mesh;
}
// ---------------------------------------------------------------- the hours: zenith, middle, horizon, afterglow, haze, light from all sides
const HOURS = [
  [[.026, .056, .150], [.080, .118, .235], [.330, .190, .190], [1.25, .470, .150], [.150, .132, .195], [.070, .092, .165]],
  [[.009, .023, .075], [.026, .050, .130], [.100, .074, .115], [.340, .125, .060], [.050, .056, .108], [.028, .042, .092]],
  [[.0016, .0050, .0200], [.0050, .0130, .0400], [.0150, .0220, .0520], [.028, .016, .020], [.0095, .0150, .0360], [.0070, .0130, .0350]]
];
export function hour(night) { const x = Math.min(1.9999, night * 2), i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); [U.uZen, U.uMid, U.uBelt, U.uAfter, U.uHaze, U.uAmb].forEach((u, j) => u.value.set(...HOURS[i][j].map((v, q) => v + (HOURS[i + 1][j][q] - v) * k))); U.uNight.value = night; const s = Math.max(0, Math.min(1, (night - .12) / .8)); U.uStars.value = s * s * (3 - 2 * s); }
// ---------------------------------------------------------------- what was painted once, and the sky in a small ball
export async function pictures(renderer) {
  const load = async n => { const b = await createImageBitmap(await (await fetch(new URL(`../../assets/${n}.webp`, import.meta.url))).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'flipY' }), t = new T.Texture(b); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
  [U.uForm.value, U.uEdge.value, U.uRock.value, U.uBamboo.value, U.uInk.value] = await Promise.all(['peaks-form', 'peaks-edge', 'peaks-rock', 'bamboo', 'lotus'].map(load));
  const ball = target(256, 128, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping }), roll = pass(`${COMMON}${HEAVEN}${KINLIGHT} varying vec2 vUv; void main(){ float a=(vUv.x-.5)*6.2831853,e=(vUv.y-.5)*PI; vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)); vec3 c=heaven(vec3(d.x,abs(d.y),d.z),0.); float hill=smoothstep(.34,.10,abs(e))*.7; c=mix(c,uHaze*.8,hill)+kinair(uCam,vec3(d.x,abs(d.y),d.z),900.)*3.2; if(d.y<0.) c=c*.42+uAmb*.03; gl_FragColor=vec4(min(c,vec3(20.)),1.); }`, U);
  return { sky() { roll.run(renderer, ball); U.uEnv.value = ball.texture; }, off() { U.uEnv.value = null; }, ball };
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
