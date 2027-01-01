// Where things are in the two paintings of the study (parts of the painting, from its upper left corner), and how the light spreads.
// Both paintings show the same room: dark in the rain, and lit when the rain is over.
export const SHAPE = 1.5, LAMP = [.5, .795], FLAME = [.5, .724], MOON = [.52, .108], POND = .462;
// The three panes of glass: left, top, right, bottom.
export const PANES = [[.0323, .0185, .2985, .6044], [.31, .0185, .6892, .6044], [.7008, .0185, .967, .6044]];
// Which part of the painting fills a stage. The lamp stays inside it, a little above the lower edge.
export function cut(w, h) { const s = w / h; return s < SHAPE ? [.5 - s / SHAPE / 2, 0, s / SHAPE, 1] : [0, Math.max(0, Math.min(1 - SHAPE / s, LAMP[1] - .74 * SHAPE / s)), 1, SHAPE / s]; }
const clamp = u => Math.min(1, Math.max(0, u)), ease = u => u * u * (3 - 2 * u);
// From the moment the lamp is lit (seconds): the flame, the room's warmth, the rain and the garden outside. Resting, everything goes back, faster.
export const LONG = 7;
export const light = s => ({ flame: ease(clamp(s / .9)), room: ease(clamp((s - .2) / 2.6)), rain: 1 - ease(clamp((s - 1.6) / 3)), garden: ease(clamp((s - 2.2) / 4.4)) });
