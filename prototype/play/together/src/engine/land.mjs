// Everything on the other side: the sky, four rows of hills with mist between them, a long stone bridge, a pagoda.
import * as T from '../../../koi-release/vendor/three.js';
import { thing } from './light.mjs';
export function createSky() {
  const m = thing(new T.SphereGeometry(1, 48, 24), { depthWrite: false, depthTest: false, vert: `varying vec3 vD; vec3 place(){ vD=position; return uCam+position*2400.; }`, frag: `varying vec3 vD;
    float ridge(float a,float k){ float x=a*(3.2+k*1.3)+k*17.3; return fbm(vec2(x,k*3.1))*.62+.30*noise(vec2(x*3.3,k))+.05*noise(vec2(x*19.,k))-.36; }
    void main(){ vec3 d=normalize(vD); float up=uFlip>.5?-1.:1.; if(d.y<-.03){ gl_FragColor=vec4(uHaze*1.15,1.); return; } // the lake hides it
      d.y=max(d.y,-.02); vec3 c=heaven(d,0.); float a=atan(d.x,-d.z),e=asin(clamp(d.y,-1.,1.)),px=1.6/uRes.y; vec3 h=normalize(vec3(d.x,0.,d.z)); float west=max(dot(h,normalize(vec3(.2,0.,-1.))),0.);
      if(e<.14) for(int i=0;i<4;i++){ float k=float(i),far=1.-k/3.; float gap=1.-.55*exp(-sq((a-.05)/.34)); float top=(.020+.125*max(ridge(a,k),0.)*(1.45-.22*k))*gap*(.72+.28*far); if(e>top+px) continue; vec3 far_=mix(uBelt*.62+uAfter*.10*pow(west,4.),uHaze,.45),near_=mix(uZen,uHaze,.20)*.85; vec3 l=mix(near_,far_,pow(far,1.2)*.82); float foot=smoothstep(top,0.,e); float roll=fbm(vec2(a*9.+uTime*.004*(k+1.),e*60.+k*5.)); l=mix(l,uHaze*1.45+uAfter*.08*pow(west,3.),smoothstep(.25,1.,foot+.4*(roll-.5))*.86); float rim=exp(-max(top-e,0.)*260.)*far; l+=(uBelt*.10+uAfter*.06*pow(west,3.))*rim; c=mix(c,l,smoothstep(px,-px,e-top)); }
      c=mix(c,uHaze*1.25,exp(-max(e,0.)*110.)*.92); gl_FragColor=vec4(c,1.); }` }); m.material.fragmentShader = m.material.fragmentShader.replace('if(uFlip>.5&&vW.y<.002) discard;', ''); return m;
}
// The bridge is a drawing that stands upright, sixty steps out. Round arches and their picture in the lake make whole circles.
export const BRIDGE = { z: -74, half: 78, high: 26 };
export function createBridge() {
  const { z, half, high } = BRIDGE; return thing(new T.PlaneGeometry(1, 1), { transparent: true, vert: `varying vec2 vB; vec3 place(){ vec2 u=position.xy+vec2(0.,.5); vB=vec2(u.x*${(half * 2).toFixed(1)},u.y*${high.toFixed(1)}); return vec3(vB.x,vB.y,${z.toFixed(1)}); }`, frag: `varying vec2 vB;
    float box(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
    float m_(float x){ return mod(x+3.3,6.6)-3.3; }
    float deck(float x){ return 2.0+4.6*exp(-sq(x/19.)); }
    // a roof with eaves that turn up: half width, height, how thick
    float roof(vec2 p,float w,float h){ float x=abs(p.x)/w; float under=.34*pow(x,4.)*h,top=h*pow(max(1.-x,0.),1.7)*.95+under+.10; return max(max(p.y-top,under-p.y),abs(p.x)-w)*.8; }
    void main(){ vec2 p=vB; float X=p.x+9.; float px=max(fwidth(p.x),fwidth(p.y))*.75; vec2 q=vec2(X,p.y); float dk=deck(X); float body=(q.y-dk)*.92; float ends=abs(X)-41.; body=max(body,ends);
      float gap=6.6,i=clamp(floor(X/gap+.5),-5.,5.),cx=i*gap,r=min(2.72,deck(cx)*.80-.42); float arch=length(vec2(X-cx,max(q.y+.0,0.)))-r; float stone=max(body,-arch);
      // parapet: posts and a rail
      float o=mod(X+.75,1.5)-.75; float post=max(max(abs(o)-.11,q.y-dk-1.05),dk-q.y),rail=max(abs(q.y-dk-.72)-.07,ends),panel=max(abs(q.y-dk-.30)-.16,max(ends,-(abs(o)-.0))); post=max(post,ends); float par=min(min(post,rail),panel);
      // the pavilion on the crown of the bridge
      vec2 b=q-vec2(0.,6.6); float pillar=max(abs(mod(b.x+.85,1.7)-.85)-.12,box(b-vec2(0.,1.7),vec2(2.7,1.75))); float r1=roof(b-vec2(0.,3.35),4.1,1.7),neck=box(b-vec2(0.,5.0),vec2(1.5,.55)),r2=roof(b-vec2(0.,5.45),2.7,1.9),fin=box(b-vec2(0.,7.7),vec2(.07,.65)); float hut=min(min(min(r1,neck),min(r2,fin)),pillar);
      // the land the bridge comes from: low banks with old trees
      float bank=.6+smoothstep(36.,60.,abs(X))*3.2; float crown=bank+(fbm(vec2(p.x*.16,1.))*9.5+2.4*noise(vec2(p.x*.9,4.))+.9*noise(vec2(p.x*3.1,2.)))*smoothstep(35.,52.,abs(X))-3.2*smoothstep(35.,52.,abs(X)); float leaf=(q.y-crown)*.6+(fbm(q*1.6)-.5)*1.3*smoothstep(35.,46.,abs(X)); leaf=max(leaf,32.-abs(X));
      // a pagoda among the trees on the right
      vec2 t=(p-vec2(27.,3.2))/.86; float tower=1e3,lit_=0.; for(float k=0.;k<7.;k++){ float w=2.35-.21*k,y=k*2.25; tower=min(tower,min(box(t-vec2(0.,y+.85),vec2(w*.66,.95)),roof(t-vec2(0.,y+1.62),w*1.22,.85))); vec2 g=t-vec2(0.,y+.80); float win=smoothstep(.05,-.05,min(box(g,vec2(.26,.48)),box(vec2(abs(g.x)-w*.40,g.y),vec2(.15,.40)))); lit_+=win*(.65+.5*hash1(vec2(k,3.))); } tower=min(tower,box(t-vec2(0.,16.9),vec2(.10,1.7)));
      float s=min(min(min(stone,par),hut),min(leaf,tower)); s=min(s,max(max(max(abs(m_(X))-.05,q.y-dk-1.5),dk-q.y),max(2.9-abs(X),abs(X)-40.))); float al=smoothstep(px,-px,s); 
      float blocks=.86+.14*step(.06,abs(fract(q.y*1.35)-.5))*step(.03,abs(fract(X*.55+.5*floor(q.y*1.35))-.5)); vec3 c=vec3(.25,.23,.25)*blocks*(.8+.4*fbm(q*1.1)); float ring=smoothstep(.34,.30,abs(arch-.22)); c=mix(c,vec3(.30,.285,.30),ring*.7); vec3 e=uAmb*(.75+.30*smoothstep(0.,5.,q.y))+uAfter*.03; bool wood=hut<=min(stone,par); if(wood) c=vec3(.11,.050,.040); if(tower<min(min(stone,par),hut)) c=vec3(.10,.075,.075); if(leaf<min(min(stone,par),min(hut,tower))) { c=vec3(.040,.052,.050)*(.6+.8*fbm(q*2.3)); }
      vec3 col=c*e; col+=c*field(vec2(p.x*.4,-46.),5.)*.35*exp(-q.y*.16);
      // warm light: under the arches, in the hall, in the tower's windows, and paper lanterns on the posts
      float under=smoothstep(.55,.0,abs(arch))*step(arch,.4)*step(abs(X),36.); col+=c*FIRE*under*.55; col+=vec3(1.,.50,.18)*lit_*step(tower,.0)*.95; float inside=smoothstep(.1,-.1,box(b-vec2(0.,1.6),vec2(2.5,1.6))); vec3 glow=vec3(1.,.50,.18)*inside*.62*(1.-.35*b.y/3.2); 
      float m=mod(X+3.3,6.6)-3.3,ly=deck(X-m)+1.62; vec2 lp=vec2(m,q.y-ly)/vec2(.30,.38); float lamp=step(abs(X),40.)*step(2.9,abs(X)); float ball=smoothstep(1.12,.88,length(lp))*lamp,halo=exp(-dot(lp,lp)*.16)*lamp*.22; vec3 paper=vec3(1.,.36,.12)*(1.1+1.3*exp(-dot(lp,lp)*1.6)); col+=c*FIRE*exp(-dot(lp,lp)*.045)*lamp*1.6;
      col=mix(col,uHaze*1.1+uAfter*.05,clamp(airTo(vW)*.42+.16*exp(-q.y*.9),0.,.7)); float through_=smoothstep(.02,-.10,arch)*step(q.y,dk)*step(ends,0.); float A=max(al,max(inside*.75,ball)); col=mix(col,uHaze*1.35+uAfter*.10,through_*(1.-al)); A=max(A,through_*.38); col=mix(col,glow*1.3+uHaze*.3,inside*(1.-al)); col=mix(col,paper*1.5,ball); col+=vec3(1.,.38,.13)*halo*(1.-ball); A=max(A,halo*.7); float side=smoothstep(${half.toFixed(1)},${(half - 14).toFixed(1)},abs(p.x)); if(A*side<.004) discard; gl_FragColor=vec4(col,A*side); }` });
}
// Mist: long sheets that stand one behind the other over the water
export function createMist() {
  const S = [[0, -73.4, 230, 4.2, .42], [-20, -60, 190, 3.0, .38], [15, -46, 150, 1.8, .30]], g = new T.InstancedBufferGeometry(), base = new T.PlaneGeometry(1, 1); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('aM', new T.InstancedBufferAttribute(new Float32Array(S.flatMap(s => s.slice(0, 4))), 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(new Float32Array(S.map(s => s[4])), 1)); g.instanceCount = S.length;
  return thing(g, { transparent: true, depthWrite: false, vert: `attribute vec4 aM; attribute float aD; varying vec3 vM; vec3 place(){ vec2 u=position.xy+.5; vM=vec3(u,aD); return vec3(aM.x+(u.x-.5)*aM.z,u.y*aM.w,aM.y); }`, frag: `varying vec3 vM; void main(){ float k=vW.z*.17; float n=fbm(vec2(vW.x*.045+uTime*.012,vW.y*.32+k))*.7+.3*fbm(vec2(vW.x*.16-uTime*.01,vW.y*.8+k)); float a=smoothstep(1.,0.,vM.y+(.5-n)*1.2)*smoothstep(0.,.15,vM.x)*smoothstep(1.,.85,vM.x)*smoothstep(0.,.10,vM.y)*vM.z*(.35+.9*n)*smoothstep(8.,26.,length(vW-uCam))*(1.-.75*smoothstep(3.,12.,abs(uCam.y))); gl_FragColor=vec4(uHaze*1.35+uAfter*.05+field(vec2(vW.x*.5,-44.),5.)*.12,clamp(a,0.,1.)); }` });
}
