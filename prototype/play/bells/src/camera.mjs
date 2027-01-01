// Where the eye is: how far it has stepped under the eave, and how it leans.
const { sin } = Math;
export const poseFor = (v, act, lean = { x: 0, y: 0 }) => { const c = v.reduced ? 0 : v.clock, live = ['hang', 'rest', 'shore'].includes(v.phase) ? 1 : .5; return { step: .085 * act.near, x: lean.x * .022 * live + .0030 * sin(c * .21), y: lean.y * .010 * live + .0022 * sin(c * .33 + 1) }; };
