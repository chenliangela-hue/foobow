// Granite peaks that stand in the clouds, and the flat-topped pines that hold on to them.
import { thing, solid, instanced, attribute } from './light.mjs'; import { maker, curve, line, mix } from './shapes.mjs';
import { easier, thinner } from '../../../ease.mjs';
import { PEAKS, CLOUD, seeded } from '../place.mjs';
const { sin, cos, PI, hypot, max, min, abs, floor, pow } = Math;
const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = floor(x), j = floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(h2(i, j), h2(i + 1, j), f), mix(h2(i, j + 1), h2(i + 1, j + 1), f), g); };
const rough = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .17, ridge = (x, y) => { const q = 2 * noise(x, y) - 1; return 1 - Math.sqrt(q * q + .02); };
const U = 110, V = 90;
// a point on a peak: f around it, t from its foot (0) to its top (1)
function on([x, z, top, wide, seed, lean], f, t) {
  const foot = CLOUD - 16, tall = top - foot, y = t * tall, X = cos(f) * 1.6 + seed, Z = sin(f) * 1.6 + seed * .37;
  let r = wide * .5 * pow(max(1 - pow(t, 5.5), 0), .60) * (1.12 - .62 * t);
  const crack = ridge(X * 3.1 + Z * 1.3, Z * 3.3 - X + t * .5), big = rough(X * 1.25 + t * .9, Z * 1.25 - t * .7), step = noise(X * 1.7, y * .32 + Z * 1.7);
  r *= .62 + .60 * big + .16 * (step - .5) - .26 * pow(crack, 3) * min(1, t * 1.8);
  return [x + cos(f) * r + lean * y + (rough(seed, t * 3) - .5) * wide * .30 * t, foot + y - (1 - cos(0)) + (rough(X * 2.2, Z * 2.2) - .5) * wide * .22 * t, z + sin(f) * r * .86];
}
export function createPeaks() {
  const p = [], n = [], a = [], ix = [], trees = [];
  PEAKS.forEach((k, q) => { const o = p.length / 3, P = []; for (let v = 0; v <= V; v++) for (let u = 0; u <= U; u++) P.push(on(k, u / U * PI * 2, v / V)); const at = (u, v) => P[v * (U + 1) + (u + U) % U];
    for (let v = 0; v <= V; v++) for (let u = 0; u <= U; u++) { const c = P[v * (U + 1) + u], d = at(u + 1, v).map((e, i) => e - at(u - 1, v)[i]), e = at(u, min(V, v + 1)).map((g, i) => g - at(u, max(0, v - 1))[i]), N = [e[1] * d[2] - e[2] * d[1], e[2] * d[0] - e[0] * d[2], e[0] * d[1] - e[1] * d[0]], l = hypot(...N) || 1; p.push(...c); n.push(...(v === V ? [0, 1, 0] : N.map(g => g / l))); a.push(q, v / V, u / U, k[4]); }
    for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) { const c = o + v * (U + 1) + u; ix.push(c, c + 1, c + U + 2, c, c + U + 2, c + U + 1); }
    const R = seeded(900 + k[4] * 7), near = hypot(k[0], k[1]); let left = 700, want = near < 130 ? 40 : near < 240 ? 34 : 20; while (want && left--) { const f = R() * PI * 2, t = pow(R(), .55) * .97, c = on(k, f, t); if (c[1] < CLOUD + 1.5) continue; const up = on(k, f, min(1, t + .02)), out = hypot(up[0] - c[0], up[2] - c[2]) / max(.01, up[1] - c[1]); if (out < .34 * R() + .10 && t < .95) continue; trees.push([...c, (near < 130 ? 1.0 : 1.5) * (.50 + .85 * R()), R() * 6.283, .5 + R()]); want--; } });
  const rock = thing(solid({ p, n, a, i: ix }), { cast: false, vert: 'attribute vec4 aS; varying vec3 vW,vN; varying vec4 vS; vec3 place(){ vS=aS; vW=position; vN=normal; return vW; }',
    frag: `varying vec3 vW,vN; varying vec4 vS; float bump(vec3 q){ float c=1.-sq(2.*noise3(q*vec3(.85,.10,.85))-1.); return noise3(q*.55)*1.1+c*c*.9+noise3(q*vec3(2.1,.75,2.1))*.42+(uLite>.5?.08:noise3(q*4.7)*.16); }
    void main(){ if(uLite>.5&&vW.y<CLOUD-7.){ gl_FragColor=vec4(airOf(vW),1.); return; } vec3 n=normalize(vN),v=normalize(uCam-vW); float d=length(uCam-vW); vec3 q=vW+vS.w*3.; float e=.12+d*.0016,b0=bump(q); vec3 g=vec3(bump(q+vec3(e,0.,0.)),bump(q+vec3(0.,e,0.)),bump(q+vec3(0.,0.,e)))-b0; n=normalize(n-g/e*.30);
      float crack=smoothstep(.90,.995,1.-sq(2.*noise3(q*vec3(.85,.10,.85))-1.)),moss=smoothstep(.30,.72,n.y+.55*(noise3(q*.8)-.5)); vec3 c=mix(vec3(.34,.27,.235),vec3(.52,.43,.36),noise3(q*.35)); c*=.72+.5*noise3(q*vec3(3.,1.2,3.)); c=mix(c,vec3(.075,.095,.045),moss*.82); c*=1.-.55*crack;
      gl_FragColor=vec4(mistOn(lit(vW,n,v,Skin(c,.86,(1.-.5*crack)*(.55+.45*smoothstep(-.4,.6,n.y+b0*.3-.5)),.25,vec3(0.)),.01),vW),1.); }` });
  // a pine of the high rocks: a bent stem and flat pads of green, all drawn to one side
  const pine = (fine = true) => { const m = maker(), R = seeded(77); m.tube({ path: curve([[0, -.4, 0], [.05, .5, 0], [-.06, 1.1, .05], [.10, 1.7, 0], [.22, 2.1, 0]]), r: line(.085, .06, .045, .02), kind: 0, N: fine ? 10 : 5, S: fine ? 5 : 3 });
  for (let j = 0; j < 8; j++) { const y = .85 + j * .185, w = (1.10 - j * .085) * (.7 + .5 * R()), f = R() * 6.28, r = .45 * (1 - j / 10); m.pad({ at: [cos(f) * r + .16, y, sin(f) * r], size: [w * .72, .105, w * .55], kind: 1, U: fine ? 12 : 8, V: fine ? 5 : 3, seed: R() }); } return m.done(); };
  const g = instanced(pine(), trees.length); attribute(g, 'aA', 4, trees.flatMap(t => t.slice(0, 4))); attribute(g, 'aB', 2, trees.flatMap(t => t.slice(4)));
  const pines = thing(g, { cast: false, cover: true, vert: `attribute vec4 aS,aA; attribute vec2 aB; varying vec3 vW,vN,vO; varying vec4 vS; vec3 place(){ vS=aS; vec3 p=position,n=normal; if(aS.x>.5){ float r=noise(p.xz*5.+aS.w*31.+aB.x); p+=n*(r-.4)*.16; } float c=cos(aB.x),s=sin(aB.x); p.y*=.8+.4*aB.y; p.x+=.10*uWind*p.y*.2*sin(uTime*1.1+aA.x); vO=position+aB.x*7.; vW=aA.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)*aA.w; vN=normalize(vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c)); return vW; }`,
    frag: `varying vec3 vW,vN,vO; varying vec4 vS; void main(){ vec3 n=normalize(vN),v=normalize(uCam-vW); if(dot(n,v)<0.) n=-n; float a=1.; vec3 c=vec3(.12,.08,.06),thin=vec3(0.); if(vS.x>.5){ float k=noise3(vO*vec3(8.,7.,8.)),r=length(vS.yz); a=smoothstep(.10,.34,k+.55*(1.-r)); n=normalize(n+vec3(noise3(vO*6.)-.5,.55,noise3(vO*6.+9.)-.5)); c=mix(vec3(.018,.027,.017),vec3(.060,.070,.030),k); thin=vec3(.007,.008,.002); } if(a<.15) discard; gl_FragColor=vec4(mistOn(lit(vW,n,v,Skin(c,.9,.75+.25*n.y,.1,thin),.01),vW),a); }` });
  // far away, and on a weak device: every second line of the same rocks, and pines of fewer sides
  easier(rock, () => { const g = rock.geometry.clone(), few = []; PEAKS.forEach((_, q) => { const o = q * (U + 1) * (V + 1), at = (u, v) => o + v * (U + 1) + u; for (let v = 0; v < V; v += 2) for (let u = 0; u < U; u += 2) few.push(at(u, v), at(u + 2, v), at(u + 2, v + 2), at(u, v), at(u + 2, v + 2), at(u, v + 2)); }); g.setIndex(few); return g; });
  thinner(pines, () => pine(false));
  return { meshes: [rock, pines] };
}
