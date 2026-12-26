// The drum: beaten and gilded copper. Six syllables, twice around: om mani padme hum.
import * as T from '../../../koi-release/vendor/three.js';
import { thing } from './light.mjs'; import { DRUM } from '../place.mjs';
export function createDrum({ lite }) {
  const g = new T.PlaneGeometry(1, 1, lite ? 256 : 512, lite ? 40 : 110), H = (DRUM.y1 - DRUM.y0).toFixed(4);
  const vert = `varying vec3 vW,vN; varying vec2 vU; vec3 place(){ vec2 u=vec2(position.x+.5,position.y+.5); float a=u.x*2.*PI; vU=vec2(a/PI,u.y); float h=textureLod(uGold,vU,1.).b; float r=${DRUM.r.toFixed(4)}+h*.0065; float t=a-uTurn; vN=vec3(sin(t),0.,cos(t)); vW=vec3(vN.x*r,${DRUM.y0.toFixed(4)}+u.y*${H},vN.z*r); return vW; }`;
  const frag = `varying vec3 vW,vN; varying vec2 vU; const vec3 GOLD=vec3(1.,.69,.255);
    void main(){ vec3 N=normalize(vec3(vN.x,0.,vN.z)),T_=vec3(N.z,0.,-N.x),v=normalize(uCam-vW); vec2 dx=dFdx(vU),dy=dFdy(vU); dx.x+=uSpin*.0042; vec4 g=textureGrad(uGold,vU,dx,dy); vec4 far_=textureLod(uGold,vU,4.);
      float cav=smoothstep(-.10,.16,g.b-far_.b*.85+.02),low=smoothstep(.02,.30,g.b); vec2 q=vU*vec2(1.32,1.); float a=fbm3(vec3(q*7.,3.)),b=fbm3(vec3(q*31.,9.)),hands=smoothstep(.34,.0,abs(vU.y-.36))*.5+.5*smoothstep(.45,.65,a);
      // small dents of the hammer, hairlines of a hundred years, and the shine where hands have been
      vec2 dent=(vec2(noise(q*19.),noise(q*19.+7.))-.5)*.050+(vec2(noise(q*52.),noise(q*52.+7.))-.5)*.030; float hair=noise(vec2(q.x*5.,q.y*420.))-.5; vec3 n=normalize(N-(T_*(g.r+dent.x)+vec3(0.,1.,0.)*(g.g+dent.y+hair*.018)));
      float rough=mix(.36,.17,low*.7+.3*hands*low)+.13*b*(1.-hands*.5)+.10*g.a; rough=sqrt(rough*rough+.020*clamp(log2(length(vec2(dx.y,dy.y))*1536.),0.,3.)); vec3 c=GOLD; c=mix(c,vec3(.95,.52,.20),smoothstep(.52,.80,a+.2*(b-.5))*.55*(1.-low*.5)); c*=mix(vec3(.30,.20,.13),vec3(1.),cav); c*=mix(.80,1.,1.-g.a*.8); c=mix(c,vec3(.16,.10,.07),smoothstep(.66,.82,b+.25*(1.-low)*(a-.3))*.6);
      float nv=max(dot(n,v),.03); vec3 r=reflect(-v,n); float in_=dot(r,N); r=normalize(r+N*max(.02-in_,0.)); vec3 fr=c+(vec3(1.)-c)*pow(1.-nv,5.)*.7; vec3 e=textureLod(uRoom,ballUv(r),clamp(rough*6.2,0.,5.)).rgb; e=warmly(e); float occ=mix(.35,1.,cav)*textureLod(uAo,gl_FragCoord.xy/uRes,0.).r; vec3 col=e*fr*occ*(1.42-.22*uNear);
      float sun=sunlit(vW+N*.006,.0012,.0014),nl=max(dot(n,uKeyDir),0.); col+=uKeyCol*sun*nl*(fr*min(ggx(n,v,uKeyDir,rough),14.)*.30+c*fr*.105)*mix(.5,1.,cav); { vec3 lp=normalize(vec3(-.42,.36,1.00)-vW); vec3 f=fire(vW,n,0.); col+=f*fr*(min(ggx(n,v,lp,max(rough,.2)),14.)*.60+.24)*mix(.4,1.,cav); }
      gl_FragColor=vec4(col,1.); }`;
  const m = thing(g, { vert, frag }); return m;
}
