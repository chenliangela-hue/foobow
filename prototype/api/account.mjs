// Accounts: a small function on the web host (Vercel) between the page and Supabase, so that no database key and no session ever reaches a page.
//
//   GET  /api/account                                              -> {"open": false} or {"open": true, "contact": "...", "person": null or {...}}, with "cards": true once picture cards are open
//   POST {"do": "code",  "email", "lang", "agreed": true, "age": true}          a code of six digits goes out by email
//   POST {"do": "enter", "email", "code", "lang", "agreed": true, "age": true}  the code opens the account
//   POST {"do": "name", "name": 0..15}      a name from our list          POST {"do": "visits", "keep": [...], "drop": [...]}   the album
//   POST {"do": "leave"}                    sign out here                 POST {"do": "delete"}                                  the account, for good
//
// Closed until ACCOUNTS_OPEN is "yes" and ACCOUNTS_CONTACT holds an address people can write to (docs/deployment.md).
// The session lives in a cookie that no script can read. No secret key is needed: the database lets each person reach their own rows only (migration 0006).
// Nothing about a person is written to a log. A network address is held in memory only, to stop floods, and is dropped with the first request after ten minutes.
// The idea of the session kept by the server is that of supabase/ssr (MIT); there the page can read it, here it cannot. No code was copied.
import { createHmac } from 'node:crypto';
export const TERMS = '2026-12-29';            // the day of the terms a person agrees to; the same day stands on the page prototype/terms
const PLACE = /^https:\/\/[a-z0-9]+\.supabase\.co$/, EMAIL = /^[^\s@,;<>"']{1,64}@[^\s@,;<>"']+\.[^\s@,;<>"'.]{2,}$/, LANGS = ['en', 'zh-Hans', 'fr', 'es', 'th', 'ja'], COOKIE = '__Host-foobow', DAYS = 60;
const trim = v => (v || '').trim();
function settings() {
  const place = trim(process.env.SUPABASE_URL).replace(/\/+$/, ''), key = trim(process.env.SUPABASE_PUBLISHABLE_KEY), contact = trim(process.env.ACCOUNTS_CONTACT);
  return trim(process.env.ACCOUNTS_OPEN) === 'yes' && PLACE.test(place) && key && EMAIL.test(contact) ? { place, key, contact } : null;
}
// ---------------------------------------------------------------- answers and the cookie
const cookie = (value, age) => `${COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`, FORGET = cookie('', 0), hold = s => cookie(encodeURIComponent(`${s.access_token}~${s.refresh_token}`), DAYS * 86400);
const answer = (status, body, set) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...(set && { 'set-cookie': set }) } });
class Stop extends Error { constructor(status, error, set) { super(error); this.answer = () => answer(status, { error }, set); } }
// ---------------------------------------------------------------- floods
const SPAN = 600_000, seen = new Map();
function tooMany(what, address, most, now = Date.now()) {
  for (const [k, v] of seen) if (now - v.since > SPAN) seen.delete(k); if (seen.size > 20_000) seen.clear();
  const k = what + address; let s = seen.get(k); if (!s || now - s.since > SPAN) seen.set(k, s = { since: now, n: 0 }); return ++s.n > most;
}
// ---------------------------------------------------------------- Supabase
async function ask(set, path, body, token, method = 'POST') {
  try { return await fetch(set.place + path, { method, headers: { apikey: set.key, 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) }); } catch { throw new Stop(503, 'away'); }
}
async function call(set, name, body, token) {
  const r = await ask(set, `/rest/v1/rpc/${name}`, body, token); if (r.status === 401 || r.status === 403) throw new Stop(401, 'signin', FORGET); if (r.status >= 400 && r.status < 500) throw new Stop(r.status === 429 ? 429 : 400, r.status === 429 ? 'wait' : 'no'); if (!r.ok) throw new Stop(503, 'away');
  const text = await r.text(); try { return text ? JSON.parse(text) : null; } catch { throw new Stop(503, 'away'); }
}
// Counted in the database, because this function may run in many places at once. The mark is made from the address and cannot be turned back into it.
async function allowed(set, what, email, most, day) { if (await call(set, 'account_try', { p_mark: `${what}:${createHmac('sha256', set.key).update(email).digest('hex')}`, p_most: most, p_day: day }) !== true) throw new Stop(429, 'wait'); }
const claims = token => { try { const c = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()); return typeof c.email === 'string' && Number.isFinite(c.exp) ? c : null; } catch { return null; } };
// Who is asking? What the token says is only used to show the person their own address; whether it is true is decided by the database with every call.
async function session(set, request) {
  const raw = (request.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1); if (raw === undefined) return null;
  let access, refresh; try { [access, refresh] = decodeURIComponent(raw).split('~'); } catch { /* damaged */ } let c = claims(access || ''); if (!c || !refresh || raw.length > 4000) return { gone: true };
  if (c.exp * 1000 > Date.now() + 30_000) return { token: access, email: c.email };
  const r = await ask(set, '/auth/v1/token?grant_type=refresh_token', { refresh_token: refresh }); if (r.status === 429 || r.status >= 500) throw new Stop(503, 'away'); if (!r.ok) return { gone: true };
  const s = await r.json(); c = claims(s.access_token || ''); if (!c) return { gone: true }; fresh.set(request, hold(s)); return { token: s.access_token, email: c.email };
}
// A renewed session replaces the old one for good, so it is handed over with whatever the answer is, even with a failure.
const fresh = new WeakMap(), handOver = (request, r) => { const c = fresh.get(request); if (c && !r.headers.has('set-cookie')) r.headers.set('set-cookie', c); return r; };
const signedIn = async (set, request) => { const s = await session(set, request); if (!s || s.gone) throw new Stop(401, 'signin', s?.gone ? FORGET : undefined); return s; };
const shown = (person, email) => person && { ...person, email };
// ---------------------------------------------------------------- what may be kept
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, day = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), word = v => typeof v === 'string' && /^[a-z-]{2,30}$/.test(v);
const MORE = { fish: v => v === 'kohaku' || whole(v, 0, 2), incense: v => whole(v, 0, 2), seat: v => whole(v, 0, 4), spot: v => Array.isArray(v) && v.length === 2 && v.every(n => Number.isFinite(n) && Math.abs(n) <= 1) };
// The album page (app/keepsakes.js) knows each kind of visit exactly. Here only: a known shape, and no room for a text, a wish or a place on earth.
const visit = v => { if (!v || typeof v !== 'object') return false; const { place, activity, version, date, ...more } = v, extra = Object.keys(more); return word(place) && word(activity) && version === 1 && day(date) && extra.length < 2 && extra.every(k => MORE[k]?.(more[k])); };
const gone = v => word(v?.activity) && day(v?.date), list = (l, ok) => Array.isArray(l) && l.length <= 200 && l.every(ok);
const mailbox = v => { const m = typeof v === 'string' ? v.trim().toLowerCase() : ''; if (m.length > 200 || !EMAIL.test(m)) throw new Stop(400, 'email'); return m; }, tongue = v => LANGS.includes(v) ? v : 'en', agreed = b => { if (b.agreed !== true || b.age !== true) throw new Stop(400, 'agree'); };

const DO = {
  async code(set, b, request, from) {
    agreed(b); const email = mailbox(b.email); if (tooMany('code', from, 15)) throw new Stop(429, 'wait'); await allowed(set, 'code', email, 5, 12);
    const r = await ask(set, '/auth/v1/otp', { email, create_user: true, data: { lang: tongue(b.lang) } }); if (r.status === 429) throw new Stop(429, 'wait'); if (r.status === 400 || r.status === 422) throw new Stop(400, 'email'); if (!r.ok) throw new Stop(503, 'away');
    return answer(200, { sent: true });
  },
  async enter(set, b, request, from) {
    agreed(b); const email = mailbox(b.email), lang = tongue(b.lang); if (typeof b.code !== 'string' || !/^\d{6}$/.test(b.code)) throw new Stop(401, 'code'); if (tooMany('enter', from, 60)) throw new Stop(429, 'wait'); await allowed(set, 'enter', email, 20, 40);
    const r = await ask(set, '/auth/v1/verify', { type: 'email', email, token: b.code }); if (r.status === 429) throw new Stop(429, 'wait'); if (r.status >= 500) throw new Stop(503, 'away'); if (!r.ok) throw new Stop(401, 'code');
    const s = await r.json(), c = claims(s.access_token || ''); if (!c || !s.refresh_token) throw new Stop(503, 'away');
    if (c.user_metadata?.lang !== lang) await ask(set, '/auth/v1/user', { data: { lang } }, s.access_token, 'PUT').catch(() => {}); // the next code comes in this language
    return answer(200, { person: shown(await call(set, 'account_open', { p_language: lang, p_terms: TERMS }, s.access_token), c.email) }, hold(s));
  },
  async name(set, b, request) { if (!whole(b.name, 0, 15)) throw new Stop(400, 'no'); const s = await signedIn(set, request); return answer(200, { person: shown(await call(set, 'account_name', { p_name: b.name }, s.token), s.email) }); },
  async visits(set, b, request) { if (!list(b.keep, visit) || !list(b.drop, gone)) throw new Stop(400, 'no'); const s = await signedIn(set, request); return answer(200, { person: shown(await call(set, 'account_visits', { p_keep: b.keep, p_drop: b.drop.map(({ activity, date }) => ({ activity, date })) }, s.token), s.email) }); },
  async leave(set, b, request) { try { const s = await session(set, request); if (s?.token) await ask(set, '/auth/v1/logout?scope=local', {}, s.token); } catch { /* it is forgotten here in any case */ } return answer(200, { left: true }, FORGET); },
  async delete(set, b, request) { const s = await signedIn(set, request); await call(set, 'account_delete', {}, s.token); return answer(200, { gone: true }, FORGET); }
};

export { settings, session, signedIn, call, answer, tooMany, handOver, Stop, FORGET }; // for the picture cards (cards.mjs), which need the same session
export async function GET(request) {
  const set = settings(); if (!set) return answer(200, { open: false });
  try {
    const s = await session(set, request), about = { open: true, contact: set.contact, ...(trim(process.env.CARDS_OPEN) === 'yes' && { cards: true }) }; if (!s || s.gone) return answer(200, { ...about, person: null }, s?.gone ? FORGET : undefined);
    return handOver(request, answer(200, { ...about, person: shown(await call(set, 'account_me', {}, s.token), s.email) }));
  } catch (e) { if (e instanceof Stop) return handOver(request, e.answer()); throw e; }
}
export async function POST(request) {
  // Only this site's own pages may act. Browsers set this header themselves and a page cannot change it.
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return answer(403, { error: 'no' }); const set = settings(); if (!set) return answer(503, { error: 'closed' });
  let b; try { const text = await request.text(); b = text.length <= 50_000 ? JSON.parse(text) : null; } catch { b = null; } if (!b || typeof b.do !== 'string' || !Object.hasOwn(DO, b.do)) return answer(400, { error: 'no' });
  try { return handOver(request, await DO[b.do](set, b, request, request.headers.get('x-real-ip') || 'unknown')); } catch (e) { if (e instanceof Stop) return handOver(request, e.answer()); throw e; }
}
