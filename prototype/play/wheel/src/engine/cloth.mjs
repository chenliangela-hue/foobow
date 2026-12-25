// Everything the wind may touch: prayer flags on their cords, and the pleated cloth under the beams.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, instanced, attribute } from './light.mjs'; import { LINES, POST, BEAM } from '../place.mjs';
const CORD = `attribute vec4 aA,aB; vec3 cord(float t){ vec3 p=mix(aA.xyz,aB.xyz,t); float s=4.*t*(1.-t); p.y-=aA.w*s*(1.+.05*sin(uBlow*1.1+aA.x)); p+=vec3(.40,.10,-.30)*uWind*aA.w*s*(.45+.18*sin(uBlow*1.7+t*6.+aB.y)); return p; }`;
export function createFlags() {
  const base = new T.PlaneGeometry(1, 1, 8, 12), n = LINES.reduce((s, l) => s + l.n, 0), g = instanced(base, n), a = [], b = [], c = []; let i = 0, s = 9; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const l of LINES) { const len = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1], l.b[2] - l.a[2]), w = Math.min(.37, len / (l.n + 1) * .94); for (let k = 0; k < l.n; k++) { a.push(...l.a, l.sag); b.push(...l.b, w / len); c.push((k + 1) / (l.n + 1), k % 5, R(), w); i++; } }
  attribute(g, 'aA', 4, a); attribute(g, 'aB', 4, b); attribute(g, 'aC', 4, c);
  // blue sky, white air, red fire, green water, yellow earth: always in this order
  const flags = thing(g, { vert: `${CORD} attribute vec4 aC; varying vec3 vW,vN; varying vec2 vU; varying vec2 vC; vec3 spot(vec2 u){ float t=aC.x+(u.x-.5)*aB.w; vec3 p=cord(t),d=normalize(aB.xyz-aA.xyz),wind=normalize(vec3(.80,.05,-.62)); float h=1.-u.y,seed=aC.z*17.; float gust=uWind*(.62+.38*sin(uBlow*1.9+aC.x*9.+seed)+.18*sin(uBlow*4.3+seed*2.)); float up=clamp(gust*1.25,.0,1.25); vec3 side=normalize(wind-d*dot(wind,d)); float L=aC.w*1.22; float lift=up*(1.-.25*h)*h; vec3 q=p-vec3(0.,1.,0.)*L*(sin(max(h*1.5707-0.,0.)*(1.-up*.45))/(1.5707*(1.-up*.45))*1.)+side*L*lift*.72; float w=h*(.35+uWind); q+=side*w*L*.13*sin(h*5.2-uBlow*7.5+u.x*3.+seed)+d*w*L*.05*sin(h*4.-uBlow*6.+seed*3.); return q; }
    vec3 place(){ vec2 u=position.xy+.5; vU=u; vC=vec2(aC.y,aC.z); vec3 p=spot(u); vW=p;
#ifndef SHADE
      float e=.04; vN=normalize(cross(spot(u+vec2(e,0.))-spot(u-vec2(e,0.)),spot(u+vec2(0.,e))-spot(u-vec2(0.,e))));
#endif
      return p; }`,
    frag: `varying vec3 vW,vN; varying vec2 vU; varying vec2 vC; void main(){ vec3 n=normalize(vN),v=normalize(uCam-vW); if(dot(n,v)<0.) n=-n; int k=int(vC.x+.5); vec3 c=k==0?vec3(.030,.105,.42):k==1?vec3(.74,.72,.66):k==2?vec3(.56,.035,.028):k==3?vec3(.050,.205,.095):vec3(.80,.47,.045); float age=fbm(vU*5.+vC.y*31.); c=mix(c,vec3(lum(c))*1.25+.05,.10+.22*vC.y)*(.80+.34*age); float weave=.94+.06*sin(vU.x*300.)*sin(vU.y*360.); c*=weave; vec2 e=min(vU,1.-vU); float ink=texture2D(uPrint,vec2(vU.x,vU.y)).r*smoothstep(.02,.2,age+.1); c=mix(c,vec3(.020,.018,.028),ink*.80); if(vU.y<.035+.05*noise(vec2(vU.x*34.,vC.y*90.))*vC.y) discard;
      vec3 L=uKeyDir; float s=sunlit(vW,.002,.002); float nl=dot(n,L); vec3 col=c*(uKeyCol*s*(max(nl,0.)+.42*max(-nl,0.)+.06)+around(n)*.8+around(-n)*.32); gl_FragColor=vec4(col,1.); }` });
  const strip = new T.PlaneGeometry(1, 1, 48, 1), h = instanced(strip, LINES.length); attribute(h, 'aA', 4, LINES.flatMap(l => [...l.a, l.sag])); attribute(h, 'aB', 4, LINES.flatMap(l => [...l.b, 0]));
  const cords = thing(h, { cast: false, vert: `${CORD} varying vec3 vW; vec3 place(){ float t=position.x+.5; vec3 p=cord(t),d=normalize(cord(t+.01)-cord(t-.01)),v=normalize(uCam-p); vec3 s=normalize(cross(d,v)); p+=s*position.y*max(.010,.0016*length(uCam-p)); vW=p; return p; }`, frag: `varying vec3 vW; void main(){ gl_FragColor=vec4(vec3(.30,.24,.17)*(around(vec3(0.,.7,.7))+uKeyCol*sunlit(vW,.002,.002)*.5),1.); }` });
  return { meshes: [flags, cords] };
}
// Pleats under the beams: gold cloth, a blue band and a red hem.
export function createValance() {
  const base = new T.PlaneGeometry(1, 1, 300, 10), g = instanced(base, 2), L = POST.at - POST.half - .004; attribute(g, 'aS', 4, [0, .10, L, 0, Math.PI, .10, L, 1]);
  return thing(g, { vert: `attribute vec4 aS; varying vec3 vW,vN; varying vec3 vU; vec3 spot(vec2 u){ float a=(u.x-.5)*2.*aS.z,h=1.-u.y,s=aS.x; float ph=a*68.+sin(a*7.+s)*1.3; float fold_=sin(ph)*.70+.30*sin(ph*2.+1.); float sway=uWind*(.55+.45*sin(uBlow*1.6-a*2.4+s*2.)); float z=aS.y+fold_*.016*pow(h,.55)+h*h*sway*.085+h*uWind*.018*sin(uBlow*5.-a*9.+h*3.); float y=${(BEAM.y0 + .012).toFixed(4)}-h*.265*(1.-.05*sway*sway*4.)-.006*h*cos(ph); vec2 c=vec2(cos(s),sin(s)); return vec3(a*c.x+z*c.y,y,-a*c.y+z*c.x); } vec3 place(){ vec2 u=position.xy+.5; vU=vec3((u.x-.5)*2.*aS.z,1.-u.y,aS.w); vec3 p=spot(u); vW=p;
#ifndef SHADE
      vec2 e=vec2(.0016,.03); vN=normalize(cross(spot(u+vec2(e.x,0.))-spot(u-vec2(e.x,0.)),spot(u+vec2(0.,e.y))-spot(u-vec2(0.,e.y))));
#endif
      return p; }`,
    frag: `varying vec3 vW,vN; varying vec3 vU; void main(){ vec3 n=normalize(vN),v=normalize(uCam-vW); if(dot(n,v)<0.) n=-n; float h=vU.y; vec3 gold_=vec3(.86,.47,.060),red=vec3(.46,.022,.016),blue=vec3(.020,.060,.30),cream=vec3(.80,.66,.42); vec3 c=gold_; c=mix(c,cream,smoothstep(.008,.004,abs(h-.655))); c=mix(c,blue,step(.66,h)); c=mix(c,cream,smoothstep(.008,.004,abs(h-.76))); c=mix(c,red,step(.765,h)); c=mix(c,red,step(h,.13)); c=mix(c,cream,smoothstep(.007,.003,abs(h-.13))); vec4 br=textureLod(uGold,vec2(vU.x*.9,.743+(.40-h)*.30),1.); c=mix(c,vec3(.60,.20,.030),smoothstep(.12,.3,br.b)*step(.2,h)*step(h,.60)*.8); c*=.80+.3*noise(vW.xz*31.+vW.y*7.); if(vU.z>.5) c*=.75; float fold_=sin(vU.x*68.); vec3 L=uKeyDir; float s=sunlit(vW,.0016,.0018),nl=dot(n,L); float in_=under(vW)*.4; vec3 col=c*(uKeyCol*s*(max(nl,0.)+.36*max(-nl,0.)+.05)+(around(n)*.75+around(-n)*.25)*(1.-in_)*textureLod(uAo,gl_FragCoord.xy/uRes,0.).r+fire(vW,n,.5)*1.1+thrown(vW,n)); float sheen=pow(1.-max(dot(n,v),0.),3.)*.35; col+=c*sheen*(around(n)+uKeyCol*s*.12); gl_FragColor=vec4(col,1.); }` });
}
