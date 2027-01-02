// The paper and its flock. Numbers only; the painting and all driver work live in scene.mjs.
import { LAYOUTS, fieldOf, restingAt, sheetOf } from './place.mjs';
const { max, min, sin, cos, exp, hypot, PI } = Math, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, k) => a + (b - a) * k;
export const rise = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const STEP = 1 / 60, STANDING = .98, safe = (x, a = -1, b = 1) => Number.isFinite(x) ? clamp(x, a, b) : 0;
const random = i => { let n = (i + 1) | 0; n = Math.imul(n ^ n >>> 16, 0x21f0aaad); n = Math.imul(n ^ n >>> 15, 0x735a2d97); return ((n ^ n >>> 15) >>> 0) / 4294967296; };
// 0 wings up, 1 level, 2 down. Two slow beats, then a long glide on slightly raised wings.
const wing = (t, offset = 0) => { const u = ((t + offset) % 4.6 + 4.6) % 4.6; return u < 1.9 ? .8 - sin(u / .95 * PI * 2) * sin(u / 1.9 * PI) ** .5 : .8; };
// The outer half of a paper wing comes late.
const late = (t, offset = 0) => clamp((wing(t + .05, offset) - wing(t - .05, offset)) * .8, -.55, .55);
// Never quite from the side: both wings can always be seen. 0 heads right, PI left.
const heading = vx => PI / 2 * (1 - clamp(vx / .035, -1, 1) * .74);
const turnTo = (from, to, k) => from + (to - from) * k;
const TRAIL = 340;
export function createAct({ flock = 90, seed = 37 } = {}) {
  const count = Number.isFinite(flock) ? clamp(Math.floor(flock), 0, 90) : 90;
  return { clock: 0, events: [], wind: 0, sink: 0, flock: 0, beat: 0, through: 0,
    sheet: sheetOf({ layout: LAYOUTS.wide, crop: [0, 0, 1, 1] }), crane: { x: .5, y: .6, size: .14, lean: 0, pitch: 0, yaw: 2.5, wing: 1, bend: 0, rest: 1, light: .3 },
    birds: Array.from({ length: count }, (_, i) => ({ x: .5, y: .3, z: random(i * 7 + 5 + (seed | 0)) ** 1.5, size: .02, lean: 0, pitch: 0, yaw: 2.5, wing: 1, bend: 0, rest: 0, light: 0, seen: 0 })),
    view: { layout: LAYOUTS.wide, crop: [0, 0, 1, 1] },
    _phase: '', _folded: 0, _layout: null, _still: false, _signature: '', _rest: 0, _flight: 0, _joined: 0, _x: .54, _y: .32, _vx: 0, _vy: 0,
    _turnEnd: 0, _turnLast: 0, _ring: 0, _yaw: 2.5, _trail: [], _handSeen: false, _seed: Number.isFinite(seed) ? seed | 0 : 37, _settle: null, _ready: false, _entry: 0, _beat: 0, _wingStart: 0 };
}

// A developable cylinder: distance along the paper becomes arc length, then a straight tangent.
// At the ends the cylinder vanishes into a crisp crease. No interpolation between stretched planes.
function bend(p, axis, amount, sign = 1, offset = 0) {
  if (amount <= 0) return p;
  const c = cos(axis), s = sin(axis), along = p[0] * c + p[1] * s, d = (-p[0] * s + p[1] * c - offset) * sign;
  if (d <= 0) return p;
  const angle = PI * amount, radius = .085 * sin(PI * amount), arc = radius * angle, a = radius > 1e-8 ? min(angle, d / radius) : angle;
  const tail = max(0, d - arc), cross = (radius * sin(a) + tail * cos(angle)) * sign + offset, z = radius * (1 - cos(a)) + tail * sin(angle);
  return [along * c - cross * s, along * s + cross * c, z + p[2] * cos(a) + .00035 * amount];
}
// The third fold belongs to the crane itself (paper.mjs): the triangle opens into it.
export function paperPoint(u, v, sheet) {
  let p = [(u - v) * Math.SQRT1_2, (u + v - 1) * Math.SQRT1_2, 0];
  p = bend(p, 0, safe(sheet.fold1, 0, 1)); p = bend(p, PI / 2, safe(sheet.fold2, 0, 1));
  // The next free corner lifts by a hair. It disappears as soon as the hand starts the fold.
  if (sheet.curl) { const corner = sheet.fold2 >= 1 ? (1 - u) * (1 - v) : sheet.fold1 >= 1 ? (1 - u) * v : u * v; p[2] += sheet.curl * .008 * corner ** 4; }
  return p;
}

function goal(a, v, still) {
  const f = fieldOf(a.view), cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2;
  let x = cx, y = cy;
  if (!still && a._turnEnd > a.clock + 1e-8) { const u = (6 - a._turnEnd + a.clock) / 6 * PI * 2, L = a.view.layout; const tall = L === LAYOUTS.tall; x = L.moon[0] + L.moonRadius * (tall ? 1.75 : 2.1) * sin(u); y = L.moon[1] + L.moonRadius * (L.size[0] / L.size[1]) * (1.02 * cos(u) + .34 * sin(u)); }
  else if (a._handSeen && !still) { x = mix(f[0], f[2], (safe(v.hand?.x) + 1) / 2); y = mix(f[1], f[3], (safe(v.hand?.y) + 1) / 2); }
  else if (!still) { x += (f[2] - f[0]) * .24 * sin(a.clock * .17); y += (f[3] - f[1]) * .22 * sin(a.clock * .23 + .8); }
  return [clamp(x, f[0], f[2]), clamp(y, f[1], f[3])];
}

// Each follows the way of the first crane, later the further back it flies, and wanders a little by itself.
// Round the moon they draw close together, so that the trail becomes a ring.
function flockPose(a, still, fresh = false) {
  const L = a.view.layout, f = fieldOf(a.view), n = a.birds.length, w = f[2] - f[0], h = f[3] - f[1], cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2, ring = a._ring, t = still ? 0 : a.clock;
  for (let i = 0; i < n; i++) {
    const p = a.birds[i], r = k => random(i * 7 + k + a._seed), delay = .35 + r(1) * 4.9, old = a._trail[max(0, a._trail.length - 1 - Math.round(delay / STEP))] || [a._x, a._y], px = p.x, py = p.y;
    const wide = (.55 + .45 * r(1)) * mix(1, .10, ring), angle = r(2) * PI * 2 + t * (.07 + .07 * r(3)) * (r(4) > .4 ? 1 : -1), radius = .16 + .84 * Math.sqrt(r(6)), follow = mix(.58, 1, ring);
    const gx = cx + (old[0] - cx) * follow + cos(angle) * radius * w * .46 * wide + sin(t * (.23 + .17 * r(3)) + r(2) * 9) * w * .05 * (1 - ring * .8);
    const gy = cy + (old[1] - cy) * follow + sin(angle) * radius * h * .46 * wide + sin(t * (.37 + .2 * r(4)) + r(6) * 9) * h * .08 * (1 - ring * .8);
    // They come out of the moonlight, small and far, one after another.
    const start = (i + .2) / max(1, n) * 24, join = still ? 1 : rise(start, start + 4, a._flight);
    p.x = clamp(mix(L.moon[0] + (r(2) - .5) * L.moonRadius, gx, join), f[0], f[2]); p.y = clamp(mix(L.moon[1] + (r(3) - .5) * L.moonRadius, gy, join), f[1], f[3]);
    p.size = L.flock * (.17 + .62 * p.z * p.z + .12 * p.z) * mix(.25, 1, join);
    if (still || fresh) { p.yaw = r(2) > .5 ? .55 : 2.6; p.pitch = p.lean = 0; }
    else { const vx = (p.x - px) / STEP, vy = (p.y - py) / STEP, to = heading(vx), was = p.yaw; p.yaw = turnTo(p.yaw, to, STEP * 1.8); p.pitch = turnTo(p.pitch, clamp(-vy * 5, -.45, .45), STEP * 2); p.lean = turnTo(p.lean, clamp((p.yaw - was) / STEP * .7, -.6, .6), STEP * 3); }
    p.wing = still ? .5 + r(3) * .5 : wing(t * (1 + r(3) * .22), r(4) * 9); p.bend = still ? 0 : late(t * (1 + r(3) * .22), r(4) * 9); p.rest = 0; p.light = .16 + p.z * .20;
    p.seen = still ? 1 : rise(start, start + 1.2, a._flight);
  }
  // Resolve close neighbours in painting space. A tiny hard separation also survives a crop change.
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const p = a.birds[i], q = a.birds[j], dx = q.x - p.x, dy = q.y - p.y, distance = hypot(dx, dy), gap = .009;
    if (distance < gap) { const ux = distance > 1e-9 ? dx / distance : 1, uy = distance > 1e-9 ? dy / distance : 0, d = (gap - distance) * .51; p.x = clamp(p.x - ux * d, f[0], f[2]); p.y = clamp(p.y - uy * d, f[1], f[3]); q.x = clamp(q.x + ux * d, f[0], f[2]); q.y = clamp(q.y + uy * d, f[1], f[3]); }
  }
}

// Turn into the way down, then towards the lit window.
const landing = (yaw, x, to, facing, u) => mix(mix(yaw, to > x ? .5 : 2.64, rise(0, .25, u)), facing, rise(.70, 1, u));
function pose(a, v, still) {
  const L = a.view.layout, k = a.crane, phase = v.phase, folding = phase === 'arrive' || phase === 'fold', t = Number.isFinite(v.t) ? max(0, v.t) : 0;
  const target = sheetOf(a.view, phase !== 'arrive'), flat = sheetOf(a.view), entry = phase === 'arrive' ? 0 : still ? 1 : rise(0, .9, a._entry);
  const count = safe(v.folded, 0, 3), pull = safe(v.pull, 0, 1);
  for (const key of ['x', 'y', 'size']) a.sheet[key] = mix(flat[key], target[key], entry);
  a.sheet.rise = entry; a.sheet.fold1 = count >= 1 ? 1 : pull; a.sheet.fold2 = count >= 2 ? 1 : count === 1 ? pull : 0; a.sheet.fold3 = count >= 3 ? 1 : count === 2 ? pull : 0;
  a.sheet.curl = folding && !still && !v.held && count < 3 && pull === 0 ? .5 + .5 * sin(a.clock * 1.4) : 0;
  a.through = folding ? 0 : phase === 'wake' && !still ? rise(2.7, 7, t) : 1;
  if (phase === 'settle' || phase === 'shore') a.sink = max(a.sink, still || phase === 'shore' ? 1 : rise(0, 11, t));
  a.wind = still ? 0 : .42 + .20 * sin(a.clock * .37) + .12 * sin(a.clock * .91 + 2);
  const firstWing = wing(a.clock - a._wingStart + 3.4);
  a.beat = still ? 0 : phase === 'wake' && t >= 1 && t < 3.2 ? sin(((t - 1) % 1.1) / 1.1 * PI) ** 2 : clamp((firstWing - .8) * 1.1);
  k.lean = still ? 0 : clamp((heading(a._vx) - a._yaw) * .5, -.5, .5); k.pitch = still ? .05 : clamp(-a._vy * 2.2, -.5, .5); k.yaw = a._yaw; k.bend = still || phase !== 'fly' ? 0 : late(a.clock - a._wingStart + 3.4);
  k.size = L.flying * 1.12; k.wing = still ? 1 : firstWing; k.rest = 0; k.light = .55;
  if (folding) { k.x = a.sheet.x; k.y = mix(a.sheet.y,L.stand[1],rise(.45,1,a.sheet.fold3)); k.size = a.sheet.size * STANDING; k.wing = .25; k.rest = 1; k.yaw = 2.5; k.pitch = k.lean = k.bend = 0; k.light = .2; }
  else if (phase === 'wake' && !still) {
    const u = rise(1.5, 6.8, t); k.yaw = mix(2.5, a._yaw, rise(3,6.8,t)); k.pitch = mix(.28 * rise(1.4,2.6,t), k.pitch, rise(4,6.8,t)); k.lean *= u; k.x = mix(a.sheet.x, a._x, u); k.y = mix(L.stand[1], a._y, u) - sin(u * PI) * .075;
    k.size = mix(a.sheet.size * STANDING, L.flying * 1.12, u) * (1 + sin(t * 1.7) * .006 * (1 - u));
    k.wing = t < 1 ? .25 - .25 * rise(0,1,t) : t < 3.2 ? a.beat * 1.75 : t < 3.6 ? .8 * rise(3.2,3.6,t) : wing(t - 3.6); k.bend = t >= 1 && t < 3.2 ? sin(((t - 1) % 1.1) / 1.1 * PI * 2) * .5 : t >= 3.6 ? late(t - 3.6) : 0; k.rest = 1 - rise(0,1.6,t);
  } else { k.x = a._x; k.y = a._y; }
  if (phase === 'fly') { if (still) flockPose(a,true); a.flock = a.birds.length ? a.birds.reduce((s, p) => s + p.seen, 0) / a.birds.length : 0; }
  else if (phase === 'settle' || phase === 'shore') {
    const end = still || phase === 'shore', u = end ? 1 : rise(0, 12.4, t), from = a._settle?.crane || { x: a._x, y: a._y, size: L.flying * 1.12 };
    k.x = u === 1 ? L.nearest[0] : mix(from.x, L.nearest[0], u) + sin(u * PI) * .06; k.y = u === 1 ? L.nearest[1] : mix(from.y, L.nearest[1], u) - sin(u * PI) * .08; k.size = mix(from.size, L.flying * .46, u); k.rest = rise(.72, 1, u); k.lean *= 1 - u; k.pitch = -.18 * sin(u * PI); k.yaw = landing(from.yaw ?? a._yaw, from.x, L.nearest[0], .75, u); k.wing = mix(wing(a.clock), .35, k.rest); k.bend = late(a.clock) * (1 - k.rest); k.light = .55 + .25 * u;
    a.birds.forEach((p, i) => { const at = restingAt(L, i), from = a._settle?.birds[i] || p, u = end ? 1 : rise((i % 9) * .28, 9.4 + (i % 7) * .45, t), facing = at[0] < L.window[0] ? .62 + (i % 5) * .09 : 2.52 - (i % 5) * .09; p.x = u === 1 ? at[0] : mix(from.x, at[0], u) + sin(u * PI) * .04 * cos(i); p.y = u === 1 ? at[1] : mix(from.y, at[1], u) - sin(u * PI) * .09; p.rest = rise(.8, 1, u); p.wing = mix(still ? .8 : wing(a.clock, i * 1.7), .22 + (i % 4) * .07, p.rest); p.bend = still ? 0 : late(a.clock, i * 1.7) * (1 - p.rest); p.size = mix(from.size, L.flock * (.24 + max(0, at[1] - L.water) * 1.9), u); p.yaw = landing(from.yaw, from.x, at[0], facing, u); p.lean = from.lean * (1 - u); p.pitch = -.2 * sin(u * PI); p.light = mix(.2, .8, u); p.seen = from.seen; });
  }
  if (phase === 'shore' && !still) { const stir = rise(.965, 1, sin(a.clock * .17)); k.wing = .35 + stir * .5; k.rest = 1 - stir * .22; }
}

export function advance(a, v, dt) {
  if (v.paused) return a;
  dt = Number.isFinite(dt) ? clamp(dt, 0, .1) : 0;
  const still = !!v.reduced, L = a.view.layout, changed = a._phase !== v.phase, layout = a._layout !== L;
  const signature = `${v.phase}:${v.folded}:${safe(v.pull, 0, 1)}:${a.view.crop.join(',')}`;
  if (still && a._still && !layout && signature === a._signature) return a;
  a.events = [];
  if (changed && v.phase === 'settle') a._settle = { crane: { ...a.crane }, birds: a.birds.map(p => ({ ...p })) };
  if (changed && v.phase === 'fly') a._wingStart = a.clock;
  if (v.hand && Number.isFinite(v.hand.x) && Number.isFinite(v.hand.y) && (v.hand.x || v.hand.y)) a._handSeen = true;
  const turn = safe(v.turn, 0, 6); if (turn > a._turnLast + .01) a._turnEnd = Math.round((a.clock + a._rest + dt + turn) / STEP) * STEP; a._turnLast = turn;
  const f = fieldOf(a.view); a._x = clamp(a._x, f[0], f[2]); a._y = clamp(a._y, f[1], f[3]);
  if (v.folded > a._folded) for (let i = a._folded; i < min(3, v.folded); i++) a.events.push({ kind: 'fold' });
  a._folded = safe(v.folded, 0, 3); a._phase = v.phase; a._layout = L;
  if (v.phase === 'fly' && (changed || layout)) { a._trail = []; flockPose(a,still,true); }
  if (still) { a._rest = 0; a._vx = a._vy = 0; a._ring = 0; a._yaw = 2.5; [a._x, a._y] = goal(a, v, true); a._entry = 1; }
  else {
    a._rest += dt;
    while (a._rest + 1e-10 >= STEP) {
      a._rest = max(0, a._rest - STEP); a.clock += STEP; if (v.phase !== 'arrive') a._entry += STEP;
      if (v.phase === 'fly') a._flight += STEP;
      const [x, y] = goal(a, v, false); a._vx += ((x - a._x) * 6 - a._vx * 4.2) * STEP; a._vy += ((y - a._y) * 6 - a._vy * 4.2) * STEP;
      a._x = clamp(a._x + a._vx * STEP, f[0], f[2]); a._y = clamp(a._y + a._vy * STEP, f[1], f[3]);
      if (a._x === f[0] || a._x === f[2]) a._vx = 0; if (a._y === f[1] || a._y === f[3]) a._vy = 0;
      a._yaw = turnTo(a._yaw, heading(a._vx), STEP * 2.2); a._ring = turnTo(a._ring, v.phase === 'fly' && a._turnEnd + 1.5 > a.clock ? 1 : 0, STEP * 1.1);
      if (v.phase === 'fly') { a._trail.push([a._x, a._y]); if (a._trail.length > TRAIL) a._trail.shift(); flockPose(a,false); }
    }
  }
  pose(a, v, still);
  if (!still && ['wake', 'fly'].includes(v.phase)) { const beat = a.beat > .8; if (beat && !a._beat) a.events.push({ kind: 'wing' }); a._beat = beat ? 1 : 0; }
  const joined = a.birds.filter(p => p.seen > 0).length; if (!still) for (let i = a._joined; i < joined; i++) a.events.push({ kind: 'join' }); a._joined = joined;
  a._signature = signature; a._still = still; a._ready = true; return a;
}
