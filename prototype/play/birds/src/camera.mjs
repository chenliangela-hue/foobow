// Where the eye is: how far it has stepped towards the table, and how it leans.
const { sin } = Math;
export const poseFor = (v, act, lean = { x: 0, y: 0 }) => { const c = v.reduced ? 0 : v.clock, live = ['feed', 'hush', 'rest', 'shore'].includes(v.phase) ? 1 : .5; return { step: .17 * act.near, x: lean.x * .030 * live + .0035 * sin(c * .21), y: lean.y * .016 * live + .0030 * sin(c * .33 + 1) }; };
