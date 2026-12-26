// The lake floor: a baked pebble ground, instanced river stones, mossy boulders and ribbon grass.
import * as T from '../../vendor/three.js';
import { U, COMMON, NOISE, GRAIN, AQUA, VISTA, VERT_WORLD, CLIP, WORLD } from './glsl.mjs';
import { pass, once } from './forge.mjs';
import { LOOP } from '../camera-path.mjs';
import { pick } from './crowd.mjs';

export function seeded(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const fromLoop = (x, z) => Math.abs(Math.hypot(x - LOOP, z - .6) - LOOP);

export function bedHeight(x, z) {
  const roll = .16 * Math.sin(x * .55 + 1.3) * Math.cos(z * .47) + .09 * Math.sin(x * 1.3 + z * .9);
  const deep = smooth(-2, -7, z) + smooth(3, 8, x) * (1 - smooth(-2, -7, z));
  const banks = smooth(1.8, 6.5, fromLoop(x, z)) * smooth(4, 9, Math.hypot(x, z)) * 1.15;
  return -1.42 - .95 * deep + roll + banks + smooth(3.5, 11, z) * smooth(6, 1, Math.abs(x)) * .8;
}

function bakeGround(renderer) {
  const N = 1024, o = { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 };
  const stones = `${NOISE}
    vec2 wrap2(vec2 c,float n){ return mod(c,n); }
    // river pebbles, each its own flattened dome: height, id, how close to its rim
    vec3 layer(vec2 uv,float n,float fill,float seed){
      vec2 g=uv*n,i=floor(g),f=fract(g); vec3 best=vec3(0.);
      for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),c=wrap2(i+o,n); vec2 h=hash2(c+seed); if(hash1(c+seed*5.3)>fill) continue;
        vec2 r=o+.22+.56*h-f; float a=hash1(c+seed*3.1)*6.28; vec2 q=vec2(r.x*cos(a)+r.y*sin(a),(-r.x*sin(a)+r.y*cos(a))*(1.10+.55*h.x));
        float R=.40+.22*hash1(c+seed*9.7), ang=atan(q.y,q.x); R*=1.+.07*sin(ang*2.+h.x*9.)+.05*sin(ang*3.+h.y*20.);
        float d=length(q)/R; if(d>=1.) continue; float top=(.55+.45*h.y)*pow(1.-pow(d,2.6),.55); if(top>best.x) best=vec3(top,hash1(c+seed*7.7),d); }
      return best;
    }
    vec4 ground(vec2 uv){
      float h=.05+.05*noise(uv*80.); vec3 c=mix(vec3(.105,.095,.070),vec3(.20,.175,.12),noise(uv*110.));
      vec3 s=layer(uv,62.,.95,3.); if(s.x*.17>h){ h=s.x*.17; c=mix(vec3(.15,.14,.11),vec3(.40,.35,.25),fract(s.y*7.3)); }
      s=layer(uv+.013,41.,.9,37.); if(s.x*.25>h){ h=s.x*.25; c=mix(vec3(.17,.16,.13),vec3(.36,.32,.24),fract(s.y*5.1)); }
      s=layer(uv,24.,.82,11.); if(s.x*.42>h){ h=s.x*.42; float k=fract(s.y*13.7); c=k<.3?vec3(.19,.21,.20):k<.55?vec3(.38,.31,.21):k<.8?vec3(.28,.26,.22):vec3(.50,.45,.36); c*=.82+.32*fract(s.y*31.); }
      s=layer(uv,11.,.50,23.); if(s.x*.80>h){ h=s.x*.80; float k=fract(s.y*17.1); c=k<.34?vec3(.21,.23,.22):k<.6?vec3(.35,.29,.21):k<.85?vec3(.27,.26,.23):vec3(.44,.40,.33); c*=.88+.26*noise(uv*190.+s.y*40.); c*=1.-.22*smoothstep(.55,.62,noise(uv*mat2(1.,.6,-.6,1.)*70.+s.y*90.)); }
      c*=.86+.28*noise(uv*260.); c=mix(c,vec3(.10,.115,.050),smoothstep(.52,.80,noise(uv*8.+4.))*.45);
      return vec4(c,min(h,1.));
    }`;
  const colour = new T.WebGLRenderTarget(N, N, o), relief = new T.WebGLRenderTarget(N, N, o);
  const raw = new T.WebGLRenderTarget(N, N, { depthBuffer: false, type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }), uRaw = { value: raw.texture };
  const lay = pass(`precision highp float; varying vec2 vUv; ${stones} void main(){ gl_FragColor=ground(vUv); }`, {});
  const paint = pass('precision highp float; varying vec2 vUv; uniform sampler2D uRaw; void main(){ vec4 g=texture(uRaw,vUv); float cavity=smoothstep(.03,.40,g.a); gl_FragColor=vec4(pow(g.rgb*(.22+.85*cavity),vec3(1./2.2)),g.a); }', { uRaw });
  const carve = pass(`precision highp float; varying vec2 vUv; uniform sampler2D uRaw; float h(vec2 o){ return texture(uRaw,vUv+o/${N}.).a; }
    void main(){ gl_FragColor=vec4(clamp(vec2(h(vec2(1.,0.))-h(vec2(-1.,0.)),h(vec2(0.,1.))-h(vec2(0.,-1.)))*1.5+.5,0.,1.),0.,1.); }`, { uRaw });
  once(() => { lay.run(renderer, raw); paint.run(renderer, colour); carve.run(renderer, relief); raw.dispose(); });
  return { colour: colour.texture, relief: relief.texture };
}

const GROUND_FRAG = /* glsl */`${COMMON}${GRAIN}${AQUA}
varying vec3 vWorld,vNormal; uniform sampler2D uColour,uRelief;
void main(){
  ${CLIP}
  vec2 uv=vWorld.xz/3.4, uv2=mat2(.8,.6,-.6,.8)*vWorld.xz/5.3+.37;
  float m=smoothstep(.42,.58,noise(vWorld.xz*.7));
  vec3 c=mix(texture(uColour,uv).rgb,texture(uColour,uv2).rgb,m); c*=c;
  vec2 g=mix(texture(uRelief,uv).xy,mat2(.8,-.6,.6,.8)*(texture(uRelief,uv2).xy-.5)+.5,m)*2.-1.;
  vec3 n=normalize(normalize(vNormal)+vec3(-g.x,0.,-g.y)*1.15);
  vec2 sp=vWorld.xz*.42+3.; float sand=smoothstep(.55,.8,uLite>.5?noise(sp)*.55+noise(sp*2.1+7.3)*.30+.07:fbm(sp)); c=mix(c,vec3(.30,.255,.165)*(.8+.4*noise(vWorld.xz*40.)),sand*.45);
  vec3 col=lit(c*.98,n,vWorld,.18,18.,.10,koiShadow(vWorld));
  gl_FragColor=vec4(throughWater(col,vWorld),1.);
}`;

const STONE_VERT = /* glsl */`${COMMON}${VERT_WORLD}
attribute vec4 aStone; varying vec3 vWorld,vNormal,vLocal; varying vec4 vStone;
void main(){ vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vWorld=w.xyz; vLocal=position; vStone=aStone;
  vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vNormal=normalize(mat3(instanceMatrix)*(normal/(s*s))); gl_Position=toScreen(vWorld); }`;
const STONE_FRAG = /* glsl */`${COMMON}${GRAIN}${VISTA}${AQUA}
varying vec3 vWorld,vNormal,vLocal; varying vec4 vStone;   // seed, moss, bed height, size
float rock(vec3 p){ float h=noise3(p*3.1)*.5+noise3(p*8.3)*.28+noise3(p*21.)*.15; return uLite>.5?h+.045:h+noise3(p*47.)*.09; }
void main(){
  ${CLIP}
  vec3 q=vWorld*mix(2.6,1.15,smoothstep(.3,1.2,vStone.w))+vStone.x*31.; vec3 n=normalize(vNormal);
  float h=rock(q),e=.035; vec3 g=vec3(rock(q+vec3(e,0,0)),rock(q+vec3(0,e,0)),rock(q+vec3(0,0,e)))-h;
  vec3 m=normalize(n-(g-n*dot(g,n))/e*.13);
  float k=fract(vStone.x*7.13);
  vec3 c=k<.35?vec3(.27,.28,.25):k<.65?vec3(.37,.32,.24):vec3(.31,.30,.27);
  c*=.55+.85*h; c=mix(c,c*.45,smoothstep(.60,.72,noise3(q*1.7+9.))*.5); c+=.10*step(.80,noise3(q*42.))*vec3(1.,.95,.8);
  float fuzz=noise3(q*38.)*.65+noise3(q*83.)*.35;
  float moss=smoothstep(.36,.62,n.y*.55+noise3(q*1.3)*.62-.06+(vStone.y-.5)*.7)*smoothstep(.0,.35,vStone.y);
  vec3 green=mix(vec3(.026,.038,.012),vec3(.150,.165,.042),fuzz*fuzz*1.2);
  c=mix(c,green,moss); m=normalize(mix(m,normalize(n+(vec3(noise3(q*52.),noise3(q*52.+7.),noise3(q*52.+13.))-.5)*1.7),moss*.75));
  float sit=smoothstep(-.02,.22+.10*vStone.w,vWorld.y-vStone.z); c*=.28+.72*sit;
  vec3 col;
  if(vWorld.y>0.&&uMode<.5){                                 // dry crown of a boulder, wet at the waterline
    float wet=smoothstep(.14,.0,vWorld.y); c*=mix(1.,.45,wet); vec3 v=normalize(uCam-vWorld);
    float s=clamp((dot(m,normalize(uSunDir+vec3(0.,.35,.15)))+.25)/1.25,0.,1.);
    col=c*(uSun*.42*s*(1.-.85*uEvening)+vec3(.34,.27,.29)*(m.y*.5+.6)*mix(1.,.35,uEvening));
    vec3 r=reflect(-v,m); r.y=abs(r.y); col+=vistaAt(vWorld,r,5.)*(.03+.5*pow(clamp(1.-dot(m,v),0.,1.),4.))*mix(.25,1.,wet);
  } else col=lit(c,m,vWorld,.20,24.,.16,koiShadow(vWorld));
  gl_FragColor=vec4(throughWater(col,vWorld),1.);
}`;
function stoneGeometry(detail, seed, flat) {
  const g = new T.IcosahedronGeometry(1, detail), p = g.attributes.position, R = seeded(seed), k = Array.from({ length: 7 }, () => [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1, R() * 6.28, .5 + R() * 1.6]);
  const cuts = Array.from({ length: 5 }, () => { const v = new T.Vector3(R() * 2 - 1, R() * 1.4 - .5, R() * 2 - 1).normalize(); return [v, .70 + R() * .22]; });
  const v = new T.Vector3();
  const shape = (x, y, z) => {
    v.set(x, y, z).normalize(); let r = 1;
    for (const [a, b, c, f, q] of k) r += .055 * Math.sin((v.x * a + v.y * b + v.z * c) * 3.2 * q + f);
    for (const [d, off] of cuts) { const t = v.dot(d) * r; if (t > off) r -= (t - off) * .62; }
    return [v.x * r, v.y * r * flat, v.z * r];
  };
  const n = g.attributes.normal, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), t = new T.Vector3(), s = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); c.set(x, y, z).normalize();
    (Math.abs(c.y) < .9 ? t.set(0, 1, 0) : t.set(1, 0, 0)).cross(c).normalize(); s.crossVectors(c, t); const e = .02;
    const o = shape(x, y, z), A = shape(c.x + t.x * e, c.y + t.y * e, c.z + t.z * e), B = shape(c.x + s.x * e, c.y + s.y * e, c.z + s.z * e);
    a.set(A[0] - o[0], A[1] - o[1], A[2] - o[2]); b.set(B[0] - o[0], B[1] - o[1], B[2] - o[2]); a.cross(b).normalize(); if (a.dot(c) < 0) a.negate();
    p.setXYZ(i, ...o); n.setXYZ(i, a.x, a.y, a.z);
  }
  return g;
}

// Boulders that compose the frames. x, z, size, height factor, moss, turn, sink
const BOULDERS = [
  [-2.35, .95, .74, .98, .85, .4, .50], [-1.75, 1.75, .40, .8, .5, 1.9, .5], [-3.4, -.3, .85, .8, .9, 2.2, .45],
  [-2.6, -4.3, .80, .66, .9, .9, .62], [2.9, -3.2, .8, .7, .7, 3.1, .35], [2.4, -5.8, .7, .8, .9, 5.1, .4],
  [-2.9, -7.4, 1.35, .9, 1, 1.2, .45], [4.4, -7.4, 1.4, .9, 1, 4.2, .45], [-1.6, -11.6, 1.7, .9, .9, 2.8, .5], [6.6, -8.4, 1.3, 1.0, 1, .3, .35],
  [5.6, -14.6, 1.9, 1.1, 1, 3.9, .4], [10.4, -9.4, 1.4, .9, 1, 1.6, .3], [13.8, -15.6, 2.1, 1, 1, 5.2, .4], [17.6, -9.2, 1.5, 1.1, 1, 2.0, .35],
  [22.4, -11.4, 1.9, 1, 1, .8, .4], [21.6, -4.2, 1.4, .9, 1, 3.3, .3], [28.6, -2.8, 2, 1.1, 1, 4.6, .4], [23.2, 4.2, 1.5, 1, 1, 1.1, .35],
  [27.2, 8.6, 1.9, 1, 1, 2.4, .4], [18.4, 9.6, 1.4, 1, 1, 5.5, .3], [15.4, 16.4, 2, 1.1, 1, .5, .4], [8.8, 9.4, 1.5, 1, 1, 3.6, .3], [5.0, 14.6, 1.8, 1, 1, 4.9, .4], [3.6, 5.4, 1.3, .9, .9, 2.9, .3]
];
const BLADE_VERT = /* glsl */`${COMMON}${GRAIN}${VERT_WORLD}
attribute vec4 aRoot,aBlade; varying vec3 vWorld,vNormal; varying vec2 vUv; varying float vSeed;   // root xyz + turn · height, width, lean, seed
void main(){
  float t=uv.y,k=aBlade.w; vec3 p=aRoot.xyz; float h=aBlade.x;
  vec2 dir=vec2(cos(aRoot.w),sin(aRoot.w));
  float sway=sin(uTime*(.7+k*.5)+k*20.+aRoot.x*1.3+t*2.4)*.5+sin(uTime*.43+aRoot.z)*.5;
  float under=step(0.,.0-(p.y+h*t));
  float bend=aBlade.z*t*t+sway*.10*h*t*t*mix(.35,1.,under);
  p.xz+=dir*bend*h; p.y+=h*(t-.36*aBlade.z*aBlade.z*t*t*t);
  float w=aBlade.y*sin(min(t*3.2+.35,1.5708))*(1.-pow(t,3.)); float tw=sin(t*2.6+k*9.)*.5;
  vec2 side=vec2(-dir.y,dir.x); side=side*cos(tw)+dir*sin(tw);
  p.xz+=side*(uv.x-.5)*w; vUv=uv; vWorld=p; vSeed=k;
  vNormal=normalize(vec3(dir.x*.5+side.x*(uv.x-.5)*1.4,.55,dir.y*.5+side.y*(uv.x-.5)*1.4)); gl_Position=toScreen(p);
}`;
const BLADE_FRAG = /* glsl */`${COMMON}${GRAIN}${VISTA}${AQUA}
varying vec3 vWorld,vNormal; varying vec2 vUv; varying float vSeed;
void main(){
  ${CLIP}
  float rib=1.-smoothstep(0.,.09,abs(vUv.x-.5)); float line=.9+.1*sin(vUv.x*42.);
  vec3 c=mix(vec3(.030,.060,.018),vec3(.165,.205,.045),vUv.y*.8+.2*vSeed)*line; c=mix(c,vec3(.42,.36,.10),smoothstep(.85,1.,vUv.y)*.7); c+=rib*vec3(.05,.06,.015);
  vec3 n=normalize(vNormal),v=normalize(uCam-vWorld); if(dot(n,v)<0.) n=-n; vec3 col;
  if(vWorld.y>0.&&uMode<.5){ float back=pow(max(dot(-v,uSunDir),0.),2.); col=c*(uSun*(.22+.75*back)*(1.-.85*uEvening)+vec3(.38,.33,.34)*mix(1.,.35,uEvening)); vec3 r=reflect(-v,n); r.y=abs(r.y); col+=vistaAt(vWorld,r,5.)*.05; }
  else { col=lit(c*1.15,n,vWorld,.9,20.,.12,1.); col+=c*uSun*.30*caustic(vWorld,.6)*exp(-uExt*max(-vWorld.y,0.))*mix(1.,.2,uEvening); }
  gl_FragColor=vec4(throughWater(col,vWorld),1.);
}`;

export function createBed(renderer) {
  const group = new T.Object3D(), baked = bakeGround(renderer), R = seeded(20261222);
  const M = 96, span = WORLD.half * 2, g = new T.PlaneGeometry(span, span, M, M); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + WORLD.x, z = p.getZ(i) + WORLD.z, e = .12, h = bedHeight(x, z);
    const nx = (bedHeight(x - e, z) - bedHeight(x + e, z)) / (2 * e), nz = (bedHeight(x, z - e) - bedHeight(x, z + e)) / (2 * e), l = Math.hypot(nx, 1, nz);
    p.setXYZ(i, x, h, z); n.setXYZ(i, nx / l, 1 / l, nz / l);
  }
  const ground = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uColour: { value: baked.colour }, uRelief: { value: baked.relief } },
    vertexShader: `${COMMON}${VERT_WORLD} varying vec3 vWorld,vNormal; void main(){ vWorld=position; vNormal=normal; gl_Position=toScreen(position); }`, fragmentShader: GROUND_FRAG
  }));
  group.add(ground);

  const material = new T.ShaderMaterial({ uniforms: U, vertexShader: STONE_VERT, fragmentShader: STONE_FRAG });
  const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), tilt = new T.Vector3();
  // Each kind of stone has a fine and a light mesh. Every frame the visible ones are dealt out, closest first.
  const kinds = [];
  function stones(fine, light, list) {
    const at = new Float32Array(list.length * 16), extra = new Float32Array(list.length * 4), items = [];
    list.forEach((s, i) => {
      q.setFromAxisAngle(up, s.turn); tilt.set(Math.sin(s.turn * 3) * .22, 0, Math.cos(s.turn * 5) * .22);
      q.multiply(new T.Quaternion(tilt.x, 0, tilt.z, 1).normalize());
      const bed = bedHeight(s.x, s.z);
      const reach = s.size * s.tall * 1.12, y = Math.min(bed + s.size * s.tall * (.62 - s.sink), -.16 - reach);   // everything stays under
      m4.compose(new T.Vector3(s.x, y, s.z), q, new T.Vector3(s.size, s.size * s.tall, s.size * s.deep)); m4.toArray(at, i * 16); items.push({ x: s.x, y, z: s.z, r: s.size * 1.35 });
      extra.set([s.seed, s.moss, bed, s.size], i * 4);
    });
    const [near, far] = [fine, light].map((geometry, i) => { const mesh = new T.InstancedMesh(geometry, material, list.length); geometry.setAttribute('aStone', new T.InstancedBufferAttribute(new Float32Array(list.length * 4), 4)); mesh.frustumCulled = false; mesh.renderOrder = i - 4; group.add(mesh); return mesh; });
    kinds.push({ near, far, at, extra, items, out: { near: [], far: [] } });
  }
  function deal(eye, planes) {
    for (const k of kinds) { pick(k.items, eye, planes, k.out);
      for (const which of ['near', 'far']) { const mesh = k[which], ids = k.out[which], stone = mesh.geometry.attributes.aStone; mesh.count = ids.length; mesh.visible = ids.length > 0;
        ids.forEach((id, i) => { mesh.instanceMatrix.array.set(k.at.subarray(id * 16, id * 16 + 16), i * 16); stone.array.set(k.extra.subarray(id * 4, id * 4 + 4), i * 4); }); mesh.instanceMatrix.needsUpdate = stone.needsUpdate = true; } }
  }
  const big = [[], [], []], small = [[], [], []];
  BOULDERS.forEach(([x, z, size, tall, moss, turn, sink], i) => big[i % 3].push({ x, z, size, tall, moss, turn, sink, deep: .8 + .3 * R(), seed: R() }));
  for (let i = 0; i < 760; i++) {
    const nearby = i < 240, a = R() * Math.PI * 2;
    let x, z;
    if (nearby) { x = (R() - .5) * 8; z = 3 - R() * 11; }
    else { const r = LOOP + (R() - .5) * 11; x = LOOP + Math.cos(a) * r; z = .6 + Math.sin(a) * r; }
    const size = .07 + .34 * R() ** 2.4;
    if (size > .28 && !nearby && fromLoop(x, z) < .5) continue;
    if (nearby && Math.abs(x) < 1.5 && z > -2.2 && size > .15) continue;
    small[i % 3].push({ x, z, size, tall: .7 + .4 * R(), moss: size > .13 ? R() * .9 : 0, turn: R() * 6.28, sink: .25 + .3 * R(), deep: .7 + .5 * R(), seed: R() });
  }
  big.forEach((l, i) => stones(stoneGeometry(13, 40 + i, 1), stoneGeometry(6, 40 + i, 1), l));
  small.forEach((l, i) => stones(stoneGeometry(5, 7 + i, .68), stoneGeometry(1, 7 + i, .68), l));

  // ribbon grass below, a few reeds that reach the air
  const strip = new T.PlaneGeometry(1, 1, 1, 9); strip.translate(0, .5, 0);
  const roots = [], shape = [];
  const tuft = (x, z, count, tall, spread) => { for (let i = 0; i < count; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * spread, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, y = bedHeight(X, Z) - .03; const h = Math.min(tall * (.45 + .75 * R()), -y * .94); roots.push(X, y, Z, R() * 6.28); shape.push(h, .018 + .022 * R(), .25 + .75 * R(), R()); } };
  [[-2.9, .3, 22, .7, .5], [2.7, -2.7, 26, .9, .6], [-2.0, -4.4, 24, 1, .7], [1.9, -5.9, 26, 1.1, .7], [-2.6, -6.4, 30, 1.4, .8], [3.2, -7.2, 34, 1.5, .9]].forEach(a => tuft(...a));
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28 + R() * .1, r = LOOP + (R() < .5 ? -1 : 1) * (1.5 + R() * 3.4); tuft(LOOP + Math.cos(a) * r, .6 + Math.sin(a) * r, 16 + R() * 18, 1.1 + R() * .9, .45 + R() * .5); }
  const reeds = (x, z, count, spread) => { for (let i = 0; i < count; i++) { const X = x + (R() - .5) * spread, Z = z + (R() - .5) * spread, y = bedHeight(X, Z); roots.push(X, y, Z, -2.6 + (R() - .5) * 1.6); shape.push(-y + .35 + R() * .75, .022 + .016 * R(), .30 + .40 * R(), R()); } };
  const underwater = roots.length / 4;
  reeds(2.75, .15, 13, .55); reeds(3.3, -.7, 9, .6); reeds(-3.9, 3.6, 12, .7); reeds(4.5, 3.4, 14, .8);
  const leafy = new T.ShaderMaterial({ uniforms: U, vertexShader: BLADE_VERT, fragmentShader: BLADE_FRAG, side: T.DoubleSide });
  const blades = (from, to) => {
    const g = new T.InstancedBufferGeometry(); g.index = strip.index; for (const n of ['position', 'uv', 'normal']) g.setAttribute(n, strip.attributes[n]);
    g.setAttribute('aRoot', new T.InstancedBufferAttribute(new Float32Array(roots.slice(from * 4, to * 4)), 4)); g.setAttribute('aBlade', new T.InstancedBufferAttribute(new Float32Array(shape.slice(from * 4, to * 4)), 4)); g.instanceCount = to - from;
    const mesh = new T.Mesh(g, leafy); mesh.frustumCulled = false; mesh.renderOrder = -2; group.add(mesh); return mesh;
  };
  blades(0, underwater); const tall = blades(underwater, roots.length / 4); ground.renderOrder = 1;   // hidden by all that stands on it
  return { group, deal, both: [tall] };
}
