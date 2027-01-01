// Signing in: pure rules, no page, no graphics, no network.
//
//   waking ─known→ home     waking ─closed→ closed     waking ─guest→ mail
//   mail ─send→ sending ⇢ code ─ask→ asking ─right→ opening ⇢ name ─take→ home ─rename→ name
//     ↑────refused───┘     └─other→ mail   └─wrong→ code          └ ⇢ home, for somebody who has a name already
//
// ⇢ passages are timed and can be skipped, but the lamp does not arrive before the letter is really on its way. Everything else waits for the visitor.
const LONG = { sending: 6.4, opening: 5.2 };
export const isMoving = v => v.phase in LONG;
export const createVisit = ({ reduced = false } = {}) => ({ phase: 'waking', t: 0, sent: false, named: false, reduced });
const go = (v, phase, more = {}) => settle({ ...v, phase, t: 0, ...more });
const over = v => v.reduced || v.t >= LONG[v.phase];
const settle = v => v.phase === 'sending' && v.sent && over(v) ? { ...v, phase: 'code', t: 0 } : v.phase === 'opening' && over(v) ? { ...v, phase: v.named ? 'home' : 'name', t: 0 } : v;
export function step(v, event, more = {}) {
  const at = (...p) => p.includes(v.phase);
  switch (event) {
    case 'closed': return at('waking') ? go(v, 'closed') : v;
    case 'guest': return at('waking', 'home') ? go(v, 'mail', { sent: false, named: false }) : v;
    case 'known': return at('waking') ? go(v, more.named ? 'home' : 'name', { named: !!more.named }) : v;
    case 'send': return at('mail') ? go(v, 'sending', { sent: false }) : v;
    case 'sent': return at('sending') ? settle({ ...v, sent: true }) : v;
    case 'refused': return at('sending') ? go(v, 'mail', { sent: false }) : at('asking') ? go(v, 'code') : v;
    case 'other': return at('code') ? go(v, 'mail', { sent: false }) : v;
    case 'ask': return at('code') ? go(v, 'asking') : v;
    case 'wrong': return at('asking') ? go(v, 'code') : v;
    case 'right': return at('asking') ? go(v, 'opening', { named: !!more.named }) : v;
    case 'take': return at('name') ? go(v, 'home', { named: true }) : v;
    case 'rename': return at('home') ? go(v, 'name') : v;
    case 'skip': return isMoving(v) ? settle({ ...v, t: Math.max(v.t, LONG[v.phase]) }) : v;
    default: return v;
  }
}
export const tick = (v, dt) => !(dt > 0) || !Number.isFinite(dt) ? v : settle({ ...v, t: v.t + Math.min(dt, .1) });
// What a person types or pastes ("271 828", full-width digits) becomes six digits or fewer.
export const digits = text => String(text ?? '').normalize('NFKC').replace(/\D/g, '').slice(0, 6);
