// The lake: dark tea under a mirror. Drops write rings on it, the wind walks over it in cat's paws.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, RINGS } from './light.mjs';
export const SURFACE = /* glsl */`
vec2 ringsAt(vec2 p){ vec2 s=vec2(0.); for(int i=0;i<${RINGS};i++){ vec4 q=uRing[i]; if(q.w<=0.||q.z>14.) continue; vec2 d=p-q.xy; float r=length(d)+1e-4,f=q.z*.62,w=.15+.060*q.z,x=r-f+w*1.2; if(abs(x)>w*3.6) continue; float k=mix(26.,12.,clamp(q.z*.20,0.,1.)); s+=d/r*q.w*cos(x*k)*exp(-sq(x/w)*.55)*exp(-q.z*.30)/sqrt(r+.25)*smoothstep(0.,.10,r); } return s; }
vec2 breezeAt(vec2 p){ float t=uTime; vec2 e=vec2(.05,0.),go=vec2(.95,.30)*uDrift; vec2 a=p*vec2(1.1,1.7)+vec2(t*.10,-t*.07),b=p*vec2(3.7,5.1)-go*.9; vec2 g=vec2(noise(a+e.xy)-noise(a-e.xy),noise(a+e.yx)-noise(a-e.yx))*.9; g+=vec2(noise(b+e.xy)-noise(b-e.xy),noise(b+e.yx)-noise(b-e.yx))*.45; float paw=smoothstep(.44,.72,noise(p*vec2(.10,.17)-go*.10)+.10*(uWind-.3)); return g*(.026+.105*paw*(.35+uWind)); }`;
export function createWater() {
  return thing(new T.PlaneGeometry(1, 1, 1, 1), { cast: false, easy: false, vert: 'varying vec3 vW; vec3 place(){ vW=vec3(position.x*640.,0.,mix(12.,-330.,position.y+.5)); return vW; }', frag: `${SURFACE} varying vec3 vW;
    void main(){ if(uFlip>.5) discard; vec3 to=uCam-vW; float d=length(to); vec3 v=to/d; vec2 p=vW.xz,uv=gl_FragCoord.xy/uRes;
      vec2 rings=ringsAt(p),br=breezeAt(p)*smoothstep(90.,8.,d); vec2 s=rings+br; vec3 n=normalize(vec3(-s.x,1.,-s.y)); float nv=max(dot(n,v),.001);
      vec2 off=vec2(-s.x*.42,-s.y*.95)*mix(1.,.45,smoothstep(4.,40.,d)); vec2 at=abs(uv+off); at=clamp(1.-abs(1.-at),.002,.998); float soft=clamp(.2+d*.012,0.,1.6);
      vec4 air=textureLod(uMirrorAir,at,0.); vec3 mir=unfold(textureLod(uMirror,at,soft).rgb)*air.a+air.rgb; float fr=.02+.98*pow(1.-nv,5.),k=mix(.36,1.,smoothstep(.0,.55,fr+.16*(1.-nv)));
      vec3 deep=mix(vec3(.0040,.0085,.016),vec3(.026,.016,.010),smoothstep(.3,1.,uDay)); { vec3 r=refract(-v,n,.75); vec2 b=p+r.xz/max(-r.y,.2)*.55; float leaf=smoothstep(.55,.80,noise(b*5.+3.)*.6+.4*noise(b*13.)); deep+=mix(vec3(.004,.007,.010),vec3(.024,.012,.006),uDay)*leaf*smoothstep(9.,1.5,d); }
      vec3 col=mir*k*mix(vec3(.92,.96,1.),vec3(.98,.95,.90),uDay)+deep; vec3 h=normalize(SUN+v); if(uSun>.01) col+=SUNC*uSun*pow(max(dot(normalize(vec3(-s.x*1.4,1.,-s.y*1.4)),h),0.),900.)*3.*sunAt(vW+vec3(0.,.02,0.),.0012,.0009);
      // the slopes of a ring catch what light there is
      vec3 sheen=heaven(normalize(vec3(SUN.x,.10,SUN.z)),0.); float up=dot(s,normalize(vec2(-SUN.x,-SUN.z))); col+=sheen*max(up,0.)*mix(.55,.9,uDay); col*=1.-min(max(-up,0.)*1.6,.5);
      { vec3 l=uLamp.xyz-vW; float d2=dot(l,l); vec3 q=normalize(normalize(l)+v); col+=LAMPC*uLamp.w*pow(max(dot(normalize(vec3(-s.x*1.5,1.,-s.y*1.5)),q),0.),420.)*1.6/(1.+d2*.05); }
      gl_FragColor=vec4(mistOn(col,vW),1.); }` });
}
