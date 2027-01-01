// Where the visitor's eye is: beside the step while they write, over the six lamps, and a little higher when the lamps have made their ring.
import { ease } from '../../together/src/act.mjs';
const R = Math.PI / 180, KEYS = ['x', 'y', 'z', 'pitch', 'yaw', 'roll', 'fov', 'focus', 'blur', 'near', 'shift', 'aside', 'expose'], mix = (a, b, t) => t <= 0 ? a : t >= 1 ? b : Object.fromEntries(KEYS.map(k => [k, a[k] + (b[k] - a[k]) * t]));
const pose = o => ({ x: 0, y: 1, z: 0, yaw: 0, roll: 0, fov: 50, focus: 4, blur: 0, near: .5, shift: 0, aside: 0, expose: 1, ...o, pitch: (o.pitch ?? 0) * R });
export function posesFor(tall) {
  return {
    mail: pose({ y: .92, z: .55 + .1 * tall, pitch: -6.5, fov: 48 + 14 * tall, aside: .40 * (1 - tall), shift: 0, focus: 2.9 + 3.2 * tall, blur: .04 * (1 - tall) }),
    code: pose({ y: 1.08, z: .30, pitch: -9, fov: 46 + 10 * tall, shift: -.10 + .02 * tall, focus: 3.2, blur: .035 }),
    name: pose({ y: 1.55, z: .4 + .6 * tall, pitch: -7, fov: 46 + 12 * tall, shift: -.34 + .06 * tall, focus: 5, blur: .02 }),
    home: pose({ y: 1.45, z: 1.5 + .5 * tall, pitch: -5, fov: 46 + 12 * tall, aside: .30 * (1 - tall), shift: -.14 + .03 * tall, focus: 6, blur: .01 })
  };
}
const OF = { waking: 'mail', closed: 'mail', mail: 'mail', sending: 'code', code: 'code', asking: 'code', opening: 'name', name: 'name', home: 'home' }, SLOW = { sending: 5.5, opening: 5, home: 5, mail: 2.6, code: 1.2, name: 2.6 };
// The eye remembers where it came from, so that every way through the page is one movement.
export function createEye(tall) { let from = null, at = null, phase = '', t = 0; return { pose(visit, act, dt, still = false) { const P = posesFor(tall()), goal = P[OF[visit.phase]]; if (visit.phase !== phase) { from = at; t = 0; phase = visit.phase; } t += dt; at = still || !from ? goal : mix(from, goal, ease(t / (SLOW[phase] ?? 2))); const s = still ? 0 : 1; return { ...at, x: at.x + s * .04 * Math.sin(act.now * .13), y: at.y + s * .02 * Math.sin(act.now * .17) }; } }; }
