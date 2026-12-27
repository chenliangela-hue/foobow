// The light that falls out of the windows, kept in a small table for weak devices: for places all over the lane, how much of it arrives and from where.
// Added up window by window only when one of them grows brighter; every other picture just looks it up. The finer levels never use it.
import { BEND } from '../place.mjs';
export const TABLE = { across: 48, up: 32, along: 128, columns: 16, rows: 8, half: 4.6, tall: 9, from: -9, to: 56 };
const { across: A, up: H, along: N, columns: C, rows: R, half, tall, from, to } = TABLE, f = v => `(${v.toFixed(4)})`;
const LANE = /* glsl */`float bendAt(float s){ float t=clamp((s-${f(BEND.from)})/${f(BEND.over)},0.,1.); return ${f(BEND.by)}*t*t*(3.-2.*t); }`;
// xyz: from where, a: how much. Between two slices of the lane it is a mixture of both.
export const SPILL = /* glsl */`${LANE}
vec4 spillAt(vec3 w){ float s=-w.z,k=clamp((s-${f(from)})/${f(to - from)},0.,1.)*${f(N - 1)},a=min(floor(k),${f(N - 2)}); vec2 q=clamp(vec2((w.x-bendAt(s))/${f(half * 2)}+.5,w.y/${f(tall)}),0.,1.)*vec2(${f(A - 1)},${f(H - 1)})+.5; q/=vec2(${f(A)},${f(H)}); vec2 n=vec2(${f(C)},${f(R)}); vec2 i=vec2(mod(a,n.x),floor(a/n.x)),j=vec2(mod(a+1.,n.x),floor((a+1.)/n.x)); return mix(textureLod(uSpill,(i+q)/n,0.),textureLod(uSpill,(j+q)/n,0.),k-a); }`;
export const fill = (COMMON, GLOWS) => /* glsl */`${COMMON}${LANE} varying vec2 vUv;
void main(){ vec2 g=vUv*vec2(${f(C)},${f(R)}),c=floor(g),q=((g-c)*vec2(${f(A)},${f(H)})-.5)/vec2(${f(A - 1)},${f(H - 1)}); float s=mix(${f(from)},${f(to)},(c.x+c.y*${f(C)})/${f(N - 1)}); vec3 w=vec3(bendAt(s)+(q.x-.5)*${f(half * 2)},q.y*${f(tall)},-s); vec4 o=vec4(0.);
  for(int i=0;i<${GLOWS};i++){ float P=uGlow[i].w; if(P<.003) continue; vec3 l=uGlow[i].xyz-w; float d2=dot(l,l); if(d2>120.) continue; float k=inversesqrt(max(d2,1e-6)),e=P*max(-(l.x*uGlowTo[i].x+l.z*uGlowTo[i].y)*k,0.)*smoothstep(120.,50.,d2)/(d2+.55); o+=e*vec4(l*k,1.); } gl_FragColor=o; }`;
// Has any window changed enough to add them up again? was: what the table was filled with.
export const changed = (was, now, least = .02) => !was || now.length !== was.length || now.some((v, i) => v !== was[i] && (Math.abs(v - was[i]) >= least || v === 0 || v === 1));
