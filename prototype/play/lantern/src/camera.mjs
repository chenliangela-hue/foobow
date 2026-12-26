// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs'; import { HIGH } from './place.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
export const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.1);
const shot = (wide, narrow) => a => { const p = blend(wide, narrow, tallness(a)); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD }; };
// yaw above 0 looks to the left. focus: metres. blur: how quickly things go soft beyond it. near: the same in front of it
export const SHOTS = {
  arrive: shot({ x: -.50, y: 1.92, z: 6.4, pitch: 2.2, yaw: 6.5, fov: 40, focus: 6.4, blur: .10, near: .6 }, { x: .05, y: 1.95, z: 6.9, pitch: 3.0, yaw: 0, fov: 52, focus: 6.8, blur: .10, near: .6 }),
  play: shot({ x: -.42, y: 1.62, z: 2.70, pitch: -1.0, yaw: 2.0, fov: 44, focus: 2.62, blur: .26, near: .8 }, { x: .0, y: 1.42, z: 2.95, pitch: -1.5, yaw: 0, fov: 56, focus: 2.85, blur: .24, near: .8 }),
  follow: shot({ x: -.42, y: 1.62, z: 2.75, pitch: 25, yaw: 1.0, fov: 47, focus: 9, blur: .10, near: .5 }, { x: 0, y: 1.42, z: 3.0, pitch: 27, yaw: 0, fov: 58, focus: 9, blur: .10, near: .5 }),
  rest: shot({ x: -.55, y: 1.70, z: -.35, pitch: 10, yaw: 1.0, fov: 50, focus: 40, blur: .16, near: .16 }, { x: -.2, y: 1.7, z: -.4, pitch: 13, yaw: 0, fov: 64, focus: 40, blur: .16, near: .16 }),
  shore: shot({ x: HIGH[0], y: HIGH[1], z: HIGH[2], pitch: -3.2, yaw: -2, fov: 48, focus: 6.0, blur: .16, near: .8 }, { x: HIGH[0], y: HIGH[1], z: HIGH[2], pitch: -1.5, yaw: 0, fov: 62, focus: 6.6, blur: .16, near: .8 })
};
export function poseFor(v, aspect) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, S = n => SHOTS[n](aspect);
  const p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), S('play'), smooth(u)), play: () => S('play'), rise: () => v.t < 7.5 ? blend(S('play'), S('follow'), smooth((v.t - .8) / 6.5)) : blend(S('follow'), S('rest'), smooth((v.t - 7.5) / 8.5)), rest: () => S('rest'), drift: () => { const q = blend(S('rest'), S('shore'), smooth(u)); return { ...q, pitch: q.pitch - .20 * Math.sin(Math.PI * smooth(u)) }; }, shore: () => S('shore') }[v.phase]();
  if (v.reduced) return p; return { ...p, x: p.x + .012 * Math.sin(v.clock * .17), y: p.y + .008 * Math.sin(v.clock * .23) };
}
