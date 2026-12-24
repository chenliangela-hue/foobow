// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs'; import { CUT } from './act.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
export const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.15);
const shot = (wide, narrow) => a => { const p = blend(wide, narrow, tallness(a)); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD }; };
// yaw above 0 looks to the left
export const SHOTS = {
  arrive: shot({ x: -.6, y: 1.75, z: 9.6, pitch: .5, yaw: 0, fov: 44 }, { x: 1.75, y: 1.8, z: 11.0, pitch: 4.5, yaw: 0, fov: 56 }),
  play: shot({ x: .1, y: 1.42, z: 7.5, pitch: -4.5, yaw: 0, fov: 50 }, { x: 1.75, y: 1.7, z: 10.1, pitch: .5, yaw: 0, fov: 60 }),
  rest: shot({ x: .4, y: 1.55, z: 8.0, pitch: -1.0, yaw: 0, fov: 50 }, { x: 1.75, y: 1.75, z: 10.3, pitch: 1.5, yaw: 0, fov: 60 }),
  push: shot({ x: .9, y: 1.7, z: 5.6, pitch: 1.0, yaw: 0, fov: 52 }, { x: .9, y: 1.9, z: 7.4, pitch: 1.0, yaw: 0, fov: 62 }),
  stars: shot({ x: .4, y: 1.9, z: 6.4, pitch: 47, yaw: 0, fov: 58 }, { x: .4, y: 1.9, z: 7.4, pitch: 58, yaw: 0, fov: 66 }),
  shore: shot({ x: -.7, y: 1.55, z: 7.6, pitch: 5.0, yaw: 0, fov: 54 }, { x: .75, y: 2.0, z: 11.4, pitch: -8.5, yaw: 1.5, fov: 64 })
};
export function poseFor(v, aspect) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, S = n => SHOTS[n](aspect);
  const p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), S('play'), smooth(u)), play: () => S('play'), rest: () => blend(S('play'), S('rest'), smooth(v.t / 8)),
    // after the boat, up to the stars, and down again far from any shore
    board: () => { if (u < CUT) { const q = u / CUT; return blend(blend(S('rest'), S('push'), smooth(q * 1.25)), S('stars'), smooth((q - .42) / .58)); } return blend(S('stars'), S('shore'), smooth((u - CUT) / (1 - CUT))); }, shore: () => S('shore') }[v.phase]();
  if (v.reduced) return p; return { ...p, x: p.x + .05 * Math.sin(v.clock * .17), y: p.y + .028 * Math.sin(v.clock * .29) };
}
