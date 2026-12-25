// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
export const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.1);
const shot = (wide, narrow) => a => { const p = blend(wide, narrow, tallness(a)); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD, away: p.away * RAD }; };
// yaw above 0 looks to the left. away: how far the distant mountains are turned, so that the summit always stands free. focus: metres. blur: how quickly things go soft beyond it. near: the same in front of it
export const SHOTS = {
  arrive: shot({ x: .2, y: 1.55, z: 8.4, pitch: 5.6, yaw: 13, fov: 37, focus: 8.4, blur: .30, near: .5, away: -13.4 }, { x: .5, y: 1.6, z: 12.0, pitch: 7.0, yaw: 6, fov: 40, focus: 12, blur: .3, near: .5, away: -1 }),
  play: shot({ x: -.42, y: 1.40, z: 2.90, pitch: 5.6, yaw: 9, fov: 44, focus: 2.45, blur: .42, near: .8, away: -13.4 }, { x: -.45, y: .92, z: 3.05, pitch: 9.0, yaw: -1.4, fov: 56, focus: 2.65, blur: .36, near: .8, away: 5 }),
  rest: shot({ x: -.50, y: 1.40, z: 3.35, pitch: 5.8, yaw: 9.5, fov: 44, focus: 3.0, blur: .24, near: .7, away: -13.4 }, { x: -.50, y: .95, z: 3.4, pitch: 9.4, yaw: -1.4, fov: 56, focus: 3.0, blur: .22, near: .7, away: 5 }),
  shore: shot({ x: -.1, y: 1.45, z: 6.6, pitch: 6.0, yaw: 12, fov: 38, focus: 6.4, blur: .20, near: .5, away: -13.4 }, { x: .2, y: 1.5, z: 9.6, pitch: 2.8, yaw: 5, fov: 47, focus: 9.6, blur: .2, near: .5, away: -1 })
};
export function poseFor(v, aspect) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, S = n => SHOTS[n](aspect);
  const p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), S('play'), smooth(u)), play: () => S('play'), rest: () => blend(S('play'), S('rest'), smooth(v.t / 6)), dawn: () => blend(S('rest'), S('shore'), smooth((v.t - 7.5) / 8.5)), shore: () => S('shore') }[v.phase]();
  if (v.reduced) return p; return { ...p, x: p.x + .010 * Math.sin(v.clock * .17), y: p.y + .007 * Math.sin(v.clock * .23) };
}
