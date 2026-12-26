// The picture: the lamp's view → the study upside down for the lacquer → everything → focus → smoke and clouds → flame → glow → grade.
import * as T from '../../../koi-release/vendor/three.js';
import { pass, target, prepare, forge } from '../../../koi-release/src/engine/forge.mjs';
import { createTurns } from '../../../ease.mjs'; import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { U, COMMON, UNFOLD } from './light.mjs';
import { createCenser } from './censer.mjs'; import { createRoom, createTop, createFlame } from './room.mjs';
import { createSmoke } from './smoke.mjs'; import { createSea } from './sea.mjs'; import { createDawn } from './dawn.mjs';
import { INCENSE, KEY, LIP } from '../place.mjs';
export async function createScene(canvas, { carving, onLost, pickLevel = () => 1, checks = false }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') || !gl.getExtension('OES_texture_float_linear')) throw new Error('This device cannot draw the study');
  const named = gl.getExtension('WEBGL_debug_renderer_info'), level = pickLevel(String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: false }); renderer.autoClear = false; renderer.info.autoReset = false; renderer.setPixelRatio(1); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost?.(); }, { once: true });
  const scene = new T.Scene(), lampScene = prepare(new T.Scene()), camera = new T.PerspectiveCamera(40, 1, .04, 200); camera.rotation.order = 'YXZ';
  const add = l => { for (const m of l) { scene.add(m); if (m.twin) lampScene.add(m.twin); } return l; }, show = (l, v) => { for (const m of l) m.visible = v; };
  const [lid, stem, hill] = carving, censer = createCenser(lid, stem), room = createRoom(), top = createTop(), glass = { uDepth: { value: null } };
  add(censer.meshes).forEach(m => { m.renderOrder = -5; }); add(room.meshes); add(top.meshes); room.back.forEach(m => { m.renderOrder = 5; });
  const flame = createFlame(glass), wetScene = prepare(new T.Scene()); wetScene.add(flame);
  const smoke = createSmoke(glass), airScene = prepare(new T.Scene()); airScene.add(smoke.sheet); const sea = createSea(), dawn = createDawn(hill, renderer);
  const S = 2048, map = target(S, S, { depthBuffer: true, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: Object.assign(new T.DepthTexture(S, S, T.FloatType), { minFilter: T.NearestFilter, magFilter: T.NearestFilter }) }), eye = new T.PerspectiveCamera(52, 1, 3, 18); U.uKeyMap.value = map.depthTexture; eye.position.set(...KEY); eye.lookAt(-.4, 1.2, 0); eye.updateMatrixWorld(); eye.updateProjectionMatrix(); U.uKeyView.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);

  const p = new T.Vector3(); let q = LEVELS[level], w = 0, h = 0, T0 = {}; const turns = createTurns();
  const down = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uPx; uniform float uFirst; vec3 s(vec2 o){ return texture(uMap,vUv+o*uPx).rgb; }
    void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625; if(uFirst>.5){ if(!(dot(c,vec3(1.))<1e4)) c=vec3(0.); c=min(c,vec3(10.)); float l=max(max(c.r,c.g),c.b); c*=smoothstep(.45,2.2,l); } gl_FragColor=vec4(c,1.); }`, { uMap: { value: null }, uPx: { value: new T.Vector2() }, uFirst: { value: 0 } });
  const up = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap,uSame; uniform vec2 uPx; void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.; c+=w*texture(uMap,vUv+vec2(x,y)*uPx).rgb; } gl_FragColor=vec4(texture(uSame,vUv).rgb+c*.86,1.); }`, { uMap: { value: null }, uSame: { value: null }, uPx: { value: new T.Vector2() } });
  const FAR = `uniform sampler2D uDepth; uniform vec4 uFocus; float far(float z){ return .04*200./(200.-z*(200.-.04)); } float distAt(vec2 uv){ return far(textureLod(uDepth,uv,0.).r); } float blurOf(vec2 uv){ float d=distAt(uv),c=1./uFocus.x-1./d; c=sign(c)*max(abs(c)-uFocus.w/sq(uFocus.x),0.)*uFocus.y; return c>0.?min(c,1.):min(-c*uFocus.z,1.); }`, focus = { uDepth: glass.uDepth, uFocus: { value: new T.Vector4(8, 1, 1, 0) } };
  const lens = pass(`${COMMON} varying vec2 vUv; uniform sampler2D uMap; ${UNFOLD} ${FAR}
    void main(){ float own=blurOf(vUv),mine=distAt(vUv),n=uLite>.5?18.:44.,w=1.; vec3 c=min(unfold(texture(uMap,vUv).rgb),vec3(14.)); float reach=.0200; vec2 px=vec2(uRes.y/uRes.x,1.); float turn_=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
      for(float i=0.;i<n;i++){ float a=i*2.39996+turn_,r=sqrt((i+.5)/n); vec2 q=vUv+vec2(cos(a),sin(a))*r*reach*px; float k=blurOf(q),dq=distAt(q); if(dq>mine) k=min(k,own); k=smoothstep(r-.14,r+.05,k); c+=min(unfold(texture(uMap,q).rgb),vec3(14.))*k; w+=k; } gl_FragColor=vec4(c/w,own); }`, { ...U, uMap: { value: null }, ...focus });
  // sharp where it is in focus; then the clouds of the dish and the smoke are laid over it
  const clear = pass(`${COMMON} varying vec2 vUv; uniform sampler2D uMap,uSoftMap,uSeaMap,uSmoke; uniform vec2 uTexel,uHalf; uniform float uHas; ${UNFOLD} ${FAR} void main(){ vec2 uv=vUv; vec3 c=texture(uMap,uv).rgb; { vec3 a=texture(uMap,uv+vec2(uTexel.x,0.)).rgb,b=texture(uMap,uv-vec2(uTexel.x,0.)).rgb,d=texture(uMap,uv+vec2(0.,uTexel.y)).rgb,e=texture(uMap,uv-vec2(0.,uTexel.y)).rgb; vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e))); c=clamp(c+(c-(a+b+d+e)*.25)*(uLite>.5?.9:.40),lo,hi); } c=unfold(c);
      if(uFocus.y>0.){ vec4 f=vec4(0.); for(int i=0;i<4;i++) f+=.25*texture(uSoftMap,uv+(vec2(float(i&1),float(i>>1))-.5)*uTexel*4.); float k=blurOf(uv); for(int i=0;i<8;i++){ vec2 o=vec2(i==0||i==3||i==5?-1.:i==1||i==6?0.:1.,i<3?-1.:i<5?0.:1.); k=min(k,blurOf(uv+o*uTexel)); } c=mix(c,f.rgb,smoothstep(.04,.18,k)); }
      if(uHas>0.){ float d=distAt(uv); vec4 s=vec4(0.); float w=1e-5; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=(vec2(x,y)+.0)*uHalf; vec2 a=(floor((uv+o)/uHalf)+.5)*uHalf; vec2 g=(a-uv)/uHalf; float k=exp(-dot(g,g)*1.2)*(1e-3+exp(-abs(distAt(a)-d)*9.)); s+=textureLod(uSeaMap,a,0.)*k; w+=k; } s/=w; c=c*s.a+s.rgb; }
      if(uFocus.y>0.){ vec4 k=texture(uSmoke,uv); float T_=exp(-k.a); c=c*T_+k.rgb/max(k.a,1e-4)*(1.-T_); }
      if(!(dot(c,vec3(1.))<1e4)) c=vec3(0.); gl_FragColor=vec4(c,1.); }`, { ...U, uMap: { value: null }, uSoftMap: { value: null }, uSeaMap: { value: null }, uSmoke: { value: null }, uHas: { value: 0 }, uTexel: { value: new T.Vector2() }, uHalf: { value: new T.Vector2() }, ...focus });
  const grade = pass(`${COMMON} varying vec2 vUv; uniform sampler2D uMap,uBloom; uniform float uExpose,uVeil,uDay; uniform vec3 uVeilC;
    vec3 shoulder(vec3 c){ float p=max(c.r,max(c.g,c.b)),k=.58; if(p<k) return c; float n=1.-(1.-k)*(1.-k)/(p+1.-2.*k); c*=n/p; return mix(c,vec3(1.,.965,.86)*n,1.-1./(.13*(p-n)+1.)); }
    void main(){ vec2 q=vUv-.5; vec3 c=texture(uMap,vUv).rgb; c+=texture(uBloom,vUv).rgb*mix(vec3(.050,.038,.028),vec3(.040,.034,.028),uDay);
      if(uVeil>.001){ vec2 a=q*vec2(uRes.x/uRes.y,1.); float t=uTime; float n=fbm(a*2.2*(1.4-uVeil*.6)+vec2(t*.05,-t*.22)),m=fbm(a*4.4+n*1.8+vec2(-t*.1,-t*.35)); float k=smoothstep(1.-uVeil*1.15,1.35-uVeil*1.05,n*.65+m*.45); k=max(k,smoothstep(.75,1.,uVeil)); c=mix(c,uVeilC*(.50+.75*m)*mix(1.25,.7,length(a)),k); }
      c*=uExpose; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.10); c*=mix(mix(vec3(.86,.96,1.20),vec3(1.05,1.,.92),smoothstep(.012,.40,l)),vec3(1.),uDay); c*=1.-dot(q,q)*mix(.62,.34,uDay); c=shoulder(max(c,0.)); c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308))); c=mix(c,c*c*(3.-2.*c),mix(.24,.16,uDay)); c+=(hash1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/110.; gl_FragColor=vec4(c,1.); }`,
    { ...U, uMap: { value: null }, uBloom: { value: null }, uExpose: { value: 1 }, uVeil: { value: 0 }, uDay: { value: 0 }, uVeilC: { value: new T.Vector3(1, .8, .6) } });

  const max2 = n => Math.max(2, Math.round(n));
  function resize(cssW, cssH) {
    const ratio = window.devicePixelRatio || 1, dpr = fitPixels(q, cssW, cssH, ratio), W = max2(cssW * dpr), H = max2(cssH * dpr), out = Math.max(dpr, Math.min(1, ratio)); renderer.setSize(Math.round(cssW * out), Math.round(cssH * out), false); if (W === w && H === h && T0.q === q) return;
    w = W; h = H; turns.fresh(); for (const t of Object.values(T0)) if (Array.isArray(t)) t.forEach(x => x.dispose()); else t.dispose?.(); camera.aspect = cssW / cssH; const small = i => [Math.max(1, w >> i), Math.max(1, h >> i)], deep = (a, b) => new T.DepthTexture(a, b, T.UnsignedIntType);
    T0 = { q, main: target(w, h, { depthBuffer: true, samples: q === LEVELS[0] ? 8 : q.lite ? 2 : 4, depthTexture: deep(w, h) }), table: target(...small(1), { depthBuffer: true, samples: q.lite ? 0 : 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), smoke: target(w, h, { samples: q.lite ? 0 : 4 }), sea: target(...small(1), { minFilter: T.NearestFilter, magFilter: T.NearestFilter }), soft: target(...small(1)), whole: target(w, h), down: [1, 2, 3, 4, 5, 6].map(i => target(...small(i))), up: [1, 2, 3, 4, 5].map(i => target(...small(i))) };
  }
  renderer.debug.checkShaderErrors = checks; await forge(renderer, scene, camera, grade); const settle = () => { U.uLite.value = q.lite ? 1 : 0; turns.fresh(); }; settle(); smoke.clear(renderer);
  function rays(own) { const e = camera.matrixWorld.elements, t = Math.tan(camera.fov * Math.PI / 360), a = camera.aspect; own.uRayX.value = new T.Vector3(e[0], e[1], e[2]).multiplyScalar(t * a); own.uRayY.value = new T.Vector3(e[4], e[5], e[6]).multiplyScalar(t); own.uRayZ.value = new T.Vector3(-e[8], -e[9], -e[10]); }
  let last = null;
  function render(pose, dt, act, air = true) {
    renderer.info.reset(); U.uTime.value += dt; const t = U.uTime.value, day = act.dawn > .5; U.uFlick.value = 1 + .035 * Math.sin(t * 5.1) + .025 * Math.sin(t * 12.7); U.uEmber.value = act.ember; U.uSea.value = act.sea; U.uMark.value.set(act.eye[0], 0, act.eye[2], act.mark * (.8 + .2 * Math.sin(t * 1.8))); last = act; dawn.set(act.chosen);
    camera.position.set(pose.x, pose.y, pose.z); camera.rotation.set(pose.pitch, pose.yaw, 0); camera.fov = pose.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); U.uCam.value.copy(camera.position); U.uRes.value.set(w, h);
    focus.uFocus.value.set(pose.focus, pose.blur, pose.near, pose.deep); clear.uniforms.uTexel.value.set(1 / w, 1 / h); clear.uniforms.uHalf.value.set(1 / T0.sea.width, 1 / T0.sea.height); clear.uniforms.uSoftMap.value = T0.soft.texture; clear.uniforms.uMap.value = T0.main.texture; clear.uniforms.uSeaMap.value = T0.sea.texture; clear.uniforms.uSmoke.value = T0.smoke.texture;
    if (dt > 0 && air) sim(dt, act);
    if (!day) {
      censer.lid(act.lid); room.take(act.chosen, act.take); flame.own.uAlight.value.set(...act.take.at, act.take.on ? act.take.hot * .42 * (act.take.at[1] > LIP + .3 ? 1 : 0) : 0);
      const now = turns.next(!!q.lite, dt, [pose.x, pose.y, pose.z, pose.yaw, pose.pitch]);
      if (now(0)) { renderer.setRenderTarget(map); renderer.setClearColor(0xffffff, 1); renderer.clear(true, true, false); renderer.render(lampScene, eye); }
      if (now(1)) { show(top.meshes, false); U.uFlip.value = -1; U.uCam.value.set(pose.x, -pose.y, pose.z); U.uRes.value.set(T0.table.width, T0.table.height); renderer.setRenderTarget(T0.table); renderer.setClearColor(0, 1); renderer.clear(true, true, false); renderer.render(scene, camera); show(top.meshes, true); U.uFlip.value = 1; U.uCam.value.copy(camera.position); U.uRes.value.set(w, h); }
      top.own.uMirror.value = T0.table.texture; renderer.setRenderTarget(T0.main); renderer.clear(true, true, false); renderer.render(scene, camera); top.own.uMirror.value = null; glass.uDepth.value = T0.main.depthTexture;
      lens.uniforms.uMap.value = T0.main.texture; lens.run(renderer, T0.soft);
      sea.uniforms.uLevel.value = act.sea; sea.uniforms.uAir.value = smoke.own.uAir.value; sea.uniforms.uDepth.value = T0.main.depthTexture; rays(sea.uniforms); clear.uniforms.uHas.value = act.sea > .004 ? 1 : 0; if (act.sea > .004) sea.run(renderer, T0.sea);
      renderer.setRenderTarget(T0.smoke); renderer.setClearColor(0, 0); renderer.clear(true, false, false); renderer.render(airScene, camera);
      clear.run(renderer, T0.whole); renderer.render(wetScene, camera);
    } else {
      renderer.setRenderTarget(T0.main); renderer.setClearColor(0, 1); renderer.clear(true, true, false); renderer.render(dawn.scene, camera); glass.uDepth.value = T0.main.depthTexture; dawn.clouds.uniforms.uDepth.value = T0.main.depthTexture; rays(dawn.clouds.uniforms); dawn.clouds.run(renderer, T0.sea); clear.uniforms.uHas.value = 1; focus.uFocus.value.y = 0; clear.run(renderer, T0.whole);
    }
    let from = T0.whole; T0.down.forEach((t, i) => { down.uniforms.uMap.value = from.texture; down.uniforms.uPx.value.set(1 / from.width, 1 / from.height); down.uniforms.uFirst.value = i ? 0 : 1; down.run(renderer, t); from = t; });
    for (let i = T0.up.length - 1; i >= 0; i--) { up.uniforms.uMap.value = from.texture; up.uniforms.uSame.value = T0.down[i].texture; up.uniforms.uPx.value.set(1 / from.width, 1 / from.height); up.run(renderer, T0.up[i]); from = T0.up[i]; }
    grade.uniforms.uMap.value = T0.whole.texture; grade.uniforms.uBloom.value = T0.up[0].texture; grade.uniforms.uExpose.value = day ? 1.0 : 1.6; grade.uniforms.uDay.value = day ? 1 : 0; grade.uniforms.uVeil.value = act.veil; grade.uniforms.uVeilC.value.set(...dawn.veil); grade.run(renderer, null);
  }
  // the air moves even when nothing is drawn
  const sim = (dt, act) => { if (act.dawn < .5) smoke.advance(renderer, dt, act); };
  const onScreen = (x, y, z) => { p.set(x, y, z).project(camera); return [p.x, p.y]; };
  return { render, resize, sim, still: () => smoke.clear(renderer), renderer: checks ? renderer : null, parts: checks ? { scene, smoke, sea, dawn, targets: () => T0 } : null, info: renderer.info, get level() { return LEVELS.indexOf(q); }, setLevel(i) { if (LEVELS[i] === q) return false; q = LEVELS[i]; settle(); return true; }, onScreen, across: at => onScreen(...at)[0] * .5 + .5,
    // where a finger is in the air: on the upright plane through the censer that faces the visitor
    air(nx, ny) { const o = camera.position, d = p.set(nx, ny, .5).unproject(camera).sub(o), n = [o.x, o.z], k = -(o.x * n[0] + o.z * n[1]) / (d.x * n[0] + d.z * n[1]); return [o.x + d.x * k, o.y + d.y * k, o.z + d.z * k]; },
    // which dish a finger means, or -1
    dishAt(nx, ny) { let best = -1, near = 1e9; INCENSE.forEach(({ at }, i) => { const c = onScreen(at[0], .14, at[2]), e = onScreen(at[0] + .62, .14, at[2]), r = Math.hypot((c[0] - nx) * camera.aspect, (c[1] - ny) * 1.3), size = Math.max(Math.hypot((c[0] - e[0]) * camera.aspect, c[1] - e[1]), .10); if (r < size && r / size < near) { near = r / size; best = i; } }); return best; } };
}
