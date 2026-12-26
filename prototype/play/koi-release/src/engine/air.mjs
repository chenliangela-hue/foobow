// Everything between things: the painted horizon, moving mist, egrets, motes in the water,
// fireflies at dusk, a shoal of small fry, bubbles, and soft leaves close to the eye.
import * as T from '../../vendor/three.js';
import { U, COMMON, GRAIN, VISTA, WATER, AQUA, VERT_WORLD } from './glsl.mjs';
import { seeded } from './bed.mjs'; import { softly } from './soft.mjs';

// Open water behind everything, for the swimmer.
export function createDeep() {
  const mesh = new T.Mesh(new T.SphereGeometry(90, 24, 16), new T.ShaderMaterial({
    uniforms: U, side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `${COMMON}${AQUA} varying vec3 vDir; void main(){ gl_FragColor=vec4(waterColour(normalize(vDir)),1.); }`
  }));
  mesh.frustumCulled = false; mesh.renderOrder = -10; return mesh;
}
export function createVista() {
  const mesh = new T.Mesh(new T.SphereGeometry(90, 48, 24), new T.ShaderMaterial({
    uniforms: U, side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `${COMMON}${GRAIN}${VISTA} varying vec3 vDir;
      void main(){ vec3 d=normalize(vDir); vec3 c=vistaAt(uCam,d,0.);
        float az=atan(d.x,-d.z),h=max(d.y,0.);
        float veil=fbm(vec2(az*3.2+uTime*.006,h*16.-uTime*.002)); veil*=fbm(vec2(az*7.-uTime*.011,h*30.)+4.)*1.7;
        float band=smoothstep(.17,.015,h)*smoothstep(-.02,.012,d.y);
        vec3 mist=mix(vec3(.93,.70,.60),vec3(.13,.16,.26),uEvening);
        c=mix(c,mist,band*smoothstep(.22,.75,veil)*.55);
        gl_FragColor=vec4(c,1.); }`
  }));
  mesh.frustumCulled = false; mesh.renderOrder = -10; return mesh;
}

// Three egrets cross the far shore now and then.
export function createEgrets() {
  const g = new T.InstancedBufferGeometry(); // body then two wings, each wing two quads
  const p = [], f = [], quad = (a, b, c, d, k) => { for (const [v, w] of [[a, k[0]], [b, k[1]], [c, k[2]], [a, k[0]], [c, k[2]], [d, k[3]]]) { p.push(...v); f.push(w); } };
  quad([.55, .02, 0], [.05, .05, .05], [-.5, 0, 0], [.05, -.05, -.02], [0, 0, 0, 0]); quad([.95, .10, 0], [.52, .05, .015], [.5, -.02, 0], [.94, .08, 0], [0, 0, 0, 0]);
  for (const s of [-1, 1]) { quad([.18, .02, 0], [.12, .02, .5 * s], [-.22, .02, .46 * s], [-.20, .02, 0], [0, 1, 1, 0]); quad([.12, .02, .5 * s], [-.16, .02, 1.05 * s], [-.28, .02, .95 * s], [-.22, .02, .46 * s], [1, 2.4, 2.4, 1]); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aFlap', new T.BufferAttribute(new Float32Array(f), 1));
  g.setAttribute('aSeat', new T.InstancedBufferAttribute(new Float32Array([0, 0, 0, 0, -1.9, .5, 1.1, 1.3, -2.4, -.35, -1.2, 2.1]), 4)); g.instanceCount = 3;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: U, side: T.DoubleSide,
    vertexShader: `${COMMON}${VERT_WORLD} attribute float aFlap; attribute vec4 aSeat; varying float vF;
      void main(){ float t=mod(uTime*1.15,74.)-16.; float beat=sin(uTime*4.6+aSeat.w*2.); float glide=smoothstep(-.2,.5,sin(uTime*.5+aSeat.w));
        vec3 q=position; q.y+=aFlap*(beat*.30*glide+.10); q*=.62; q.z=q.z*.9+q.y*.2;
        vec3 w=vec3(-26.+t,3.6+.9*sin(t*.09+1.)+aSeat.y*1.1+.12*beat,-34.+aSeat.z)+vec3(aSeat.x*1.2,0.,0.)+q; vF=.8+.2*beat; gl_Position=toScreen(w); }`,
    fragmentShader: `${COMMON} varying float vF; void main(){ gl_FragColor=vec4(mix(vec3(1.02,.90,.84),vec3(.16,.19,.28),uEvening)*vF,1.); }`
  }));
  m.frustumCulled = false; return m;
}

const SPRITE = 'vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard;';
export function createMotes(count) {
  const R = seeded(5), a = new Float32Array(count * 4); for (let i = 0; i < a.length; i++) a[i] = R();
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('aSeed', new T.BufferAttribute(a, 4));
  const m = new T.Points(g, new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `${COMMON}${AQUA} attribute vec4 aSeed; varying vec3 vC;
      void main(){ vec3 box=vec3(9.,2.3,9.); vec3 drift=vec3(.05,.012,.03)*uTime+.06*vec3(sin(uTime*.3+aSeed.w*40.),sin(uTime*.4+aSeed.x*30.),cos(uTime*.27+aSeed.y*50.));
        vec3 p=aSeed.xyz*box+drift; vec3 o=vec3(uCam.x,-1.15,uCam.z); p=mod(p-o+box*.5,box)-box*.5+o; float d=length(p-uCam);
        vec3 net=caustic(p,2.); float lit_=shade(toSurface(p),1.);
        vC=vec3(1.1,1.0,.62)*(.05+.40*net*net)*lit_*exp(-uExt*(d-p.y))*smoothstep(.12,.6,d)*step(p.y,-.02)*(.35+.65*aSeed.w)*mix(1.,.2,uEvening);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_PointSize=clamp(uRes.y*.0052*(.5+aSeed.w*1.4)/max(d,.25),1.,uRes.y*.022); vC*=clamp(d*1.2,.25,1.); }`,
    fragmentShader: `precision highp float; varying vec3 vC; void main(){ ${SPRITE} gl_FragColor=vec4(vC*pow(1.-r,1.6),1.); }`
  }));
  m.frustumCulled = false; return m;
}
export function createFireflies(count) {
  const R = seeded(9), a = new Float32Array(count * 4); for (let i = 0; i < a.length; i++) a[i] = R();
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('aSeed', new T.BufferAttribute(a, 4));
  const m = new T.Points(g, new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `${COMMON}${VERT_WORLD} attribute vec4 aSeed; varying vec3 vC;
      void main(){ float t=uTime*(.12+.1*aSeed.w); float side=step(.5,fract(aSeed.x*7.))*2.-1.;
        vec3 p=vec3(side*(1.6+3.6*aSeed.x)+.7*sin(t*2.+aSeed.y*30.),.18+1.0*aSeed.y*aSeed.y+.16*sin(t*3.+aSeed.x*50.),4.4-9.*aSeed.z+.7*cos(t*1.7+aSeed.w*20.));
        float d=length(p-uCam); float blink=pow(.5+.5*sin(uTime*(.9+aSeed.w)+aSeed.x*60.),3.);
        vC=vec3(2.6,1.65,.42)*blink*smoothstep(.15,.9,uEvening)*smoothstep(.5,1.4,d); gl_Position=toScreen(p); gl_PointSize=clamp(uRes.y*.030/d,2.,uRes.y*.05); }`,
    fragmentShader: `precision highp float; varying vec3 vC; void main(){ ${SPRITE} gl_FragColor=vec4(vC*(exp(-r*9.)*1.6+exp(-r*2.6)*.14)*(1.-r),1.); }`
  }));
  m.frustumCulled = false; return m;
}

// A shoal of small silver fish that turns together, flashing when it banks.
export function createShoal(count) {
  const g = new T.InstancedBufferGeometry(), p = [], n = [], idx = [], L = 10, A = 8;
  for (let i = 0; i <= L; i++) for (let j = 0; j <= A; j++) { const u = i / L, f = j / A * 6.283, tail = Math.max(0, (u - .82) / .18), h = (.15 * Math.sin(Math.min(1, u * 1.12) ** .7 * Math.PI) + .008) * (1 - tail) + tail * .13, w = .06 * Math.sin(Math.min(1, u * 1.1) ** .7 * Math.PI) * (1 - tail) + .004; p.push(.5 - u, Math.cos(f) * h, Math.sin(f) * w); const l = Math.hypot(Math.cos(f) * w, Math.sin(f) * h) || 1; n.push(0, Math.cos(f) * w / l, Math.sin(f) * h / l); }
  for (let i = 0; i < L; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); g.setIndex(idx);
  const R = seeded(31), a = new Float32Array(count * 4); for (let i = 0; i < a.length; i++) a[i] = R(); g.setAttribute('aSeed', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = count;
  const centre = { value: new T.Vector3(0, -1.2, -5) };
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uCentre: centre }, side: T.DoubleSide,
    vertexShader: `${COMMON}${VERT_WORLD} attribute vec4 aSeed; uniform vec3 uCentre; varying vec3 vWorld,vNormal; varying float vX,vK;
      vec3 way(float t){ return vec3(2.3*sin(t),.22*sin(t*1.7+1.),1.5*sin(t*2.)*.8); }
      void main(){ float lane=aSeed.x*.9,t=uTime*.21-lane; vec3 o=(aSeed.yzw-.5)*vec3(1.1,.62,1.1); o+=.10*sin(uTime*vec3(.9,1.1,.8)+aSeed.xyz*40.);
        vec3 c=way(t),f=normalize(way(t+.03)-c); vec3 s=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,s); float size=.13+.07*aSeed.w; vec3 q=position; q.z+=.10*(.5-q.x)*(.5-q.x)*sin(uTime*13.+aSeed.x*60.+q.x*5.);
        vWorld=uCentre+c+o+(f*q.x+u*q.y-s*q.z)*size; vNormal=normalize(u*normal.y-s*normal.z); vX=position.x; vK=position.y; gl_Position=toScreen(vWorld); }`,
    fragmentShader: `${COMMON}${AQUA} varying vec3 vWorld,vNormal; varying float vX,vK;
      void main(){ vec3 n=normalize(vNormal); vec3 c=mix(vec3(.62,.60,.48),vec3(.16,.20,.13),smoothstep(-.02,.09,vK)); c=mix(c,vec3(.75,.58,.24),smoothstep(.035,.0,abs(vK-.02))*.6); c*=step(.02,length(vec2(vX-.40,vK-.02))*1.);
        vec3 col=lit(c,n,vWorld,.4,40.,2.4,1.); gl_FragColor=vec4(throughWater(col,vWorld),1.); }`
  }));
  m.frustumCulled = false; return { mesh: m, centre };
}

export function createBubbles() {
  const N = 48, g = new T.BufferGeometry(), pos = new Float32Array(N * 4).fill(0); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); const at = new T.BufferAttribute(pos, 4); g.setAttribute('aAt', at);
  const live = Array.from({ length: N }, () => ({ life: 0 })); let next = 0;
  const m = new T.Points(g, new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `${COMMON} attribute vec4 aAt; varying float vA; void main(){ vA=step(.0001,aAt.w); float d=length(aAt.xyz-uCam); gl_Position=projectionMatrix*viewMatrix*vec4(aAt.xyz,1.); gl_PointSize=min(uRes.y*aAt.w*2.2/max(d,.2),uRes.y*.05)*vA; }`,
    fragmentShader: `${COMMON} varying float vA; void main(){ if(vA<.5) discard; ${SPRITE} float rim=smoothstep(.45,.95,r)*(1.-smoothstep(.95,1.,r)); float dot_=exp(-dot(q-vec2(-.35,-.4),q-vec2(-.35,-.4))*22.); gl_FragColor=vec4(vec3(.60,.95,.82)*(rim*.8)+vec3(2.2,1.9,1.4)*dot_,clamp(rim*.55+dot_+.04,0.,1.)); }`
  }));
  m.frustumCulled = false;
  return {
    mesh: m,
    blow(x, y, z, n = 5, spread = .06) { for (let i = 0; i < n; i++) { live[next++ % N] = { x: x + (Math.random() - .5) * spread, y: y + (Math.random() - .5) * spread, z: z + (Math.random() - .5) * spread, r: .003 + Math.random() ** 2 * .009, life: 6, k: Math.random() * 9 }; } },
    rise(dt) { live.forEach((b, i) => { if (b.life > 0) { b.life -= dt; b.y += (.26 + b.r * 16) * dt; b.x += Math.sin(b.life * 7 + b.k) * .035 * dt; b.z += Math.cos(b.life * 6 + b.k) * .035 * dt; if (b.y > -.02) b.life = 0; } at.setXYZW(i, b.x || 0, b.y || -9, b.z || 0, b.life > 0 ? b.r : 0); }); at.needsUpdate = true; }
  };
}

// Leaves so close they are out of focus. Drawn once, blurred once, then they only sway.
export function createForeground() {
  const draw = (seed, paint) => { const c = document.createElement('canvas'); c.width = c.height = 512; paint(c.getContext('2d'), seeded(seed)); const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-in'; const soft = g.createRadialGradient(256, 256, 170, 256, 256, 256); soft.addColorStop(0, '#000'); soft.addColorStop(1, 'transparent'); if (seed === 8) { g.fillStyle = soft; g.fillRect(0, 0, 512, 512); } const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; };
  const leaf = (g, x, y, a, l, w, colours) => { g.save(); g.translate(x, y); g.rotate(a); const k = g.createLinearGradient(0, -w, l, w); k.addColorStop(0, colours[0]); k.addColorStop(1, colours[1]); g.fillStyle = k; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .25, -w, l * .7, -w * .8, l, 0); g.bezierCurveTo(l * .7, w * .7, l * .25, w, 0, 0); g.fill(); g.restore(); };
  const spray = draw(3, (g, R) => {
    softly(g, 11, g => {
    for (let i = 0; i < 24; i++) { const t = i / 23, x = 20 + t * 330, y = 500 - t * 300 - 40 * Math.sin(t * 3); leaf(g, x, y, -.9 + (i % 2 ? .75 : -.65) + R() * .3, 105 + R() * 60, 26 + R() * 13, R() < .3 ? ['#8f8a2c', '#d9b65a'] : ['#1d3d1c', '#5d7c2b']); } });
    g.globalCompositeOperation = 'lighter'; softly(g, 20, g => { for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(255,205,120,${.16 + R() * .2})`; g.beginPath(); g.arc(70 + R() * 300, 190 + R() * 280, 14 + R() * 20, 0, 7); g.fill(); } });
  });
  const twig = draw(8, (top, R) => softly(top, 3.5, g => {
    g.strokeStyle = '#4a2c20'; g.lineCap = 'round';
    const arm = (x, y, a, l, w) => { let px = x, py = y; for (let i = 0; i < 9; i++) { a += (R() - .46) * .34; const nx = px + Math.cos(a) * l / 9, ny = py + Math.sin(a) * l / 9; g.lineWidth = w * (1 - i / 11); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; tips.push([px, py, 1]); if (w > 3 && i > 1 && R() < .55) arm(px, py, a + (R() < .5 ? -1 : 1) * (.5 + R() * .5), l * .42, w * .5); } };
    const tips = []; arm(30, 20, .42, 400, 9);
    for (const [x, y] of tips) for (let n = R() < .75 ? 1 + R() * 3 | 0 : 0; n > 0; n--) {
      const cx = x + (R() - .5) * 38, cy = y + (R() - .5) * 38, s = 7 + R() * 9, f = R() * 6.28;
      for (let k = 0; k < 5; k++) { const q = f + k * 1.257; g.fillStyle = ['#f8c1b8', '#f3a39c', '#ea817c', '#fbd9cf'][R() * 4 | 0]; g.beginPath(); g.ellipse(cx + Math.cos(q) * s * .62, cy + Math.sin(q) * s * .62, s * .62, s * .44, q, 0, 7); g.fill(); }
      g.fillStyle = '#c4503f'; g.beginPath(); g.arc(cx, cy, s * .20, 0, 7); g.fill(); }
  }));
  const list = [
    { map: spray, at: [-.98, .80, 1.62], size: .86, spin: 0, k: 1 },
    { map: twig, at: [-1.30, 2.10, 6.9], size: 1.05, spin: -.16, k: 1.0 }
  ];
  return list.map(({ map, at, size, spin, k }) => {
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
      uniforms: { ...U, uMap: { value: map }, uAt: { value: new T.Vector4(...at, size) }, uSpin: { value: spin }, uGain: { value: k } }, transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: `${COMMON} uniform vec4 uAt; uniform float uSpin; varying vec2 vUv; varying float vFade; void main(){ float d_=length(uAt.xyz-uCam); vFade=smoothstep(.30,.60,d_)*(uAt.y>1.5?1.:1.-smoothstep(1.7,2.7,d_)); float a=uSpin+.030*sin(uTime*.7+uAt.x*9.)+.012*sin(uTime*1.9); vec2 q=position.xy+vec2(.5,uAt.y>1.5?-.5:.5); q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; vec4 c=viewMatrix*vec4(uAt.xyz,1.); c.xy+=(q-vec2(.5,uAt.y>1.5?-.5:.5))*uAt.w; vUv=uv; gl_Position=projectionMatrix*c; }`,
      fragmentShader: `${COMMON} uniform sampler2D uMap; uniform float uGain; varying vec2 vUv; varying float vFade; void main(){ vec4 t=texture(uMap,vUv); vec3 c=t.rgb; c*=c*uGain; gl_FragColor=vec4(c*mix(vec3(1.),vec3(.24,.28,.45),uEvening),t.a*vFade); }`
    }));
    m.frustumCulled = false; m.renderOrder = 20; return m;
  });
}
