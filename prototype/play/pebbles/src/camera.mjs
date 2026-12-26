// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
export const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.1);
const shot = (wide, narrow) => a => { const p = blend(wide, narrow, tallness(a)); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD }; };
// yaw above 0 looks to the left. focus: metres. blur: how quickly things go soft beyond it. near: the same in front of it
export const SHOTS = {
  arrive: shot({ x: -.95, y: 1.02, z: 4.7, pitch: -4.6, yaw: 0, fov: 34, focus: 4.6, blur: 3.4, near: .8 }, { x: .02, y: 1.25, z: 5.6, pitch: -4.0, yaw: 0, fov: 42, focus: 5.4, blur: 3.0, near: .8 }),
  play: shot({ x: -.42, y: 1.12, z: 3.95, pitch: -11.0, yaw: 0, fov: 36, focus: 3.7, blur: 2.7, near: .55 }, { x: .0, y: 1.32, z: 4.45, pitch: -13.6, yaw: 0, fov: 40, focus: 4.1, blur: 2.6, near: .55 }),
  rest: shot({ x: -.38, y: .92, z: 3.75, pitch: -5.6, yaw: 0, fov: 36, focus: 3.7, blur: 3.0, near: .7 }, { x: .0, y: 1.05, z: 4.45, pitch: -6.4, yaw: 0, fov: 40, focus: 4.4, blur: 2.8, near: .7 }),
  shore: shot({ x: -.62, y: .40, z: 3.7, pitch: 1.6, yaw: 0, fov: 36, focus: 3.7, blur: 2.4, near: .8 }, { x: .0, y: .46, z: 4.6, pitch: -2.4, yaw: 0, fov: 42, focus: 4.6, blur: 2.2, near: .8 })
};
export function poseFor(v, aspect) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, S = n => SHOTS[n](aspect);
  const p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), S('play'), smooth(u)), play: () => S('play'), rest: () => blend(S('play'), S('rest'), smooth(v.t / 5)), moon: () => blend(S('rest'), S('shore'), smooth(u / .58)), shore: () => S('shore') }[v.phase]();
  if (v.reduced) return p; return { ...p, x: p.x + .012 * Math.sin(v.clock * .17), y: p.y + .008 * Math.sin(v.clock * .23) };
}
