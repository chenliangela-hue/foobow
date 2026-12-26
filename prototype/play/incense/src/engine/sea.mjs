// The sea of clouds in the dish: smoke that has come down the mountain, lies in the basin and spills over its edge.
import { pass } from '../../../koi-release/src/engine/forge.mjs';
import { U, COMMON } from './light.mjs';
export function createSea() {
  const own = { uDepth: { value: null }, uRayX: { value: null }, uRayY: { value: null }, uRayZ: { value: null }, uLevel: { value: 0 }, uAir: { value: 0 }, uPokes: { value: null } };
  return pass(`${COMMON} varying vec2 vUv; uniform sampler2D uDepth; uniform vec3 uRayX,uRayY,uRayZ; uniform float uLevel,uAir;
    float far(float z){ return .04*200./(200.-z*(200.-.04)); }
    float puffs(vec3 p){ float a=1.,s=0.; for(int i=0;i<4;i++){ s+=a*(1.-abs(noise3(p)*2.-1.)); p=p*2.03+vec3(1.7,9.2,3.1); a*=.48; } return s/1.92; }
    float topOf(vec2 p,float r){ float t=uAir; float a=noise3(vec3(p*1.5+vec2(t*.05,-t*.04),t*.06)),b=noise3(vec3(p*3.4-vec2(t*.07,t*.03),t*.09+4.)); float h=mix(.12,RIM+.26,uLevel)+(a-.5)*.52*uLevel+(b-.5)*.24*uLevel; h+=.16*uLevel*smoothstep(1.15,.55,r); return h; }
    float dens(vec3 p){ float r=length(p.xz); if(r<BASINR+.12&&p.y<.10+.33*smoothstep(1.28,1.84,r)) return 0.; float h=topOf(p.xz,r),t=uAir; float out_=smoothstep(BASINR-.05,BASINR+.18,r); float over=max(0.,uLevel-.45)/.55;
      float a=atan(p.z,p.x); float run=smoothstep(.46,.74,noise3(vec3(cos(a)*4.6,sin(a)*4.6,t*.05)))*1.05; // where it spills
      float fall=RIM+.20-(r-BASINR)*1.9; float low=.30*exp(-(r-BASINR)*1.1)*clamp(run+.2,0.,1.)+.02; float hout=max(fall,low)*clamp(run,0.,1.)*over-.10*(1.-run); hout=mix(hout,0.,smoothstep(2.15,3.3,r)); h=mix(h,hout,out_); if(p.y>h+.12) return 0.;
      vec3 q=p*vec3(2.7,3.8,2.7)+vec3(t*.10,t*.12,-t*.07); if(out_>.5){ vec2 e=p.xz/r; q=vec3(e*4.6*(.6+.4*r/BASINR),(r-p.y*.8-t*.26)*2.6); } float n=puffs(q); float d=(h-p.y)/.20+(n-.72)*1.9; d*=smoothstep(0.,.05,uLevel); float wall=smoothstep(.10,.02,abs(r-BASINR-.02))*step(p.y,RIM); return clamp(d,0.,1.)*(1.-wall)*mix(1.,.38,out_); }
    void main(){ gl_FragColor=vec4(0.,0.,0.,1.); if(uLevel<.004) return; vec2 q=vUv*2.-1.; vec3 dir=uRayX*q.x+uRayY*q.y+uRayZ; float k=length(dir); dir/=k; float D=far(textureLod(uDepth,vUv,0.).r)*k; float top=1.05; vec2 hit=(vec2(0.,top)-uCam.y)/dir.y; float t0=max(min(hit.x,hit.y),0.),t1=min(max(hit.x,hit.y),D); float R=4.1,b=dot(uCam.xz,dir.xz),a=dot(dir.xz,dir.xz),c=dot(uCam.xz,uCam.xz)-R*R,x=b*b-a*c; if(x<0.) return; x=sqrt(x); t0=max(t0,(-b-x)/a); t1=min(t1,(-b+x)/a); if(t1<=t0) return;
      float n=uLite>.5?26.:52.,ds=(t1-t0)/n; float off=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uTime*7.31); vec3 L=vec3(0.); float T=1.; vec3 cd,kd=normalize(KEY); for(float i=0.;i<n;i++){ vec3 p=uCam+dir*(t0+(i+off)*ds); float d=dens(p); if(d<.004) continue; cd=CANDLE-p; float l2=dot(cd,cd); cd/=sqrt(l2);
          float s1=dens(p+cd*.09)*.8+dens(p+cd*.22)*1.2+dens(p+cd*.46)*1.6,s2=dens(p+kd*.12)+dens(p+kd*.28)*1.3; float deep=clamp((topOf(p.xz,length(p.xz))-p.y)*2.4,0.,1.);
          vec3 e=vec3(1.,.52,.20)*15.*uFlick/(l2+.6)*exp(-s1*2.3)*(.30+.8*pow(.5+.5*dot(cd,dir),3.))+vec3(1.,.70,.42)*.30*exp(-s2*2.4)+vec3(.36,.50,.86)*.24*(1.-deep*.8)*(.5+pow(.5+.5*dot(normalize(MOONL),dir),3.)*1.4)+vec3(.050,.030,.022)*(1.-.7*deep);
          e*=mix(vec3(.62,.70,.92),vec3(1.22,1.06,.90),smoothstep(-1.9,1.9,p.x+p.z*.25)); float A=1.-exp(-d*ds*7.); L+=T*A*e*.52; T*=1.-A; if(T<.02) break; } gl_FragColor=vec4(L,T); }`, { ...U, ...own });
}
