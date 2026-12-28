// The visit: pure rules, no page, no graphics, no clock of its own. It is one place at two hours.
//
//   somebody writes:   arrive ─enter→ approach ⇢ choose ─other:±1→ choose ─fold→ folding ⇢ ready ─release→ flight ⇢ shore ─again→ choose
//                                                          ready ─unfold→ opening ⇢ choose
//   a friend reads:    arrive ─enter→ landing ⇢ landed ─open→ unfolding ⇢ read ─reply→ daybreak ⇢ choose
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor, for as long as they like.
// A letter is one of a few written here. Its public name is all that a link carries: no names, nothing typed, nothing about who sends it.
export const LETTERS = ['wind', 'sleep', 'lamp', 'clear', 'thanks', 'slow', 'far', 'well'];
const NEXT = { approach: 'choose', folding: 'ready', opening: 'choose', flight: 'shore', landing: 'landed', unfolding: 'read', daybreak: 'choose' };
const LONG = { approach: 5.5, folding: 7, opening: 4, flight: 16, landing: 12, unfolding: 7, daybreak: 7 };
export const lengthOf = v => LONG[v.phase] ?? 0, isMoving = v => v.phase in NEXT, known = id => LETTERS.includes(id);
export const letterIn = address => { const id = new URL(address, 'https://foobow.com').searchParams.get('letter'); return known(id) ? id : null; };
// The link for a friend: this page and the public name of a letter. Whatever else the address held stays here.
export const linkFor = (id, address) => { const u = new URL(address, 'https://foobow.com'); u.search = known(id) ? `?letter=${id}` : ''; u.hash = ''; u.pathname = u.pathname.replace(/index\.html$/, ''); return u.href; };
export const createVisit = ({ reduced = false, letter = null } = {}) => ({ mode: known(letter) ? 'read' : 'send', phase: 'arrive', letter: known(letter) ? letter : LETTERS[0], t: 0, clock: 0, paused: false, reduced });
const go = (v, phase, more = {}) => { const n = { ...v, ...more, phase, t: 0 }; if (phase === 'choose') n.mode = 'send'; return v.reduced && phase in NEXT ? go(n, NEXT[phase]) : n; };
export function step(v, event) {
  if (event === 'back') return createVisit({ reduced: v.reduced, letter: v.mode === 'read' ? v.letter : null });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v; const at = p => v.phase === p;
  if (event === 'other:1' || event === 'other:-1') return at('choose') ? { ...v, letter: LETTERS[(LETTERS.indexOf(v.letter) + (event === 'other:1' ? 1 : -1) + LETTERS.length) % LETTERS.length] } : v;
  switch (event) {
    case 'skip': return isMoving(v) ? go(v, NEXT[v.phase]) : v;
    case 'enter': return at('arrive') ? go(v, v.mode === 'read' ? 'landing' : 'approach') : v;
    case 'fold': return at('choose') ? go(v, 'folding') : v;
    case 'unfold': return at('ready') ? go(v, 'opening') : v;
    case 'release': return at('ready') ? go(v, 'flight') : v;
    case 'again': return at('shore') ? go(v, 'choose') : v;
    case 'preview': return at('shore') ? createVisit({ reduced: v.reduced, letter: v.letter }) : v;
    case 'open': return at('landed') ? go(v, 'unfolding') : v;
    case 'reply': return at('read') ? go(v, 'daybreak') : v;
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const n = { ...v, t: v.t + dt, clock: v.clock + dt }; return isMoving(v) && n.t >= lengthOf(v) ? go(n, NEXT[v.phase]) : n;
}
// The only thing a visit leaves behind. Not the words, and not whether anybody read them.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'cloud-tower', activity: 'send-a-blessing', version: 1, date: day };
}
