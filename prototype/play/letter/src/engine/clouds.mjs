// The sea of clouds: a walk along each look through a layer of billows, gathering the light that every place in it has.
import { COMMON, HEAVEN, U } from './light.mjs'; import { pass } from '../../../koi-release/src/engine/forge.mjs'; import * as T from '../../../koi-release/vendor/three.js';
export const ROOF = 8.8;   // no cloud rises higher than this above CLOUD
export const CLOUDS = /* glsl */`
uniform vec4 uWake;          // where the letter flies: the clouds make room for it
float swell(vec2 p){ vec2 q=p+vec2(uDrift*1.1,uDrift*.35); float a=noise(q*.0125+3.),b=noise(q*.031+11.),c=1.-abs(2.*noise(q*.020+17.)-1.); return CLOUD+(a-.5)*10.5+(b-.5)*6.4+(c*c-.4)*4.6; }
// how thick the cloud is at a place, below 0 in clear air. l: how far away, so that nothing finer than a dot is asked for
float thick(vec3 p,float l){ float h=swell(p.xz)-p.y; if(h<-3.4) return h; vec3 q=p+vec3(uDrift*1.6,-uTime*.05,uDrift*.5); float n=(noise3(q*vec3(.095,.13,.095))-.5)*5.6; if(l<420.) n+=(1.-abs(2.*noise3(q*.21+5.)-1.)-.55)*3.1*smoothstep(420.,160.,l); if(l<190.) n+=(1.-abs(2.*noise3(q*.52+9.)-1.)-.5)*1.45*smoothstep(190.,60.,l); if(l<90.) n+=(1.-abs(2.*noise3(q*1.25)-1.)-.5)*.85*smoothstep(90.,26.,l); if(l<34.) n+=(noise3(q*3.1)-.5)*.42*smoothstep(34.,10.,l); float d=length(p-uWake.xyz); return h+n-uWake.w*exp(-d*d*.09)*5.; }`;
export function createClouds() {
  const uniforms = { ...U, uDepth: { value: null }, uInv: { value: new T.Matrix4() }, uSteps: { value: 60 }, uWake: { value: new T.Vector4(0, -90, 0, 0) } };
  return pass(`${COMMON}${HEAVEN}${CLOUDS} varying vec2 vUv; uniform sampler2D uDepth; uniform mat4 uInv; uniform float uSteps;
    void main(){ float z=textureLod(uDepth,vUv,0.).r; vec4 a=uInv*vec4(vec3(vUv,z)*2.-1.,1.),b=uInv*vec4(vUv*2.-1.,.5,1.); vec3 rd=normalize(b.xyz/b.w-uCam); float end=z>=.99999?2600.:length(a.xyz/a.w-uCam);
      if(z<.99999&&end>20.){ float deep_=uCam.y+rd.y*end; end+=smoothstep(20.,50.,end)*(7.+900.*sq(smoothstep(CLOUD+.5,CLOUD-7.,deep_))); } float roof=CLOUD+${ROOF},bed=CLOUD-13.,t0=.2,t1=end; if(uCam.y>roof){ if(rd.y>=-.0004){ gl_FragColor=vec4(0.,0.,0.,1.); return; } t0=(roof-uCam.y)/rd.y; } if(rd.y<0.) t1=min(t1,(bed-uCam.y)/rd.y); else t1=min(t1,(roof-uCam.y)/max(rd.y,1e-4)); if(t1<=t0){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
      float m=dot(rd,uKey),hg=.0796*(1.-.55)/pow(1.+.55-2.*.7416*m,1.5)*2.2+.0796*.9+.0796*.28*(1.-.9)/pow(1.+.9-2.*.9487*m,1.5); vec3 K=KEYC;
      vec3 sky=mix(vec3(.330,.345,.600),vec3(.036,.052,.098),uNight),deep=mix(vec3(.120,.095,.235),vec3(.010,.016,.036),uNight); vec3 warm=heaven(normalize(vec3(rd.x,.05,rd.z)),0.);
      vec3 sum=vec3(0.); float T_=1.,t=t0,j=swirl(),near=1e4; for(float i=0.;i<uSteps;i++){ float dt=max(.20,t*.019)*(1.+i*.012); if(i<.5) t+=dt*j; if(t>t1||T_<.012) break; vec3 w=uCam+rd*t; float h=thick(w,t);
          if(h>0.){ near=min(near,t); float s=t<240.?2.1:4.5; vec3 k=normalize(uKey+vec3(0.,mix(.06,.10,uNight),0.)); float a1=thick(w+k*s,t),a2=thick(w+k*s*3.,t+60.),a3=swell((w+k*s*8.).xz)-w.y-k.y*s*8.; float shade=exp(-max(a1,0.)*1.0-max(a2,0.)*.55-max(a3+.4,0.)*.30); float up=clamp(1.-h*.17,0.,1.); vec3 L=mix(deep,sky,up*up)*(.50+.50*exp(-h*.8))+K*shade*(.062+.36*min(hg,.80))*(.55+.45*(1.-exp(-h*1.8))); L+=warm*.06*up;
            float o=1.-exp(-min(h*1.7,2.6)*dt*1.15); vec3 c=mix(L,warm*mix(.62,1.02,uNight),1.-exp(-t*.0016)); sum+=T_*o*c; T_*=1.-o; }
          t+=h>0.?dt:max(dt,-h*.42); }
      // a thin veil over everything that lies low
      gl_FragColor=vec4(min(sum,vec3(30.)),T_); }`, uniforms);
}
