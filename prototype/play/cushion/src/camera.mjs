// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs'; import { SEATS } from './hall.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
export const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.15);
const shot = (wide, narrow) => (a, s) => { const w = tallness(a), p = blend(typeof wide === 'function' ? wide(s) : wide, typeof narrow === 'function' ? narrow(s) : narrow, w); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD }; };
// yaw above 0 looks to the left. focus: distance that is sharp. blur: how fast what lies behind softens. near: the same for what is close
export const SHOTS = {
  arrive: shot({ x: .62, y: 1.42, z: 8.5, pitch: .5, yaw: 13, fov: 40, focus: 4.6, blur: .5, near: .5 }, { x: 0, y: 1.45, z: 8.9, pitch: 5.5, yaw: 0, fov: 54, focus: 4.6, blur: .5, near: .5 }),
  choose: shot({ x: 0, y: 1.72, z: 7.7, pitch: -15.5, yaw: 0, fov: 38, focus: 3.7, blur: .7, near: .5 }, { x: 0, y: 2.05, z: 8.7, pitch: -17, yaw: 0, fov: 46, focus: 4.7, blur: .7, near: .5 }),
  sit: shot(s => ({ x: s.x, y: .96, z: s.z + .05, pitch: -1.2, yaw: Math.atan2(s.x, s.z + 1.1) / RAD, fov: 54, focus: Math.max(1.5, s.z - 1.72), blur: .36, near: .3 }), s => ({ x: s.x * .8, y: .95, z: s.z + .25, pitch: 3.5, yaw: Math.atan2(s.x * .8, s.z + 1.2) / RAD, fov: 62, focus: Math.max(1.6, s.z - 1.6), blur: .36, near: .3 })),
  shore: shot({ x: .95, y: 1.38, z: 2.55, pitch: 6.5, yaw: 21, fov: 47, focus: 9, blur: .8, near: .10 }, { x: .30, y: 1.35, z: 1.7, pitch: 0, yaw: 9, fov: 62, focus: 9, blur: .8, near: .10 })
};
export function poseFor(v, aspect) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, s = SEATS[v.seat], S = n => SHOTS[n](aspect, s), lift = p => ({ ...p, y: p.y + Math.sin(Math.PI * smooth(u)) * .32 });
  const p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), S('choose'), smooth(u)), choose: () => S('choose'), sit: () => blend(S('choose'), S('sit'), smooth(u)), breathe: () => S('sit'), rest: () => S('sit'), rise: () => lift(blend(S('sit'), S('shore'), smooth(u))), shore: () => S('shore') }[v.phase]();
  if (v.reduced) return p; const b = Math.sin(v.clock * .42) * .004 + (v.lungs || 0) * .012; return { ...p, x: p.x + .010 * Math.sin(v.clock * .23), y: p.y + b, pitch: p.pitch + (v.lungs || 0) * .006 };
}
