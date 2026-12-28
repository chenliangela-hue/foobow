// Where the eye is at every moment. All angles in degrees until the end.
import { rise } from './act.mjs';
const mix = (a, b, t) => a + (b - a) * t, KEYS = ['x', 'y', 'z', 'pitch', 'yaw', 'fov', 'focus', 'blur', 'near', 'expose'], blend = (a, b, t) => Object.fromEntries(KEYS.map(k => [k, mix(a[k], b[k], t)])), R = Math.PI / 180, { sin } = Math;
export function poseFor(v, aspect, act) {
  const slim = Math.max(0, Math.min(1, (1.25 - aspect) / .75)), o = (a, b) => mix(a, b, slim), base = { x: 0, near: .5, expose: 1 }, u = v.t;
  const far = { ...base, y: 1.70, z: o(1.10, 1.5), pitch: o(-2.4, -1.5), yaw: o(0, -7), fov: o(52, 62), focus: 3.2, blur: .05 };
  const night = { ...base, x: .12, y: 1.60, z: o(1.90, 2.1), pitch: o(2.5, 4), yaw: o(0, -1), fov: o(50, 60), focus: 5, blur: .04 };
  const desk = { ...base, x: .02, y: 1.56, z: -.02, pitch: o(-7.2, -8), yaw: o(0, -5), fov: o(49, 63), focus: 1.26, blur: .075 };
  const bird = { ...base, x: .10, y: 1.46, z: o(-.42, -.22), pitch: o(-8, -8), yaw: o(3, 1), fov: o(43, 58), focus: 1.0, blur: .10 };
  const perch = { ...base, x: o(.04, -.05), y: 1.17, z: o(.06, .22), pitch: o(-1.5, -2), yaw: o(0, -1.5), fov: o(51, 63), focus: 1.25, blur: .05 };
  const read = { ...base, x: .02, y: 1.50, z: .06, pitch: o(-.6, -1.0), yaw: o(0, -3), fov: o(51, 64), focus: 1.32, blur: .055 };
  // out over the clouds, behind the letter, until it is with the others
  const wing = { ...base, x: -1.9, y: 2.0, z: -26, pitch: o(-4, -3), yaw: o(-13, -13.5), fov: o(48, 62), focus: 3.3, blur: .05 }, last = { ...base, x: -2.4, y: 2.7, z: -31, pitch: o(3.5, 1), yaw: o(-7, -19), fov: o(48, 60), focus: 30, blur: 0 };
  let p; switch (v.phase) {
    case 'arrive': p = v.mode === 'read' ? { ...night } : { ...far }; p.x += .05 * sin(v.clock * .11) * !v.reduced; break;
    case 'approach': p = blend(far, desk, rise(.2, 5.4, u)); break;
    case 'folding': p = blend(desk, bird, rise(.8, 6.2, u)); break;
    case 'ready': p = bird; break;
    case 'flight': { p = blend(bird, wing, rise(.5, 9.0, u)); p.y -= .42 * Math.exp(-(((u - 4.7) / 1.8) ** 2)); p = blend(p, last, rise(8.0, 15.8, u)); break; }
    case 'shore': p = { ...last, pitch: last.pitch + 1.2 * (v.reduced ? 1 : 1 - Math.exp(-u * .1)) }; break;
    case 'landing': p = blend(night, perch, rise(2.0, 11.6, u)); break;
    case 'landed': p = perch; break;
    case 'unfolding': p = blend(perch, read, rise(.4, 6.2, u)); break;
    case 'read': p = read; break;
    case 'daybreak': p = blend(read, desk, rise(.6, 6.4, u)); break;
    case 'opening': p = blend(bird, desk, rise(.2, 3.8, u)); break;
    default: p = desk;
  }
  p = { ...p }; if (!v.reduced) { const c = v.clock; p.y += .006 * sin(c * .62); p.pitch += .08 * sin(c * .41); p.yaw += .10 * sin(c * .29 + 1); } return { ...p, pitch: p.pitch * R, yaw: p.yaw * R };
}
