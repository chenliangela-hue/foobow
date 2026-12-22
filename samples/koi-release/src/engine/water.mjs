// One water level drives everything: visible rings, bent reflections, and the gold net on the lake bed.
//
// Technique credits, both re-implemented here from their published descriptions, no code copied:
//  · height field ripples and area-ratio caustics: Evan Wallace, "Rendering Realtime Caustics in WebGL"
//  · projecting a mesh along refracted light in Three.js: Martin Renou, threejs-caustics (BSD-3-Clause)
import * as T from '../../vendor/three.js';
import { TILE, PATCH, U, COMMON, WATER, VISTA, AQUA, GRAIN } from './glsl.mjs';
import { pass, target, prepare, flat as cam } from './forge.mjs';

// Whole numbers of crests per tile, so the calm swell repeats without a seam.
const SWELL = [
  [3, 2, .0070], [-2, 5, .0060], [7, -3, .0046], [-6, 7, .0040], [4, 9, .0036], [-11, 2, .0031], [9, 8, .0027], [-3, -13, .0026],
  [13, -6, .0027], [-12, -9, .0026], [6, 16, .0025], [17, 3, .0024], [-15, 11, .0019], [10, -18, .0017], [21, 9, .0011], [-8, 23, .0010]
];
const swellTerms = SWELL.map(([x, z, a], i) => {
  const k = 2 * Math.PI / TILE * Math.hypot(x, z), w = Math.sqrt(9.8 * k) * .30;
  return `{ vec2 k=vec2(${(2 * Math.PI / TILE * x).toFixed(5)},${(2 * Math.PI / TILE * z).toFixed(5)}); float f=dot(k,p)-${w.toFixed(4)}*uTime+${(i * 2.399).toFixed(3)}; h+=${a.toFixed(5)}*sin(f); s+=k*${a.toFixed(5)}*cos(f); }`;
}).join('\n');
// The same swell on the CPU, for things that float.
export function swellAt(x, z, t) {
  let h = 0, sx = 0, sz = 0;
  SWELL.forEach(([a, b, amp], i) => {
    const kx = 2 * Math.PI / TILE * a, kz = 2 * Math.PI / TILE * b, f = kx * x + kz * z - Math.sqrt(9.8 * Math.hypot(kx, kz)) * .30 * t + i * 2.399;
    h += amp * Math.sin(f); sx += kx * amp * Math.cos(f); sz += kz * amp * Math.cos(f);
  });
  return { h, sx, sz };
}

export function createWater(renderer) {
  const N = 512, FIXED = 1 / 60, SPOTS = 10;
  const waves = target(256, 256, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true });
  let a = target(N, N), b = target(N, N);
  let tile, area, grid = 0;
  U.uWaves.value = waves.texture;

  const swell = pass(`precision highp float; varying vec2 vUv; uniform float uTime;
    void main(){ vec2 p=vUv*${TILE.toFixed(1)}; float h=0.; vec2 s=vec2(0.); ${swellTerms} gl_FragColor=vec4(h,s,1.); }`, { uTime: U.uTime });

  // height, velocity, slope x, slope z
  const spots = Array.from({ length: SPOTS }, () => new T.Vector4(0, 0, 1, 0));
  const ripple = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uPrev; uniform vec4 uSpots[${SPOTS}];
    void main(){
      vec2 e=vec2(1./${N}.,0.); vec4 c=texture(uPrev,vUv);
      float l=texture(uPrev,vUv-e.xy).r,r=texture(uPrev,vUv+e.xy).r,d=texture(uPrev,vUv-e.yx).r,u=texture(uPrev,vUv+e.yx).r;
      float dl=texture(uPrev,vUv-e.xx).r,dr=texture(uPrev,vUv+e.xx).r,ul=texture(uPrev,vUv+vec2(-e.x,e.x)).r,ur=texture(uPrev,vUv+vec2(e.x,-e.x)).r;
      float mean=(l+r+d+u)*.2+(dl+dr+ul+ur)*.05;            // nine-point average keeps rings round
      float v=(c.g+(mean-c.r)*1.15)*.9986; float h=(c.r+v)*.9996;
      vec2 p=(vUv-.5)*${(PATCH.half * 2).toFixed(1)}+vec2(${PATCH.x.toFixed(3)},${PATCH.z.toFixed(3)});
      for(int i=0;i<${SPOTS};i++){ vec4 s=uSpots[i]; if(s.w==0.) continue; float q=length(p-s.xy)/s.z; if(q<1.) h+=s.w*(.5+.5*cos(q*3.14159))*(1.-.0*q); }
      vec2 edge=abs(vUv-.5)*2.; float still=1.-smoothstep(.80,1.,max(edge.x,edge.y))*.09; h*=still; v*=still;
      float cell=${(PATCH.half * 2 / N * 2).toFixed(6)};
      gl_FragColor=vec4(h,v,(r-l)/cell,(u-d)/cell);
    }`, { uPrev: { value: null }, uSpots: { value: spots } });

  // Light: a sheet of sun, bent by the slope, lands on the bed. Where it crowds together it is bright.
  const lightMesh = patch => {
    const slope = patch
      ? `vec2 bend(vec2 p){ vec2 s=textureLod(uWaves,p/${TILE.toFixed(1)},0.).yz+textureLod(uSim,(p-PATCH.xy)/PATCH.z*.5+.5,0.).zw*1.15; return s/(1.+length(s)*.9); }`
      : `vec2 bend(vec2 p){ vec2 s=textureLod(uWaves,p/${TILE.toFixed(1)},0.).yz; return s/(1.+length(s)*.9); }`;
    const material = new T.ShaderMaterial({
      uniforms: { uWaves: U.uWaves, uSim: U.uSim },
      // Brightness is one over the stretch of the sheet, measured at each point so it blends smoothly.
      vertexShader: `precision highp float; uniform sampler2D uWaves,uSim; varying float vLight;
        const vec3 PATCH=vec3(${PATCH.x.toFixed(2)},${PATCH.z.toFixed(2)},${PATCH.half.toFixed(2)}); const float THROW=1.62;
        ${slope}
        void main(){ vec2 g=position.xy*${patch ? '1.02' : '1.24'};
          vec2 p=${patch ? 'g*PATCH.z+PATCH.xy' : `(g*.5+.5)*${TILE.toFixed(1)}`}; float e=.028;
          vec2 dx=(bend(p+vec2(e,0.))-bend(p-vec2(e,0.)))/(2.*e),dz=(bend(p+vec2(0.,e))-bend(p-vec2(0.,e)))/(2.*e);
          float stretch=abs((1.-THROW*dx.x)*(1.-THROW*dz.y)-THROW*THROW*dx.y*dz.x);
          vLight=1./(stretch+.060);
          vec2 q=p-bend(p)*THROW; vec2 c=${patch ? '(q-PATCH.xy)/PATCH.z' : `q/${TILE.toFixed(1)}*2.-1.`};
          gl_Position=vec4(c,0.,1.); }`,
      fragmentShader: 'precision highp float; varying float vLight; void main(){ gl_FragColor=vec4(vec3(vLight),1.); }',
      depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true,
      blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor
    });
    const mesh = new T.Mesh(new T.BufferGeometry(), material); mesh.frustumCulled = false;
    const scene = prepare(new T.Scene()); scene.add(mesh);
    return { scene, mesh, material };
  };
  U.uSim.value = a.texture;
  const lightTile = lightMesh(false), lightPatch = lightMesh(true);

  function configure({ caustic, grid: g }) {
    if (tile?.width !== caustic) {
      tile?.dispose(); area?.dispose();
      const o = { minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true };
      tile = target(caustic, caustic, { ...o, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
      area = target(caustic, caustic, o);
      U.uCausticTile.value = tile.texture; U.uCausticPatch.value = area.texture;
    }
    if (grid !== g) {
      grid = g;
      const geo = new T.PlaneGeometry(2, 2, g, g);
      lightTile.mesh.geometry.dispose();
      lightTile.mesh.geometry = lightPatch.mesh.geometry = geo;
    }
  }

  // Emitters bob the surface for a moment, so one touch sends several rings, not a single step.
  const emitters = [];
  let owed = 0, turn = false;
  function touch(x, z, strength = 1, radius = .13, beats = 3.2) { emitters.push({ x, z, strength, radius, beats, t: 0 }); if (emitters.length > SPOTS - 3) emitters.shift(); }
  const wakes = [];
  const wake = (x, z, force, radius = .1) => { if (wakes.length < 3) wakes.push({ x, z, force, radius }); };

  function advance(dt) {
    swell.run(renderer, waves);
    owed = Math.min(owed + dt, FIXED * 4);
    let first = true;
    while (owed >= FIXED) {
      owed -= FIXED;
      let i = 0;
      for (const e of emitters) {
        const envelope = Math.exp(-e.t * 2.4) * Math.sin(e.t * e.beats * 2 * Math.PI);
        spots[i++].set(e.x, e.z, e.radius, -.0125 * e.strength * envelope); e.t += FIXED;
      }
      if (first) for (const w of wakes) spots[i++].set(w.x, w.z, w.radius, w.force);
      while (i < SPOTS) spots[i++].w = 0;
      ripple.uniforms.uPrev.value = a.texture; ripple.run(renderer, b); [a, b] = [b, a]; first = false;
    }
    wakes.length = 0;
    for (let i = emitters.length - 1; i >= 0; i--) if (emitters[i].t > 1.5) emitters.splice(i, 1);
    U.uSim.value = a.texture;
    // the ambient net is refreshed every frame, or every other one on light hardware
    renderer.setClearColor(0, 1); turn = !turn;
    if (!U.uLite.value || turn) { renderer.setRenderTarget(tile); renderer.clear(); renderer.render(lightTile.scene, cam); }
    if (!U.uLite.value || !turn) { renderer.setRenderTarget(area); renderer.clear(); renderer.render(lightPatch.scene, cam); }
  }

  // The surface itself, from above and from below.
  const vertex = `varying vec3 vWorld; void main(){ vWorld=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.); }`;
  const geometry = new T.PlaneGeometry(150, 150); geometry.rotateX(-Math.PI / 2);
  const under = { value: null }, mirrored = { value: null };
  const top = new T.Mesh(geometry, new T.ShaderMaterial({
    uniforms: { ...U, uUnder: under, uReflect: mirrored }, vertexShader: vertex,
    fragmentShader: `${COMMON}${GRAIN}${WATER}${VISTA}
      uniform sampler2D uUnder,uReflect; varying vec3 vWorld;
      void main(){
        vec3 toEye=uCam-vWorld; float dist=length(toEye); vec3 v=toEye/dist;
        if(length(vWorld.xz)>DOME) discard;
        vec3 w=lake(vWorld.xz);
        // finer wind ripples, only where the eye can resolve them
        vec2 drift=vec2(uTime*.021,-uTime*.034);
        vec2 fine=texture(uWaves,vWorld.zx/TILE*2.7+drift).yz*.55+texture(uWaves,vWorld.xz/TILE*6.1-drift*1.7).zy*.22;
        float gust=smoothstep(.35,.75,noise(vWorld.xz*.23+uTime*.05));
        vec2 s=w.yz+fine*(.35+.65*gust);
        float calm=1./(1.+dist*dist*.0042);
        vec2 rings=texture(uSim,patchUv(vWorld.xz)).zw*patchMask(vWorld.xz);
        vec2 sr=(w.yz*.34+fine*1.5*(.45+.55*gust))*mix(.34,1.,calm)*.72+rings*.55;
        vec3 n=normalize(vec3(-sr.x,1.,-sr.y));
        vec2 uv=gl_FragCoord.xy/uRes;
        float nv=max(dot(n,v),.001);
        float fres=.02+.98*pow(clamp(1.-nv,0.,1.),5.);
        vec3 r=reflect(-v,n); r.y=abs(r.y)+.004;
        // a long wave seen at a glancing angle smears the picture upward
        float smear=.012+.050*calm; float soft=1.6+min(dist*.05,1.4);
        vec3 sky=uLite>.5?vistaAt(vWorld,normalize(r+vec3(0.,smear*.3,0.)),soft+.9):vistaAt(vWorld,normalize(r),soft)*.40+vistaAt(vWorld,normalize(r+vec3(0.,smear,0.)),soft)*.30+vistaAt(vWorld,normalize(vec3(r.x,abs(r.y-smear)+.003,r.z)),soft)*.30;
        sky=max(mix(vec3(dot(sky,vec3(.2126,.7152,.0722))),sky,1.25),0.);
        sky=min(sky,mix(vec3(1.35,1.1,.95),vec3(.42,.33,.26),calm*calm));
        // close to the eye keep only the bright part of the sky, so the water stays clear
        float sl=dot(sky,vec3(.2126,.7152,.0722)); sky=mix(sky,sky*smoothstep(.05,.42,sl),calm*.6);
        vec2 push=vec2(-sr.x,sr.y*.9)*(.35+.65*calm);
        vec4 near=texture(uReflect,clamp(uv+push*vec2(.20,.30),.001,.999));
        sky=mix(sky,near.rgb/max(near.a,.001),near.a);
        vec3 below=texture(uUnder,clamp(uv+vec2(-s.x,s.y)*.105*calm*vec2(1.,uRes.x/uRes.y),.001,.999)).rgb;
        vec3 col=mix(below,sky,clamp(fres*.96,0.,1.));
        // sun on the ripples
        vec2 micro=texture(uWaves,vWorld.xz/TILE*11.3+drift*3.1).yz+texture(uWaves,vWorld.zx/TILE*19.7-drift*4.3).zy*.8;
        vec2 gs=w.yz*.55+fine*1.6+micro*1.1; vec3 h=normalize(uSunDir+v);
        float glint=pow(max(dot(normalize(vec3(-gs.x,1.,-gs.y)),h),0.),1500.);
        col+=vec3(6.,3.6,1.5)*glint*(1.-uEvening*.9)*(1.-.93*smoothstep(.93,.985,calm));
        // the visitor's own rings: the side that faces the sunset is gold, the far side falls into shade
        float facing=dot(rings,-uSunDir.xz); vec3 gold=mix(vec3(1.,.70,.44),vec3(.42,.44,.66),uEvening);
        col*=1.-.38*smoothstep(.006,.13,-facing); col+=gold*(smoothstep(.006,.13,facing)*.30+smoothstep(.13,.42,facing)*.50);
        float mist=smoothstep(26.,62.,dist);
        if(mist>0.) col=mix(col,vistaAt(vWorld,normalize(vec3(-v.x,.012,-v.z)),4.5),mist*.75);
        gl_FragColor=vec4(col,1.);
      }`
  }));
  const bottom = new T.Mesh(geometry, new T.ShaderMaterial({
    uniforms: U, side: T.BackSide, vertexShader: vertex,
    fragmentShader: `${COMMON}${GRAIN}${WATER}${VISTA}${AQUA} varying vec3 vWorld;
      void main(){
        vec3 i=vWorld-uCam; float dist=length(i); i/=dist;
        vec3 w=lake(vWorld.xz); vec2 fine=texture(uWaves,vWorld.zx/TILE*2.7+uTime*.02).yz*.5;
        float calm=1./(1.+dist*dist*.012);
        vec2 s=(w.yz+fine)*mix(.5,1.35,calm);
        vec3 n=normalize(vec3(s.x,-1.,s.y));                    // faces the swimmer
        vec3 out_=refract(i,n,1.333); vec3 back=reflect(i,n);
        // outside the window of sky the surface is a mirror of the lake bed
        vec3 mirror=waterColour(back)*1.1+vec3(.016,.036,.030)*smoothstep(0.,-.8,back.y);
        vec3 net=caustic(vec3(vWorld.xz+back.xz*1.2,-1.).xzy,1.5);
        mirror+=uSun*vec3(.012,.016,.010)*net*net*smoothstep(-.02,-.6,back.y);
        vec3 col=mirror;
        if(dot(out_,out_)>0.){ float c=max(dot(-n,out_),0.);
          float f=.02+.98*pow(clamp(1.-c,0.,1.),5.);
          vec3 sky=vistaAt(vWorld,normalize(vec3(out_.x,max(out_.y,.01),out_.z)),2.2)*1.5+vec3(.10,.10,.07);
          sky+=vec3(7.,4.6,2.2)*pow(max(dot(normalize(out_),normalize(vec3(-uRay.x*.9,-uRay.y,-uRay.z*.9))),0.),60.)*(1.-uEvening);
          col=mix(sky*vec3(.80,1.,.90),mirror,f); }
        col=throughWater(col,vWorld);
        gl_FragColor=vec4(col,1.);
      }`
  }));
  for (const m of [top, bottom]) m.frustumCulled = false;

  return { configure, advance, touch, wake, top, bottom, under, mirrored, clear() { for (const t of [a, b]) { renderer.setRenderTarget(t); renderer.setClearColor(0, 0); renderer.clear(); } } };
}
