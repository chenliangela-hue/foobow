// The picture: the koi's lake, a morning sky, one lotus close to the eye, and dew.
//   sun's view of the flower → lake bed → reflections → view → bloom → grade
import * as T from '../../../koi-release/vendor/three.js';
import { U, COMMON, GRAIN, grainTexture } from '../../../koi-release/src/engine/glsl.mjs';
import { createWater } from '../../../koi-release/src/engine/water.mjs';
import { pass, target, prepare, forge } from '../../../koi-release/src/engine/forge.mjs';
import { createBed } from '../../../koi-release/src/engine/bed.mjs';
import { createLotus, shadeMap } from '../../../koi-release/src/engine/lotus.mjs';
import { createEgrets } from '../../../koi-release/src/engine/air.mjs';
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { createBloom, createDrops, createShore, createMist, LIGHT } from './hero.mjs';
import { morning, CHANGES, STEMS, MIRROR as CLEAR } from './morning.mjs';
import { SEAT, TILT, where, petalPoint } from '../dew.mjs';
import { PETALS } from '../petals.mjs';

const BED = 1, AIR = 2, MIRROR = 3, SURFACE = 4, SKY = 5;
// x, z, radius, height above water (0 floats)
const LEAVES = [[-.72, -.62, .52, 0], [1.26, -.10, .50, 0], [.98, -1.30, .62, .30], [-1.55, -1.75, .60, 0], [-1.02, -2.05, .50, .34], [2.15, -1.05, .66, 0], [2.7, -2.2, .74, .36], [.25, -2.9, .52, 0], [1.6, -3.4, .62, 0], [-2.75, -2.6, .66, 0], [-3.4, -1.5, .74, .30], [3.7, -1.3, .8, 0], [-2.2, -4.3, .55, 0], [3.6, -3.7, .8, 0], [-4.3, -3.9, .8, 0], [.3, -5.6, .5, 0], [-1.75, .55, .56, 0], [2.35, .75, .60, 0]];
// The other flowers: seat, how open they are before sunrise, and how much the morning opens them
const OTHERS = [{ x: -.66, y: .66, z: -1.02, size: .34, turn: 1.1, open: .04, wakes: .30 }, { x: 1.16, y: .56, z: -1.62, size: .42, turn: 2.3, tilt: .10, open: .46, wakes: .42 }, { x: -1.72, y: .54, z: -2.35, size: .40, turn: .4, tilt: .16, open: .70, wakes: .30 }, { x: 2.75, y: .58, z: -2.75, size: .42, turn: 4, open: .80, wakes: .20 }, { x: 3.7, y: .48, z: -2.3, size: .42, turn: 5, open: .10, wakes: .45 }];
export const MORNING = { sun: [.150, .235, -.960], night: [1.9, 1.35, 1.05], day: [3.5, 2.55, 1.55] };

export async function createScene(canvas, { vista, onLost, pickLevel = () => 1, checks = false }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('This device cannot draw the lake');
  gl.getExtension('OES_texture_float_linear');
  const named = gl.getExtension('WEBGL_debug_renderer_info'), level = pickLevel(String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: false }); renderer.autoClear = false; renderer.info.autoReset = false; renderer.setPixelRatio(1);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost?.(); }, { once: true });

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, .04, 200); camera.rotation.order = 'YXZ';
  const wall = new T.Texture(vista); wall.colorSpace = T.NoColorSpace; wall.generateMipmaps = true; wall.minFilter = T.LinearMipmapLinearFilter; wall.wrapS = wall.wrapT = T.MirroredRepeatWrapping; wall.anisotropy = 4; wall.flipY = false; wall.needsUpdate = true;
  U.uVista.value = wall; U.uGrain.value = grainTexture(); U.uSunDir.value.set(...MORNING.sun).normalize();

  const flowers = [{ ...SEAT, tilt: TILT, open: 1, wakes: 0 }, ...OTHERS];
  const water = createWater(renderer), bed = createBed(renderer), lotus = createLotus({ leaves: LEAVES, blooms: flowers.map(f => [f.x, f.z, f.y, f.size, .3, f.turn]) });
  U.uShade.value = shadeMap(lotus.pads);
  const put = (object, ...layers) => { object.traverse(o => { o.layers.disableAll(); layers.forEach(l => o.layers.enable(l)); }); if (!object.parent) scene.add(object); return object; };
  put(bed.group, BED); for (const o of [...bed.both, ...lotus.both]) put(o, BED, AIR);
  put(lotus.leaves, AIR, MIRROR); put(lotus.floating, AIR); put(water.top, SURFACE).renderOrder = 3; put(createEgrets(), AIR, MIRROR);
  // A morning lake is more of a mirror than an evening one
  water.top.material.fragmentShader = morning(water.top.material.fragmentShader, [...CHANGES, CLEAR]); lotus.leaves.material.fragmentShader = morning(lotus.leaves.material.fragmentShader);
  lotus.both.forEach(m => { m.material.fragmentShader = morning(m.material.fragmentShader, STEMS); });
  lotus.nudge(.1, 1.45, 3); for (let i = 0; i < 60; i++) lotus.drift(.05, 0);           // clear water where the words will be
  const soft = { value: 1 }; put(createShore(soft), SKY).renderOrder = 4; put(createMist(), SURFACE).renderOrder = 6;
  const blooms = flowers.map((f, i) => createBloom({ seat: f, open: f.open, fine: !i, hero: !i })), hero = blooms[0]; blooms.forEach((b, i) => put(b.mesh, ...(i ? [AIR, MIRROR] : [AIR])).renderOrder = i ? -1 : -2); { const twin = createBloom({ seat: flowers[0], fine: false }); Object.assign(twin.mesh.material.uniforms, hero.own); put(twin.mesh, MIRROR); }   // its reflection needs less detail
  const beads = createDrops(48); put(beads.mesh, AIR);

  // the sun looks at the flower first, so petals shade one another
  const sunScene = prepare(new T.Scene()), sunEye = new T.OrthographicCamera(-.86, .86, .86, -.86, .1, 5), sunMap = target(1024, 1024, { depthBuffer: true, type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  sunScene.add(hero.shade); const heart = new T.Vector3(SEAT.x, SEAT.y + .16, SEAT.z); sunEye.position.copy(heart).addScaledVector(U.uSunDir.value, 2.4); sunEye.lookAt(heart); sunEye.updateMatrixWorld();
  LIGHT.uSunView.value.multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse); LIGHT.uSunMap.value = sunMap.texture;
  // the open sky looks at it too, along the way the flower faces: where petals overlap, soft shade gathers
  const skyEye = new T.OrthographicCamera(-.80, .80, .80, -.80, .1, 4), skyMap = target(512, 512, { depthBuffer: true, type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), facing = new T.Vector3(0, Math.cos(TILT), Math.sin(TILT));
  skyEye.up.set(1, 0, 0); skyEye.position.copy(heart).addScaledVector(facing, 2); skyEye.lookAt(heart); skyEye.updateMatrixWorld(); LIGHT.uSkyView.value.multiplyMatrices(skyEye.projectionMatrix, skyEye.matrixWorldInverse); LIGHT.uSkyMap.value = skyMap.texture;

  let q = LEVELS[level], w = 0, h = 0, T0 = {};
  const down = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uPx; uniform float uFirst; vec3 s(vec2 o){ return texture(uMap,vUv+o*uPx).rgb; }
    void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;
      if(uFirst>.5){ if(!(dot(c,vec3(1.))<1e4)) c=vec3(0.); c=min(c,vec3(14.)); float l=max(max(c.r,c.g),c.b); c*=smoothstep(.80,2.0,l); } gl_FragColor=vec4(c,1.); }`, { uMap: { value: null }, uPx: { value: new T.Vector2() }, uFirst: { value: 0 } });
  const up = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap,uSame; uniform vec2 uPx;
    void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.; c+=w*texture(uMap,vUv+vec2(x,y)*uPx).rgb; } gl_FragColor=vec4(texture(uSame,vUv).rgb+c*.86,1.); }`, { uMap: { value: null }, uSame: { value: null }, uPx: { value: new T.Vector2() } });
  // Focus: what lies behind the flower softens with distance, and glitter opens into small discs of light
  const FAR = `uniform sampler2D uDepth; uniform vec3 uFocus; float blurOf(vec2 uv){ float z=textureLod(uDepth,uv,0.).r; float d=.04*200./(200.-z*(200.-.04)); return clamp((1./uFocus.x-1./d)*uFocus.y,0.,1.); }`;
  const focus = { uDepth: { value: null }, uFocus: { value: new T.Vector3(2.7, 0, 1) } };
  const lens = pass(`${COMMON} varying vec2 vUv; uniform sampler2D uMap; ${FAR}
    void main(){ float own=blurOf(vUv),n=uLite>.5?14.:34.,w=1.; vec3 c=min(texture(uMap,vUv).rgb,vec3(9.)); float reach=.0165*max(own,.02); vec2 px=vec2(uRes.y/uRes.x,1.); float turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
      for(float i=0.;i<n;i++){ float a=i*2.39996+turn,r=sqrt((i+.5)/n); vec2 q=vUv+vec2(cos(a),sin(a))*r*reach*px; float k=blurOf(q); k=smoothstep(r*own-.12,r*own+.05,k)*(.25+.75*k)*smoothstep(own*.25,own*.6+.001,k); vec3 s=min(texture(uMap,q).rgb,vec3(9.)); float hot=max(s.r,s.g),far=smoothstep(.35,.75,own); k*=mix(1.+1.6*smoothstep(1.2,4.,hot),1./(1.+hot*hot*3.),far); c+=s*k; w+=k; } gl_FragColor=vec4(c/w,own); }`, { ...U, uMap: { value: null }, ...focus });
  const grade = pass(`${COMMON}${GRAIN} varying vec2 vUv; uniform sampler2D uMap,uBloom,uSoftMap; uniform float uDay; uniform vec2 uTexel; ${FAR}
    vec3 shoulder(vec3 c){ float p=max(c.r,max(c.g,c.b)),k=.70; if(p<k) return c; float n=1.-(1.-k)*(1.-k)/(p+1.-2.*k); c*=n/p; return mix(c,vec3(n),1.-1./(.12*(p-n)+1.)); }
    void main(){ vec2 q=vUv-.5; vec3 c=texture(uMap,vUv).rgb;
      { vec3 a=texture(uMap,vUv+vec2(uTexel.x,0.)).rgb,b=texture(uMap,vUv-vec2(uTexel.x,0.)).rgb,d=texture(uMap,vUv+vec2(0.,uTexel.y)).rgb,e=texture(uMap,vUv-vec2(0.,uTexel.y)).rgb;
        vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e))); c=clamp(c+(c-(a+b+d+e)*.25)*(uLite>.5?.95:.45),lo,hi); }
      { vec4 f=texture(uSoftMap,vUv); c=mix(c,f.rgb,smoothstep(.03,.22,blurOf(vUv))); }
      c+=texture(uBloom,vUv).rgb*vec3(.105,.088,.068); c*=mix(1.20,1.08,uDay);
      float neon=max(0.,c.g-max(c.r*.86,c.b)); c+=neon*vec3(.12,-.24,.12);
      float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,mix(.98,1.10,uDay));
      c*=mix(mix(vec3(.93,1.,1.07),vec3(.97,1.,1.03),uDay),mix(vec3(.99,1.,1.02),vec3(1.03,1.,.96),uDay),smoothstep(.02,.55,l));
      c=c*(1.+.14*smoothstep(0.,.35,l)); c*=1.-dot(q,q)*.42; c=shoulder(max(c,0.)); c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));
      c+=(hash1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/110.; gl_FragColor=vec4(c,1.); }`, { ...U, uMap: { value: null }, uBloom: { value: null }, uDay: LIGHT.uDay, uSoftMap: { value: null }, ...focus, uTexel: { value: new T.Vector2() } });

  function resize(cssW, cssH) {
    const ratio = window.devicePixelRatio || 1, dpr = fitPixels(q.lite ? { ...q, pixels: q.pixels * .74 } : q, cssW, cssH, ratio), W = Math.max(2, Math.round(cssW * dpr)), H = Math.max(2, Math.round(cssH * dpr)), show = Math.max(dpr, Math.min(1, ratio));
    renderer.setSize(Math.round(cssW * show), Math.round(cssH * show), false); if (W === w && H === h && T0.q === q) return;
    w = W; h = H; for (const t of Object.values(T0)) if (Array.isArray(t)) t.forEach(x => x.dispose()); else t.dispose?.();
    const depth = new T.DepthTexture(w, h, T.UnsignedIntType); U.uRes.value.set(w, h); camera.aspect = cssW / cssH; const small = i => [Math.max(1, w >> i), Math.max(1, h >> i)];
    T0 = { q, under: target(w, h, { depthBuffer: true, samples: q.lite ? 0 : 2 }), mirror: target(w * q.reflect | 0, h * q.reflect | 0, { depthBuffer: true }), air: target(w, h, { depthBuffer: true, samples: 4, depthTexture: depth }), soft: target(w >> 1, h >> 1), down: [1, 2, 3, 4, 5, 6].map(i => target(...small(i))), up: [1, 2, 3, 4, 5].map(i => target(...small(i))) };
    water.under.value = T0.under.texture; water.mirrored.value = T0.mirror.texture;
  }
  renderer.debug.checkShaderErrors = checks; await forge(renderer, scene, camera, grade);
  const settle = () => { U.uLite.value = q.lite ? 1 : 0; water.configure(q); }; settle(); water.clear();

  function draw(to, layers, { mirror = 1, clip = [-1e3, 1e3], squash = 1, alpha = 1 } = {}) {
    U.uMode.value = 0; U.uMirror.value = mirror; U.uClip.value.set(...clip); U.uSquash.value = squash; U.uCam.value.copy(camera.position); if (mirror < 0) U.uCam.value.y *= -1;
    camera.layers.disableAll(); layers.forEach(l => camera.layers.enable(l)); renderer.setRenderTarget(to); renderer.setClearColor(0, alpha); renderer.clear(true, true, false); renderer.render(scene, camera); U.uCam.value.copy(camera.position);
  }
  const minus = (a, b) => a.map((n, i) => n - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function lay(dew) {                                            // the dew as the flower carries it now
    const list = [], up3 = [0, 1, 0], near = [];
    for (const d of dew.drops) {
      if (d.mood === 'gone') continue; const [x, y, z] = where(dew, d), born = d.mood === 'rest' ? Math.min(1, .15 + d.age * .5) : 1; let up = up3;
      if (d.mood === 'rest' || d.mood === 'roll') { const a = minus(petalPoint(dew, d.petal, d.u + .02, d.v), petalPoint(dew, d.petal, d.u - .02, d.v)), b = minus(petalPoint(dew, d.petal, d.u, d.v + .1), petalPoint(dew, d.petal, d.u, d.v - .1)); up = cross(b, a); if (up[1] < 0) up = up.map(n => -n); }
      const r = d.r * born, form = d.mood === 'hang' ? { tall: 1 + .55 * d.stretch, wide: 1 - .14 * d.stretch, neck: d.stretch } : d.mood === 'fall' ? { tall: 1.12 + .10 * Math.sin(d.age * 32) * Math.exp(-d.age * 5), wide: .95 } : { tall: d.big ? .74 : .66, wide: 1.12, held: 1 };
      list.push({ x, y, z, r, up, ...form }); if (form.held) near.push([x, y, z, r]);
    }
    for (const s of dew.splash) list.push({ x: s.x, y: s.y, z: s.z, r: s.r });
    beads.show(list); near.sort((a, b) => b[3] - a[3]); LIGHT.uDew.value.forEach((v, i) => { near[i] ? v.set(...near[i]) : v.set(0, -9, 0, 0); });
    hero.own.uDip.value.set(dew.dip); hero.own.uPose.value.set(SEAT.turn, ...dew.lean, TILT);
  }
  let turn = 0;
  const frustum = new T.Frustum(), seen = new T.Matrix4(), planes = [];
  function render(pose, dt, { dew, day = 1 }) {
    renderer.info.reset(); camera.position.set(pose.x, pose.y, pose.z); camera.rotation.set(pose.pitch, pose.yaw, 0); camera.fov = pose.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    U.uTime.value += dt; U.uEvening.value = .10 * (1 - day) ** 1.4; U.uSun.value.set(...MORNING.night.map((n, i) => n + (MORNING.day[i] - n) * day)); U.uCam.value.copy(camera.position); LIGHT.uDay.value = day; soft.value = pose.soft;
    if (dt > 0) lotus.drift(dt, U.uTime.value); lay(dew);
    blooms.forEach((b, i) => { if (!i) return; const f = flowers[i], t = U.uTime.value; b.own.uOpen.value = f.open + f.wakes * day; b.own.uPose.value.set(f.turn, .035 * Math.sin(t * .55 + i * 2), .030 * Math.cos(t * .43 + i * 3), f.tilt || 0); });
    frustum.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); frustum.planes.forEach((p, i) => { planes[i] = { x: p.normal.x, y: p.normal.y, z: p.normal.z, w: p.constant }; }); bed.deal(pose, planes);
    water.advance(dt);
    if (!(turn++ % (q.lite ? 3 : 1))) { renderer.setRenderTarget(sunMap); renderer.setClearColor(0xffffff, 1); renderer.clear(true, true, false); renderer.render(sunScene, sunEye); renderer.setRenderTarget(skyMap); renderer.clear(true, true, false); renderer.render(sunScene, skyEye); }   // petals move slowly: slow devices look every third frame
    draw(T0.under, [BED], { clip: [-1e3, .002], squash: .86 }); draw(T0.mirror, [MIRROR], { mirror: -1, alpha: 0 }); draw(T0.air, [SKY, SURFACE, AIR], { clip: [-.004, 1e3] });
    let from = T0.air; T0.down.forEach((t, i) => { down.uniforms.uMap.value = from.texture; down.uniforms.uPx.value.set(1 / from.width, 1 / from.height); down.uniforms.uFirst.value = i ? 0 : 1; down.run(renderer, t); from = t; });
    for (let i = T0.up.length - 1; i >= 0; i--) { up.uniforms.uMap.value = from.texture; up.uniforms.uSame.value = T0.down[i].texture; up.uniforms.uPx.value.set(1 / from.width, 1 / from.height); up.run(renderer, T0.up[i]); from = T0.up[i]; }
    focus.uDepth.value = T0.air.depthTexture; focus.uFocus.value.set(Math.hypot(pose.x - SEAT.x, pose.z - SEAT.z) + .25, pose.blur, 0); lens.uniforms.uMap.value = T0.air.texture; lens.run(renderer, T0.soft); grade.uniforms.uSoftMap.value = T0.soft.texture;
    grade.uniforms.uMap.value = T0.air.texture; grade.uniforms.uBloom.value = T0.up[0].texture; grade.uniforms.uTexel.value.set(1 / w, 1 / h); grade.run(renderer, null);
  }
  const p = new T.Vector3(), onScreen = ([x, y, z]) => { p.set(x, y, z).project(camera); return [p.x, p.y, p.z]; };
  return {
    water, lotus, blooms, render, resize, info: renderer.info, get level() { return LEVELS.indexOf(q); },
    setLevel(i) { if (LEVELS[i] === q) return false; q = LEVELS[i]; settle(); return true; },
    // Which petal is under the finger? The nearest point of the nearest petal, within a fingertip.
    petalAt(nx, ny, dew, reach = .075) {
      let best = null; PETALS.forEach((_, i) => { for (let u = .12; u <= 1; u += .08) for (let v = -.8; v <= .81; v += .4) { const at = petalPoint(dew, i, u, v), [x, y, z] = onScreen(at), d = Math.hypot((x - nx) * camera.aspect, y - ny); if (d < reach && (!best || d + z * 2 < best.score)) best = { petal: i, score: d + z * 2 }; } }); return best && best.petal;
    },
    waterAt(nx, ny) { p.set(nx, ny, .5).unproject(camera).sub(camera.position); if (p.y > -.01) return null; const t = -camera.position.y / p.y, x = camera.position.x + p.x * t, z = camera.position.z + p.z * t; return Math.abs(x) < 5 && z > -5.5 && z < 4.6 ? { x, z } : null; },
    across: at => onScreen(at)[0] * .5 + .5
  };
}
