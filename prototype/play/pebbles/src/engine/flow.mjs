// The running water, worked out for real on a grid of fifteen millimetres: how deep it is, where it goes, and the net of light it throws on the bed.
//
// Shallow water in two steps on a staggered grid, after Chentanez and Müller, "Real-time simulation of large bodies of water with small scale
// details" (2010), as in the blue bay; the code is our own. Here the water runs downhill between banks. A stone set into it is simply part of the
// ground, so the current parts, quickens and curls behind it by itself. Fine ripples are carried along on that current in two overlapping turns
// (Vlachos, "Water Flow in Portal 2", 2010), and the light net is found by sending a sheet of light through the finished surface and seeing where
// it gathers (after Evan Wallace, "Rendering realtime caustics in WebGL", 2016).
import * as T from '../../../koi-release/vendor/three.js';
import { pass, target, prepare } from '../../../koi-release/src/engine/forge.mjs';
import { U, COMMON, VISTA } from './light.mjs'; import { FIELD, ROCK, BOULDERS } from '../place.mjs';
const STEP = 1 / 240;
export function createFlow({ lite = false } = {}) {
  const W = FIELD.w, H = FIELD.h, CELL = (FIELD.x1 - FIELD.x0) / W, full = { type: T.FloatType }, water = [target(W, H, full), target(W, H, full)], k = lite ? .5 : 1, mips = { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter };
  const skin = target(960 * k, 1536 * k, mips), caus = target(800 * k, 1280 * k, mips), foam = [target(480, 768), target(480, 768)]; for (const t of [skin, caus]) t.texture.anisotropy = 8;
  const own = { ...U, uOld: { value: null }, uLast: { value: null }, uDt: { value: STEP }, uRing: { value: new T.Vector4() }, uTouch: { value: new T.Vector4() }, uSwift: { value: 1 } };
  const near = BOULDERS.filter(b => b[0] > -3.1 && b[0] < 3.1 && b[2] > -5.8 && b[2] < 3);
  const HEAD = `${COMMON} varying vec2 vUv; uniform sampler2D uOld,uLast; uniform float uDt,uSwift; uniform vec4 uRing,uTouch; const ivec2 N=ivec2(${W},${H}); const float CELL=${CELL.toFixed(6)};
    vec2 spot(vec2 uv){ return FIELD.xy+uv*FIELD.zw; }
    float lump(vec2 p,vec3 c,vec3 r){ vec2 d=(p-c.xz)/r.xz; float l=dot(d,d); return l<1.?c.y+r.y*sqrt(1.-l):-9.; }
    float bottom(vec2 p){ float b=bedAt(p); b=max(b,lump(p,vec3(0.,${ROCK.at[1].toFixed(3)},0.),vec3(${ROCK.r.map(x => (x * .97).toFixed(3)).join()}))); ${near.map(([x, y, z, r, f]) => `b=max(b,lump(p,vec3(${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}),vec3(${(r * .95).toFixed(3)},${(r * f * .9).toFixed(3)},${(r * .95).toFixed(3)})));`).join(' ')} for(int i=0;i<5;i++){ vec4 s=uStone[i]; if(s.y-uStoneR[i].y<.0) b=max(b,s.y-uStoneR[i].y>bedAt(s.xz)+.10?-9.:lump(p,s.xyz,uStoneR[i]*vec3(.94,.96,1.0))); } return b; } vec4 at(ivec2 i){ return texelFetch(uOld,clamp(i,ivec2(0),N-1),0); }`;
  const start = pass(`${HEAD} void main(){ vec2 p=spot(vUv); float b=bottom(p),h=max(-b,0.); gl_FragColor=vec4(h,0.,h>.01?.26*smoothstep(0.,.12,h):0.,b); }`, own), nothing = pass('void main(){ gl_FragColor=vec4(0.); }', {});
  const speed = pass(`${HEAD}
    void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 c=at(i),l=at(i-ivec2(1,0)),f=at(i-ivec2(0,1)),r=at(i+ivec2(1,0)),n=at(i+ivec2(0,1)),lf=at(i+ivec2(1,-1)),ln=at(i+ivec2(-1,1)); vec2 p=spot(vUv),M=vec2(N);
      vec2 vu=vec2(c.g,.25*(c.b+l.b+n.b+ln.b)),vw=vec2(.25*(c.g+r.g+f.g+lf.g),c.b); float u=texture(uOld,vUv-vu*uDt/CELL/M).g,w=texture(uOld,vUv-vw*uDt/CELL/M).b;
      float e=c.r+c.a,el=l.r+l.a,ef=f.r+f.a; const float E=.0008; bool dry=c.r<E;
      if((dry&&l.r<E)||(dry&&el<c.a)||(l.r<E&&e<l.a)||i.x==0) u=0.; else u-=6.2*uDt/CELL*(e-el);
      if((dry&&f.r<E)||(dry&&ef<c.a)||(f.r<E&&e<f.a)) w=0.; else w-=6.2*uDt/CELL*(e-ef)-.060*uSwift*uDt;
      if(i.y==0) w=dry?0.:.30*uSwift*smoothstep(.0,.12,c.r);
      float d=max(max(c.r,.5*(c.r+f.r)),.006),s=length(vec2(u,w)),drag=1.+uDt*(.055*s/pow(d,1.1)+.085); u/=drag; w/=drag;
      vec2 t=p-uTouch.xy; float q=exp(-dot(t,t)/sq(uTouch.z+.001))*uTouch.w; u+=t.x*q*uDt*30.; w+=t.y*q*uDt*30.; float m=.40*CELL/uDt; gl_FragColor=vec4(c.r,clamp(u,-m,m),clamp(w,-m,m),c.a); }`, own);
  const depth = pass(`${HEAD}
    void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 c=at(i),l=at(i-ivec2(1,0)),f=at(i-ivec2(0,1)),r=at(i+ivec2(1,0)),n=at(i+ivec2(0,1)); if(i.x==N.x-1) r.g=0.; if(i.y==N.y-1){ n=c; }
      float h=c.r-uDt/CELL*((r.g>0.?c.r:r.r)*r.g-(c.g>0.?l.r:c.r)*c.g+(n.b>0.?c.r:n.r)*n.b-(c.b>0.?f.r:c.r)*c.b); vec2 p=spot(vUv); float b=bottom(p);
      h=max(h+clamp(c.a-b,-.030,.030),0.); if(c.a-b>.03) h=max(h,min(-b,c.a-b)*.5); // a stone that comes down pushes the water aside; one that is lifted leaves a hollow
      vec2 t=(p-uRing.xy)/max(uRing.z,.01); float q=dot(t,t); h=max(h+uRing.w*uDt*(exp(-sq(sqrt(q)-1.25)*7.)-1.3*exp(-q*2.2)),0.);
      float ends=smoothstep(.5,.0,p.y-FIELD.y)+smoothstep(.5,.0,FIELD.y+FIELD.w-p.y); h=mix(h,max(-b,0.),clamp(uDt*(.18+4.*ends),0.,1.)); gl_FragColor=vec4(clamp(h,0.,.42),c.gb,b); }`, own);
  const froth = pass(`${HEAD} void main(){ vec4 s=texture(uOld,vUv); vec2 v=s.gb,M=vec2(N); vec4 r=texture(uOld,vUv+vec2(1.5,0.)/M),l=texture(uOld,vUv-vec2(1.5,0.)/M),n=texture(uOld,vUv+vec2(0.,1.5)/M),f=texture(uOld,vUv-vec2(0.,1.5)/M); float sink=-(r.g-l.g+n.b-f.b)/(3.*CELL),turn_=abs(r.b-l.b-n.g+f.g)/(3.*CELL),sp=length(v); float o=textureLod(uLast,vUv-v*uDt/FIELD.zw,0.).r; vec2 p=spot(vUv); float g=noise(p*22.+vec2(0.,-uTime*1.2)); o=o*exp(-uDt*1.1)+uDt*(smoothstep(.7,3.2,sink)*smoothstep(.18,.5,sp)*2.4+smoothstep(3.2,9.,turn_)*smoothstep(.10,.4,sp)*.55)*smoothstep(.35,.8,g)*step(.004,s.r); gl_FragColor=vec4(min(o,1.),0.,0.,1.); }`, own);
  // rg: slope of the finished surface, b: height, a: foam
  const finish = pass(`${HEAD} float top(ivec2 i,float e){ vec4 q=at(i); return q.r<.0014?e:q.r+q.a; } vec2 slopeAt(ivec2 i){ vec4 c=at(i); if(c.r<.0014) return vec2(0.); float e=c.r+c.a; return vec2(top(i+ivec2(1,0),e)-top(i-ivec2(1,0),e),top(i+ivec2(0,1),e)-top(i-ivec2(0,1),e))/(2.*CELL); }
    vec2 smoothSlope(vec2 uv){ vec2 q=uv*vec2(N)-.5; ivec2 i=ivec2(floor(q)); vec2 f=q-vec2(i); f=f*f*(3.-2.*f); return mix(mix(slopeAt(i),slopeAt(i+ivec2(1,0)),f.x),mix(slopeAt(i+ivec2(0,1)),slopeAt(i+ivec2(1,1)),f.x),f.y); }
    // tight little waves that stand in front of whatever divides the water, and the long arms that trail behind it
    vec2 bow(vec2 p,vec3 c,vec2 v){ float sp=length(v); if(sp<.04) return vec2(0.); vec2 d=p-c.xy; float l=length(d),e=l-c.z; if(e>.75||e<-.03) return vec2(0.); vec2 o=d/l,f=v/sp; float along=dot(o,f),ahead=smoothstep(.45,-.55,along); float k=2.*PI/mix(.021,.034,smoothstep(.0,.22,e)); vec2 g=o*cos(e*k)*exp(-max(e,0.)/.085)*ahead*.30*smoothstep(.06,.34,sp);
      float x=dot(d,f),y=dot(d,vec2(-f.y,f.x)),arm=abs(y)-c.z*.86-max(x,0.)*.30; g+=normalize(vec2(-f.y,f.x)*sign(y)-f*.34)*cos(arm*95.)*exp(-sq(arm/.042))*smoothstep(-.1,.10,x)*exp(-max(x,0.)*1.9)*.20*smoothstep(.06,.34,sp); return g; }
    void main(){ vec2 p=spot(vUv); vec4 s=texture(uOld,vUv); vec2 v=s.gb; float sp=length(v),wet=smoothstep(.001,.014,s.r); vec2 g=smoothSlope(vUv)*.85; const float P=1.15; float a=fract(uTime/P),b=fract(uTime/P+.5),m=abs(2.*a-1.); vec2 j=vec2(floor(uTime/P)*.317,floor(uTime/P)*.713),j2=vec2(floor(uTime/P+.5)*.571,floor(uTime/P+.5)*.219);
      vec2 r1=texture(uRip,(p-v*(a-.5)*P)/1.10+j).rg,r2=texture(uRip,(p-v*(b-.5)*P)/1.10+j2).rg,r3=texture(uRip,(p.yx-v.yx*(a-.5)*P)/.66+j2).gr,r4=texture(uRip,(p.yx-v.yx*(b-.5)*P)/.66+j).gr; float calm=mix(1.,.40,uNight); vec2 r=mix(r1,r2,m)*1.05+mix(r3,r4,m)*.50; g+=r*(.030+.30*smoothstep(.03,.55,sp))*calm*.62;
      vec2 q=vec2(0.); q+=bow(p,vec3(0.,0.,.60),v); for(int i=0;i<5;i++){ vec4 o=uStone[i]; if(o.y>uStoneR[i].y*.98||o.y+uStoneR[i].y<-.012) continue; q+=bow(p,vec3(o.xz,(uStoneR[i].x+uStoneR[i].z)*.5*sqrt(max(1.-sq(o.y/uStoneR[i].y),.05))),v); } ${near.map(([x, y, z, r, f]) => `q+=bow(p,vec3(${x.toFixed(2)},${z.toFixed(2)},${(r * Math.sqrt(Math.max(.1, 1 - (y / (r * f)) ** 2)) * .97).toFixed(3)}),v);`).join(' ')} g+=q*calm; g*=wet; gl_FragColor=vec4(clamp(g,-1.2,1.2),clamp((s.r+s.a)*wet,-.05,.05),texture(uLast,vUv).r); }`, own);
  // a sheet of light goes through the surface: where it is squeezed together the bed shines
  const nx = lite ? 200 : 400, sheet = new T.PlaneGeometry(1, 1, nx, nx * 1.6 | 0), light = prepare(new T.Scene()), sent = new T.Mesh(sheet, new T.ShaderMaterial({ uniforms: own, depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, vertexShader: `${COMMON} varying vec2 vA,vB; void main(){ vec2 uv=position.xy+.5; vec4 s=textureLod(uSkin,uv,1.4); vec2 p=FIELD.xy+uv*FIELD.zw; float d=clamp(-bedAt(p),.06,.26); vA=p; vB=p-s.rg*d*.80; gl_Position=vec4((vB-FIELD.xy)/FIELD.zw*2.-1.,0.,1.); }`, fragmentShader: `${COMMON} varying vec2 vA,vB; void main(){ float a=length(cross(vec3(dFdx(vA),0.),vec3(dFdy(vA),0.))),b=length(cross(vec3(dFdx(vB),0.),vec3(dFdy(vB),0.))); gl_FragColor=vec4(min(a/max(b,1e-9),9.),0.,0.,1.); }` })); sent.frustumCulled = false; light.add(sent); const eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let rest = 0, fresh = true;
  const run = (renderer, n) => { own.uDt.value = STEP; for (let i = 0; i < n; i++) { own.uOld.value = water[0].texture; speed.run(renderer, water[1]); own.uOld.value = water[1].texture; depth.run(renderer, water[0]); own.uRing.value.w = 0; } };
  function show(renderer, dt) { own.uOld.value = water[0].texture; U.uFlow.value = water[0].texture; if (dt > 0) { own.uDt.value = dt; own.uLast.value = foam[0].texture; froth.run(renderer, foam[1]); foam.reverse(); } own.uLast.value = foam[0].texture; finish.run(renderer, skin); U.uSkin.value = skin.texture; U.uCaus.value = null; renderer.setRenderTarget(caus); renderer.setClearColor(0, 1); renderer.clear(true, false, false); renderer.render(light, eye); U.uCaus.value = caus.texture; }
  function clear(renderer) { fresh = false; start.run(renderer, water[0]); for (const t of foam) nothing.run(renderer, t); run(renderer, 1400); rest = 0; show(renderer, .02); }
  return { clear, parts: { water, skin, caus, foam }, advance(renderer, dt, act) {
    if (fresh) clear(renderer); own.uSwift.value = 1 - .45 * act.night; own.uTouch.value.set(...(act.touch ?? [0, 0, .1, 0])); const g = act.ring; if (g) own.uRing.value.set(g.x, g.z, g.r, g.k * 5.2); rest = Math.min(rest + dt, .07); const n = Math.floor(rest / STEP); run(renderer, n); rest -= n * STEP; show(renderer, dt); } };
}
