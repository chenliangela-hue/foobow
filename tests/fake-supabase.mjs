// Stands in for Supabase in tests: sign-in codes, sessions that run out, and the functions of migration 0006 (those are checked for real in database/tests/accounts.sql), and of 0007 for the picture cards (database/tests/picture_cards.sql).
import { randomUUID } from 'node:crypto';
export const ENV = { ACCOUNTS_OPEN:'yes', ACCOUNTS_CONTACT:'hello@foobow.test', SUPABASE_URL:'https://example.supabase.co', SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test' };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), reply = (status, body) => new Response(status === 204 ? null : JSON.stringify(body), { status });
export function fakeSupabase({ code = '271828', life = 3600 } = {}) {
  const users = new Map(), sessions = new Map(), people = new Map(), tries = new Map(), asked = [], cards = [], wall = { open:true }, blocks = []; let away = false;
  const token = (email, seconds = me.life) => `${b64({ alg:'none' })}.${b64({ sub:users.get(email).id, email, exp:Math.floor(Date.now() / 1000) + seconds, user_metadata:users.get(email).data })}.x`;
  const session = email => { const refresh = randomUUID().replaceAll('-', ''); sessions.set(refresh, email); return { access_token:token(email), refresh_token:refresh, expires_in:me.life, user:{ email } }; };
  const who = headers => { const t = /^Bearer (.+)$/.exec(headers.authorization ?? '')?.[1]; if (!t) return null; const c = JSON.parse(Buffer.from(t.split('.')[1], 'base64url')); return c.exp > Date.now() / 1000 && users.has(c.email) ? c.email : null; };
  const shown = email => { const p = people.get(email); return p ? { ...p, visits:[...p.visits.values()].sort((a, b) => b.date.localeCompare(a.date)) } : null; }, key = v => v.activity + ' ' + v.date;
  const rpc = {
    account_try: (_, b) => { const more = (k, most) => { const n = (tries.get(k) ?? 0) + 1; tries.set(k, n); return n <= most; }; return more(b.p_mark, b.p_most) && more('day:' + b.p_mark, b.p_day); },
    account_me: e => shown(e),
    account_open: (e, b) => { const p = people.get(e); people.set(e, p ? { ...p, language:b.p_language, agreed:b.p_terms } : { mark:randomUUID(), name:null, language:b.p_language, agreed:b.p_terms, since:'2026-12-28', visits:new Map() }); return shown(e); },
    account_name: (e, b) => { if (!(b.p_name >= 0 && b.p_name <= 15)) return undefined; people.get(e).name = b.p_name; return shown(e); },
    account_visits: (e, b) => { const v = people.get(e).visits; b.p_drop.forEach(d => v.delete(key(d))); b.p_keep.forEach(k => { if (!v.has(key(k))) v.set(key(k), k); }); return shown(e); },
    account_delete: e => { users.delete(e); people.delete(e); for (let i = cards.length; i--;) if (cards[i].by === e) cards.splice(i, 1); return null; },
    cards_wall: (e, b) => { if (!wall.open) return { open:false, cards:[], more:false }; if (b.p_after && !cards.some(c => c.id === b.p_after)) return { open:true, cards:[], more:true, lost:true }; const line = cards.filter(c => sees(e, c)), at = b.p_after ? line.findIndex(c => c.id === b.p_after) + 1 : 0, part = line.slice(at, at + 12); return { open:true, more:line.length > at + 12, cards:part.map(c => ({ id:c.id, activity:c.activity, sentence:c.sentence, name:people.get(c.by)?.name ?? c.name, month:c.month, mine:c.by === e, lit:c.lamps.has(e) })) }; },
    cards_mine: e => ({ open:wall.open, name:people.get(e)?.name ?? null, unseen:blocks.some(b => b[0] === e), cards:cards.filter(c => c.by === e).map(c => ({ id:c.id, activity:c.activity, sentence:c.sentence, month:c.month, state:c.state, lamps:c.lamps.size < 2 ? c.lamps.size : c.lamps.size < 6 ? 2 : 3 })) }),
    cards_share: (e, b) => { const p = people.get(e); if (!wall.open) return { error:'resting' }; if (!Number.isInteger(p?.name)) return { error:'name' }; if (![...p.visits.values()].some(v => v.activity === b.p_activity && v.date.startsWith(b.p_month))) return { error:'visit' }; if (cards.some(c => c.by === e && c.activity === b.p_activity && c.month === b.p_month)) return { error:'already' }; me.hang({ by:e, activity:b.p_activity, sentence:b.p_sentence, month:b.p_month }); return rpc.cards_mine(e); },
    cards_back: (e, b) => { const i = cards.findIndex(c => c.id === b.p_card && c.by === e); if (i >= 0) cards.splice(i, 1); return rpc.cards_mine(e); },
    cards_answer: (e, b) => { const c = cards.find(c => c.id === b.p_card); if (!c || c.by === e || !sees(e, c)) return false; if (b.p_what === 'lamp') c.lamps.add(e); if (b.p_what === 'report') { c.reports.set(e, b.p_why); if (c.reports.size > 2) c.state = 'waiting'; } if (b.p_what === 'block') blocks.push([e, c.by]); return true; },
    cards_see_all: e => { for (let i = blocks.length; i--;) if (blocks[i][0] === e) blocks.splice(i, 1); return rpc.cards_mine(e); }
  };
  const sees = (e, c) => c.state === 'shown' && !c.reports.has(e) && !blocks.some(([a, b]) => a === e && b === c.by || a === c.by && b === e);
  const me = { cards, wall, hang: c => { const made = { id:randomUUID(), state:'shown', lamps:new Set(), reports:new Map(), ...c }; cards.unshift(made); return made; }, users, sessions, people, tries, asked, life, code, set away(v) { away = v; }, quarter() { for (const k of tries.keys()) if (!k.startsWith('day:')) tries.delete(k); }, shown,
    async fetch(url, options = {}) {
      const u = new URL(url), body = options.body ? JSON.parse(options.body) : {}, headers = Object.fromEntries(new Headers(options.headers)), path = u.pathname; asked.push({ path:path + u.search, body, headers });
      if (away) throw new Error('away'); if (headers.apikey !== ENV.SUPABASE_PUBLISHABLE_KEY) return reply(401, {});
      if (path === '/auth/v1/otp') { if (!users.has(body.email)) users.set(body.email, { id:randomUUID(), data:body.data ?? {} }); return reply(200, {}); }
      if (path === '/auth/v1/verify') return users.has(body.email) && body.token === me.code && body.type === 'email' ? reply(200, session(body.email)) : reply(403, { error_code:'otp_expired' });
      if (path === '/auth/v1/token') { const email = sessions.get(body.refresh_token); if (!email || !users.has(email)) return reply(400, { error_code:'refresh_token_not_found' }); sessions.delete(body.refresh_token); return reply(200, session(email)); }
      const email = who(headers);
      if (path === '/auth/v1/logout') { for (const [k, v] of sessions) if (v === email) sessions.delete(k); return reply(204); }
      if (path === '/auth/v1/user') { if (!email) return reply(401, {}); Object.assign(users.get(email).data, body.data); return reply(200, {}); }
      const name = path.replace('/rest/v1/rpc/', ''); if (!rpc[name]) return reply(404, {}); if (!['account_try', 'cards_wall'].includes(name) && !email) return reply(401, {}); const out = rpc[name](email, body); return out === undefined ? reply(400, { code:'23514' }) : reply(200, out);
    } };
  return me;
}
