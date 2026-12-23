// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.15);
const shot = (wide, narrow) => a => { const p = blend(wide, narrow, tallness(a)); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD }; };
// soft: how far the shore falls out of focus. blur: how fast things behind the flower do
export const SHOTS = {
  arrive: shot({ x: -.95, y: .98, z: 4.7, pitch: 1.4, yaw: 0, fov: 34, soft: 1.0, blur: 1.2 }, { x: .10, y: .95, z: 4.9, pitch: 4.5, yaw: 0, fov: 48, soft: 1.0, blur: 1.2 }),
  look: shot({ x: .20, y: 1.10, z: 2.46, pitch: -17.8, yaw: 0, fov: 37, soft: 2.0, blur: 3.6 }, { x: .27, y: 1.40, z: 2.35, pitch: -20, yaw: 0, fov: 50, soft: 2.0, blur: 3.6 }),
  shore: shot({ x: -1.02, y: 1.02, z: 4.15, pitch: -1.2, yaw: 0, fov: 37, soft: .5, blur: .8 }, { x: .10, y: 1.14, z: 4.7, pitch: -14, yaw: 0, fov: 50, soft: .5, blur: .8 })
};
export function poseFor(v, aspect) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, S = n => SHOTS[n](aspect);
  let p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), S('look'), smooth(u)), look: () => S('look'), follow: () => blend(S('look'), S('shore'), smooth(u)), shore: () => S('shore') }[v.phase]();
  return v.reduced ? p : { ...p, x: p.x + .022 * Math.sin(v.clock * .29), y: p.y + .010 * Math.sin(v.clock * .41) };
}
