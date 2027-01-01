// The lake at night: almost a mirror. It gives back the sky, the bridge and every flame, and near a lamp one can look a little way into it.
import * as T from '../../../koi-release/vendor/three.js';
import { thing } from './light.mjs';
export const RINGS = 8;
export function createWater() {
  const uRings = { value: Array.from({ length: RINGS }, () => new T.Vector4(0, 0, -99, 0)) }, uTan = { value: new T.Vector2(1, 1) };
  const m = thing(new T.PlaneGeometry(1, 1), { own: { uRings, uTan }, vert: `vec3 place(){ return vec3(uCam.x+position.x*3000.,0.,uCam.z+position.y*3000.); }`,
    frag: `uniform vec4 uRings[${RINGS}]; uniform vec2 uTan;
    float soft(vec2 p){ return .60*noise(p)+.35*noise(mat2(1.6,1.2,-1.2,1.6)*p+7.3); } // the same clouds from two layers instead of five
    vec2 wave(vec2 p,float t){ vec2 e=vec2(.05,0.); vec2 q=p*.9+vec2(t*.05,t*.04); float a=noise(q),b=noise(q+e.xy),c=noise(q+e.yx); vec2 s=vec2(b-a,c-a)*.50; q=p*vec2(2.3,3.1)-vec2(t*.16,-t*.10); a=noise(q); b=noise(q+e.xy); c=noise(q+e.yx); s+=vec2(b-a,c-a)*.36; q=p*vec2(7.,9.)+vec2(t*.4,t*.5); a=noise(q); b=noise(q+e.xy); c=noise(q+e.yx); return s+vec2(b-a,c-a)*.16; }
    void main(){ vec3 to=vW-uCam; float d=length(to); vec3 v=-to/d; float t=uTime,crest=0.; float breeze=smoothstep(.44,.74,fbm(vW.xz*vec2(.022,.060)+vec2(t*.010,0.)))*.8+.16,fine=1./(1.+d*.05); vec2 s=wave(vW.xz,t)*(.20+.55*breeze)*mix(.35,1.,fine);
      for(int i=0;i<${RINGS};i++){ vec4 r=uRings[i]; float age=t-r.z; if(age<0.||age>16.||r.w<=0.) continue; vec2 q=vW.xz-r.xy; float l=length(q)+1e-3,x=l-age*1.55,k=exp(-x*x*3.2)*exp(-age*.20)*r.w/(1.+l*.12); s+=q/l*sin(x*9.)*k*.17; crest+=k*max(cos(x*9.),0.); }
      vec3 n=normalize(vec3(-s.x,1.,-s.y)); float nv=max(dot(n,v),0.),fr=.03+.97*pow(1.-nv,5.); fr=mix(fr,.03+.97*pow(1.-max(v.y,0.),5.),.5); fr=max(fr,mix(.34,.42,uDawn)); // a little more of a mirror than water really is
      vec2 uv=gl_FragCoord.xy/uRes,tip=vec2(s.x*(.25+v.y),s.y)/uTan; float far_=smoothstep(3.,50.,d),spread=(.004+.020*breeze)*far_/uTan.y*(1.-.6*smoothstep(.1,.5,v.y))*smoothstep(150.,45.,d)+.0016; vec3 c=vec3(0.); float N=uLite>.5?5.:11.,j=swirl(),w=0.; for(float i=0.;i<N;i++){ float x=(i+j)/N*2.-1.,k=exp(-x*x*2.2); vec2 o=uv+vec2(tip.x*.5+(hash1(gl_FragCoord.xy+i)-.5)*spread*.16,-abs(tip.y)*.35+tip.y*.5+x*spread); c+=k*unfold(texture2D(uMirror,clamp(o,.001,.999)).rgb); w+=k; } c/=w;
      // light that has gone into the water: gold by the flame, then rose, then violet
      vec3 g=field(vW.xz,1.),wide=field(vW.xz,3.6); float mot=.72+.56*(uLite>.5?soft(vW.xz*3.1+s*3.+t*.03):fbm(vW.xz*3.1+s*3.+t*.03)); vec3 deep=uAmb*vec3(.14,.20,.30)*.8+(g*vec3(.030,.020,.016)+wide*vec3(.034,.021,.032))*mot; deep+=hand(vec3(vW.x,0.,vW.z),vec3(0.,1.,0.),.1)*vec3(.050,.026,.016)*mot;
      vec3 col=c*fr+deep*(1.-fr)+crest*(g*.05+wide*.09+uAmb*.10);
      // the finest mist lies on the lake in wisps and holds the light of the lamps
      float wisp=smoothstep(.40,.78,fbm(vW.xz*vec2(.11,.21)+vec2(t*.020,t*.006))+.25*((uLite>.5?soft(vW.xz*.6-t*.02):fbm(vW.xz*.6-t*.02))-.5)); col+=wisp*(wide*vec3(.034,.024,.030)+uHaze*.10)*smoothstep(1.5,9.,d); col=airy(col,vW,.9); gl_FragColor=vec4(mix(col,uHaze*1.25,smoothstep(80.,300.,d)*.92),1.); }` });
  m.rings = uRings.value; m.tan = uTan.value; return m;
}
