// Where the eye is at every moment. All angles in degrees until the end.
import { EYE, STAND, SOUNDS, DECK } from './place.mjs'; import { rise } from './act.mjs';
const mix = (a, b, t) => a + (b - a) * t, KEYS = ['x', 'y', 'z', 'pitch', 'yaw', 'fov', 'focus', 'blur', 'near', 'expose'], blend = (a, b, t) => Object.fromEntries(KEYS.map(k => [k, mix(a[k], b[k], t)])), R = Math.PI / 180, { sin, cos, exp } = Math;
// a step towards a sound, once it has opened: how far, how much closer the look, and where it is sharp
const LEAN = [{ far: .52, fov: -9, focus: 3.6 }, { far: .30, fov: -5, focus: 7 }, { far: .50, fov: -8, focus: 3.4 }];
export function poseFor(v, aspect, act) {
  const slim = Math.max(0, Math.min(1, (1.25 - aspect) / .75)), o = (a, b) => mix(a, b, slim), base = { focus: 5, blur: .10, near: .5, expose: 1 };
  const far = { ...base, x: o(.10, .05), y: DECK + 1.62, z: o(4.55, 5.0), pitch: o(-3.2, -1), yaw: o(1.5, 3), fov: o(47, 62), focus: 5.4 };
  const here = () => { const p = { ...base, x: 0, y: EYE, z: STAND, pitch: act.tilt / R + o(-2.2, -1), yaw: -act.look / R, fov: o(56, 68) }; SOUNDS.forEach((s, i) => { const k = act.near[i] * act.open[i] * (1 - .55 * act.all), l = LEAN[i]; p.x += sin(s.at) * l.far * k; p.z -= cos(s.at) * l.far * k; p.fov += l.fov * k; p.focus = mix(p.focus, l.focus, k); });
    // a narrow window sees the boat only in part: then the look goes to its lamp
    { const k = act.near[0] * slim; p.yaw -= 13 * k; p.pitch -= 5 * k; p.fov += 4 * k; } return p; };
  const seat = { ...base, x: .18, y: DECK + .86, z: -.42, pitch: o(2.2, 4.5), yaw: o(-13, -20), fov: o(58, 68), focus: 7, blur: .07 };
  let p; switch (v.phase) {
    case 'arrive': p = { ...far, x: far.x + .05 * sin(v.t * .11), y: far.y + .012 * sin(v.t * .17) }; break;
    case 'approach': { p = blend(far, here(), rise(0, 7.5, v.t)); p.y += .014 * sin(v.t * 5.2) * rise(.3, 2, v.t) * rise(7, 5, v.t) * 0; break; }
    case 'settle': p = blend(here(), seat, rise(.2, 6.5, v.t)); break;
    case 'shore': { p = { ...seat }; const k = 1 - exp(-v.t * .12); p.pitch += 1.6 * k; break; }
    default: p = here();
  }
  if (!v.reduced) { const c = v.clock; p.y += .007 * sin(c * .62); p.pitch += .09 * sin(c * .41); p.yaw += .12 * sin(c * .29 + 1); } return { ...p, pitch: p.pitch * R, yaw: p.yaw * R };
}
