// Where the eye is at every moment. All angles in degrees until the end.
import { EYE } from './place.mjs'; import { rise, boatAt, inBoat } from './act.mjs';
const mix = (a, b, t) => a + (b - a) * t, KEYS = ['x', 'y', 'z', 'pitch', 'yaw', 'fov', 'focus', 'blur', 'near', 'expose'], blend = (a, b, t) => Object.fromEntries(KEYS.map(k => [k, mix(a[k], b[k], t)])), R = Math.PI / 180, { sin, exp } = Math;
export function poseFor(v, aspect) {
  const slim = Math.max(0, Math.min(1, (1.25 - aspect) / .75)), o = (a, b) => mix(a, b, slim), base = { focus: 5.5, blur: .10, near: .5, expose: 1 };
  const far = { ...base, x: o(-.4, .1), y: 1.95, z: o(4.6, 5.6), pitch: o(1.5, 3), yaw: o(-3, -4), fov: o(46, 60) }, here = { ...base, x: o(.05, .1), y: o(EYE, 1.8), z: o(2.3, 3.9), pitch: o(-6.6, -5.5), yaw: o(-5, -3.5), fov: o(48, 64) }, up = { ...here, pitch: o(-1.2, -1), z: here.z - .1 };
  const seat = () => { const b = boatAt(v), c = inBoat(b, [-1.45, 1.12, 0]); return { ...base, x: c[0], y: c[1], z: c[2], yaw: (v.phase === 'ride' ? mix(b[6], b[3], rise(5, 13, v.t)) : b[3]) / R - 90, pitch: o(-3.5, 1.5), fov: o(54, 66), focus: 7, blur: .06 }; };
  let p; switch (v.phase) {
    case 'arrive': p = { ...far, x: far.x + .10 * sin(v.t * .09), y: far.y + .02 * sin(v.t * .13) }; break;
    case 'approach': p = blend(far, here, rise(0, 7, v.t)); break;
    case 'pick': p = here; break;
    case 'clear': p = blend(here, up, rise(2, 9, v.t)); break;
    case 'rest': p = up; break;
    case 'ride': { const s = seat(), k = rise(0, 5.2, v.t); p = blend(up, s, k); p.y += .35 * 4 * k * (1 - k); const look = rise(12, 17, v.t) * (1 - rise(20, 26, v.t)); p.pitch += look * 5; break; }
    default: { p = seat(); const k = 1 - exp(-v.t * .16); p.y += .25 * k; p.pitch += 1.5 * k; }
  }
  if (!v.reduced) { const c = v.clock; p.y += .010 * sin(c * .62); p.pitch += .10 * sin(c * .41); p.yaw += .14 * sin(c * .29 + 1); } return { ...p, pitch: p.pitch * R, yaw: p.yaw * R };
}
