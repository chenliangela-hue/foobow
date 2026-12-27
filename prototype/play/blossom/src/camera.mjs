// Where the eye is at every moment. All angles in degrees until the end.
import { EYE, lane } from './place.mjs'; import { rise, along, FLOWER, WALK } from './act.mjs';
const mix = (a, b, t) => a + (b - a) * t, KEYS = ['x', 'y', 'z', 'pitch', 'yaw', 'fov', 'focus', 'blur', 'near', 'expose'], blend = (a, b, t) => Object.fromEntries(KEYS.map(k => [k, mix(a[k], b[k], t)])), R = Math.PI / 180, { sin, atan2 } = Math;
export function poseFor(v, aspect) {
  const slim = Math.max(0, Math.min(1, (1.25 - aspect) / .75)), o = (a, b) => mix(a, b, slim), base = { focus: 5, blur: .10, near: .5, expose: 1 };
  const far = { ...base, x: o(-.15, 0), y: 1.8, z: o(4.9, 6.2), pitch: o(1.5, 2), yaw: o(-3, -4), fov: o(47, 62) }, here = { ...base, x: o(0, .10), y: o(EYE + .05, 1.8), z: o(2.35, 4.2), pitch: o(-7.5, -5.5), yaw: o(-2, -3), fov: o(50, 64) }, up = { ...here, pitch: o(3.5, 3.5), yaw: o(-5, -6), focus: 6 };
  if (!v.reduced) { far.x += .10 * sin(v.clock * .09); far.y += .02 * sin(v.clock * .13); }
  // along the path; now and then the look goes up into the blossom, and at the end to the sun and the water
  const way = t => { const s = v.phase === 'walk' ? t : WALK, z = along({ phase: 'walk', t: s }), q = z - 5, ahead = -atan2(lane(q) - lane(z), 5) / R, end = rise(WALK - 9, WALK + 1.5, t), look = rise(7, 12, t) * (1 - rise(17, 23, t)); return { ...base, x: lane(z) * .92 + end * .35, y: EYE + .022 * sin(s * 3.3) * rise(0, 3, s) * (1 - rise(WALK - 5, WALK, s)), z, yaw: mix(ahead - 3 + 7 * look * sin(t * .3), o(-19, -23), end), pitch: 1.5 + look * 11 + end * o(-1.5, -1), fov: o(54, 66), focus: mix(4.2, 7, end), blur: .09 }; };
  let p; switch (v.phase) {
    case 'arrive': p = far; break;
    case 'approach': p = blend(far, here, rise(0, 7, v.t)); break;
    case 'pick': p = here; break;
    case 'bloom': p = blend(here, up, rise(2, 9, v.t)); break;
    case 'rest': p = up; break;
    case 'walk': p = blend(up, way(v.t), rise(0, 5.5, v.t)); break;
    // down to the flower on the water
    default: { p = way(WALK + v.t); const k = v.reduced ? 1 : rise(0, 8, v.t); p.y -= .30 * k; p.x += .10 * k; p.z -= .85 * k; const d = Math.hypot(FLOWER.x - p.x, FLOWER.z - p.z); p.pitch = mix(p.pitch, o(-19, -28), k); p.yaw = mix(p.yaw, o(-21, -18.5), k); p.focus = mix(p.focus, d + .3, k); p.fov = mix(p.fov, o(52, 62), k); }
  }
  if (!v.reduced) { const c = v.clock; p.y += .008 * sin(c * .62); p.pitch += .10 * sin(c * .41); p.yaw += .14 * sin(c * .29 + 1); } return { ...p, pitch: p.pitch * R, yaw: p.yaw * R };
}
