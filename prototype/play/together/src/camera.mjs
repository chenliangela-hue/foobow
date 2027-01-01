// Where the visitor's eye is. It looks almost level all the time and the picture is shifted down instead, so that towers stand upright.
import { FLOWER, HAND } from './place.mjs'; import { ease, places, homeOf } from './act.mjs';
const R = Math.PI / 180, KEYS = ['x', 'y', 'z', 'pitch', 'yaw', 'roll', 'fov', 'focus', 'blur', 'near', 'shift', 'aside', 'expose'], mix = (a, b, t) => t <= 0 ? a : t >= 1 ? b : Object.fromEntries(KEYS.map(k => [k, k === 'focus' ? 1 / (1 / a[k] + (1 / b[k] - 1 / a[k]) * t) : a[k] + (b[k] - a[k]) * t])), lerp = (a, b, t) => a + (b - a) * t;
const pose = o => ({ x: 0, y: 1, z: 0, yaw: 0, roll: 0, fov: 50, focus: 4, blur: 0, near: .5, shift: 0, aside: 0, expose: 1, ...o, pitch: (o.pitch ?? 0) * R });
export function poseFor(visit, aspect, act) {
  const tall = Math.min(1, Math.max(0, (1.25 - aspect) / .75)), t = visit.t, o = act.own, S = places[act.seat], home = homeOf(act), k = Math.min(1, ((act.reach ?? 0) + 1.6) / 18.2), sway = [.05 * Math.sin(act.now * .13), .03 * Math.sin(act.now * .17)];
  const arrive = pose({ y: .92, z: .85, pitch: -6.5, fov: 50 + 16 * tall, focus: 3, blur: .05 * (1 - tall) }), hold = pose({ x: HAND[0], y: .76, z: lerp(-.44, -.20, tall), pitch: -20, shift: -.36 + .10 * tall, fov: 46 + 12 * tall, focus: 1.13 + .2 * tall, blur: .09 });
  const trail = pose({ x: o.x * .55, y: 1.05, z: o.z + 2.7, pitch: -8, fov: 50 + 12 * tall, focus: 2.9, blur: .05 });
  // high above: as far back as the great lotus is wide
  const high = pose({ y: lerp(2.5, 15.4, k) * (1 + .55 * tall * k), z: FLOWER[1] + lerp(7.2, 39, k) * (1 + .14 * tall), shift: lerp(-.48, -.84, k) + .10 * tall, fov: 45 + 13 * tall, focus: 30 });
  const out = Math.atan2(S.x, S.z + 4) * .55, low = pose({ x: home[0] + Math.sin(out) * 2.75 + .62 - .4 * tall, y: .98, z: home[1] + Math.cos(out) * 2.75, yaw: out, shift: -.34, fov: 48 + 14 * tall, focus: 3.2, blur: .035 });
  const view = mix(high, low, act.low), last = { ...mix(high, view, 0), aside: .27 * (1 - tall), shift: high.shift + .17 - .34 * tall, y: high.y * .84, z: high.z + 5 * k * (1 - tall) }; let p;
  switch (visit.phase) { case 'arrive': p = arrive; break; case 'approach': p = mix(arrive, hold, ease(t / 4.6)); break; case 'hold': case 'kindling': case 'lit': p = hold; break; case 'sailing': p = mix(mix(hold, trail, ease(t / 4.4)), high, ease((t - 3.6) / 10)); break; case 'together': p = view; break; case 'fading': p = mix(view, last, ease(t / 10.8)); break; default: p = last; }
  const free = visit.phase === 'together' ? 1 : 0; return { ...p, x: p.x + sway[0], y: p.y + sway[1] * Math.min(1, p.y), yaw: p.yaw - act.gaze * .22 * (free || 0) };
}
