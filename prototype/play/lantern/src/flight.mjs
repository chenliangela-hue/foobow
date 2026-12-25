// Where every lantern is at every moment, worked out from its number alone: nothing is stored, nothing can fall.
// The same few lines exist twice, here for the light they throw on the hills, and as shader language for the picture.
import { SITES, MANY } from './place.mjs';
const { sin, cos, min, max, sqrt, exp, PI } = Math;
export const LIFE = 105;
// aA: x, z, moment it leaves, share of its size · aB: how fast it climbs, how the wind finds it, colour, seed
export function crowd(n = MANY) {
  let s = 4711; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, a = new Float32Array(n * 4), b = new Float32Array(n * 4), of = new Uint8Array(n);
  const ends = []; SITES.reduce((t, k, i) => (ends[i] = t + k.share, ends[i]), 0);
  for (let i = 0; i < n; i++) {
    const r = R() * ends.at(-1), k = max(0, ends.findIndex(e => r <= e)), S = SITES[k], g = () => (R() + R() + R()) / 1.5 - 1;
    // first one, then a few, then all at once, and from then on without end
    const u = R(), late = R() < .38, wait = late ? 18 + 88 * u : 19 * u ** .55 * (.75 + .5 * R()); of[i] = k;
    a.set([S.x + g() * S.w, S.z + g() * S.d, S.at + (i % 97 === 0 ? 0 : wait), .86 + .42 * R()], i * 4);
    b.set([1.55 + 1.05 * R(), .75 + .5 * R(), R(), R()], i * 4);
  }
  return { a, b, of, n };
}
export function where(a, b, i, sky) {
  const j = i * 4, first = a[j + 2]; if (sky < first) return null; const life = LIFE * (.8 + .4 * b[j + 3]), age = (sky - first) % life, vy = b[j];
  const h = rise(age, vy), [dx, dz] = carried(h, vy), k = b[j + 1], seed = b[j + 3] * 6.283, tight = 1 - .45 * smooth(20, 210, h);
  return { x: a[j] * tight + dx * k + sin(age * .23 + seed) * (1 + h * .02), y: h + .4, z: a[j + 1] + dz * k + cos(age * .19 + seed * 2) * (1 + h * .02), age, bright: min(1, .4 + age / 1.5) * (1 - smooth(life * .82, life, age)) };
}
const smooth = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const rise = (age, vy) => vy * (age - 2.4 * (1 - exp(-age / 2.4)));
// The river of the air carries them over the lake, together, and away between the far peaks.
// This is what it has done on the way up to a certain height.
export const carried = (h, vy) => { const u = h / 190; return [190 / vy * (2.1 * (1 - cos(min(u, 1.4) * 2.6)) / 2.6 - .55 * u * u), -190 / vy * (.35 * u + .8 * u * u * u)]; };
export const FLIGHT = /* glsl */`
float rise_(float age,float vy){ return vy*(age-2.4*(1.-exp(-age/2.4))); }
vec2 carried_(float h,float vy){ float u=h/190.; return 190./vy*vec2(2.1*(1.-cos(min(u,1.4)*2.6))/2.6-.55*u*u,-(.35*u+.8*u*u*u)); }
// xyz: where · w: how bright, 0 before it has left
vec4 flight(vec4 a,vec4 b,float sky,out float age){ age=0.; if(sky<a.z) return vec4(0.,-50.,0.,0.); float life=${LIFE.toFixed(1)}*(.8+.4*b.w); age=mod(sky-a.z,life); float h=rise_(age,b.x),s=b.w*6.283; vec2 d=carried_(h,b.x)*b.y; float tight=1.-.45*smoothstep(20.,210.,h); return vec4(a.x*tight+d.x+sin(age*.23+s)*(1.+h*.02),h+.4,a.y+d.y+cos(age*.19+s*2.)*(1.+h*.02),min(1.,.4+age/1.5)*(1.-smoothstep(life*.82,life,age))); }`;
// Twelve soft lights stand for all of them on the hills, the mist and the water: x, y, z, strength.
export function gather(c, sky, out) {
  const sum = out.map(() => [0, 0, 0, 0]);
  for (let i = 0; i < c.n; i += 5) { const p = where(c.a, c.b, i, sky); if (!p) continue; const k = c.of[i] % 8 + (p.y > 70 ? (c.of[i] % 2 ? 8 : 9) - c.of[i] % 8 + (p.y > 150 ? 2 : 0) : 0), S = sum[k], w = p.bright; S[0] += p.x * w; S[1] += p.y * w; S[2] += p.z * w; S[3] += w; }
  sum.forEach((S, k) => { const w = S[3]; out[k].set(w ? S[0] / w : 0, w ? S[1] / w : 40, w ? S[2] / w : -300, w * 5 / c.n); }); return out;
}
