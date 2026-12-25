// One light for the hall: a low sun outside, light that bounces indoors (worked out beforehand by tools/bake.mjs), two small flames.
import * as T from '../../../koi-release/vendor/three.js';
import { GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { SUN, PROBES, BAY, MOST } from '../hall.mjs';
import { PEAK } from '../light-scale.mjs';
const { x: NX, y: NY, z: NZ, from, to } = PROBES, V = a => `vec3(${a.map(n => n.toFixed(4)).join()})`;
export const LEAVES_IN = 26;
export const U = {
  uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uCam: { value: new T.Vector3() }, uFlip: { value: 1 }, uLite: { value: 0 }, uDay: { value: 0 }, uOpen: { value: 0 }, uWind: { value: 0 }, uBreath: { value: 0 },
  uSun: { value: new T.Vector3(...SUN) }, uGrain: { value: grainTexture() }, uBounce: { value: null }, uSunView: { value: new T.Matrix4() }, uSunMap: { value: null }, uYardView: { value: new T.Matrix4() }, uYardMap: { value: null }, uFlame: { value: [new T.Vector4(), new T.Vector4()] }, uGlow: { value: new T.Vector4() }
};
export const COMMON = /* glsl */`precision highp float; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uFlip,uLite,uDay,uOpen,uWind,uBreath; uniform vec2 uRes; uniform vec3 uCam,uSun; uniform sampler3D uBounce; uniform sampler2D uSunMap,uYardMap; uniform mat4 uSunView,uYardView; uniform vec4 uFlame[2],uGlow;
${GRAIN}
#define pow(a,b) pow(max(a,1e-6),b)
float sq(float x){ return x*x; }
vec3 folded(vec3 c){ c=max(c,0.); return c/(1.+max(c.r,max(c.g,c.b))); }
mat2 turn(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }`;
export const LIGHT = /* glsl */`
vec3 sunColour(){ return mix(vec3(4.6,2.75,1.35),vec3(9.6,6.7,3.55),uDay); }
float ign(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
float shade(sampler2D m,vec3 h,float bias,float r){ vec3 q=h*.5+.5; if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998)))) return 1.; float turn_=ign()*6.283,s=0.,n=uLite>.5?6.:28.; for(float i=0.;i<n;i++){ float a=i*2.39996+turn_,k=sqrt((i+.5)/n)*r; s+=step(q.z-bias,textureLod(m,q.xy+vec2(cos(a),sin(a))*k,0.).r); } return s/n; }
// spread: metres over which the edge of a shadow softens
float sunlit(vec3 w,float bias,float spread){ return w.z>-2.7?shade(uSunMap,(uSunView*vec4(w,1.)).xyz,bias,spread/14.):shade(uYardMap,(uYardView*vec4(w,1.)).xyz,bias*1.6,spread*1.4/18.); }
float sunSoft(vec3 w,float bias,float spread){ vec3 q=(uSunView*vec4(w,1.)).xyz*.5+.5; float s=0.,n=uLite>.5?16.:52.; for(float i=0.;i<n;i++){ float a=i*2.39996,k=sqrt((i+.5)/n)*spread/14.; s+=step(q.z-bias,textureLod(uSunMap,q.xy+vec2(cos(a),sin(a)*1.5)*k,0.).r); } return s/n; }
float sunHard(vec3 w){ vec3 q=(uSunView*vec4(w,1.)).xyz*.5+.5; if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998)))) return w.z<0.?1.:0.; return step(q.z-.0012,textureLod(uSunMap,q.xy,0.).r); }
vec3 face(vec3 g,float f){ return textureLod(uBounce,vec3(g.xy,(g.z+f*${NZ}.)/${NZ * 6}.),0.).rgb; }
vec3 bounce(vec3 w,vec3 n){ vec3 c=clamp((w+n*.13-${V(from)})/${V(to.map((t, i) => t - from[i]))},0.,1.); vec3 g=vec3((c.xy*vec2(${NX - 1}.,${NY - 1}.)+.5)/vec2(${NX}.,${NY}.),c.z*${NZ - 1}.+.5),q=n*n; return q.x*face(g,n.x>0.?0.:1.)+q.y*face(g,n.y>0.?2.:3.)+q.z*face(g,n.z>0.?4.:5.); }
vec3 dawn(vec3 d){ float y=max(d.y,-.02),s=max(dot(d,uSun),0.); vec3 c=mix(mix(vec3(.92,.56,.33),vec3(.62,.50,.50),smoothstep(.02,.22,y)),vec3(.23,.36,.60),smoothstep(.12,.62,y))*mix(1.,.92,uDay); c=mix(c*vec3(.50,.52,.66),c,uDay); return c+sunColour()*(.050*pow(s,5.)+.10*pow(s,48.)); }
vec3 sky(vec3 n){ float s=max(dot(n,normalize(vec3(uSun.x,.2,uSun.z))),0.); vec3 up=mix(vec3(.24,.29,.42),vec3(.36,.45,.66),uDay),low=mix(vec3(.16,.13,.10),vec3(.44,.28,.11),uDay); return mix(low,up,smoothstep(-.8,.8,n.y))+sunColour()*.055*s*s; }
vec3 flames(vec3 w,vec3 n){ vec3 s=vec3(0.); for(int i=0;i<2;i++){ vec3 d=uFlame[i].xyz-w; float l=dot(d,d); s+=uFlame[i].w*(max(dot(n,d)/sqrt(l),0.)*.85+.15)/(l*9.+.10); } return s*vec3(1.,.47,.15)*.42; }
// What a polished thing sees: the doors, closed or open, wherever it stands in the room.
vec3 paper(){ return vec3(1.,.62,.29)*mix(1.0,2.0,uDay); }
float slab(float x,float a,float b,float e){ return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x)); }
vec3 room(vec3 w,vec3 d,float rough){ vec3 c=bounce(w+d*1.2,-d)*.55; if(d.z<-.03){ float t=-w.z/d.z; vec2 q=w.xy+d.xy*t; float e=.03+rough*t*.6,x=abs(q.x),gap=${BAY.toFixed(2)}*(1.-cos(${MOST}*uOpen)); vec3 o=mix(vec3(.75,.50,.20),vec3(1.35,1.02,.66),smoothstep(-.2,1.6,q.y))*mix(.7,1.5,uDay); float mid=1.-smoothstep(gap-e,gap+e,x); c+=paper()*.62*slab(q.y,1.0,2.74,e)*(slab(x,gap,2.0,e)*(1.-mid)+slab(x,2.5,5.95,e)*.9)+o*slab(q.y,.14,2.86,e)*mid+o*.55*slab(q.y,3.04,3.46,e)*slab(x,-1.,5.9,e); } return c; }
vec3 air(vec3 c,vec3 w){ vec3 d=w-uCam; float l=length(d); d/=l; float out_=max(0.,l*clamp((-w.z)/max(uCam.z-w.z,.01),0.,1.)-1.); float k=1.-exp(-max(out_-5.,0.)*mix(.016,.014,uDay)); if(w.z<-15.5) k=1.-(1.-k)*.62; return mix(c,dawn(d)*.80,k); }`;
export const UNFOLD = 'vec3 unfold(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.04); }';
export const fold = frag => frag.replace('void main()', 'void seen()') + '\nvoid main(){ seen(); gl_FragColor.rgb=folded(gl_FragColor.rgb); }';
// A thing that can be seen, and its twin that only the sun sees. yard: it stands outside, far from the doors.
export function thing(geometry, { vert, frag, own = {}, cast = true, yard = false, ...extra }) {
  const uniforms = { ...U, ...own }, vertexShader = `${COMMON}${vert}\nvoid main(){ vec3 w=place();\n#ifdef SHADE\n gl_Position=SHADE*vec4(w,1.);\n#else\n gl_Position=projectionMatrix*viewMatrix*vec4(w.x,w.y*uFlip,w.z,1.);\n#endif\n}`;
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: `${COMMON}${LIGHT}${fold(frag)}`, uniforms, side: T.DoubleSide, ...extra })); mesh.frustumCulled = false;
  if (cast) { mesh.twin = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', uniforms, defines: { SHADE: yard ? 'uYardView' : 'uSunView' }, side: T.DoubleSide })); mesh.twin.frustumCulled = false; mesh.twin.yard = yard; }
  mesh.own = own; return mesh;
}
export const attribute = (g, name, size, data) => { const b = new T.InstancedBufferAttribute(data instanceof Float32Array ? data : new Float32Array(data), size); g.setAttribute(name, b); return b; };
export function instanced(base, count) { const g = new T.InstancedBufferGeometry(); g.index = base.index; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.instanceCount = count; return g; }

// The bounced light, for any width of the doorway. `pictures`: the three stored lights.
export function createBounce(pictures) {
  const W = NX * 6, H = NY * NZ, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }), n = NX * NY * NZ * 6;
  const parts = pictures.map((p, i) => { g.drawImage(p, 0, 0); const d = g.getImageData(0, 0, W, H).data, a = new Float32Array(n * 3), table = Float32Array.from({ length: 256 }, (_, v) => (v / 255) ** 2 * PEAK[i]); let o = 0; for (let f = 0; f < 6; f++) for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const q = ((H - 1 - (z * NY + y)) * 0 + (z * NY + y)) * W + f * NX + x; for (let k = 0; k < 3; k++) a[o++] = table[d[q * 4 + k]]; } return a; });
  const data = new Float32Array(n * 4), t = new T.Data3DTexture(data, NX, NY, NZ * 6); t.format = T.RGBAFormat; t.type = T.FloatType; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; U.uBounce.value = t; let was = -1, lit = -1;
  return (open, day) => { if (Math.abs(open - was) < .003 && Math.abs(day - lit) < .004) return; was = open; lit = day; const [a, b, c] = parts, k = 1 - day, cool = [1 - .22 * k, 1 - .02 * k, 1 + .55 * k], always = 2.2 + 1.5 * day, shut = (1 - open) * (2.6 + 2.6 * day), wide = open * (1.9 + 1.7 * day); for (let i = 0, j = 0; i < n * 4; i += 4) { data[i] = a[j] * always * cool[0] + b[j] * shut + c[j++] * wide; data[i + 1] = a[j] * always * cool[1] + b[j] * shut * .9 + c[j++] * wide; data[i + 2] = a[j] * always * cool[2] + b[j] * shut * .72 + c[j++] * wide; } t.needsUpdate = true; };
}
