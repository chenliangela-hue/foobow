// How dew behaves. Plain numbers: no screen, no clock of its own.
//   rest → roll → hang → fall → (the water) → rest again, a little later, on the same petal
// A touch bends the petal. The bend makes the slope, the slope moves the drop. Nothing here runs on a timer alone.
import { PETALS, onPetal, fall, lengthOf, halfWidth } from './petals.mjs';

export const G_ROLL = 1.5, G_FALL = 3.6, HOLD = .30;                   // slower than life, so the eye can follow
export const TILT = .56;                                                // the flower leans toward the visitor, so its heart shows
export const SEAT = { x: .28, y: .52, z: -.22, size: .54, turn: .42 };   // where the flower stands on the lake
const R = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export const DEWY = [7, 8, 6, 9];                                       // the petals that face the visitor, nearest first
export function createDew({ seat = SEAT, seed = 41 } = {}) {
  const r = R(seed), drops = [], bead = i => drops.push({ petal: i, home: 0, u: .34 + r() * .58, v: (r() - .5) * 1.3, r: .006 + r() * r() * .012, big: false, mood: 'rest', speed: 0, age: 9 });
  for (const i of [0, 1, 2, 3, 10, 13]) for (let k = 0; k < 3; k++) bead(i);
  for (const i of DEWY) {
    drops.push({ petal: i, home: .56, u: .54 + r() * .10, v: (r() - .5) * .3, r: .031 + r() * .007, big: true, mood: 'rest', speed: 0, age: 9 });
    for (let k = 0; k < 4; k++) bead(i);
  }
  drops.forEach(d => { d.home = d.u; d.full = d.r; });
  return { drops, dip: PETALS.map(() => 0), dipV: PETALS.map(() => 0), lean: [0, 0], seat, splash: [], rings: 0, clock: 0 };
}
export function place(dew, [x, y, z]) {
  const { seat, lean } = dew, c = Math.cos(seat.turn), s = Math.sin(seat.turn), a = TILT + lean[1], X = x * c - z * s, Z = x * s + z * c, Y = y * Math.cos(a) - Z * Math.sin(a);
  return [seat.x + (X + Y * lean[0]) * seat.size, seat.y + Y * seat.size, seat.z + (y * Math.sin(a) + Z * Math.cos(a)) * seat.size];
}
export const petalPoint = (dew, i, u, v = 0) => place(dew, onPetal(i, u, v, 'open', dew.dip[i] || 0));
export function where(dew, d) {
  if (d.mood === 'fall') return [d.x, d.y, d.z];
  const p = petalPoint(dew, d.petal, d.u, d.v); p[1] += d.mood === 'hang' ? -d.r * (.55 + .75 * d.stretch) : d.r * .62; return p;
}
export const waiting = (dew, i) => dew.drops.find(d => d.big && d.petal === i && d.mood === 'rest' && d.age > .8);
export const busy = dew => dew.drops.some(d => ['roll', 'hang', 'fall'].includes(d.mood));

// The dewy petal nearest to petal i that still holds its drop, or -1
export function nearest(dew, i) {
  const far = j => Math.abs(((PETALS[j].azimuth - PETALS[i].azimuth) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI), left = DEWY.filter(j => waiting(dew, j));
  return left.length ? left.reduce((a, b) => far(b) < far(a) ? b : a) : -1;
}
// The visitor touches petal i. It bends whether or not a drop is waiting there.
export function touch(dew, i) {
  if (!(i in dew.dip)) return false;
  dew.dipV[i] += 1.25; const d = waiting(dew, i); if (!d) return false;
  Object.assign(d, { mood: 'roll', speed: .05, age: 0 }); return true;
}
// Returns what reached the water in this step: [{ x, z, strength, first }]
export function flow(dew, dt) {
  if (!(dt > 0)) return []; dt = Math.min(dt, .05); dew.clock += dt; const landed = [], t = dew.clock;
  dew.lean = [.026 * Math.sin(t * .63), .020 * Math.cos(t * .47)];
  for (const d of dew.drops) {
    d.age += dt; const len = lengthOf(d.petal) * dew.seat.size;
    if (d.mood === 'roll') {
      const slope = fall(d.petal, d.u, dew.dip[d.petal]) + TILT * Math.sin(PETALS[d.petal].azimuth + dew.seat.turn); d.speed = Math.max(.045, d.speed + (G_ROLL * Math.sin(Math.max(slope, .10)) - d.speed * 1.25) * dt); d.u += d.speed * dt / len; d.v *= Math.exp(-dt * 3);
      for (const o of dew.drops) if (!o.big && o.mood === 'rest' && o.petal === d.petal && Math.abs(o.u - d.u) * len < d.r + o.r && Math.abs(o.v - d.v) * halfWidth(d.petal, d.u) * dew.seat.size < d.r + o.r) { d.r = Math.cbrt(d.r ** 3 + o.r ** 3); o.mood = 'gone'; o.age = 0; }   // it gathers the small ones it meets
      if (d.u >= .985) Object.assign(d, { u: .985, mood: 'hang', age: 0, stretch: 0 });
    } else if (d.mood === 'hang') {
      d.stretch = Math.min(1, d.age / HOLD) ** 2; dew.dipV[d.petal] += dt * 1.6;
      if (d.age >= HOLD * 1.25) { const [x, y, z] = where(dew, d); Object.assign(d, { mood: 'fall', age: 0, x, y, z, speed: 0 }); dew.dipV[d.petal] -= .9; }   // let go: the petal springs back
    } else if (d.mood === 'fall') {
      d.speed += G_FALL * dt; d.y -= d.speed * dt;
      if (d.y <= d.r * .5) { landed.push({ x: d.x, z: d.z, strength: 1.35, first: true }); burst(dew, d); dew.rings++; Object.assign(d, { mood: 'gone', age: 0 }); }
    } else if (d.mood === 'gone' && d.age > 7) Object.assign(d, { mood: 'rest', age: 0, u: d.home, r: d.full, speed: 0 });
  }
  dew.dip.forEach((x, i) => { const a = -62 * x - 4.2 * dew.dipV[i]; dew.dipV[i] += a * dt; dew.dip[i] = x + dew.dipV[i] * dt; });
  for (const s of dew.splash) { s.vy -= G_FALL * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y < 0) { s.done = true; if (s.r > .006) landed.push({ x: s.x, z: s.z, strength: s.r * 28, first: false }); } }
  dew.splash = dew.splash.filter(s => !s.done); return landed;
}
// A drop that falls into water throws one bead straight up, and a few small ones aside.
function burst(dew, d) {
  dew.splash.push({ x: d.x, y: .01, z: d.z, vx: 0, vy: 1.06, vz: 0, r: d.r * .46 });
  for (let i = 0; i < 7; i++) { const a = i * 2.399 + d.x * 9, k = .16 + .10 * ((i * .618) % 1); dew.splash.push({ x: d.x, y: .01, z: d.z, vx: Math.cos(a) * k, vy: .42 + .34 * ((i * .37) % 1), vz: Math.sin(a) * k, r: .0045 + .004 * ((i * .73) % 1) }); }
}
