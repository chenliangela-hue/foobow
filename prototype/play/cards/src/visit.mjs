// The line of cards: pure rules, no page, no graphics, no network.
//
//   waking ─closed→ closed    waking ─resting→ resting    waking ─away→ away
//   waking ─open→ look ─make→ make ─ask→ asking ─hung→ hanging ⇢ look
//                   ↑──leave────┘  ↑─refused─┘
// ⇢ is timed and can be skipped. Everything else waits for the visitor.
export const LONG = { hanging: 5.2 };
export const isMoving = v => v.phase in LONG;
export const createVisit = ({ reduced = false } = {}) => ({ phase: 'waking', t: 0, reduced });
const over = v => v.reduced || v.t >= LONG[v.phase], settle = v => v.phase === 'hanging' && over(v) ? { ...v, phase: 'look', t: 0 } : v, go = (v, phase) => settle({ ...v, phase, t: 0 });
const WAYS = { waking: { closed: 'closed', resting: 'resting', away: 'away', open: 'look' }, look: { make: 'make', resting: 'resting' }, make: { leave: 'look', ask: 'asking', resting: 'resting' }, asking: { refused: 'make', hung: 'hanging', resting: 'resting' } };
export function step(v, event) { const to = WAYS[v.phase]?.[event]; if (to) return go(v, to); return event === 'skip' && isMoving(v) ? settle({ ...v, t: LONG[v.phase] }) : v; }
export const tick = (v, dt) => !(dt > 0) || !Number.isFinite(dt) ? v : settle({ ...v, t: v.t + Math.min(dt, .1) });

// The cards on the line and the one in front of the visitor.
export const createLine = () => ({ cards: [], at: 0, more: false });
const within = (l, at) => Math.max(0, Math.min(l.cards.length - 1, at));
export const add = (l, cards, more) => { const have = new Set(l.cards.map(c => c.id)); return { ...l, cards: [...l.cards, ...cards.filter(c => !have.has(c.id))], more: !!more }; };
export const move = (l, by) => { const at = within(l, l.at + by); return at === l.at ? l : { ...l, at }; };
export const first = (l, card) => ({ ...l, cards: [card, ...l.cards.filter(c => c.id !== card.id)], at: 0 });
export const without = (l, id) => { const i = l.cards.findIndex(c => c.id === id); if (i < 0) return l; const cards = l.cards.filter(c => c.id !== id), next = { ...l, cards }; return { ...next, at: within(next, i < l.at ? l.at - 1 : l.at) }; };
export const lit = (l, id) => ({ ...l, cards: l.cards.map(c => c.id === id ? { ...c, lit: true } : c) });
export const hungry = l => l.more && l.at > l.cards.length - 6;
