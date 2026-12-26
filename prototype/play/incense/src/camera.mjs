// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
export const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.15);
const shot = (wide, narrow) => (a, f) => { const w = tallness(a), p = blend(typeof wide === 'function' ? wide(f) : wide, typeof narrow === 'function' ? narrow(f) : narrow, w); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD }; };
// yaw above 0 looks to the left. focus: distance that is sharp. blur: how fast what lies behind softens. near: the same for what is close. deep: how far from the sharp distance everything is still sharp
export const SHOTS = {
  arrive: shot({ x: -1.5, y: 3.0, z: 12.2, pitch: -.6, yaw: 0, fov: 33, focus: 12, blur: 2.4, near: 2, deep: 1.6 }, { x: .0, y: 3.4, z: 15.5, pitch: 1.5, yaw: 0, fov: 42, focus: 15.5, blur: 2.4, near: 2, deep: 1.6 }),
  choose: shot(f => ({ x: -1.55 + f[0] * .16, y: 4.3, z: 8.3, pitch: -27.5, yaw: 3, fov: 38, focus: 8.3 - f[2] * .5, blur: 3.0, near: 3, deep: 1.0 }), f => ({ x: -1.75 + f[0] * .20, y: 5.2, z: 11.0, pitch: -24.0, yaw: 0, fov: 42, focus: 11.0 - f[2] * .5, blur: 3.0, near: 3, deep: 1.2 })),
  play: shot({ x: -.10, y: 2.95, z: 9.8, pitch: -2.0, yaw: 0, fov: 46, focus: 9.7, blur: 3.0, near: 3, deep: 1.6 }, { x: .0, y: 3.2, z: 12.6, pitch: -1.0, yaw: 0, fov: 51, focus: 12.5, blur: 3.0, near: 3, deep: 1.8 }),
  rest: shot({ x: -.50, y: 2.55, z: 7.7, pitch: -2.6, yaw: -3, fov: 47, focus: 7.6, blur: 3.0, near: 3, deep: 1.6 }, { x: .0, y: 2.8, z: 11.2, pitch: -2.0, yaw: 0, fov: 50, focus: 11.1, blur: 3.0, near: 3, deep: 1.8 }),
  dive: shot({ x: .10, y: 2.62, z: 1.35, pitch: 7, yaw: -2, fov: 56, focus: 1.1, blur: 1.2, near: .5, deep: .5 }, { x: .05, y: 2.62, z: 1.4, pitch: 6, yaw: 0, fov: 62, focus: 1.1, blur: 1.2, near: .5, deep: .5 }),
  emerge: shot({ x: -5, y: 2.2, z: 46, pitch: 5, yaw: 3, fov: 50, focus: 60, blur: 0, near: 0, deep: 0 }, { x: 0, y: 2.2, z: 60, pitch: 7, yaw: 0, fov: 60, focus: 60, blur: 0, near: 0, deep: 0 }),
  shore: shot({ x: -8.6, y: 8.6, z: 32, pitch: 3.2, yaw: 0, fov: 46, focus: 60, blur: 0, near: 0, deep: 0 }, { x: .4, y: 11.5, z: 43, pitch: -11.5, yaw: 0, fov: 56, focus: 60, blur: 0, near: 0, deep: 0 })
};
export function poseFor(v, aspect, act) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, f = act?.eye ?? [-2.7, 0, 1.7], S = n => SHOTS[n](aspect, f), k = smooth(u);
  const p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), S('choose'), k), choose: () => S('choose'), kindle: () => blend(S('choose'), S('play'), smooth(u * 1.8)), play: () => S('play'), rest: () => blend(S('play'), S('rest'), smooth(v.t / 9)),
    // into the little mountain, and out among the great one
    rise: () => { if (u < .47) { const q = u / .47, e = q * q * (1.6 - .6 * q); return blend(S('rest'), S('dive'), e); } const q = (u - .47) / .53; return blend(S('emerge'), S('shore'), 1 - (1 - q) ** 2.6); }, shore: () => S('shore') }[v.phase]();
  const far = v.phase === 'shore' || v.phase === 'rise' && u >= .47; if (v.reduced) return p; const m = far ? 8 : 1;
  return { ...p, x: p.x + .05 * m * Math.sin(v.clock * .19), y: p.y + .022 * m * Math.sin(v.clock * .31) };
}
