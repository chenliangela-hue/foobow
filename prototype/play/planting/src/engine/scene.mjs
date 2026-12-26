// The picture: sun's view → hilltop → bloom, rays and focus → grade.
import * as T from '../../../koi-release/vendor/three.js';
import { pass, target, prepare, forge } from '../../../koi-release/src/engine/forge.mjs';
import { LEVELS, fitPixels } from '../../../koi-release/src/quality.mjs';
import { U, COMMON, LIGHT, DISC, UNFOLD, fold, soilTexture } from './light.mjs';
import { createMaple, createBough, createFallen, createDrift, createGrass, createFerns, createFlowers, onBlade, inWind } from './plants.mjs';
import { createSky, SKY_FRAG, createGround, createCrumbs, createStones, createRoots } from './land.mjs';
import { createPot, createStream, createBeads, createMotes } from './pot.mjs';
import { createTree } from '../tree.mjs';
import { hill } from '../earth.mjs';
import { TURN } from './pot-shape.mjs';

export async function createScene(canvas, { vista, onLost, pickLevel = () => 1, checks = false }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('This device cannot draw the hill'); gl.getExtension('OES_texture_float_linear');
  const named = gl.getExtension('WEBGL_debug_renderer_info'), level = pickLevel(String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: false }); renderer.autoClear = false; renderer.info.autoReset = false; renderer.setPixelRatio(1); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost?.(); }, { once: true });
  const scene = new T.Scene(), sunScene = prepare(new T.Scene()), camera = new T.PerspectiveCamera(40, 1, .06, 300); camera.rotation.order = 'YXZ';
  const wall = new T.Texture(vista); wall.colorSpace = T.NoColorSpace; wall.generateMipmaps = true; wall.minFilter = T.LinearMipmapLinearFilter; wall.wrapS = T.MirroredRepeatWrapping; wall.wrapT = T.ClampToEdgeWrapping; wall.anisotropy = 4; wall.flipY = false; wall.needsUpdate = true; U.uVista.value = wall;
  const put = (...list) => { for (const m of list.flat()) { scene.add(m); if (m.twin) sunScene.add(m.twin); } return list[0]; };

  const sky = createSky(); sky.material.fragmentShader = `${COMMON}${LIGHT}${fold(SKY_FRAG)}`; put(sky);
  let soil = null; const showSoil = soilTexture(() => soil); put(createGround(), createCrumbs());
  put(createStones([[1.30, -.62, .23, .72], [1.72, -.20, .13, .7], [-1.28, .52, .11, .6], [2.55, -1.9, .42, .7], [-1.65, -.62, .20, .7], [.98, .98, .08, .6]]));
  const lawn = put(createGrass(32000)), tufts = put(createGrass(520, 'tuft')), edge = put(createGrass(20000, 'edge')); put(createFerns([[-1.42, .10, .40], [-1.05, -.92, .34], [1.52, .28, .34], [1.95, -1.05, .42], [-1.85, .95, .46], [1.62, 1.35, .36], [-2.3, -.2, .5]]), createFlowers(), createFallen());
  const young = createMaple(createTree({ seed: 11 }), { hero: true, base: new T.Vector4(0, 0, 0, 1) }); put(young.meshes); const roots = put(createRoots(young.base));
  const elder = createTree({ seed: 29, crown: 1.05 }), old = createMaple(elder, { base: new T.Vector4(-2.42, hill(-2.42, -1.2) - .05, -1.2, 1.75), moss: 1, flutter: .5, dense: .6 }); old.pose(1); put(old.meshes);
  const slope = [[-5.6, -8.4, 1.9, -.55], [6.2, -8.6, 1.9, -.35], [9.8, -11.5, 2.5, .2], [-9.6, -11.5, 2.5, .3], [2.6, -13.5, 2.2, -2.1], [-1.9, -14.5, 2.3, -2.5]]; { const wood = createTree({ seed: 47 }); slope.forEach(([x, z, s, top], i) => { const m = createMaple(wood, { base: new T.Vector4(x, top - 3.4 * s, z, s), flutter: .4, cast: false, dense: .85, far: true, season: [.56, .40, .62, .46, .34, .50][i] }); m.pose(1, true); put(m.meshes); }); }
  put(createBough({ from: [-2.52, 1.66, -1.32], to: [.35, 1.50, -.85], sag: .10, seed: 5, twigs: 17 }).meshes, createBough({ from: [-2.58, 2.3, -1.10], to: [-.55, 1.42, -.1], sag: .12, seed: 9, twigs: 9, size: .13 }).meshes);
  const drift = put(createDrift()), pot = put(createPot()), stream = put(createStream()), beads = createBeads(); stream.renderOrder = 5; put(beads.mesh); put(createMotes()).renderOrder = 6;

  const sunMap = target(2048, 2048, { depthBuffer: true, type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: new T.DepthTexture(2048, 2048, T.UnsignedIntType) }), sunEye = new T.OrthographicCamera(-1, 1, 1, -1, .1, 14), heart = new T.Vector3(); U.uSunMap.value = sunMap.depthTexture;
  function sun(spot, wide) { heart.set(spot.x, hill(spot.x, spot.z) + wide * .42, spot.z); sunEye.left = sunEye.bottom = -wide; sunEye.right = sunEye.top = wide; sunEye.position.copy(heart).addScaledVector(U.uSunDir.value, 7); sunEye.lookAt(heart); sunEye.updateProjectionMatrix(); sunEye.updateMatrixWorld(); U.uSunView.value.multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse); U.uSoft.value = 1.25 / wide; }

  let q = LEVELS[level], w = 0, h = 0, T0 = {};
  const down = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uPx; uniform float uFirst; ${UNFOLD} vec3 s(vec2 o){ vec3 c=texture(uMap,vUv+o*uPx).rgb; return uFirst>.5?unfold(c):c; }
    void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625; if(uFirst>.5){ if(!(dot(c,vec3(1.))<1e4)) c=vec3(0.); c=min(c,vec3(12.)); float l=max(max(c.r,c.g),c.b); c*=smoothstep(.85,2.4,l); } gl_FragColor=vec4(c,1.); }`, { uMap: { value: null }, uPx: { value: new T.Vector2() }, uFirst: { value: 0 } });
  const up = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap,uSame; uniform vec2 uPx; void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.; c+=w*texture(uMap,vUv+vec2(x,y)*uPx).rgb; } gl_FragColor=vec4(texture(uSame,vUv).rgb+c*.86,1.); }`, { uMap: { value: null }, uSame: { value: null }, uPx: { value: new T.Vector2() } });
  // Sunbeams: brightness of the open sky, drawn outward from the sun
  const rays = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uMap,uDepth; uniform vec2 uSunAt; ${UNFOLD} void main(){ vec2 d=(uSunAt-vUv)/34.; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 s=vec3(0.); float k=1.; vec2 p=vUv+d*j; for(int i=0;i<34;i++){ if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){ float z=textureLod(uDepth,p,0.).r; vec3 c=min(unfold(textureLod(uMap,p,0.).rgb),vec3(5.)); vec2 o=p-uSunAt; s+=c*step(.99995,z)*k*exp(-dot(o,o)*16.); } k*=.962; p+=d; } gl_FragColor=vec4(s/34.,1.); }`, { uMap: { value: null }, uDepth: { value: null }, uSunAt: { value: new T.Vector2() } });
  const FAR = `uniform sampler2D uDepth; uniform vec3 uFocus; float distAt(vec2 uv){ float z=textureLod(uDepth,uv,0.).r; return .06*300./(300.-z*(300.-.06)); } float blurOf(vec2 uv){ float d=distAt(uv),c=(1./uFocus.x-1./d)*uFocus.y; return c>0.?min(c,1.):min(-c*uFocus.z,1.); }`, focus = { uDepth: { value: null }, uFocus: { value: new T.Vector3(1.8, 1, 1) } };
  const lens = pass(`${COMMON} varying vec2 vUv; uniform sampler2D uMap; ${UNFOLD} ${FAR}
    void main(){ float own=blurOf(vUv),mine=distAt(vUv),n=uLite>.5?16.:40.,w=1.; vec3 c=min(unfold(texture(uMap,vUv).rgb),vec3(9.)); float reach=.0165; vec2 px=vec2(uRes.y/uRes.x,1.); float turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
      for(float i=0.;i<n;i++){ float a=i*2.39996+turn,r=sqrt((i+.5)/n); vec2 q=vUv+vec2(cos(a),sin(a))*r*reach*px; float k=blurOf(q),dq=distAt(q); if(dq>mine) k=min(k,own); k=smoothstep(r-.14,r+.05,k); vec3 s=min(unfold(texture(uMap,q).rgb),vec3(9.)); float hot=max(s.r,s.g); k*=1./(1.+hot*.06); c+=s*k; w+=k; } gl_FragColor=vec4(c/w,own); }`, { ...U, uMap: { value: null }, ...focus });
  const grade = pass(`${COMMON} varying vec2 vUv; uniform sampler2D uMap,uBloom,uSoftMap,uRays; uniform vec2 uTexel,uSunAt; uniform float uMist; ${UNFOLD} ${FAR}
    vec3 shoulder(vec3 c){ float p=max(c.r,max(c.g,c.b)),k=.62; if(p<k) return c; float n=1.-(1.-k)*(1.-k)/(p+1.-2.*k); c*=n/p; return mix(c,vec3(n),1.-1./(.11*(p-n)+1.)); }
    void main(){ vec2 q=vUv-.5; vec3 c=texture(uMap,vUv).rgb; { vec3 a=texture(uMap,vUv+vec2(uTexel.x,0.)).rgb,b=texture(uMap,vUv-vec2(uTexel.x,0.)).rgb,d=texture(uMap,vUv+vec2(0.,uTexel.y)).rgb,e=texture(uMap,vUv-vec2(0.,uTexel.y)).rgb; vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e))); c=clamp(c+(c-(a+b+d+e)*.25)*(uLite>.5?.9:.40),lo,hi); } c=unfold(c);
      vec4 f=texture(uSoftMap,vUv); float k=blurOf(vUv); if(k>.05) for(int i=0;i<8;i++){ vec2 o=vec2(i==0||i==3||i==5?-1.:i==1||i==6?0.:1.,i<3?-1.:i<5?0.:1.); k=min(k,blurOf(vUv+o*uTexel)); } c=mix(c,f.rgb,smoothstep(.05,.24,k)); c+=texture(uBloom,vUv).rgb*vec3(.030,.024,.018)+texture(uRays,vUv).rgb*vec3(.22,.145,.08)*mix(.5,1.,uDay);
      c*=mix(1.30,1.06,uDay); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.10); c*=mix(mix(vec3(.90,.98,1.12),vec3(.97,1.,1.03),uDay),vec3(1.04,1.,.94),smoothstep(.03,.6,l)); c*=1.-dot(q,q)*.46; c=shoulder(max(c,0.)); c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308))); c=mix(c,c*c*(3.-2.*c),.34); c+=(hash1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/120.; gl_FragColor=vec4(c,1.); }`,
    { ...U, uMap: { value: null }, uBloom: { value: null }, uSoftMap: { value: null }, uRays: { value: null }, uTexel: { value: new T.Vector2() }, uMist: { value: 0 }, ...focus });

  function resize(cssW, cssH) {
    const ratio = window.devicePixelRatio || 1, dpr = fitPixels(q, cssW, cssH, ratio), W = max2(cssW * dpr), H = max2(cssH * dpr), show = Math.max(dpr, Math.min(1, ratio)); renderer.setSize(Math.round(cssW * show), Math.round(cssH * show), false); if (W === w && H === h && T0.q === q) return;
    w = W; h = H; for (const t of Object.values(T0)) if (Array.isArray(t)) t.forEach(x => x.dispose()); else t.dispose?.(); U.uRes.value.set(w, h); camera.aspect = cssW / cssH; const small = i => [Math.max(1, w >> i), Math.max(1, h >> i)];
    T0 = { q, air: target(w, h, { depthBuffer: true, samples: q.lite ? 4 : 8, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }), soft: target(...small(1)), rays: target(...small(q.lite ? 2 : 1)), down: [1, 2, 3, 4, 5, 6].map(i => target(...small(i))), up: [1, 2, 3, 4, 5].map(i => target(...small(i))) };
  }
  const max2 = n => Math.max(2, Math.round(n)); renderer.debug.checkShaderErrors = checks; await forge(renderer, scene, camera, grade);
  const settle = () => { U.uLite.value = q.lite ? 1 : 0; scene.traverse(m => m.ease?.(!!q.lite)); lawn.geometry.instanceCount = q.lite ? 11000 : 32000; edge.geometry.instanceCount = q.lite ? 7000 : 20000; }; settle();

  // act: everything that moves by itself, worked out by act.mjs
  function render(pose, dt, act, day) {
    renderer.info.reset(); U.uTime.value += dt; U.uDay.value = day; U.uSeason.value = act.season; U.uBed.value.set(act.spot.x, act.spot.z, act.dig, act.mound); U.uTamp.value = act.tamp; U.uRing.value = act.ring; U.uWind.value = act.wind;
    camera.position.set(pose.x, pose.y, pose.z); camera.rotation.set(pose.pitch, pose.yaw, 0); camera.fov = pose.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); U.uCam.value.copy(camera.position); sky.own.uEye.value.copy(camera.matrixWorld); { const t = Math.tan(pose.fov * Math.PI / 360); sky.own.uLens.value.set(t * camera.aspect, t); }
    young.base.set(...act.seat, 1); young.dip.forEach((d, i) => { d.a = act.dip[i].a; }); young.pose(act.life); roots.visible = roots.twin.visible = act.mound < .9; drift.own.uShow.value = act.falling; drift.own.uBase.value.set(act.spot.x, hill(act.spot.x, act.spot.z), act.spot.z, 1); drift.visible = drift.twin.visible = act.falling > .01; edge.visible = pose.z > 3;
    pot.own.uPot.value.set(...act.pot); pot.own.uTurn.value = TURN; pot.visible = pot.twin.visible = act.potHere > .01; stream.own.uFrom.value.set(...act.from); stream.own.uSpeed.value.set(...act.speed); stream.own.uSpan.value.set(...act.span); stream.visible = stream.twin.visible = act.span[1] - act.span[0] > .004;
    const list = []; for (const d of act.dew) { const b = inWind(young.blades[d.leaf], young.base, U.uTime.value, act.wind), p = onBlade(b, d.x, d.z); if (b.size > .02 && d.r > 0) list.push({ x: act.seat[0] + p[0], y: act.seat[1] + p[1] + (d.under ? -d.r * .8 : d.r * .55), z: act.seat[2] + p[2], r: d.r, tall: d.under ? 1.5 : 1 }); } for (const s of act.splash) list.push(s); beads.show(list);
    if (soil !== act.soil || act.wetter) { soil = act.soil; showSoil(); }
    sun(act.spot, 1.05 + 2.4 * Math.min(1, act.life * 1.5)); renderer.setRenderTarget(sunMap); renderer.setClearColor(0xffffff, 1); renderer.clear(true, true, false); renderer.render(sunScene, sunEye);
    renderer.setRenderTarget(T0.air); renderer.setClearColor(0, 1); renderer.clear(true, true, false); renderer.render(scene, camera);
    let from = T0.air; T0.down.forEach((t, i) => { down.uniforms.uMap.value = from.texture; down.uniforms.uPx.value.set(1 / from.width, 1 / from.height); down.uniforms.uFirst.value = i ? 0 : 1; down.run(renderer, t); from = t; });
    for (let i = T0.up.length - 1; i >= 0; i--) { up.uniforms.uMap.value = from.texture; up.uniforms.uSame.value = T0.down[i].texture; up.uniforms.uPx.value.set(1 / from.width, 1 / from.height); up.run(renderer, T0.up[i]); from = T0.up[i]; }
    const at = heart.copy(DISC).multiplyScalar(200).add(camera.position).project(camera); rays.uniforms.uSunAt.value.set(at.x * .5 + .5, at.y * .5 + .5); rays.uniforms.uMap.value = T0.air.texture; rays.uniforms.uDepth.value = T0.air.depthTexture; rays.run(renderer, T0.rays);
    focus.uDepth.value = T0.air.depthTexture; focus.uFocus.value.set(pose.focus, pose.blur, pose.near); lens.uniforms.uMap.value = T0.air.texture; lens.run(renderer, T0.soft);
    Object.entries({ uMap: T0.air.texture, uBloom: T0.up[0].texture, uSoftMap: T0.soft.texture, uRays: T0.rays.texture }).forEach(([k, v]) => { grade.uniforms[k].value = v; }); grade.uniforms.uTexel.value.set(1 / w, 1 / h); grade.run(renderer, null);
  }
  const p = new T.Vector3(), onScreen = (x, y, z) => { p.set(x, y, z).project(camera); return [p.x, p.y]; };
  return { scene, render, resize, info: renderer.info, get level() { return LEVELS.indexOf(q); }, setLevel(i) { if (LEVELS[i] === q) return false; q = LEVELS[i]; settle(); return true; }, onScreen, across: at => onScreen(...at)[0] * .5 + .5,
    // where a finger meets the hill
    groundAt(nx, ny) { p.set(nx, ny, .5).unproject(camera).sub(camera.position).normalize(); const c = camera.position; let t = .3; for (let i = 0; i < 160; i++) { const x = c.x + p.x * t, y = c.y + p.y * t, z = c.z + p.z * t, d = y - hill(x, z); if (d < .004) return { x, z }; t += Math.max(.004, d * .5); if (t > 14) break; } return null; },
    leafAt(nx, ny, seat, reach = .06) { let best = -1, near = reach; young.blades.forEach((b, i) => { if (b.size < .03) return; for (const [x, z] of [[0, .25], [0, .7], [.4, .45], [-.4, .45]]) { const o = onBlade(b, x, z), s = onScreen(seat[0] + o[0], seat[1] + o[1], seat[2] + o[2]), d = Math.hypot((s[0] - nx) * camera.aspect, s[1] - ny); if (d < near) { near = d; best = i; } } }); return best; } };
}
