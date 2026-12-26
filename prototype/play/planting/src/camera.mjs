// One camera for the whole visit. Visit state in, pose out. The horizon is always level.
import { DURATION } from './visit.mjs';
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = t => (t = clamp(t)) * t * t * (t * (t * 6 - 15) + 10);
const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.6 - aspect) / 1.15);
const shot = (wide, narrow) => a => { const p = blend(wide, narrow, tallness(a)); return { ...p, pitch: p.pitch * RAD, yaw: p.yaw * RAD }; };
// focus: distance that is sharp. blur: how fast what lies behind softens. near: the same for what is close
export const SHOTS = {
  arrive: shot({ x: -.62, y: .74, z: 2.55, pitch: -1.5, yaw: 0, fov: 37, focus: 2.6, blur: .8, near: .8 }, { x: .02, y: .74, z: 2.75, pitch: 2.5, yaw: 0, fov: 50, focus: 2.75, blur: .8, near: .8 }),
  choose: shot({ x: 0, y: 1.02, z: 1.95, pitch: -19.5, yaw: 0, fov: 38, focus: 2.15, blur: 1.1, near: .6 }, { x: 0, y: 1.16, z: 2.15, pitch: -21, yaw: 0, fov: 50, focus: 2.35, blur: 1.1, near: .6 }),
  water: shot({ x: .06, y: .66, z: 1.52, pitch: -13.5, yaw: 0, fov: 38, focus: 1.58, blur: 1.25, near: .12 }, { x: .10, y: .82, z: 1.85, pitch: -15, yaw: 0, fov: 48, focus: 1.93, blur: 1.4, near: .12 }),
  shore: shot({ x: -1.55, y: .95, z: 6.7, pitch: 7.6, yaw: 0, fov: 41, focus: 6.8, blur: 1.6, near: .8 }, { x: .35, y: 1.15, z: 8.2, pitch: -6.5, yaw: -3.5, fov: 54, focus: 8.3, blur: 1.6, near: .8 })
};
export function poseFor(v, aspect) {
  const u = v.phase in DURATION ? v.t / DURATION[v.phase] : 0, S = n => SHOTS[n](aspect), at = v.phase === 'choose' ? 0 : v.spot.x, near = p => ({ ...p, x: p.x + at * .8, z: p.z + v.spot.z * .8 });
  let p = { arrive: () => S('arrive'), approach: () => blend(S('arrive'), v.home ? near(S('water')) : S('choose'), smooth(u)), choose: () => S('choose'), plant: () => blend(S('choose'), near(S('water')), smooth(u)), settle: () => near(S('water')), water: () => near(S('water')), rest: () => near(S('water')), years: () => blend(near(S('water')), { ...S('shore'), x: S('shore').x + v.spot.x * .5 }, smooth(u * 1.12)), shore: () => ({ ...S('shore'), x: S('shore').x + v.spot.x * .5 }) }[v.phase]();
  return v.reduced ? p : { ...p, x: p.x + .014 * Math.sin(v.clock * .29), y: p.y + .007 * Math.sin(v.clock * .41) };
}
