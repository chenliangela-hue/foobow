// The lake at the end of the path: the morning in it, and long rafts of petals that the wind has pushed together.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, RINGS } from './light.mjs'; import { LAKE, END } from '../place.mjs';
export const SURFACE = /* glsl */`
vec2 ringsAt(vec2 p){ vec2 s=vec2(0.); for(int i=0;i<${RINGS};i++){ vec4 q=uRing[i]; if(q.w<=0.||q.z>14.) continue; vec2 d=p-q.xy; float r=length(d)+1e-4,f=q.z*.62,w=.15+.060*q.z,x=r-f+w*1.2; if(abs(x)>w*3.6) continue; float k=mix(26.,12.,clamp(q.z*.20,0.,1.)); s+=d/r*q.w*cos(x*k)*exp(-sq(x/w)*.55)*exp(-q.z*.34)/sqrt(r+.25)*smoothstep(0.,.10,r); } return s; }
vec2 breezeAt(vec2 p,float d){ float t=uTime; vec2 e=vec2(.05,0.); vec2 a=p*vec2(1.1,1.7)+vec2(t*.10,-t*.07),b=p*vec2(3.7,5.1)-vec2(t*.13,t*.10); vec2 g=vec2(noise(a+e.xy)-noise(a-e.xy),noise(a+e.yx)-noise(a-e.yx))*.9+vec2(noise(b+e.xy)-noise(b-e.xy),noise(b+e.yx)-noise(b-e.yx))*.35; float paw=smoothstep(.42,.74,noise(p*.13+t*.03)); return g*(.030+.085*paw)*(1.+uWind); }`;
export function createWater() {
  return thing(new T.PlaneGeometry(1, 1, 1, 1), { cast: false, easy: false, vert: `varying vec3 vW; vec3 place(){ vW=vec3(position.x*520.,${LAKE.toFixed(2)},mix(30.,-420.,position.y+.5)); return vW; }`, frag: `${SURFACE} varying vec3 vW;
    void main(){ if(uFlip>.5) discard; vec3 to=uCam-vW; float d=length(to); vec3 v=to/d; vec2 p=vW.xz,uv=gl_FragCoord.xy/uRes; float day=uDaySky;
      vec2 rings=ringsAt(p),br=breezeAt(p,d)*smoothstep(70.,6.,d); vec2 s=rings+br; vec3 n=normalize(vec3(-s.x,1.,-s.y)); float nv=max(dot(n,v),.001);
      vec2 off=vec2(-s.x*.42,-s.y*.95)*mix(1.,.45,smoothstep(4.,40.,d)); vec2 at=abs(uv+off); at=clamp(1.-abs(1.-at),.002,.998); vec3 mir=unfold(textureLod(uMirror,at,clamp(.2+d*.012,0.,1.6)).rgb)+textureLod(uMirrorAir,at,0.).rgb; float fr=.02+.98*pow(1.-nv,5.),k=mix(.22,.92,smoothstep(.0,.60,fr+.14*(1.-nv)));
      vec3 deep=mix(vec3(.040,.048,.052),vec3(.012,.045,.070),day); vec3 col=mir*k*vec3(.96,.97,1.)+deep; vec3 h=normalize(SUN+v); col+=SUNC*pow(max(dot(normalize(vec3(-s.x*1.4,1.,-s.y*1.4)),h),0.),700.)*3.2*day;
      // rafts of petals
      vec2 q=p+vec2(uTime*.035,uTime*.012); float raft=fbm(vec2(q.x*.16,q.y*.62)+.8*noise(q*.35)); float lie=smoothstep(.50,.66,raft+.08*smoothstep(40.,4.,d))*.88+.03; lie*=day*smoothstep(90.,30.,d); vec2 pt=petalsAt(q+rings*.05,lie); vec3 pc=petalTone(.48+.32*pt.y)*mix(.75,1.,pt.y); vec3 lp=pc*(around(vec3(0.,1.,0.),day)+SUNC*day*sunAt(vW+vec3(0.,.02,0.),.0012,.0009)*(SUN.y*.30+.10*pow(max(dot(-v,SUN),0.),3.))); col=mix(col,lp,pt.x*.96);
      gl_FragColor=vec4(mistOn(col,vW),1.); }` });
}
