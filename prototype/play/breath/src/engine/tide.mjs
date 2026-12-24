// The sea near the shore, worked out for real: how deep it is and where it runs, on a grid of about five centimetres.
//
// Shallow water in two steps on a staggered grid: first the speeds (carried along, pulled by the slope of the surface and by the
// visitor's breath), then the depth from what flows in and out, always taken from the side it comes from. The recipe follows
// Chentanez and Müller, "Real-time simulation of large bodies of water with small scale details" (2010); the code is our own.
// On top of it live the foam and the sea sparkle: both are made where the water breaks, and are carried and torn by it.
import * as T from '../../../koi-release/vendor/three.js';
import { pass, target } from '../../../koi-release/src/engine/forge.mjs';
import { U, COMMON } from './light.mjs';
import { SEA, ROCKS } from '../place.mjs';
const STEP = 1 / 120;
export function createTide({ lite = false } = {}) {
  const k = lite ? .5 : 1, W = SEA.w * k, H = SEA.h * k, CELL = (SEA.x1 - SEA.x0) / W, full = { type: T.FloatType }, pair = (w, h, o) => [target(w, h, o), target(w, h, o)], swap = p => p.reverse();
  const sea = pair(W, H, full), shape = target(W, H), foam = pair(lite ? 1024 : 2048, lite ? 800 : 1600, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), way = pair(W, H);
  const own = { ...U, uOld: { value: null }, uDt: { value: STEP }, uLean: { value: 0 }, uPush: { value: 0 }, uFront: { value: 9 }, uBeat: { value: 0 }, uTide: { value: 0 }, uTouch: { value: new T.Vector4() }, uRise: { value: 0 }, uRing: { value: new T.Vector4() }, uKeep: { value: null }, uFlow: { value: null }, uShape: { value: null } };
  const HEAD = `${COMMON} varying vec2 vUv; uniform sampler2D uOld,uKeep,uFlow,uShape; uniform float uDt,uLean,uPush,uFront,uBeat,uTide,uRise; uniform vec4 uTouch,uRing; const vec2 N=vec2(${W}.,${H}.); const float CELL=${CELL.toFixed(6)};
    vec2 spot(vec2 uv){ return SEA.xy+uv*SEA.zw; }
    float rocks(vec2 p){ float b=-9.; ${ROCKS.map(([x, z, r, f]) => `{ float d=length(p-vec2(${x.toFixed(2)},${z.toFixed(2)}))/${(r * .82).toFixed(3)}; if(d<1.) b=max(b,${(r * f * .86).toFixed(3)}*sqrt(1.-d*d)); }`).join(' ')} return b; }
    float bottom(vec2 p){ float b=bedAt(p); return uOpen>.5?b:max(b,b+rocks(p)); }`;
  const start = pass(`${HEAD} void main(){ gl_FragColor=vec4(max(uTide-bottom(spot(vUv)),0.),0.,0.,bottom(spot(vUv))); }`, own), nothing = pass('void main(){ gl_FragColor=vec4(0.); }', {});
  // r: depth. g, b: speed through the left and the far side of the cell. a: the bottom
  const speed = pass(`${HEAD} vec4 at(ivec2 i){ return texelFetch(uOld,clamp(i,ivec2(0),ivec2(N)-1),0); }
    void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 c=at(i),l=at(i-ivec2(1,0)),f=at(i-ivec2(0,1)),r=at(i+ivec2(1,0)),n=at(i+ivec2(0,1)),lf=at(i+ivec2(1,-1)),ln=at(i+ivec2(-1,1)); vec2 p=spot(vUv);
      vec2 vu=vec2(c.g,.25*(c.b+l.b+n.b+ln.b)),vw=vec2(.25*(c.g+r.g+f.g+lf.g),c.b); float u=texture(uOld,vUv-vu*uDt/CELL/N).g,w=texture(uOld,vUv-vw*uDt/CELL/N).b;
      float e=c.r+c.a,el=l.r+l.a,ef=f.r+f.a; const float E=.0008; bool dry=c.r<E;
      if((dry&&l.r<E)||(dry&&el<c.a)||(l.r<E&&e<l.a)||i.x==0) u=0.; else u-=G*uDt/CELL*(e-el);
      if((dry&&f.r<E)||(dry&&ef<c.a)||(f.r<E&&e<f.a)||i.y==0) w=0.; else { w-=G*uDt/CELL*(e-ef);
        float along=.62+1.05*smoothstep(.15,.85,noise(vec2(p.x*.24+uBeat*3.7,uBeat)))*(.75+.5*noise(vec2(p.x*.9+uBeat,3.))); w-=G*uDt*uLean*along*smoothstep(-13.,-8.,p.y); // the breath leans the sea back
        float far_=-9.+uFront*2.55+2.3*noise(vec2(p.x*.19+uBeat*5.1,4.))+.5*noise(vec2(p.x*.7+uBeat*2.3,9.)); w+=G*uDt*.075*uPush*exp(-sq((p.y-far_)/.95))*smoothstep(6.2,4.0,uFront)*along; } // and one swell runs home ahead of it
      float d=max(max(c.r,.5*(c.r+f.r)),.004),s=length(vec2(u,w)),drag=1.+uDt*(.011*s/pow(d,1.15)+.05+uOpen*.10); u/=drag; w/=drag;
      vec2 t=p-uTouch.xy; float q=exp(-dot(t,t)/sq(uTouch.z+.001))*uTouch.w; u+=t.x*q*uDt*26.; w+=t.y*q*uDt*26.;
      if(uRing.w>0.){ vec2 g=(uBoatIn*vec4(p.x,0.,p.y,1.)).xz/vec2(2.05,.62); float o=length(g); vec2 a=normalize(p-uRing.xy+1e-4); q=exp(-sq((o-1.05)/.22))*uRing.w; u+=a.x*q*uDt; w+=a.y*q*uDt; }
      float still_=smoothstep(3.2,0.,p.y-SEA.y); u*=1.-still_*uDt*1.6; w*=1.-still_*uDt*1.6; float m=.42*CELL/uDt; gl_FragColor=vec4(c.r,clamp(u,-m,m),clamp(w,-m,m),bottom(p)); }`, own);
  const depth = pass(`${HEAD} vec4 at(ivec2 i){ return texelFetch(uOld,clamp(i,ivec2(0),ivec2(N)-1),0); }
    void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 c=at(i),l=at(i-ivec2(1,0)),f=at(i-ivec2(0,1)),r=at(i+ivec2(1,0)),n=at(i+ivec2(0,1)); if(i.x==int(N.x)-1) r.g=0.; if(i.y==int(N.y)-1) n.b=0.;
      float h=c.r-uDt/CELL*((r.g>0.?c.r:r.r)*r.g-(c.g>0.?l.r:c.r)*c.g+(n.b>0.?c.r:n.r)*n.b-(c.b>0.?f.r:c.r)*c.b); vec2 p=spot(vUv);
      if(h>.02) h+=uRise*uDt; float still_=smoothstep(3.2,0.,p.y-SEA.y); float swell=.018*sin(uTime*1.05+p.x*.10)+.012*sin(uTime*1.63-p.x*.17+1.); h=mix(h,max(uTide+swell*(1.-uOpen)-c.a,0.),still_*min(uDt*3.,1.)); gl_FragColor=vec4(clamp(h,0.,3.),c.gb,c.a); }`, own);
  // r, g: slope of the surface. b: depth. a: how strongly the water breaks here
  const look = pass(`${HEAD} vec4 at(ivec2 i){ return texelFetch(uOld,clamp(i,ivec2(0),ivec2(N)-1),0); } float top(ivec2 i,float own_){ vec4 q=at(i); return q.r<.0012?min(own_,q.a):q.r+q.a; }
    void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 c=at(i); float e=c.r+c.a; float mean=0.,ws=0.; for(int y=-2;y<=2;y++) for(int x=-1;x<=1;x++){ vec4 k=at(i+ivec2(x,y)); float o=(3.-abs(float(y)))*(2.-abs(float(x)))*step(.0012,k.r); mean+=o*(k.r+k.a); ws+=o; } float deep_=c.r<.0012?0.:mix(c.r,max(mean/max(ws,1.)-c.a,.0),smoothstep(.015,.07,c.r)); vec2 g=vec2(top(i+ivec2(1,0),e)-top(i-ivec2(1,0),e),top(i+ivec2(0,1),e)-top(i-ivec2(0,1),e))/(2.*CELL); if(c.r<.0012) g=vec2(bottom(spot(vUv)+vec2(.05,0.))-bottom(spot(vUv)-vec2(.05,0.)),bottom(spot(vUv)+vec2(0.,.05))-bottom(spot(vUv)-vec2(0.,.05)))/.1;
      vec4 r=at(i+ivec2(1,0)),n=at(i+ivec2(0,1)); float sink=-(r.g-c.g+n.b-c.b)/CELL,s=length(vec2(.5*(c.g+r.g),.5*(c.b+n.b))); float steep=length(g); float b=c.r<.0012?0.:smoothstep(.55,2.6,sink)*smoothstep(.10,.5,s)+smoothstep(.13,.42,steep)*smoothstep(.12,.7,s)*(1.-uOpen); gl_FragColor=vec4(g*.72,deep_,b); }`, own);
  // foam: r. sea sparkle: g. wet sand: b. what the sparkle leaves behind on the sand: a
  const life = pass(`${HEAD} void main(){ vec2 p=spot(vUv); vec4 s=texture(uFlow,vUv); vec2 v=vec2(texture(uFlow,vUv+vec2(.5,0.)/N).g,texture(uFlow,vUv+vec2(0.,.5)/N).b); float wet=smoothstep(.0008,.004,s.r); vec2 curl=vec2(noise(p*5.+vec2(0.,uTime*.7))-.5,noise(p*5.+vec2(17.,uTime*.7))-.5); v+=curl*.34*min(length(v),1.); v*=wet;
      vec4 o=textureLod(uOld,vUv-v*uDt/SEA.zw,0.); float b=texture(uShape,vUv).a,sp=length(v); float grain_=noise(p*9.+uTime*.8)*.6+noise(p*27.-uTime)*.6; float made=b*(.10+1.3*grain_)*(.45+1.1*noise(vec2(p.x*1.6,p.y*.8+uTime*.5)));
      float edge=wet*smoothstep(.030,.004,s.r)*smoothstep(.16,.55,sp)*smoothstep(-.12,.10,v.y); made+=edge*.42*(.3+grain_);
      vec2 t=p-uTouch.xy; float q=exp(-dot(t,t)/sq(uTouch.z*1.5+.001))*uTouch.w*wet; float ring=0.; if(uRing.w>0.){ vec2 g=(uBoatIn*vec4(p.x,0.,p.y,1.)).xz/vec2(2.05,.62); ring=exp(-sq((length(g)-1.04)/.12))*min(uRing.w,1.2)*.16*(.3+grain_); }
      o.r=min(1.5,o.r*exp(-uDt*mix(.90,.42,wet))+uDt*made*4.2); o.g=min(1.7,o.g*exp(-uDt*mix(1.0,.78,wet))+uDt*(made*4.4+q*5.*(.4+grain_)+ring*2.6+uOpen*smoothstep(.02,.09,length(texture(uShape,vUv).rg))*.9)); o.b=wet>.5?1.:max(0.,o.b-uDt*.040); o.a=max(o.a*exp(-uDt*.22),min(o.g,1.)*.9*(.4+.6*wet)); gl_FragColor=o; }`, own);
  // how far a grain of foam has been carried: it lets the lace of the foam travel and stretch with the water
  const carried = pass(`${HEAD} void main(){ vec4 s=texture(uFlow,vUv); vec2 v=vec2(texture(uFlow,vUv+vec2(.5,0.)/N).g,texture(uFlow,vUv+vec2(0.,.5)/N).b); if(s.r<.0008) v=vec2(0.); vec2 o=textureLod(uOld,vUv-v*uDt/SEA.zw,0.).rg; o=(o+v*uDt)*exp(-uDt*.12); gl_FragColor=vec4(clamp(o,-6.,6.),0.,1.); }`, own);
  let rest = 0, fresh = true, tide = 0, beat = 0;
  function clear(renderer, level = 0) { own.uTide.value = tide = level; for (const t of sea) start.run(renderer, t); for (const t of [...foam, ...way]) nothing.run(renderer, t); own.uOld.value = sea[0].texture; look.run(renderer, shape); share(); fresh = false; rest = 0; }
  const share = () => { U.uSea.value = shape.texture; U.uFoam.value = foam[0].texture; U.uWay.value = way[0].texture; own.uFlow.value = sea[0].texture; own.uShape.value = shape.texture; };
  function advance(renderer, dt, act, level) {
    if (fresh) clear(renderer, level); rest = Math.min(rest + dt, .1); own.uLean.value = act.lean; own.uPush.value = act.open ? 0 : act.push; if (act.front < own.uFront.value) own.uBeat.value = beat = (beat + 1) % 97; own.uTouch.value.set(...act.touch); own.uRing.value.set(act.boat.x, act.boat.z, 0, act.ring * (act.open ? 2.6 : .6 * act.boat.afloat));
    let ran = 0; own.uDt.value = STEP; const n = Math.floor(rest / STEP); for (let i = 0; i < n; i++) { own.uFront.value = act.front - (n - i) * STEP; const next = tide + (level - tide) * Math.min(1, STEP * 4); own.uRise.value = (next - tide) / STEP; own.uTide.value = tide = next; own.uOld.value = sea[0].texture; speed.run(renderer, sea[1]); own.uOld.value = sea[1].texture; depth.run(renderer, sea[0]); rest -= STEP; ran += STEP; }
    if (!ran) return; own.uOld.value = sea[0].texture; look.run(renderer, shape); share(); own.uDt.value = ran; own.uOld.value = foam[0].texture; own.uFlow.value = sea[0].texture; life.run(renderer, foam[1]); swap(foam); own.uOld.value = way[0].texture; carried.run(renderer, way[1]); swap(way); share();
  }
  return { advance, clear, own, parts: { sea, foam, way, shape } };
}
