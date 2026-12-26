// One light for the whole hilltop: a low sun behind the maple, a cool sky above, morning air between.
import { Vector2, Vector3, Vector4, Matrix4, DataTexture, RedFormat, FloatType, LinearFilter } from '../../../koi-release/vendor/three.js';
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { hill, PATCH, CELLS } from '../earth.mjs';
export const DISC = new Vector3(.225, .150, -.962).normalize(), LAND = { x: -10, z: -10, w: 20, d: 18, n: 256 };
const land = (() => { const n = LAND.n, a = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) a[j * n + i] = hill(LAND.x + i / (n - 1) * LAND.w, LAND.z + j / (n - 1) * LAND.d); const t = new DataTexture(a, n, n, RedFormat, FloatType); t.needsUpdate = true; return t; })();
export const U = {
  uTime: { value: 0 }, uRes: { value: new Vector2(1, 1) }, uCam: { value: new Vector3() }, uLite: { value: 0 }, uDay: { value: .3 }, uSeason: { value: 0 },
  uSunDir: { value: new Vector3(.34, .46, -.82).normalize() }, uDisc: { value: DISC }, uGrain: { value: grainTexture() }, uVista: { value: null }, uLand: { value: land },
  uBed: { value: new Vector4(0, 0, 0, 0) }, uTamp: { value: 0 }, uRing: { value: 0 }, uSoil: { value: null },
  uSunView: { value: new Matrix4() }, uSunMap: { value: null }, uSoft: { value: 1 }, uWind: { value: 1 }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D;
uniform float uTime,uLite,uDay,uSeason,uTamp,uRing,uSoft,uWind; uniform vec2 uRes; uniform vec3 uCam,uSunDir,uDisc; uniform vec4 uBed; uniform sampler2D uVista,uLand,uSoil,uSunMap; uniform mat4 uSunView;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
float sq(float x){ return x*x; }
// Bright sky beside a dark leaf: fold the light before a pixel's samples are averaged, unfold it afterwards (scene.mjs).
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); }
float hill(vec2 p){ vec2 q=clamp((p-vec2(${LAND.x}.,${LAND.z}.))/vec2(${LAND.w}.,${LAND.d}.),0.,1.)*${LAND.n - 1}.; ivec2 i=ivec2(min(floor(q),vec2(${LAND.n - 2}.))); vec2 f=q-vec2(i); f=f*f*(3.-2.*f)*.35+f*.65;
  return mix(mix(texelFetch(uLand,i,0).r,texelFetch(uLand,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uLand,i+ivec2(0,1),0).r,texelFetch(uLand,i+ivec2(1,1),0).r,f.x),f.y); }
float earthMask(vec2 p){ if(uBed.z<.002) return 0.; float d=length(p-uBed.xy); if(d>.7) return 0.; float n=(noise(p*8.)-.5)*.13+(noise(p*27.)-.5)*.055; return smoothstep(-.015,.030,.47*uBed.z+.02-d+n)*smoothstep(0.,.08,uBed.z); }
float bed(vec2 p){ if(uBed.z<.002) return 0.; float d=length(p-uBed.xy); if(d>.8) return 0.; float open_=(1.-uBed.w)*uBed.z; float h=open_*(-.090*smoothstep(.17,.04,d)+.045*exp(-sq((d-.265)/.080)));
  h+=uBed.w*smoothstep(0.,.25,uBed.z)*mix(.100,.066,uTamp)*(1.-smoothstep(.0,.48,d)); h+=(noise(p*17.+3.)-.5)*.030*smoothstep(.52,.36,d)*uBed.z*(1.-.62*uTamp); return h; }
float land(vec2 p){ return hill(p)+bed(p); }`;
export const LIGHT = /* glsl */`
vec3 toLinear(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }
vec3 vista(vec3 d,float lod){ vec2 uv=vec2(.5+atan(d.x,-d.z)/2.2340214,1.-(degrees(asin(clamp(d.y,-1.,1.)))+32.)/82.); uv.y=clamp(uv.y,.004,.996); float over=max(abs(uv.x-.5)-.5,0.); vec3 c=toLinear(textureLod(uVista,uv,lod+min(over*14.,5.)).rgb);
  float l=dot(c,vec3(.3,.6,.1)); c=mix(c,c*c*1.45,.42); c=max(mix(vec3(l),c,1.22),0.); c*=mix(vec3(1.),vec3(.80,.94,1.16),smoothstep(.16,.52,d.y)); c+=c*smoothstep(.42,.90,l)*vec3(1.05,.72,.40)*mix(.3,1.,uDay); return c*mix(vec3(.50,.50,.64),vec3(1.06,1.,.95),smoothstep(.2,.95,uDay)); }
vec3 sunColour(){ return mix(vec3(2.5,1.25,.62),vec3(6.2,4.35,2.45),smoothstep(.2,1.,uDay)); }
vec3 skyFrom(vec3 n){ vec3 up=mix(vec3(.26,.30,.42),vec3(.50,.60,.80),uDay),low=mix(vec3(.12,.10,.10),vec3(.20,.17,.13),uDay); float s=max(dot(n,normalize(vec3(uDisc.x,.25,uDisc.z))),0.); return mix(low,up,smoothstep(-.7,.9,n.y))+mix(vec3(.40,.20,.12),vec3(.95,.58,.32),uDay)*s*s*.55+mix(vec3(.10,.09,.10),vec3(.21,.18,.15),uDay)*max(n.z,0.); }
float sunlit(vec3 w,float bias,float spread){ vec4 h=uSunView*vec4(w,1.); vec3 q=h.xyz*.5+.5; float edge=max(abs(h.x),abs(h.y)); if(edge>.98||q.z>1.) return 1.;
  float turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,s=0.,n=uLite>.5?6.:14.; for(float i=0.;i<n;i++){ float a=i*2.39996+turn,r=sqrt((i+.5)/n)*spread*uSoft; s+=step(q.z-bias,textureLod(uSunMap,q.xy+vec2(cos(a),sin(a))*r,0.).r); } return mix(s/n,1.,smoothstep(.86,.98,edge)); }
// Light that has come through leaves high above: soft coins of sun that wander as they stir.
float dapple(vec3 w){ vec2 p=w.xz-uSunDir.xz/uSunDir.y*w.y; p+=.05*vec2(sin(uTime*.7+p.y*2.),cos(uTime*.55+p.x*2.))*uWind; float n=noise(p*1.5+4.)*.62+noise(p*4.3)*.38; float open_=smoothstep(-2.6,.4,p.x)*.55; return mix(smoothstep(.40,.62,n),1.,clamp(open_+.10,0.,1.)); }
vec3 air(vec3 c,vec3 w){ vec3 d=w-uCam; float l=length(d); d/=l; float s=max(dot(d,uDisc),0.); float k=1.-exp(-max(l-1.4,0.)*mix(.006,.0085,uDay)*(1.+1.0*pow(s,6.))); return mix(c,mix(mix(vec3(.30,.31,.40),vec3(.62,.60,.62),uDay),mix(vec3(.85,.45,.28),vec3(1.55,.98,.58),uDay),pow(s,3.)),k); }
vec3 maple(float s){ vec3 c=mix(vec3(.082,.140,.018),vec3(.24,.245,.024),smoothstep(0.,.25,s)); c=mix(c,vec3(.64,.30,.022),smoothstep(.22,.48,s)); c=mix(c,vec3(.60,.080,.012),smoothstep(.46,.72,s)); return mix(c,vec3(.36,.020,.012),smoothstep(.72,1.,s)); }`;
export const UNFOLD = 'vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.04); }';
export const fold = frag => frag.replace('void main()', 'void seen()') + '\nvoid main(){ seen(); gl_FragColor.rgb=folded(gl_FragColor.rgb); }';
export const SHADE_FRAG = 'void main(){ gl_FragColor=vec4(1.); }';
// A thing that can be seen, and its twin that only the sun sees.
export function thing(geometry, { vert, frag, own = {}, cast = true, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON}${vert}\nvoid main(){ vec3 w=place();\n#ifdef SHADE\n gl_Position=uSunView*vec4(w,1.);\n#else\n gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);\n#endif\n}`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${LIGHT}${fold(frag)}`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false;
  if (cast) { mesh.twin = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${SHADE_FRAG}`, uniforms, defines: { SHADE: 1 }, side: T.DoubleSide })); mesh.twin.frustumCulled = false; }
  mesh.own = own; return mesh;
}
export const attribute = (g, name, size, data) => { const a = data instanceof Float32Array ? data : new Float32Array(data); const b = new T.InstancedBufferAttribute(a, size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k of ['position', 'normal', 'uv', 'aLeaf']) if (base.attributes[k]) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }
export function soilTexture(soil) { const a = new Float32Array(CELLS * CELLS * 2), t = new DataTexture(a, CELLS, CELLS, T.RGFormat, FloatType); t.minFilter = t.magFilter = LinearFilter; U.uSoil.value = t; return () => { for (let i = 0; i < CELLS * CELLS; i++) { a[i * 2] = soil().shine[i]; a[i * 2 + 1] = soil().damp[i]; } t.needsUpdate = true; }; }
export const WET = `vec2 wetAt(vec2 p){ vec2 q=(p-uBed.xy)/${(PATCH * 2).toFixed(2)}+.5; if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.)))) return vec2(0.); return textureLod(uSoil,q,0.).rg; }`;
