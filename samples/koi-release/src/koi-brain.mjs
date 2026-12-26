// How a koi decides and moves. Pure numbers: x/z on the lake, y below the surface.
// The renderer only reads the result; nothing here knows about Three.js.
// Steering follows Craig Reynolds' "arrival" idea: slow down with distance, turn at a bounded rate.

export const WAVE_SPEED = 1.25;     // a ripple crosses the water at this speed (units per second)
const TAU = Math.PI * 2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function createKoi({ x = 0, z = 0, y = -.5, heading = 0, seed = 1, home = { x, z, r: 1.2 } } = {}) {
  return {
    x, y, z, heading, pitch: 0, roll: 0,
    speed: .2, turn: 0,             // turn is angular velocity, it also bends the spine
    phase: seed * 1.7, amp: .5,     // tail beat
    fins: .4,                       // 0 folded against the body, 1 spread and sculling
    mood: 'idle', goal: { x, z }, home, delay: 0, since: 0, seed, age: seed * 7.3, depth: y
  };
}

// The koi is told where the water was touched. It reacts when the ripple reaches it.
export function notice(k, point) {
  k.heard = { x: point.x, z: point.z };
  k.delay = Math.hypot(k.x - point.x, k.z - point.z) / WAVE_SPEED;
}

export function depart(k, toward) {
  k.goal = { x: toward.x, z: toward.z };
  k.mood = 'leaving'; k.since = 0; k.heard = null;
}

// Swim beside or ahead of a moving point, used in the koi's own view of the lake.
export function guide(k, point) {
  k.goal = { x: point.x, z: point.z };
  if (point.y !== undefined) k.depth = point.y;
  if (k.mood !== 'guide') { k.mood = 'guide'; k.since = 0; k.heard = null; }
}

export function swim(k, dt) {
  if (!(dt > 0) || !Number.isFinite(dt)) return k;
  for (let left = Math.min(dt, .1); left > 1e-6; left -= 1 / 60) advance(k, Math.min(left, 1 / 60));
  return k;
}

function advance(k, dt) {
  k.age += dt; k.since += dt;
  if (k.heard && (k.delay -= dt) <= 0) {
    k.goal = k.heard; k.heard = null; k.mood = 'curious'; k.since = 0;
  }
  if (k.mood === 'idle' && k.since > 3.6 + Math.sin(k.age)) {
    k.since = 0;
    const a = k.age * 2.4 + k.seed;
    k.goal = { x: k.home.x + Math.cos(a) * k.home.r, z: k.home.z + Math.sin(a) * k.home.r };
  }
  const dx = k.goal.x - k.x, dz = k.goal.z - k.z, far = Math.hypot(dx, dz);
  let want = .2, depth = k.depth, agile = 1.5, fins = .45, beat = .6;

  if (k.mood === 'idle') { want = far > .3 ? .3 : .1; }
  else if (k.mood === 'curious') {
    want = clamp((far - .42) * .95, .04, 1.25); agile = 2.7; depth = -.2 - Math.min(.2, far * .1); beat = 1; fins = .3;
    if (far < .62) { k.mood = 'near'; k.since = 0; }
  } else if (k.mood === 'near') {
    // It hovers, sculling with its side fins, nose just under the place that was touched.
    want = .012; agile = .55; depth = -.145 + .02 * Math.sin(k.age * 1.1); fins = 1; beat = .34;
  } else if (k.mood === 'leaving') {
    // Gather, one strong sweep, then a long glide.
    const s = k.since;
    want = s < .22 ? .1 : s < .95 ? 3.1 : .95 + 1.0 * Math.exp(-(s - .95) * 1.1);
    agile = 2.7; depth = -.3 - .22 * Math.min(1, s / 2.4); fins = s < .22 ? 1 : .06; beat = s < 1.1 ? 1.75 : .7;
    if (far < 1) { k.mood = 'idle'; k.home = { x: k.x, z: k.z, r: 1.6 }; }
  } else if (k.mood === 'guide') {
    want = clamp(far * .9 - .18, .05, 2.2); agile = 1.6; fins = .28; beat = .75;
  }

  // Once it has arrived it eases round to rest side-on, nose still under the ripple.
  const face = k.mood === 'near' ? 2.72 + .22 * Math.sin(k.age * .37) : Math.atan2(dz, dx);
  const err = far > .05 ? wrap(face - k.heading) : 0;
  k.turn += (clamp(err * 2.3, -1, 1) * agile - k.turn) * (1 - Math.exp(-dt * 5.5));
  k.heading = wrap(k.heading + k.turn * dt);
  // A fish facing away turns before it travels.
  want *= k.mood === 'leaving' && k.since < 1 ? 1 : clamp(1.15 - Math.abs(err) * .42, .22, 1);
  k.speed += (want - k.speed) * (1 - Math.exp(-dt * (want > k.speed ? 3.6 : 1.7)));
  k.x += Math.cos(k.heading) * k.speed * dt;
  k.z += Math.sin(k.heading) * k.speed * dt;
  if (k.mood === 'near') {
    const hold = Math.min(1, k.since) * .8 * dt;
    k.x += (k.goal.x - Math.cos(k.heading) * .58 - k.x) * hold; k.z += (k.goal.z - Math.sin(k.heading) * .58 - k.z) * hold;
  }
  const rise = (depth - k.y) * 1.5;
  k.y = clamp(k.y + rise * dt, -1.55, -.06);
  const settle = 1 - Math.exp(-dt * 3);
  k.pitch += ((k.mood === 'near' ? .13 : clamp(rise * .6, -.3, .3)) - k.pitch) * settle;
  k.roll += (-k.turn * .16 - k.roll) * settle;
  k.fins += (fins - k.fins) * (1 - Math.exp(-dt * 4));
  k.amp += ((.2 + beat * .55 + Math.abs(k.turn) * .12) - k.amp) * (1 - Math.exp(-dt * 4));
  k.phase += dt * TAU * (.42 + Math.min(2.1, k.speed * 1.15 + Math.abs(k.turn) * .22));
}
