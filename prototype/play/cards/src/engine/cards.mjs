// The line over the lake: paper cards on wooden pegs, and small paper lanterns between them. Drawn into the lake of lamps, so that the water shows them too.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, attribute, instanced } from '../../../together/src/engine/light.mjs';
import { CARD, hang } from '../act.mjs';
const { w: W, h: H, peg: PEG } = CARD, LANTERNS = 14;
function sheet() { // the paper and its two pegs in one shape; aPart: 0 paper, 1 wood
  const g = new T.PlaneGeometry(W, H, 10, 14), pos = [...g.attributes.position.array], uv = [...g.attributes.uv.array], part = new Array(pos.length / 3).fill(0), idx = [...g.index.array]; for (let i = 1; i < pos.length; i += 3) pos[i] -= H / 2 + PEG;
  // a peg: a small block of wood, a little wider at its foot
  for (const x of [-W * .32, W * .32]) for (const [axis, sign] of [[0, -1], [0, 1], [2, -1], [2, 1]]) { const o = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const wide = v < 0 ? .016 : .012, a = axis ? u * wide : sign * wide, c = axis ? sign * .017 : u * .017; pos.push(x + a, v * .0525 - .034, c + .004); uv.push((u + 1) / 2, (v + 1) / 2); part.push(1); } idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); out.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); out.setAttribute('aPart', new T.BufferAttribute(new Float32Array(part), 1)); out.setIndex(idx); return out;
}
const VERT = `attribute float aPart; uniform vec3 uAt; uniform vec4 uHow; varying vec2 vU; varying float vPart; varying vec3 vN; // uHow: swing along the line, across it, turned by, seed
vec3 place(){ vU=uv; vPart=aPart; vec3 p=position; float down=-p.y,k=clamp(down/${(H + PEG).toFixed(3)},0.,1.),s=uHow.w*40.;
  float curl=(p.x*p.x)*.085*(.3+k)+.010*sin(p.x*5.+uTime*1.4+s)*k+.014*sin(down*4.2-uTime*1.9+s)*k*k; float f=uHow.y*(.75+.45*k); vec3 q=vec3(p.x+sin(uHow.x)*down,-cos(uHow.x)*cos(f)*down,p.z+sin(f)*down+(aPart<.5?curl:0.)); if(down<0.) q.y=p.y;
  vec3 n=normalize(vec3(-p.x*.17*(.3+k),sin(f),cos(f))); float c=cos(uHow.z),z=sin(uHow.z); mat3 m=mat3(c,0.,-z,0.,1.,0.,z,0.,c); vN=m*n; return m*q+uAt; }`;
const FRAG = `uniform sampler2D uMap; uniform vec4 uLamp; uniform float uNear,uWarm; varying vec2 vU; varying float vPart; varying vec3 vN;
void main(){ vec3 v=normalize(uCam-vW); vec3 n=normalize(vN); float side=sign(dot(n,v)); 
  vec3 paper=texture2D(uMap,side<0.?vec2(1.-vU.x,vU.y):vU).rgb; if(side<0.) paper=mix(vec3(.80,.66,.46),paper,.16); n*=side; vec3 base=vPart>.5?vec3(.34,.19,.095)*(.75+.5*noise(vec2(vU.x*3.,vU.y*26.))):paper;
  // dusk from all sides, the last light of the sky, the lanterns at both shoulders of the card, and the lamp on the water below it
  vec3 e=uAmb*2.1+uMid*.55+uAfter*.16*max(dot(n,normalize(vec3(.2,.25,-.9))),0.); float top=exp(-(1.-vU.y)*2.0),edge=exp(-vU.x*3.2)+exp(-(1.-vU.x)*3.2); e+=vec3(1.,.70,.42)*(vPart>.5?.55:.62*top*edge+.16)*(1.+.9*uWarm);
  vec3 l=uLamp.xyz-vW; float d2=dot(l,l); e+=vec3(1.,.55,.26)*uLamp.w*(max(dot(n,l)*inversesqrt(d2),0.)*.85+.35)*.17/(d2+.22); e+=vec3(1.,.93,.84)*uNear*.34; vec3 c=base*e; c=mix(c,vec3(1.,.72,.42)*.5,.10*pow(1.-abs(dot(n,v)),3.)); gl_FragColor=vec4(airy(c,vW,.9),1.); }`;
export function createCards({ places = 11 } = {}) {
  const shape = sheet(), blank = new T.DataTexture(new Uint8Array([236, 218, 186, 255]), 1, 1); blank.colorSpace = T.SRGBColorSpace; blank.needsUpdate = true;
  const papers = Array.from({ length: places }, () => { const own = { uMap: { value: blank }, uAt: { value: new T.Vector3(0, 0, -400) }, uHow: { value: new T.Vector4() }, uLamp: { value: new T.Vector4(0, 0, -400, 0) }, uNear: { value: 0 }, uWarm: { value: 0 } }, m = thing(shape, { own, vert: VERT, frag: FRAG }); m.own = own; m.renderOrder = 2.5; return m; });
  // the string: a thin round thread whose places are worked out from the line itself
  const N = 120, rope = (() => { const p = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j < 5; j++) p.push(i / N, Math.cos(j / 5 * 6.283) * .0065, Math.sin(j / 5 * 6.283) * .0065); for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const a = i * 5 + j, b = i * 5 + (j + 1) % 5; I.push(a, b, a + 5, b, b + 5, a + 5); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(I);
    const own = { uA: { value: new T.Vector3() }, uB: { value: new T.Vector3() } }, m = thing(g, { own, vert: `uniform vec3 uA,uB; vec3 place(){ float s=-3.+position.x*21.; return uA+uB*s+vec3(0.,.009*s*s+position.y-.0035*sin(s*6.283*.5)*sin(s*3.14159),position.z); }`, frag: `void main(){ vec3 c=vec3(.42,.20,.12)*(uAmb*2.2+vec3(1.,.6,.3)*.30); gl_FragColor=vec4(airy(c,vW,.9),1.); }` }); m.own = own; m.renderOrder = 2.4; return m; })();
  // the lanterns between the cards: a round of paper with six ribs, a dark cap, and a light in it
  const ball = instanced(new T.SphereGeometry(1, 14, 10), LANTERNS), spots = attribute(ball, 'aAt', 4, new Float32Array(LANTERNS * 4)); spots.setUsage(35048);
  const lanterns = thing(ball, { vert: `attribute vec4 aAt; varying vec3 vQ; varying float vS; vec3 place(){ vQ=position; vS=aAt.w; float sw=.10*sin(uTime*.9+aAt.w*40.); vec3 p=position*vec3(.066,.074,.066); p.x+=(p.y-.09)*sw; return p+aAt.xyz-vec3(0.,.105,0.); }`, frag: `uniform float uWarm; varying vec3 vQ; varying float vS; void main(){ float y=vQ.y,cap=smoothstep(.86,.90,abs(y)),rib=.86+.14*smoothstep(0.,.10,abs(sin(y*11.))); vec3 v=normalize(uCam-vW); float f=max(dot(normalize(vQ),uFlip>.5?-v:v),0.); vec3 c=mix(vec3(1.,.40,.13),vec3(1.,.70,.36),pow(f,1.6))*(1.15+.9*f)*rib*(.94+.06*sin(uTime*3.+vS*50.))*(1.+.7*uWarm); c=mix(c,vec3(.10,.045,.03),cap); gl_FragColor=vec4(airy(c,vW,.7),1.); }`, own: { uWarm: { value: 0 } } }); lanterns.renderOrder = 2.6;
  const meshes = [rope, lanterns, ...papers];
  // shown: from the act; faces: id -> texture; hand: { ...act.mine, face }
  function put(act, faces, hand) {
    const tall = act.tall, a = hang(0, tall), b = hang(1, tall), dx = b.x - a.x, dz = b.z - a.z; rope.own.uA.value.set(a.x, a.y, a.z); rope.own.uB.value.set(dx, 0, dz);
    const f = act.at - Math.floor(act.at); for (let i = 0; i < LANTERNS; i++) { const p = hang(i - 1.5 - f + 0, tall); spots.array.set([p.x, p.y, p.z, ((i + Math.floor(act.at)) * .37) % 1], i * 4); } spots.needsUpdate = true; lanterns.material.uniforms.uWarm.value = act.warm;
    const list = act.shown.slice(0, places - 1).map(c => ({ ...c, face: faces(c.card), lamp: c.lamp })); if (hand) list.push(hand);
    papers.forEach((m, i) => { const c = list[i], o = m.own; m.visible = !!c && c.here > .01; if (!m.visible) return; o.uMap.value = c.face ?? blank; o.uAt.value.set(c.x, c.y, c.z); o.uHow.value.set(c.a, c.f, c.turn, c.seed); o.uNear.value = c.near ?? Math.max(0, 1 - Math.abs(c.s)) * (1 - .6 * act.back); o.uWarm.value = act.warm; if (c.lamp) o.uLamp.value.set(c.lamp.x, .10, c.lamp.z, c.heat); else o.uLamp.value.set(0, 0, -400, 0); });
  }
  return { meshes, put, blank };
}
