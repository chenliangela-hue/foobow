// One camera for the whole visit. Pure: visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs';

const RAD = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const clamp01 = t => Math.max(0, Math.min(1, t));
const smooth = t => (t = clamp01(t)) * t * t * (t * (t * 6 - 15) + 10);
const blend = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t), pitch: mix(a.pitch, b.pitch, t), yaw: mix(a.yaw, b.yaw, t), fov: mix(a.fov, b.fov, t), roll: 0 });

// Monotone cubic through [u, value] keys. No overshoot, so the waterline is crossed exactly once.
export function track(keys, u) {
  const n = keys.length;
  if (u <= keys[0][0]) return keys[0][1];
  if (u >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (u > keys[i + 1][0]) i++;
  const slope = j => (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]);
  const tangent = j => {
    if (j === 0 || j === n - 1) return 0;
    const a = slope(j - 1), b = slope(j);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  };
  const h = keys[i + 1][0] - keys[i][0], t = (u - keys[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * keys[i][1] + (t3 - 2 * t2 + t) * h * tangent(i)
    + (-2 * t3 + 3 * t2) * keys[i + 1][1] + (t3 - t2) * h * tangent(i + 1);
}

// Tall screens see more water and stand a little further back.
const tallness = aspect => clamp01((1.6 - aspect) / 1.15);
const shot = (tall, wide, narrow) => {
  const p = blend(wide, narrow, tall);
  return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD };
};
export const SHOTS = {
  arrive: a => shot(tallness(a), { x: -.5, y: 1.2, z: 9.4, pitch: 2.6, yaw: 0, fov: 37 }, { x: 1.6, y: 1.35, z: 9.6, pitch: 1.5, yaw: -13, fov: 50 }),
  meet: a => shot(tallness(a), { x: 0, y: 1.72, z: 3.15, pitch: -23, yaw: 0, fov: 38 }, { x: 0, y: 2.25, z: 3.3, pitch: -31, yaw: -4, fov: 50 }),
  near: a => shot(tallness(a), { x: .10, y: 1.06, z: 1.46, pitch: -31, yaw: 0, fov: 38 }, { x: 0, y: 1.62, z: 1.72, pitch: -43, yaw: 0, fov: 50 }),
  farewell: a => shot(tallness(a), { x: 0, y: 1.5, z: 2.9, pitch: -17, yaw: -1, fov: 40 }, { x: 0, y: 1.9, z: 3, pitch: -22, yaw: -5, fov: 52 }),
  shore: a => shot(tallness(a), { x: -.3, y: 1.02, z: 6.4, pitch: 1.4, yaw: 0, fov: 38 }, { x: 1.2, y: 1.15, z: 6.6, pitch: .5, yaw: -13, fov: 51 })
};

// Below the surface the visit follows a slow closed loop around the lotus grove.
export const LOOP = 13;
const DIVE_AT = { x: 0, z: .6 };
export function underwater(travel, aspect) {
  const a = travel / LOOP, deep = smooth(travel / 7);
  return {
    x: DIVE_AT.x + LOOP * (1 - Math.cos(a)), z: DIVE_AT.z - LOOP * Math.sin(a),
    y: -.62 - .5 * deep + .03 * Math.sin(travel * .8),
    yaw: -a, pitch: mix(-1.5, 2.5, deep) * RAD, roll: 0, fov: mix(50, 62, tallness(aspect))
  };
}
// The point a companion should hold, some distance ahead on the same loop.
export const ahead = (travel, metres, side = 0, lift = 0) => {
  const p = underwater(travel + metres, 1.6), a = (travel + metres) / LOOP;
  return { x: p.x + Math.cos(a) * side, z: p.z + Math.sin(a) * side, y: p.y + lift };
};

const near = (v, a) => blend(SHOTS.meet(a), SHOTS.near(a), smooth(v.lean));
const farewell = (v, a, t) => blend(near(v, a), SHOTS.farewell(a), t);
const level = a => Math.round(a / (2 * Math.PI)) * 2 * Math.PI;

function rising(v, aspect, u) {
  const from = underwater(v.travel, aspect), y = from.y;
  return {
    ...from,
    y: track([[0, y], [.34, -.17], [.68, .17], [1, .98]], u),
    pitch: mix(from.pitch, 1.4 * RAD, smooth(u * 1.6)),
    yaw: mix(from.yaw, level(from.yaw), smooth(u)),
    fov: mix(from.fov, SHOTS.shore(aspect).fov, smooth(u))
  };
}

export function poseFor(v, aspect) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0;
  switch (v.phase) {
    case 'arrive': return SHOTS.arrive(aspect);
    case 'approach': return blend(SHOTS.arrive(aspect), SHOTS.meet(aspect), smooth(u));
    case 'meet': return near(v, aspect);
    case 'release': return farewell(v, aspect, smooth(u * 1.15));
    case 'choose': return farewell(v, aspect, 1);
    case 'dive': {
      const a = SHOTS.farewell(aspect), b = underwater(0, aspect);
      return {
        x: mix(a.x, b.x, smooth(u)), z: mix(a.z, b.z, smooth(u)), roll: 0,
        y: track([[0, a.y], [.4, .17], [.76, -.17], [1, b.y]], u),
        pitch: mix(a.pitch, b.pitch, smooth(u * 2)), yaw: mix(a.yaw, b.yaw, smooth(u)), fov: mix(a.fov, b.fov, smooth(u))
      };
    }
    case 'swim': return underwater(v.travel, aspect);
    case 'rise': return rising(v, aspect, u);
    default: {                         // shore: drift gently home, from the water or from the bank
      const from = v.dived ? rising(v, aspect, 1) : farewell(v, aspect, 1), to = SHOTS.shore(aspect);
      return blend({ ...from, yaw: from.yaw - level(from.yaw) }, to, v.reduced ? 1 : smooth(v.t / 6.5));
    }
  }
}

export const LOOK = { rate: 30 * RAD, pitch: 25 * RAD, yaw: 80 * RAD };
export function look(l, dt) {
  const limit = LOOK.rate * dt, ease = 1 - Math.exp(-dt * 4);
  const go = (from, aim, bound) => {
    aim = Math.max(-bound, Math.min(bound, aim));
    return from + Math.max(-limit, Math.min(limit, (aim - from) * ease));
  };
  return { ...l, yaw: go(l.yaw, l.aimYaw, LOOK.yaw), pitch: go(l.pitch, l.aimPitch, LOOK.pitch) };
}
