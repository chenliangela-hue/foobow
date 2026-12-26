// The picture: the sea moves → what stands in it, upside down for the mirror → sky, water, boat, rocks, whale → glow → grade.
import * as T from '../../../koi-release/vendor/three.js';
import { pass, target, prepare, forge } from '../../../koi-release/src/engine/forge.mjs';
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { U, COMMON, UNFOLD } from './light.mjs';
import { createSky } from './sky.mjs'; import { createTide } from './tide.mjs'; import { createShore } from './shore.mjs'; import { createBoat } from './boat.mjs'; import { createRocks } from './rocks.mjs'; import { createWhale } from './whale.mjs';
import { TIDE, LANTERN } from '../place.mjs';
export async function createScene(canvas, { onLost, pickLevel = () => 1, checks = false }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') || !gl.getExtension('OES_texture_float_linear')) throw new Error('This device cannot draw the bay');
  const named = gl.getExtension('WEBGL_debug_renderer_info'), level = pickLevel(String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: false }); renderer.autoClear = false; renderer.info.autoReset = false; renderer.setPixelRatio(1); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost?.(); }, { once: true });
  let q = LEVELS[level], w = 0, h = 0, T0 = {}; const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, .08, 1800); camera.rotation.order = 'YXZ';
  const sky = createSky(renderer), tide = createTide({ lite: !!q.lite }), shore = createShore(renderer), boat = createBoat(), rocks = createRocks(), whale = createWhale(), solid = [...boat.meshes, ...rocks.meshes, ...whale.meshes]; prepare(sky.bakeScene);
  for (const m of [...sky.meshes, shore.mesh, ...solid]) scene.add(m);
  const p = new T.Vector3(), M = new T.Matrix4();
  const down = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uPx; uniform float uFirst; ${UNFOLD} vec3 s(vec2 o){ vec3 c=texture(uMap,vUv+o*uPx).rgb; return uFirst>.5?unfold(c):c; }
    void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625; if(uFirst>.5){ if(!(dot(c,vec3(1.))<1e4)) c=vec3(0.); c=min(c,vec3(8.)); float l=max(max(c.r,c.g),c.b); c*=smoothstep(.22,1.5,l); } gl_FragColor=vec4(c,1.); }`, { uMap: { value: null }, uPx: { value: new T.Vector2() }, uFirst: { value: 0 } });
  const up = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap,uSame; uniform vec2 uPx; void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.; c+=w*texture(uMap,vUv+vec2(x,y)*uPx).rgb; } gl_FragColor=vec4(texture(uSame,vUv).rgb+c*.88,1.); }`, { uMap: { value: null }, uSame: { value: null }, uPx: { value: new T.Vector2() } });
  const grade = pass(`${COMMON} varying vec2 vUv; uniform sampler2D uMap,uBloom; uniform float uExpose; ${UNFOLD}
    vec3 shoulder(vec3 c){ float p=max(c.r,max(c.g,c.b)),k=.55; if(p<k) return c; float n=1.-(1.-k)*(1.-k)/(p+1.-2.*k); c*=n/p; return mix(c,vec3(.66,.80,1.)*n,1.-1./(.10*(p-n)+1.)); }
    void main(){ vec2 q=vUv-.5; vec3 c=unfold(texture(uMap,vUv).rgb); c+=texture(uBloom,vUv).rgb*vec3(.046,.048,.054); if(!(dot(c,vec3(1.))<1e5)) c=vec3(0.); c*=uExpose; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.06); c*=mix(vec3(.94,.98,1.12),vec3(1.02,1.,.97),smoothstep(.01,.35,l)); c*=1.-dot(q,q)*.42; c=shoulder(max(c,0.)); c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308))); c=mix(c,c*c*(3.-2.*c),.18); c+=(hash1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/120.; gl_FragColor=vec4(c,1.); }`, { ...U, uMap: { value: null }, uBloom: { value: null }, uExpose: { value: 1 } });
  const max2 = n => Math.max(2, Math.round(n));
  function resize(cssW, cssH) {
    const ratio = window.devicePixelRatio || 1, dpr = fitPixels(q, cssW, cssH, ratio), W = max2(cssW * dpr), H = max2(cssH * dpr), out = Math.max(dpr, Math.min(1, ratio)); renderer.setSize(Math.round(cssW * out), Math.round(cssH * out), false); if (W === w && H === h && T0.q === q) return;
    w = W; h = H; for (const t of Object.values(T0)) if (Array.isArray(t)) t.forEach(x => x.dispose()); else t.dispose?.(); camera.aspect = cssW / cssH; const small = i => [Math.max(1, w >> i), Math.max(1, h >> i)];
    T0 = { q, main: target(w, h, { depthBuffer: true, samples: q.lite ? 2 : 4 }), twin: target(...small(1), { depthBuffer: true, samples: q.lite ? 0 : 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), down: [1, 2, 3, 4, 5, 6, 7].map(i => target(...small(i))), up: [1, 2, 3, 4, 5, 6].map(i => target(...small(i))) };
  }
  renderer.debug.checkShaderErrors = checks; await forge(renderer, scene, camera, grade); const settle = () => { U.uLite.value = q.lite ? 1 : 0; shore.mesh.ease(!!q.lite); }; settle();
  const height = act => act.open ? 0 : act.tide * TIDE; let open = 0;
  // where things are, before the sea or the picture needs to know
  function set(act) {
    const b = act.boat; const c = Math.cos(b.yaw), s = Math.sin(b.yaw), cx = Math.cos(b.roll), sx = Math.sin(b.roll), cz = Math.cos(b.pitch), sz = Math.sin(b.pitch);
    M.set(c * cz, s * sx - c * sz * cx, c * sz * sx + s * cx, b.x, sz, cz * cx, -cz * sx, b.y, -s * cz, s * sz * cx + c * sx, c * cx - s * sz * sx, b.z, 0, 0, 0, 1); U.uBoat.value.copy(M); U.uBoatIn.value.copy(M).invert(); U.uLamp.value.set(...LANTERN).applyMatrix4(M); U.uNight.value = Math.min(1, act.night); U.uCalm.value = act.open ? 1 : act.night * .8; U.uLevel.value = height(act); U.uOpen.value = act.open; const k = act.whale; whale.own.uSwim.value.set(k.x, k.z, k.blow, k.on); U.uWhale.value.set(-4.6 + (k.x + 1.4) * .47, k.z - (k.x + 1.4) * .8827, 0, act.open * k.on); for (const m of rocks.meshes) m.visible = !act.open; for (const m of whale.meshes) m.visible = !!act.open && k.on > .01;
  }
  function sim(dt, act) { set(act); if (act.open !== open) { open = act.open; tide.clear(renderer, height(act)); } U.uTime.value += dt; tide.advance(renderer, dt, act, height(act)); }
  function render(pose, dt, act, run = true) {
    renderer.info.reset(); if (dt > 0 && run) sim(dt, act); else { set(act); if (act.open !== open) sim(1 / 60, act); } const t = U.uTime.value; U.uFlick.value = 1 + .040 * Math.sin(t * 5.3) + .028 * Math.sin(t * 11.9 + 1) + .02 * Math.sin(t * 2.1);
    camera.position.set(pose.x, pose.y, pose.z); camera.rotation.set(pose.pitch, pose.yaw, 0); camera.fov = pose.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); U.uCam.value.copy(camera.position);
    const e = camera.matrixWorld.elements, k = Math.tan(camera.fov * Math.PI / 360), a = camera.aspect; sky.own.uRayX.value.set(e[0], e[1], e[2]).multiplyScalar(k * a); sky.own.uRayY.value.set(e[4], e[5], e[6]).multiplyScalar(k); sky.own.uRayZ.value.set(-e[8], -e[9], -e[10]); shore.own.uWide.value = k * a * 1.12; shore.own.uView.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    for (const m of [...sky.meshes, shore.mesh]) m.visible = false; shore.own.uTwin.value = null; U.uFlip.value = -1; U.uCam.value.y = 2 * U.uLevel.value - camera.position.y; U.uRes.value.set(T0.twin.width, T0.twin.height); renderer.setRenderTarget(T0.twin); renderer.setClearColor(0, 0); renderer.clear(true, true, false); renderer.render(scene, camera); for (const m of [...sky.meshes, shore.mesh]) m.visible = true; U.uFlip.value = 1; U.uCam.value.y = camera.position.y; U.uRes.value.set(w, h);
    if (q.lite) sky.around(); shore.own.uTwin.value = T0.twin.texture; renderer.setRenderTarget(T0.main); renderer.setClearColor(0, 1); renderer.clear(true, true, false); renderer.render(scene, camera);
    let from = T0.main; T0.down.forEach((t, i) => { down.uniforms.uMap.value = from.texture; down.uniforms.uPx.value.set(1 / from.width, 1 / from.height); down.uniforms.uFirst.value = i ? 0 : 1; down.run(renderer, t); from = t; });
    for (let i = T0.up.length - 1; i >= 0; i--) { up.uniforms.uMap.value = from.texture; up.uniforms.uSame.value = T0.down[i].texture; up.uniforms.uPx.value.set(1 / from.width, 1 / from.height); up.run(renderer, T0.up[i]); from = T0.up[i]; }
    grade.uniforms.uMap.value = T0.main.texture; grade.uniforms.uBloom.value = T0.up[0].texture; grade.uniforms.uExpose.value = 1.45 + .75 * U.uNight.value; grade.run(renderer, null);
  }
  const onScreen = (x, y, z) => { p.set(x, y, z).project(camera); return [p.x, p.y]; };
  return { render, resize, sim, still: act => { open = act?.open ?? 0; tide.clear(renderer, act ? height(act) : 0); }, renderer: checks ? renderer : null, parts: checks ? { scene, tide, sky, targets: () => T0 } : null, info: renderer.info, get level() { return LEVELS.indexOf(q); }, setLevel(i) { if (LEVELS[i] === q) return false; q = LEVELS[i]; settle(); return true; }, onScreen, across: at => onScreen(...at)[0] * .5 + .5,
    // where a finger touches the water, or nothing if it points at the sky
    water(nx, ny) { const o = camera.position, d = p.set(nx, ny, .5).unproject(camera).sub(o); if (d.y > -.01) return null; const k = (U.uLevel.value - o.y) / d.y; return [o.x + d.x * k, o.z + d.z * k]; } };
}
