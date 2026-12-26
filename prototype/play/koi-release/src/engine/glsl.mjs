// Shared shader language for the whole lake. One set of uniforms, one light model, one water.
import { Vector2, Vector3, Vector4, Data3DTexture, RedFormat, LinearFilter, RepeatWrapping } from '../../vendor/three.js';

export const TILE = 9;                       // the ambient wave pattern repeats every 9 units
export const PATCH = { x: 0, z: -.5, half: 5.5 };        // where touches and fish disturb the water
export const WORLD = { x: 9, z: -2, half: 27 };        // extent of the baked shade map
export const DOME = 64;                      // radius of the painted horizon

// Uniform objects are shared by reference: set once per frame, seen by every material.
export const U = {
  uTime: { value: 0 }, uLite: { value: 0 }, uRes: { value: new Vector2(1, 1) }, uCam: { value: new Vector3() },
  uMode: { value: 0 },                       // 0 seen from the air, 1 seen from the water
  uMirror: { value: 1 }, uSquash: { value: 1 }, uClip: { value: new Vector2(-1e3, 1e3) },
  uWaves: { value: null }, uSim: { value: null }, uCausticTile: { value: null }, uCausticPatch: { value: null },
  uShade: { value: null }, uVista: { value: null }, uGrain: { value: null },
  uRay: { value: new Vector3(.36, -.86, .37).normalize() },     // sunlight after it bends into the water
  uSunDir: { value: new Vector3(.32, .30, -.90).normalize() },  // toward the painted sun
  uSun: { value: new Vector3(3.3, 2.35, 1.30) },
  uExt: { value: new Vector3(.235, .104, .100) },
  uDeep: { value: new Vector3(.0045, .034, .048) }, uGlow: { value: new Vector3(.016, .128, .150) },
  uKoiShade: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 0, 0)) },
  uKoiDir: { value: Array.from({ length: 4 }, () => new Vector2(1, 0)) },
  uEvening: { value: 0 }                     // 0 golden light, 1 first lanterns
};

// The same soft noise two ways. NOISE computes it, for pictures baked once. GRAIN looks it up in a small
// repeating block, for everything drawn each frame: one read instead of eight hashes.
const GRAIN_SIZE = 64;
export function grainTexture() {
  const n = GRAIN_SIZE, data = new Uint8Array(n * n * n); let s = 20261222;
  for (let i = 0; i < data.length; i++) { s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; data[i] = (s ^ (s >>> 13)) & 255; }
  const t = new Data3DTexture(data, n, n, n); t.format = RedFormat; t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = t.wrapR = RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export const NOISE = /* glsl */`
float hash1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 hash2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float hash3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float noise3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;

export const GRAIN = /* glsl */`
uniform highp sampler3D uGrain;
float hash1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 hash2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float noise3(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(uGrain,(i+f+.5)/${GRAIN_SIZE}.,0.).r; }
float noise(vec2 p){ return noise3(vec3(p,7.)); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
`;

export const COMMON = /* glsl */`
precision highp float;
uniform float uTime,uLite,uMode,uMirror,uSquash,uEvening;
uniform vec2 uRes,uClip;
uniform vec3 uCam,uRay,uSunDir,uSun,uExt,uDeep,uGlow;
uniform sampler2D uWaves,uSim,uCausticTile,uCausticPatch,uShade,uVista;
uniform vec4 uKoiShade[4]; uniform vec2 uKoiDir[4];
#define TILE ${TILE.toFixed(1)}
const vec3 PATCH=vec3(${PATCH.x.toFixed(2)},${PATCH.z.toFixed(2)},${PATCH.half.toFixed(2)});
const vec3 WORLD=vec3(${WORLD.x.toFixed(2)},${WORLD.z.toFixed(2)},${WORLD.half.toFixed(2)});
#define DOME ${DOME.toFixed(1)}
vec2 patchUv(vec2 p){ return (p-PATCH.xy)/(2.*PATCH.z)+.5; }
float patchMask(vec2 p){ vec2 d=abs(p-PATCH.xy)/PATCH.z; return 1.-smoothstep(.86,.98,max(d.x,d.y)); }
`;

// Lake level and slope: the calm swell everywhere plus whatever the visitor and the fish have stirred.
export const WATER = /* glsl */`
vec3 lake(vec2 p){                       // height, slope x, slope z
  vec3 w=texture(uWaves,p/TILE).xyz;
  float m=patchMask(p);
  if(m>0.){ vec4 s=texture(uSim,patchUv(p)); w+=vec3(s.x,s.z,s.w)*m; }
  return w;
}
`;

// The painted East Lake wrapped on a dome, continued into open sky, and warm sun glow.
export const VISTA = /* glsl */`
vec3 toLinear(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }
vec3 paint(vec2 uv,float lod){
  vec3 c=toLinear(textureLod(uVista,uv,lod).rgb);
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=mix(c,c*c*1.35+c*.10,.60);                             // later in the day than the painting
  c*=vec3(1.02,.935,.90);
  c+=c*smoothstep(.62,.95,l)*vec3(.75,.42,.16);
  return c;
}
vec3 vistaAt(vec3 from,vec3 d,float lod){
  // meet the dome
  float b=dot(from.xz,d.xz),a=max(dot(d.xz,d.xz),1e-5),c=dot(from.xz,from.xz)-DOME*DOME;
  float t=(-b+sqrt(max(b*b-a*c,0.)))/a;
  vec3 q=from+d*t;
  float az=atan(q.x,-q.z);
  float h=q.y/28.5;
  vec2 uv=vec2(.5+az/1.178,1.-clamp(h,0.,1.));
  // beyond the edge of the painting, continue it softly
  float over=max(abs(uv.x-.5)-.5,0.);
  float soft=lod+smoothstep(0.,.10,over)*5.;
  float skyUp=smoothstep(.96,1.45,h);
  uv.y=h>1.?min(h-1.,.9):uv.y;                             // the painting folds back into sky
  vec3 col=paint(uv,min(soft+smoothstep(.93,1.12,h)*5.,7.));
  vec3 zenith=mix(vec3(.58,.33,.25),vec3(.016,.058,.066),smoothstep(1.0,1.95,h));
  float glow=max(dot(normalize(vec3(d.x,max(d.y,0.),d.z)),uSunDir),0.);
  vec3 sky=zenith+vec3(1.1,.50,.20)*pow(glow,6.)*.42+vec3(1.,.42,.30)*pow(glow,1.5)*.10;
  col=mix(col,sky,skyUp);
  col=mix(col,sky*.72+vec3(.12,.075,.065),smoothstep(.02,.30,over)*(1.-skyUp));   // overhead every direction is the same sky
  // evening: cool the hills, leave lit windows and the last warmth
  float lamp=smoothstep(.12,.45,col.r-col.b)*smoothstep(.70,.80,uv.x)*(1.-smoothstep(.93,1.,uv.x))*(1.-smoothstep(.26,.36,h));
  float ember=pow(glow,9.)*smoothstep(.02,.30,col.r-col.b)*smoothstep(.2,.5,h);
  vec3 dusk=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,.62)*vec3(.40,.44,.66)*.60+vec3(.010,.014,.032);
  dusk=mix(dusk,col*vec3(1.5,.92,.46),lamp*.95); dusk=mix(dusk,col*vec3(.92,.60,.52),ember*.9);
  return mix(col,dusk,uEvening);
}
`;

export const AQUA = /* glsl */`
vec2 toSurface(vec3 p){ return p.xz-uRay.xz/uRay.y*p.y; }      // follow the light back up to the waterline
vec3 caustic(vec3 p,float lod){
  lod+=clamp(log2(max(length(p-uCam)*.42,1.)),0.,5.);
  vec2 q=toSurface(p); vec2 off=uRay.xz*.0032*min(-p.y,2.);
  float m=patchMask(q); vec3 c=vec3(0.);
  if(uLite>.5){ float g=textureLod(uCausticTile,q/TILE,lod).r; if(m>0.) g=mix(g,textureLod(uCausticPatch,patchUv(q),lod).r,m); c=vec3(g); }
  else { c.r=textureLod(uCausticTile,(q-off)/TILE,lod).r; c.g=textureLod(uCausticTile,q/TILE,lod).r; c.b=textureLod(uCausticTile,(q+off)/TILE,lod).r;
  if(m>0.){ vec3 e;
    e.r=textureLod(uCausticPatch,patchUv(q-off),lod).r; e.g=textureLod(uCausticPatch,patchUv(q),lod).r; e.b=textureLod(uCausticPatch,patchUv(q+off),lod).r;
    c=mix(c,e,m); } }
  return c;
}
float shade(vec2 q,float lod){ return textureLod(uShade,(q-WORLD.xy)/(2.*WORLD.z)+.5,lod).r; }
float koiShadow(vec3 p){
  float s=1.; vec2 q=toSurface(p);
  for(int i=0;i<4;i++){ vec4 k=uKoiShade[i]; if(k.w<=0.) continue;
    float above=k.y-p.y; if(above<.03) continue;
    vec2 d=q-(k.xz-uRay.xz/uRay.y*k.y), f=uKoiDir[i];
    vec2 e=vec2(dot(d,f)+.06*k.w,dot(d,vec2(-f.y,f.x)));
    float pen=.04+above*.085;
    float r=length(e/vec2(.50*k.w,.095*k.w));
    s*=1.-.90*(1.-smoothstep(1.-pen*1.8,1.+pen*3.4,r))/(1.+above*.22);
  }
  return s;
}
vec3 waterColour(vec3 d){                                    // light scattered back by open water in a direction
  float up=smoothstep(-.65,.75,d.y);
  float sun=pow(max(dot(d,-uRay),0.),3.);
  float ahead=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSunDir.x,0.,uSunDir.z))),0.),2.5);
  vec3 c=mix(uDeep*.62,uGlow*.62,up*up)+uGlow*(sun*.75+ahead*(.10+.26*up))+vec3(.12,.080,.024)*sun;
  return c*mix(1.,.42,uEvening);
}
float pathInWater(vec3 p){                                   // how much water lies between the eye and p
  float d=length(p-uCam);
  if(uMode<.5) return d*clamp(-p.y/max(uCam.y-p.y,1e-3),0.,1.);
  return p.y>0. ? d*clamp(-uCam.y/max(p.y-uCam.y,1e-3),0.,1.) : d;
}
vec3 throughWater(vec3 col,vec3 p){
  float d=pathInWater(p); vec3 dir=normalize(p-uCam);
  if(uMode<.5) dir=normalize(vec3(dir.x,min(dir.y,-.25),dir.z));
  vec3 e=uMode<.5?uExt*vec3(1.30,1.0,1.06):uExt*.85;           // jade from above, clearer from within
  vec3 t=exp(-e*d*1.05);
  return col*t+waterColour(dir)*(uMode<.5?vec3(.85,1.45,1.35):vec3(1.))*(1.-exp(-uExt.yyz*d*(uMode<.5?1.9:.95)));
}
// One light model for everything that lives in the lake.
vec3 lit(vec3 albedo,vec3 n,vec3 p,float wrap,float gloss,float shine,float open_){
  vec3 v=normalize(uCam-p),l=-uRay;
  float depth=max(-p.y,0.);
  vec3 reach=exp(-vec3(.13,.095,.15)*depth);
  float near=smoothstep(0.,.9,depth);
  vec3 c=caustic(vec3(p.x,min(p.y,0.),p.z),mix(.75,.45,near));
  float open=shade(toSurface(vec3(p.x,min(p.y,0.),p.z)),1.)*open_;
  float nl=clamp((dot(n,l)+wrap)/(1.+wrap),0.,1.);
  vec3 net=min(c,vec3(15.));
  vec3 sun=uSun*reach*(.070+(.165*net+.0095*net*net)*vec3(1.10,.97,.70))*open*mix(1.,.16,uEvening);
  vec3 sky=mix(vec3(.018,.036,.034),vec3(.135,.175,.170),n.y*.5+.5)*exp(-uExt*depth*.55)*(.45+.55*open)*mix(1.,.45,uEvening);
  vec3 col=albedo*(sun*nl+sky);
  if(shine>0.){ vec3 h=normalize(l+v); float s=pow(max(dot(n,h),0.),gloss);
    float f=.04+.96*pow(clamp(1.-dot(n,v),0.,1.),5.);
    col+=(sun*s*shine*(.35+f)*gloss*.03+vec3(.20,.26,.25)*f*shine*.5*smoothstep(-.2,.9,n.y)*reach); }
  return col;
}
`;

export const VERT_WORLD = /* glsl */`
vec4 toScreen(vec3 w){ w.y*=w.y<0.?uSquash:1.; w.y*=uMirror; return projectionMatrix*viewMatrix*vec4(w,1.); }
`;
export const CLIP = /* glsl */` if(vWorld.y<uClip.x||vWorld.y>uClip.y) discard; `;
