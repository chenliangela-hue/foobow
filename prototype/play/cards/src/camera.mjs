// The visitor's eye: low over the water, before the line. When they hold a card of their own the line steps back.
import { ease } from '../../together/src/act.mjs';
const R = Math.PI / 180, KEYS = ['x', 'y', 'z', 'pitch', 'yaw', 'roll', 'fov', 'focus', 'blur', 'near', 'shift', 'aside', 'expose'], mix = (a, b, t) => t <= 0 ? a : t >= 1 ? b : Object.fromEntries(KEYS.map(k => [k, a[k] + (b[k] - a[k]) * t])), pose = o => ({ x: 0, y: 1, z: 0, yaw: 0, roll: 0, fov: 46, focus: 3, blur: 0, near: .5, shift: 0, aside: 0, expose: 1, ...o, pitch: (o.pitch ?? 0) * R });
export function posesFor(tall) {
  return {
    far: pose({ y: 1.15, z: 1.3, pitch: -1.5, fov: 46 + 14 * tall, focus: 5, blur: .02 }),
    look: pose({ y: .98 + .10 * tall, z: .45 + .55 * tall, pitch: -2.4 - 1.2 * tall, fov: 45 + 11 * tall, shift: -.02 - .10 * tall, focus: 3.07 + .88 * tall, blur: .07 }),
    make: pose({ y: 1.02 + .12 * tall, z: .62 + .78 * tall, pitch: -2.0 - 1.0 * tall, fov: 45 + 12 * tall, shift: .02 - .20 * tall, aside: .16 * (1 - tall), focus: 2.84 + 1.18 * tall, blur: .30 })
  };
}
const OF = { waking: 'far', closed: 'far', away: 'far', resting: 'far', look: 'look', hanging: 'look', make: 'make', asking: 'make' }, SLOW = { look: 3.2, hanging: 3.4, make: 2.4 };
export function createEye(tall) { let from = null, at = null, goal_ = '', phase = '', t = 0; return { pose(visit, act, dt, still = false) { const P = posesFor(tall()), goal = OF[visit.phase]; if (visit.phase !== phase) { if (goal !== goal_) { from = at; t = 0; } phase = visit.phase; goal_ = goal; } t += dt; at = still || !from ? P[goal] : mix(from, P[goal], ease(t / (SLOW[phase] ?? 2.6))); const s = still ? 0 : 1; return { ...at, x: at.x + s * .03 * Math.sin(act.now * .13), y: at.y + s * .012 * Math.sin(act.now * .17) }; } }; }
