// The lake. Where it is dull, a skin of dust lies on it and nothing is mirrored. Where a thing was lifted out, the mirror comes back, and in it the morning is already there.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, RINGS, POOLS } from './light.mjs'; import { PLUME } from './trees.mjs';
export const SURFACE = /* glsl */`
vec2 ringsAt(vec2 p){ vec2 s=vec2(0.); for(int i=0;i<${RINGS};i++){ vec4 q=uRing[i]; if(q.w<=0.||q.z>14.) continue; vec2 d=p-q.xy; float r=length(d)+1e-4,f=q.z*.62,w=.15+.060*q.z,x=r-f+w*1.2; if(abs(x)>w*3.6) continue; float k=mix(26.,12.,clamp(q.z*.20,0.,1.)); s+=d/r*q.w*cos(x*k)*exp(-sq(x/w)*.55)*exp(-q.z*.34)/sqrt(r+.25)*smoothstep(0.,.10,r); } return s; }
vec2 breezeAt(vec2 p,float d){ float t=uTime; vec2 e=vec2(.05,0.); vec2 a=p*vec2(1.1,1.7)+vec2(t*.10,-t*.07),b=p*vec2(3.7,5.1)-vec2(t*.13,t*.10); vec2 g=vec2(noise(a+e.xy)-noise(a-e.xy),noise(a+e.yx)-noise(a-e.yx))*.9+vec2(noise(b+e.xy)-noise(b-e.xy),noise(b+e.yx)-noise(b-e.yx))*.35; float paw=smoothstep(.42,.74,noise(p*.13+t*.03)); return g*(.030+.085*paw)*(1.+uWind); }
// 1 where the water is clear again; y: how near the edge of it is
vec2 poolAt(vec2 p){ float c=0.,e=0.; float n=fbm(p*1.7)*.62+.30*noise(p*7.); for(int i=0;i<${POOLS};i++){ vec4 q=uPool[i]; if(q.z<=0.) continue; float r=length(p-q.xy),w=.10+.09*q.z,k=smoothstep(q.z,q.z-w,r+(n-.42)*min(q.z*.42,.95)); c=max(c,k); e=max(e,k*(1.-k)*4.); } return vec2(c,e*(1.-c)*1.6); }`;
export function createWater() {
  const g = new T.PlaneGeometry(1, 1, 1, 1);
  const m = thing(g, { cast: false, easy: false, own: PLUME, vert: 'varying vec3 vW; vec3 place(){ vW=vec3(position.x*420.,0.,mix(6.,-330.,position.y+.5)); return vW; }', frag: `${SURFACE} varying vec3 vW;
    void main(){ if(uFlip>.5) discard; vec3 to=uCam-vW; float d=length(to); vec3 v=to/d; vec2 p=vW.xz,uv=gl_FragCoord.xy/uRes; vec2 pool=poolAt(p); float clear=pool.x,day=dayAt(vW);
      vec2 rings=ringsAt(p),br=breezeAt(p,d)*smoothstep(60.,8.,d); vec2 s=rings+br*mix(.8,1.,clear); vec3 n=normalize(vec3(-s.x,1.,-s.y)); float nv=max(dot(n,v),.001);
      // clear water: a mirror over dark tea
      vec2 off=vec2(-s.x*.42,-s.y*.95)*mix(1.,.45,smoothstep(4.,40.,d)); vec2 at=abs(uv+off); at=clamp(1.-abs(1.-at),.002,.998); float soft=clamp(.2+d*.012,0.,1.6);
      vec3 mir=unfold(textureLod(uMirror,at,soft).rgb)+textureLod(uMirrorAir,at,0.).rgb; float fr=.02+.98*pow(1.-nv,5.); float k=mix(.40,1.,smoothstep(.0,.55,fr+.16*(1.-nv)));
      vec3 deep=mix(vec3(.030,.029,.028),vec3(.034,.017,.008),mix(day,1.,clear)); { vec3 r=refract(-v,n,.75); vec2 b=p+r.xz/max(-r.y,.2)*.55; float leaf=smoothstep(.55,.80,noise(b*5.+3.)*.6+.4*noise(b*13.)); deep+=mix(vec3(.018,.017,.016),vec3(.030,.011,.004),clear)*leaf*smoothstep(9.,1.5,d); }
      vec3 a=mir*k*vec3(.97,.94,.90)+deep; vec3 h=normalize(SUN+v); a+=SUNC*pow(max(dot(normalize(vec3(-s.x*1.4,1.,-s.y*1.4)),h),0.),900.)*3.*mix(uAhead,day,.0)*sunAt(vW+vec3(0.,.02,0.),.0012,.0009);
      // dull water: dust in long streaks, a little foam, no picture
      vec2 q=p*.55+vec2(uTime*.006,0.); vec2 w=vec2(fbm(q*1.3),fbm(q*1.3+5.2)); float silk=fbm(q*vec2(1.2,3.1)+w*3.4),thread=smoothstep(.40,.5,silk)*smoothstep(.62,.5,silk); float grit=smoothstep(.72,.80,noise(p*95.))*smoothstep(.42,.62,silk)*smoothstep(7.,4.,d)*.35;
      vec3 sky=heaven(normalize(vec3(reflect(-v,vec3(0.,1.,0.)))),0.,0.); vec3 b=sky*mix(.50,.78,smoothstep(.05,.6,fr+.2*(1.-nv)))*mix(vec3(.80,.79,.76),vec3(1.0,.99,.96),silk); b*=1.-.16*thread; b=mix(b,vec3(.235,.245,.255),.30*smoothstep(12.,1.,d)); b+=.055*grit; { vec3 near=unfold(textureLod(uMirror,uv,5.5).rgb); b*=mix(1.,clamp(.55+.45*lum(near)/.55,.55,1.10),.65); }
      b+=dot(rings,vec2(-.2,1.))*vec3(.9,.95,1.);
      vec3 col=mix(b,a,clear);
      // the edge of the clearing: dust gathered into a fine bright seam
      col+=mix(vec3(.20,.19,.17),vec3(1.35,.74,.30),.55)*pool.y*(.35+.65*noise(p*21.))*.42;
      float dim=dot(rings,vec2(-.15,.9)); col+=vec3(1.3,.72,.32)*max(dim,0.)*.9*clear; col*=1.-min(max(-dim,0.)*1.2,.5)*clear;
      gl_FragColor=vec4(mistOn(col,vW),1.); }` });
  return m;
}
