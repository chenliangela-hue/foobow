// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs'; import { FISH } from './place.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
export const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.15);
const shot = (wide, narrow) => (a, f) => { const w = tallness(a), p = blend(typeof wide === 'function' ? wide(f) : wide, typeof narrow === 'function' ? narrow(f) : narrow, w); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD }; };
// yaw above 0 looks to the left. focus: distance that is sharp. blur: how fast what lies behind softens. near: the same for what is close. deep: how far from the sharp distance everything is still sharp
export const SHOTS = {
  arrive: shot({ x: -.62, y: 1.17, z: 3.72, pitch: -.3, yaw: 0, fov: 37, focus: 3.0, blur: .5, near: .4, deep: 0 }, { x: 0, y: 1.20, z: 4.3, pitch: 3, yaw: 0, fov: 50, focus: 3.6, blur: .5, near: .4, deep: 0 }),
  choose: shot(f => ({ x: .06 + f.x * .10, y: 1.10, z: 2.50, pitch: -9.6, yaw: 0, fov: 38, focus: 1.80, blur: 1.0, near: .5, deep: .12 }), f => ({ x: f.x * .62, y: 1.24, z: 3.30, pitch: -5, yaw: 0, fov: 51, focus: 2.6, blur: 1.0, near: .5, deep: .12 })),
  near: shot(f => ({ x: f.x * 1.20 + .02, y: .585 + f.s * 1.25, z: f.z + .12 + f.s * 5.3, pitch: -4.6, yaw: f.x * 16, fov: 45, focus: .10 + f.s * 4.75, blur: .60, near: .30, deep: f.s * .85 }), f => ({ x: f.x * 1.12, y: .60 + f.s * 1.3, z: f.z + .16 + f.s * 6.0, pitch: -2.6, yaw: f.x * 12, fov: 60, focus: .14 + f.s * 5.45, blur: .60, near: .30, deep: f.s * .85 })),
  calm: shot(f => ({ x: f.x * 1.20 + .02, y: .60 + f.s * 1.2, z: f.z + .16 + f.s * 5.7, pitch: 1.0, yaw: f.x * 16, fov: 50, focus: 2.2, blur: .42, near: .16, deep: 0 }), f => ({ x: f.x * 1.12, y: .62 + f.s * 1.3, z: f.z + .20 + f.s * 6.3, pitch: .8, yaw: f.x * 12, fov: 62, focus: 2.4, blur: .42, near: .16, deep: 0 })),
  shore: shot({ x: .28, y: 1.30, z: -.62, pitch: .4, yaw: 17, fov: 51, focus: 12, blur: .5, near: .06, deep: 0 }, { x: .30, y: 1.32, z: -.64, pitch: 1, yaw: 1.2, fov: 65, focus: 12, blur: .5, near: .06, deep: 0 })
};
export function poseFor(v, aspect, act) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, f = act?.eye ?? FISH[v.fish], S = n => SHOTS[n](aspect, f), k = smooth(u);
  const p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), S('choose'), k), choose: () => S('choose'), near: () => blend(S('choose'), S('near'), k), play: () => S('near'), rest: () => blend(S('near'), S('calm'), smooth(v.t / 6)),
    // over the fish first, then out through the round window
    rise: () => { const a = S('calm'), b = S('shore'), q = blend(a, b, k), up = Math.sin(Math.PI * clamp(u * 1.25)) ** 2; q.y += up * .24; q.x = mix(a.x, b.x, smooth(u * 1.1)); q.focus = mix(a.focus, 12, smooth(u * 1.6)); return q; }, shore: () => S('shore') }[v.phase]();
  if (act && (v.phase === 'play' || v.phase === 'rest')) { p.focus = 1 / mix(1 / p.focus, 1 / 4.2, act.focus * .92); p.blur = mix(p.blur, .55, act.focus); }
  if (v.reduced) return p; return { ...p, x: p.x + .006 * Math.sin(v.clock * .23), y: p.y + .003 * Math.sin(v.clock * .42), pitch: p.pitch + (act ? act.kick * .010 : 0) };
}
