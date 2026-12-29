// Picture cards: the small function on the web host between the pages and the functions of migration 0007.
//
//   GET  /api/cards                    -> {"open": false} or {"open": true, "resting": bool, "cards": [...], "more": bool, "person": null or {"name": 0..15 or null}}
//   GET  /api/cards?of=open            -> only {"open": ...}: whether the menus may name these pages
//   GET  /api/cards?after=<card>       the next cards on the line          GET /api/cards?of=mine    the person's own cards, with their lamps
//   POST {"do": "share", "activity", "month", "sentence"}                  hangs one up
//   POST {"do": "back", "card"}        takes one's own card back           POST {"do": "all"}        sees everybody again
//   POST {"do": "lamp" | "block", "card"}     POST {"do": "report", "card", "why": 0..2}
//
// Closed until accounts are open and CARDS_OPEN is "yes" (docs/deployment.md, "Picture cards"). After that the switch in the database turns sharing off at once.
// A card is numbers and a month. No text ever passes through here, and nobody is told whose card it is.
import { settings, session, signedIn, call, answer, tooMany, handOver, Stop, FORGET } from './account.mjs';
export const SCENES = ['release-fish', 'morning-lotus', 'listen-to-water', 'clear-water', 'path-in-bloom', 'plant-maple', 'sit-awhile', 'five-lamps', 'wooden-fish', 'incense', 'breath', 'pebbles', 'wheel', 'lantern', 'send-a-blessing', 'practise-together'], SENTENCES = 12;
const cardsOpen = () => (process.env.CARDS_OPEN || '').trim() === 'yes' ? settings() : null;
const CARD = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, MONTH = /^20\d\d-(0[1-9]|1[0-2])$/, card = v => { if (typeof v !== 'string' || !CARD.test(v)) throw new Stop(400, 'no'); return v; }, whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const mine = m => answer(200, { open: true, contact: settings()?.contact, resting: !m.open, name: m.name, cards: m.cards, unseen: m.unseen });
const said = async (set, s, b, what, why) => { const id = card(b.card); return answer(200, { done: await call(set, 'cards_answer', { p_card: id, p_what: what, ...(why !== undefined && { p_why: why }) }, s.token) === true }); };
const DO = {
  async share(set, s, b) {
    if (!SCENES.includes(b.activity) || typeof b.month !== 'string' || !MONTH.test(b.month) || !whole(b.sentence, 0, SENTENCES - 1)) throw new Stop(400, 'no');
    const m = await call(set, 'cards_share', { p_activity: b.activity, p_month: b.month, p_sentence: b.sentence }, s.token); if (m?.error) throw new Stop(409, m.error); return mine(m);
  },
  back: async (set, s, b) => mine(await call(set, 'cards_back', { p_card: card(b.card) }, s.token)),
  all: async (set, s) => mine(await call(set, 'cards_see_all', {}, s.token)),
  lamp: (set, s, b) => said(set, s, b, 'lamp'), block: (set, s, b) => said(set, s, b, 'block'),
  report: (set, s, b) => { if (!whole(b.why, 0, 2)) throw new Stop(400, 'no'); return said(set, s, b, 'report', b.why); }
};
const from = request => request.headers.get('x-real-ip') || 'unknown';
async function careful(request, work) { try { return handOver(request, await work()); } catch (e) { if (e instanceof Stop) return handOver(request, e.answer()); throw e; } }

export async function GET(request) {
  const set = cardsOpen(); if (!set) return answer(200, { open: false });
  if (new URL(request.url).searchParams.get('of') === 'open') return answer(200, { open: true });
  return careful(request, async () => {
    if (tooMany('wall', from(request), 240)) throw new Stop(429, 'wait'); const ask = new URL(request.url).searchParams;
    if (ask.get('of') === 'mine') { const s = await signedIn(set, request); return mine(await call(set, 'cards_mine', {}, s.token)); }
    const after = ask.has('after') ? card(ask.get('after')) : null, s = await session(set, request), token = s && !s.gone ? s.token : undefined;
    const [wall, me] = await Promise.all([call(set, 'cards_wall', { p_after: after }, token), token && !after ? call(set, 'account_me', {}, token) : null]);
    return answer(200, { open: true, contact: set.contact, resting: !wall.open, cards: wall.cards, more: wall.more, ...(wall.lost && { lost: true }), ...(!after && { person: me ? { name: me.name } : null }) }, s?.gone ? FORGET : undefined);
  });
}
export async function POST(request) {
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return answer(403, { error: 'no' }); const set = cardsOpen(); if (!set) return answer(503, { error: 'closed' });
  let b; try { const text = await request.text(); b = text.length <= 1000 ? JSON.parse(text) : null; } catch { b = null; } if (!b || typeof b.do !== 'string' || !Object.hasOwn(DO, b.do)) return answer(400, { error: 'no' });
  return careful(request, async () => { if (tooMany('card', from(request), 120)) throw new Stop(429, 'wait'); return DO[b.do](set, await signedIn(set, request), b); });
}
