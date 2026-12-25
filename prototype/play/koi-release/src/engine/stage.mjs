// The stage owns the GPU: which pictures are drawn each frame, and how they become one.
//
//   ripples → light net → [ from the air: lake bed, reflections, view ] ┐
//                         [ from the water: view, sun shafts ]          ┴→ waterline → bloom → grade
import * as T from '../../vendor/three.js';
import { U, COMMON, GRAIN, WATER, AQUA, grainTexture } from './glsl.mjs';
import { createWater } from './water.mjs';
import { pass, target, forge } from './forge.mjs';
import { createBed } from './bed.mjs';
import { createLotus, shadeMap } from './lotus.mjs';
import { createKoiMaker } from './koi.mjs';
import { createVista, createDeep, createEgrets, createMotes, createFireflies, createShoal, createBubbles, createForeground } from './air.mjs';
import { LEVELS, fitPixels } from '../quality.mjs';

const BED = 1, AIR = 2, MIRROR = 3, SURFACE = 4, SKY = 5, BELOW = 6;   // camera layers
const LENS = .34;                                                      // distance of the imagined front glass

export async function createStage(canvas, { vista, onLost, pickLevel = () => 1, checks = false }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('This device cannot draw the lake');
  gl.getExtension('OES_texture_float_linear');
  const named = gl.getExtension('WEBGL_debug_renderer_info'), level = pickLevel(String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: false });
  renderer.autoClear = false; renderer.info.autoReset = false;
  renderer.setPixelRatio(1);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost?.(); }, { once: true });

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, .04, 200); camera.rotation.order = 'YXZ';
  const wall = new T.Texture(vista); wall.colorSpace = T.NoColorSpace; wall.generateMipmaps = true; wall.minFilter = T.LinearMipmapLinearFilter; wall.wrapS = wall.wrapT = T.MirroredRepeatWrapping; wall.anisotropy = 4; wall.flipY = false; wall.needsUpdate = true;
  U.uVista.value = wall; U.uGrain.value = grainTexture();

  const water = createWater(renderer), bed = createBed(renderer), lotus = createLotus(), koi = createKoiMaker(renderer);
  U.uShade.value = shadeMap(lotus.pads);
  const shoal = createShoal(64), bubbles = createBubbles();
  const put = (object, ...layers) => { object.traverse(o => { o.layers.disableAll(); layers.forEach(l => o.layers.enable(l)); }); if (!object.parent) scene.add(object); return object; };
  put(bed.group, BED); for (const o of [...bed.both, ...lotus.both]) put(o, BED, AIR);
  put(lotus.leaves, AIR, MIRROR, BELOW); lotus.reflecting.forEach(o => o !== lotus.leaves && put(o, AIR, MIRROR));
  put(lotus.floating, AIR, BELOW); put(water.top, SURFACE).renderOrder = 3; put(water.bottom, BELOW).renderOrder = 3; put(createVista(), SKY).renderOrder = 4; put(createDeep(), BELOW).renderOrder = 4;   // last, only where nothing stands before them
  put(createEgrets(), AIR, MIRROR);
  put(createMotes(620), BELOW); put(bubbles.mesh, BELOW); put(shoal.mesh, BED); const sparks = put(createFireflies(46), AIR); createForeground().forEach(o => put(o, AIR));

  const cast = [koi(0, 1.18), koi(1, .92), koi(2, 1)];
  cast.forEach(k => put(k.group, BED));

  // ---------------------------------------------------------------- pictures
  let q = LEVELS[level], w = 0, h = 0, T0 = {};
  const merge = pass(`${COMMON}${GRAIN}${WATER}
    varying vec2 vUv; uniform sampler2D uAir,uWet,uRays; uniform float uSplit,uDrip,uAspect,uTan,uPitch,uYaw;
    void main(){
      vec2 uv=vUv; vec3 col;
      if(uDrip>0.){                                       // a film of water slides off the glass, top first
        vec2 g=vec2(uv.x*uAspect*3.4+.25*sin(uv.y*5.),uv.y*1.25+uDrip*1.1); float e=.06,a=noise(g),b=noise(g+vec2(e,0.)),c=noise(g+vec2(0.,e));
        float film=uDrip*uDrip*(3.-2.*uDrip)*smoothstep(1.25,.35,uv.y+(1.-uDrip)*.9); uv=clamp(uv+vec2(b-a,(c-a)*.5)/e*.030*film,.001,.999); }
      if(uSplit<.5) col=texture(uAir,uv).rgb;
      else if(uSplit>1.5) col=texture(uWet,uv).rgb+texture(uRays,uv).rgb;
      else {                                                // both at once: where does the lake touch the glass?
        vec2 n=vUv*2.-1.; vec3 r=vec3(n.x*uTan*uAspect,n.y*uTan,-1.)*${LENS};
        float cp=cos(uPitch),sp=sin(uPitch),cy=cos(uYaw),sy=sin(uYaw);
        r=vec3(r.x,r.y*cp-r.z*sp,r.y*sp+r.z*cp); r=vec3(r.x*cy+r.z*sy,r.y,-r.x*sy+r.z*cy); vec3 p=uCam+r;
        float swell=lake(p.xz).x*.9+.0075*sin(n.x*2.6+uTime*2.3)+.0040*sin(n.x*6.1-uTime*3.1)+.0016*sin(n.x*15.+uTime*4.);
        float d=p.y-swell;                                  // above the line is positive
        float lip=exp(-pow((d-.0006)/.0013,2.)), under=exp(-pow((d+.0034)/.0036,2.));
        float near_=exp(-abs(d)/.0045); vec2 bend=vec2(0.,1.)*near_*.022;
        vec3 a=texture(uAir,clamp(uv+bend*1.2,.001,.999)).rgb, b=texture(uWet,clamp(uv-bend*.7,.001,.999)).rgb+texture(uRays,uv).rgb;
        col=mix(b,a,smoothstep(-.0011,.0011,d));
        col=mix(col,col*.38+vec3(.010,.040,.038),under*.66);
        col+=vec3(1.05,.80,.58)*lip*(.10+.62*smoothstep(.45,.9,noise(vec2(n.x*9.+uTime*.7,uTime*.6))))*(1.-.7*uEvening);
      }
      gl_FragColor=vec4(max(col,0.),1.);
    }`, { ...U, uAir: { value: null }, uWet: { value: null }, uRays: { value: null }, uSplit: { value: 0 }, uDrip: { value: 0 }, uAspect: { value: 1 }, uTan: { value: 1 }, uPitch: { value: 0 }, uYaw: { value: 0 } });

  // Sun shafts: walk from the eye through the water, gathering light from the same net that lies on the stones.
  const rays = pass(`${COMMON}${GRAIN}${AQUA}
    varying vec2 vUv; uniform sampler2D uDepth; uniform mat4 uInvProj,uInvView; uniform float uSteps;
    void main(){
      float z=texture(uDepth,vUv).r; vec4 c=uInvProj*vec4(vec3(vUv,z)*2.-1.,1.); vec3 p=(uInvView*vec4(c.xyz/c.w,1.)).xyz;
      vec3 d=p-uCam; float far=length(d); d/=far; far=min(far,15.); if(d.y>0.) far=min(far,-uCam.y/d.y);
      float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float ds=far/uSteps; vec3 sum=vec3(0.);
      for(float i=0.;i<uSteps;i++){ float t=(i+dither)*ds; vec3 q=uCam+d*t; vec2 s=toSurface(q);
        float n=textureLod(uCausticTile,s/TILE*.5,2.6).r*.62+textureLod(uCausticTile,s/TILE*.23+.3,3.0).r*.38; float open=shade(s,1.5);
        float beam=smoothstep(.80,1.9,n)*1.9+.025; sum+=beam*open*exp(-uExt*(t*.72-q.y*.55)); }
      float toward=pow(max(dot(d,-uRay),0.),2.); float ahead=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSunDir.x,0.,uSunDir.z))),0.),2.);
      vec3 col=sum*ds*vec3(.088,.086,.050)*(.14+.75*toward+.70*ahead)*mix(1.,.10,uEvening);
      gl_FragColor=vec4(col,1.);
    }`, { ...U, uDepth: { value: null }, uInvProj: { value: new T.Matrix4() }, uInvView: { value: new T.Matrix4() }, uSteps: { value: 20 } });
  const soften = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uStep;
    void main(){ vec3 c=vec3(0.); float n=0.; for(int y=-1;y<=2;y++) for(int x=-1;x<=2;x++){ c+=texture(uMap,vUv+(vec2(x,y)-.5)*uStep).rgb; n++; } gl_FragColor=vec4(c/n,1.); }`, { uMap: { value: null }, uStep: { value: new T.Vector2() } });

  const down = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uPx; uniform float uFirst;
    vec3 s(vec2 o){ return texture(uMap,vUv+o*uPx).rgb; }
    void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;
      if(uFirst>.5){ if(!(dot(c,vec3(1.))<1e4)) c=vec3(0.); c=min(c,vec3(14.));   // one bad pixel must not bloom
        float l=max(max(c.r,c.g),c.b); c*=smoothstep(.72,1.9,l); } gl_FragColor=vec4(c,1.); }`, { uMap: { value: null }, uPx: { value: new T.Vector2() }, uFirst: { value: 0 } });
  const up = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap,uSame; uniform vec2 uPx;
    void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.; c+=w*texture(uMap,vUv+vec2(x,y)*uPx).rgb; } gl_FragColor=vec4(texture(uSame,vUv).rgb+c*.86,1.); }`, { uMap: { value: null }, uSame: { value: null }, uPx: { value: new T.Vector2() } });

  const grade = pass(`${COMMON}${GRAIN} varying vec2 vUv; uniform sampler2D uMap,uBloom; uniform float uFade,uDepthTone; uniform vec2 uTexel;
    vec3 shoulder(vec3 c){                                    // keeps hue: vermilion stays vermilion
      float p=max(c.r,max(c.g,c.b)),k=.72; if(p<k) return c; float n=1.-(1.-k)*(1.-k)/(p+1.-2.*k); c*=n/p; return mix(c,vec3(n),1.-1./(.12*(p-n)+1.)); }
    void main(){
      vec2 q=vUv-.5; vec3 c=texture(uMap,vUv).rgb;
      { vec3 a=texture(uMap,vUv+vec2(uTexel.x,0.)).rgb,b=texture(uMap,vUv-vec2(uTexel.x,0.)).rgb,d=texture(uMap,vUv+vec2(0.,uTexel.y)).rgb,e=texture(uMap,vUv-vec2(0.,uTexel.y)).rgb;
        vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e))); c=clamp(c+(c-(a+b+d+e)*.25)*(uLite>.5?.95:.45),lo,hi); }   // crisp, never a halo
      c+=texture(uBloom,vUv).rgb*vec3(.062,.056,.048);
      c*=mix(1.06,1.42,uDepthTone);
      float neon=max(0.,c.g-max(c.r*.86,c.b)); c+=neon*mix(vec3(.10,-.22,.10),vec3(.16,-.40,.24),uDepthTone);   // leaves and weed stay jade and gold, never neon
      float l=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(l),c,mix(1.10,1.34,uDepthTone)); { vec3 k=min(c,vec3(1.)); c+=(k*k*(3.-2.*k)-k)*.55*uDepthTone; }                                  // a little more colour
      c*=mix(vec3(.93,1.01,1.05),vec3(1.035,1.,.955),smoothstep(.02,.55,l));   // cool shade, warm light
      c=c*(1.+.16*smoothstep(0.,.35,l))-.0016*(1.-smoothstep(0.,.05,l));
      c*=1.-dot(q,q)*mix(.55,.50,uDepthTone);
      c=shoulder(max(c,0.)); c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));
      c+=(hash1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/110.;
      gl_FragColor=vec4(c*uFade,1.);
    }`, { ...U, uMap: { value: null }, uBloom: { value: null }, uFade: { value: 0 }, uDepthTone: { value: 0 }, uTexel: { value: new T.Vector2() } });

  function resize(cssW, cssH) {
    const ratio = window.devicePixelRatio || 1, dpr = fitPixels(q, cssW, cssH, ratio), W = Math.max(2, Math.round(cssW * dpr)), H = Math.max(2, Math.round(cssH * dpr));
    // the lake is painted at w × h; the last pass sharpens it onto a canvas of at least the page's own size
    const show = Math.max(dpr, Math.min(1, ratio)); renderer.setSize(Math.round(cssW * show), Math.round(cssH * show), false);
    if (W === w && H === h && T0.q === q) return;
    w = W; h = H; for (const t of Object.values(T0)) if (Array.isArray(t)) t.forEach(x => x.dispose()); else t.dispose?.();
    U.uRes.value.set(w, h); camera.aspect = cssW / cssH;
    const depth = new T.DepthTexture(w, h, T.UnsignedIntType);
    T0 = {
      q, under: target(w, h, { depthBuffer: true, samples: q.lite ? 0 : 2 }), mirror: target(w * q.reflect | 0, h * q.reflect | 0, { depthBuffer: true }),
      air: target(w, h, { depthBuffer: true, samples: q.samples }), wet: target(w, h, { depthBuffer: true, samples: q.samples, depthTexture: depth }),
      rays: target(w >> 1, h >> 1), rays2: target(w >> 1, h >> 1), whole: target(w, h),
      down: [1, 2, 3, 4, 5, 6].map(i => target(Math.max(1, w >> i), Math.max(1, h >> i))), up: [1, 2, 3, 4, 5].map(i => target(Math.max(1, w >> i), Math.max(1, h >> i)))
    };
    water.under.value = T0.under.texture; water.mirrored.value = T0.mirror.texture;
  }
  renderer.debug.checkShaderErrors = checks;
  await forge(renderer, scene, camera, grade);
  const settle = () => { U.uLite.value = q.lite ? 1 : 0; water.configure(q); };
  settle(); water.clear();

  function draw(to, layers, { mode = 0, mirror = 1, clip = [-1e3, 1e3], squash = 1, clear = 0, alpha = 1 } = {}) {
    U.uMode.value = mode; U.uMirror.value = mirror; U.uClip.value.set(...clip); U.uSquash.value = squash;
    U.uCam.value.copy(camera.position); if (mirror < 0) U.uCam.value.y *= -1;
    camera.layers.disableAll(); layers.forEach(l => camera.layers.enable(l));
    renderer.setRenderTarget(to); renderer.setClearColor(clear, alpha); renderer.clear(true, true, false); renderer.render(scene, camera);
    U.uCam.value.copy(camera.position);
  }

  const frustum = new T.Frustum(), seen = new T.Matrix4(), planes = [];
  let drip = 0, wasUnder = false;
  function render(pose, dt, { fade = 1, evening = 0 } = {}) {
    renderer.info.reset();
    camera.position.set(pose.x, pose.y, pose.z); camera.rotation.set(pose.pitch, pose.yaw, 0); camera.fov = pose.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    U.uTime.value += dt; U.uEvening.value = evening; U.uCam.value.copy(camera.position);
    if (dt > 0) { lotus.drift(dt, U.uTime.value); bubbles.rise(dt); }
    frustum.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); frustum.planes.forEach((p, i) => { planes[i] = { x: p.normal.x, y: p.normal.y, z: p.normal.z, w: p.constant }; });
    bed.deal(pose, planes); sparks.visible = evening > .1;
    water.advance(dt);
    const reach = Math.tan(pose.fov * Math.PI / 360) * LENS + Math.abs(Math.sin(pose.pitch)) * LENS + .05;
    const inAir = pose.y > -reach, inWater = pose.y < reach;
    if (wasUnder && !inWater) drip = 1; wasUnder = inWater && pose.y < 0 || wasUnder && inWater; drip = Math.max(0, drip - dt * .75);
    if (inAir) {
      draw(T0.under, [BED], { clip: [-1e3, .002], squash: .86 });
      draw(T0.mirror, [MIRROR], { mirror: -1, alpha: 0 });
      draw(T0.air, [SKY, SURFACE, AIR], { clip: [-.004, 1e3] });
    }
    if (inWater) {
      draw(T0.wet, [BED, BELOW], { mode: 1, clip: [-1e3, .03] });
      rays.uniforms.uDepth.value = T0.wet.depthTexture; rays.uniforms.uInvProj.value.copy(camera.projectionMatrixInverse); rays.uniforms.uInvView.value.copy(camera.matrixWorld); rays.uniforms.uSteps.value = q.rays;
      rays.run(renderer, T0.rays); soften.uniforms.uMap.value = T0.rays.texture; soften.uniforms.uStep.value.set(2 / w, 2 / h); soften.run(renderer, T0.rays2);
    }
    Object.entries({ uAir: T0.air.texture, uWet: T0.wet.texture, uRays: T0.rays2.texture, uSplit: inAir && inWater ? 1 : inAir ? 0 : 2, uDrip: drip, uAspect: camera.aspect, uTan: Math.tan(pose.fov * Math.PI / 360), uPitch: pose.pitch, uYaw: pose.yaw }).forEach(([k, v]) => { merge.uniforms[k].value = v; });
    let whole = T0.air; if (inWater || drip > 0) { merge.run(renderer, T0.whole); whole = T0.whole; }   // from the shore the view is already complete
    let from = whole;
    T0.down.forEach((t, i) => { down.uniforms.uMap.value = from.texture; down.uniforms.uPx.value.set(1 / from.width, 1 / from.height); down.uniforms.uFirst.value = i ? 0 : 1; down.run(renderer, t); from = t; });
    for (let i = T0.up.length - 1; i >= 0; i--) { up.uniforms.uMap.value = from.texture; up.uniforms.uSame.value = T0.down[i].texture; up.uniforms.uPx.value.set(1 / from.width, 1 / from.height); up.run(renderer, T0.up[i]); from = T0.up[i]; }
    Object.entries({ uMap: whole.texture, uBloom: T0.up[0].texture, uFade: fade, uDepthTone: inAir ? 0 : 1 }).forEach(([k, v]) => { grade.uniforms[k].value = v; });
    grade.uniforms.uTexel.value.set(1 / w, 1 / h); grade.run(renderer, null);
  }

  const ray = new T.Vector3();
  return {
    cast, shoal, bubbles, water, lotus, scene, render, resize, info: renderer.info,
    // How far across the picture something is, 0 left to 1 right.
    across: ({ x, y, z }) => ray.set(x, y, z).project(camera).x * .5 + .5,
    // Where does a point on the screen meet the lake?
    touchPoint(nx, ny) {
      ray.set(nx, ny, .5).unproject(camera).sub(camera.position).normalize();
      if (ray.y > -.05) return null; const t = -camera.position.y / ray.y; const x = camera.position.x + ray.x * t, z = camera.position.z + ray.z * t; return t < 14 ? { x, z } : null;
    },
    shadows(koi) { koi.forEach((k, i) => { U.uKoiShade.value[i].set(k.x, k.y, k.z, cast[i].group.visible ? cast[i].size : 0); U.uKoiDir.value[i].set(Math.cos(k.heading), Math.sin(k.heading)); }); },
    setLevel(i) { if (LEVELS[i] !== q) { q = LEVELS[i]; settle(); return true; } return false; },
    finish: () => gl.finish(),
    dispose() { for (const t of Object.values(T0)) Array.isArray(t) ? t.forEach(x => x.dispose()) : t.dispose?.(); renderer.dispose(); renderer.forceContextLoss(); }
  };
}
