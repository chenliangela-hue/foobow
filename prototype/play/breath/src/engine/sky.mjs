// The heaven of the bay: the Milky Way is painted once, with its dust and star clouds; the brighter stars are single points of light.
import * as T from '../../../koi-release/vendor/three.js';
import { pass, target, once } from '../../../koi-release/src/engine/forge.mjs';
import { U, COMMON, SKY, ADD, UNFOLD } from './light.mjs';
const dir = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(n => n / l); }, V = a => `vec3(${a.map(n => n.toFixed(5)).join()})`;
const CORE = dir(.27, .20), POLE = unit(cross(CORE, dir(-.62, .98))), ALONG = cross(POLE, CORE);
export function createSky(renderer) {
  const W = 4096, H = 1024, heaven = target(W, H, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); heaven.texture.wrapS = T.RepeatWrapping; U.uHeaven.value = null;
  const paint = pass(`${COMMON} varying vec2 vUv; const vec3 CORE=${V(CORE)},POLE=${V(POLE)},ALONG=${V(ALONG)};
    void main(){ float a=(vUv.x-.5)*2.*PI,e=vUv.y*PI*.5; vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)); float b=asin(clamp(dot(d,POLE),-1.,1.)),l=atan(dot(d,ALONG),dot(d,CORE));
      vec3 warp=vec3(fbm3(d*3.4+3.),fbm3(d*3.4+11.),fbm3(d*3.4+19.))-.5; float heart=exp(-sq(l/.42)),w=.092+.105*heart; b+=warp.x*.05+.012*sin(l*4.);
      float soft_=fbm3(d*6.+31.),fine=fbm3(d*21.+5.); float band=exp(-pow(abs(b)/w,1.35))*(.30+1.25*heart)+.07*exp(-sq(b/(w*2.4)))*(.4+heart); band*=smoothstep(.12,.82,soft_*.62+fine*.38)*1.5+.10;
      // the dark rift: one river along the middle with side streams, and soft veils around it
      float line_=b+.030*sin(l*3.3+.8)+warp.y*.085; float river=exp(-sq(line_/(w*.17)))*(.55+.75*fbm3(d*16.+3.)); float t1=fbm3(vec3(l*5.,b*13.,2.)+warp*2.4),t2=fbm3(vec3(l*12.,b*27.,7.)+warp*3.); float stream=smoothstep(.50,.72,t1*.62+t2*.38)*exp(-sq(line_/(w*.62))); float dust=river*1.9+stream*1.7+smoothstep(.55,.8,t2)*.35*exp(-sq(b/w));
      vec3 c=mix(vec3(.46,.62,1.),vec3(1.,.77,.56),clamp(heart*exp(-sq(b/(w*.95)))*1.1+.06,0.,1.))*band; c*=exp(-dust*vec3(.90,1.15,1.40));
      // rose clouds of hydrogen, here and there
      float neb=smoothstep(.64,.80,fbm3(d*9.+71.))*exp(-sq(b/(w*.8))); c+=vec3(1.,.20,.32)*neb*.10*(.4+heart); c+=vec3(.25,.42,1.)*smoothstep(.62,.80,fbm3(d*8.+91.))*exp(-sq(b/(w*1.6)))*.08;
      // stars too many to tell apart
      vec2 g=vUv*vec2(2048.*max(cos(e),.08),1024.); float s=hash1(floor(g)+7.),t=hash1(floor(g*1.7)+3.); c+=vec3(.85,.9,1.)*(smoothstep(.93,1.,s)*.34+smoothstep(.965,1.,t)*.55)*(.03+band*1.2)*exp(-dust*.8); gl_FragColor=vec4(c*.125,1.); }`, { ...U });
  // single stars: many faint ones, few bright ones, more of them along the band
  let seed = 7; const rnd = () => { seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };
  const N = 15000, at = new Float32Array(N * 3), light = new Float32Array(N * 4); for (let i = 0; i < N;) { const e = Math.asin(rnd()), a = (rnd() - .5) * 2 * Math.PI, d = dir(a, e), b = Math.abs(d[0] * POLE[0] + d[1] * POLE[1] + d[2] * POLE[2]); if (rnd() > .42 + .58 * Math.exp(-((b / .3) ** 2))) continue; at.set(d, i * 3); const m = Math.min(1, .0125 * Math.pow(Math.max(rnd(), 1e-5), -.60)), k = rnd(), c = k < .16 ? [1, .74, .50] : k < .42 ? [1, .92, .80] : k < .8 ? [.86, .92, 1] : [.64, .78, 1]; light.set([...c, m], i * 4); i++; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(at, 3)); g.setAttribute('aLight', new T.BufferAttribute(light, 4));
  const baking = new T.Points(g, new T.ShaderMaterial({ vertexShader: `attribute vec4 aLight; varying vec4 vL; void main(){ vec3 d=position; vL=aLight; gl_Position=vec4(atan(d.x,-d.z)/3.14159265,asin(clamp(d.y,0.,1.))/1.5707963*2.-1.,0.,1.); gl_PointSize=4.; }`, fragmentShader: `precision highp float; varying vec4 vL; void main(){ vec2 q=gl_PointCoord*4.-2.; gl_FragColor=vec4(vL.rgb*vL.a*3.2*exp(-dot(q,q)*1.4),1.); }`, ...ADD, depthTest: false })); baking.frustumCulled = false; const bakeScene = new T.Scene(); bakeScene.add(baking);
  once(() => { paint.run(renderer, heaven); renderer.setRenderTarget(heaven); renderer.render(bakeScene, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); U.uHeaven.value = heaven.texture; });
  // the sky itself stands behind everything
  const own = { ...U, uRayX: { value: new T.Vector3() }, uRayY: { value: new T.Vector3() }, uRayZ: { value: new T.Vector3() } };
  const dome = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: own, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: `${COMMON}${SKY} varying vec2 vQ; uniform vec3 uRayX,uRayY,uRayZ;
    void main(){ vec3 d=normalize(uRayZ+uRayX*vQ.x+uRayY*vQ.y); float px=2.*length(uRayY)/uRes.y; vec3 c=skyAt(vec3(d.x,max(d.y,0.),d.z),0.); float a=azimuth(d),e=asin(clamp(d.y,-1.,1.)),f=farLand(a),g=nearLand(a);
      c=mix(c,landColour(clamp(e/max(f,.002),0.,1.),0.),smoothstep(px,-px,e-f)*step(.0005,f)); c=mix(c,landColour(clamp(e/max(g,.002),0.,1.),1.),smoothstep(px,-px,e-g)*step(.0005,g));
      // a mist lies on the water, and somebody's windows are lit on the other side
      c=mix(c,mix(vec3(.10,.115,.21),vec3(.012,.026,.062),clamp(uNight,0.,1.)),.55*exp(-max(e,0.)*70.)*(1.-.6*uOpen)); if(uOpen<.5) for(float i=0.;i<9.;i++){ float x=-.90+i*.071+.040*sin(i*5.1),y=.0045+.0035*sin(i*2.7+1.)+.006*step(5.5,i)*0.; vec2 q=vec2(a-x,e-y)/(px*1.15); c+=vec3(1.,.56,.20)*exp(-dot(q,q))*(1.1+.5*sin(i*3.))*smoothstep(-.1,.35,uNight+.05*i)*(.85+.15*sin(uTime*(1.+i*.3)+i)); }
      gl_FragColor=vec4(folded(c),1.); }` })); dome.frustumCulled = false; dome.renderOrder = -10;
  const stars = new T.Points(g, new T.ShaderMaterial({ uniforms: U, vertexShader: `${COMMON}${SKY.replaceAll('gl_FragCoord.xy', 'vec2(0.)')} attribute vec4 aLight; varying vec4 vL; varying float vS; void main(){ vec3 d=position; float a=azimuth(d),e=asin(d.y),m=aLight.a; float seen=smoothstep(.05,.60,uNight*1.25-(1.-pow(m,.35))*.45)*smoothstep(.015,.20,e)*step(max(farLand(a),nearLand(a)),e); float tw=1.+.35*sin(uTime*(2.+fract(m*917.)*4.)+m*4000.)*(1.-smoothstep(.2,1.,e)); vL=vec4(aLight.rgb,pow(m,.72)*seen*tw*2.3); float s=uRes.y/900.; vS=(1.25+3.6*m)*max(s,.75); gl_Position=projectionMatrix*viewMatrix*vec4(uCam+d*150.,1.); gl_Position.z=gl_Position.w*.99999; gl_PointSize=vS*2.4; if(seen<.004) gl_Position=vec4(2.,2.,2.,1.); }`, fragmentShader: `precision highp float; varying vec4 vL; varying float vS; void main(){ vec2 q=(gl_PointCoord-.5)*2.; float r=dot(q,q); gl_FragColor=vec4(vL.rgb*vL.a*(exp(-r*9.)+.06*exp(-r*2.6))*smoothstep(1.,.7,r),1.); }`, ...ADD })); stars.frustumCulled = false; stars.renderOrder = -9;
  // the same sky as the water sees it, once around and up to the zenith, finest near the horizon: for weak devices, painted anew for every picture
  const pano = target(512, 128); pano.texture.wrapS = T.RepeatWrapping; U.uPano.value = pano.texture;
  const around = pass(`${COMMON}${SKY} varying vec2 vUv; void main(){ float a=(vUv.x-.5)*2.*PI,e=vUv.y*vUv.y*PI*.5; gl_FragColor=vec4(mirrored(vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)),.004),1.); }`, U);
  return { meshes: [dome, stars], own, heaven, bakeScene, around: () => around.run(renderer, pano) };
}
