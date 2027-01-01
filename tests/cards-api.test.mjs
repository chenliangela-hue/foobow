// The server function behind the picture cards: closed until opened, readable without an account, and no way for a word or an identity to pass through it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as account from '../prototype/api/account.mjs';
import { GET, POST, SCENES, SENTENCES } from '../prototype/api/cards.mjs';
import { ENV, fakeSupabase } from './fake-supabase.mjs';

const OPEN = { ...ENV, CARDS_OPEN:'yes' }, LOTUS = { place:'lake', activity:'morning-lotus', version:1, date:'2026-12-23' }, WHEEL = { place:'quiet', activity:'wheel', version:1, date:'2026-12-24' };
let address = 0;
async function site(run, { env = OPEN } = {}) {
  const base = fakeSupabase(), native = globalThis.fetch, before = {}; globalThis.fetch = base.fetch; for (const k of Object.keys(OPEN)) { before[k] = process.env[k]; delete process.env[k]; if (env[k]) process.env[k] = env[k]; }
  const browser = () => {
    let jar = ''; const from = `198.51.100.${++address}`, take = r => { const c = r.headers.get('set-cookie'); if (c) jar = /Max-Age=0/.test(c) ? '' : c.split(';')[0]; return r; };
    const send = (to, where, body, headers) => to(new Request('https://foobow.com/api/' + where, { method:body ? 'POST' : 'GET', headers:{ 'sec-fetch-site':'same-origin', 'x-real-ip':from, ...(jar && { cookie:jar }), ...headers }, body:body && JSON.stringify(body) }));
    const me = { post:async (body, headers) => take(await send(POST, 'cards', body, headers)), look:async (more = '') => take(await send(GET, 'cards' + more)), account:async body => take(await send(body ? account.POST : account.GET, 'account', body)),
      async enter(email, name = 0, visits = [LOTUS]) { const pact = { email, lang:'en', agreed:true, age:true }; await me.account({ do:'code', ...pact }); await me.account({ do:'enter', code:base.code, ...pact }); if (name !== null) await me.account({ do:'name', name }); await me.account({ do:'visits', keep:visits, drop:[] }); } };
    return me;
  };
  try { await run({ base, browser }); } finally { globalThis.fetch = native; for (const k of Object.keys(OPEN)) before[k] === undefined ? delete process.env[k] : process.env[k] = before[k]; }
}
const share = { do:'share', activity:'morning-lotus', month:'2026-12', sentence:3 };

test('cards are closed until accounts are open and the cards themselves are opened', async () => {
  for (const env of [{}, ENV, { ...OPEN, CARDS_OPEN:'no' }, { ...OPEN, ACCOUNTS_OPEN:'no' }, { ...OPEN, SUPABASE_URL:undefined }]) await site(async ({ base, browser }) => {
    const b = browser(); assert.deepEqual(await (await b.look()).json(), { open:false }); assert.equal((await b.post(share)).status, 503); assert.equal(base.asked.length, 0);
  }, { env });
  await site(async ({ browser }) => assert.equal((await (await browser().account()).json()).cards, undefined), { env:ENV }); await site(async ({ browser }) => assert.equal((await (await browser().account()).json()).cards, true));
});

test('anybody can look; hanging a card, lighting a lamp and all the rest need a sign-in', () => site(async ({ base, browser }) => {
  const ana = browser(), guest = browser(); await ana.enter('ana@example.test'); assert.equal((await ana.post(share)).status, 200);
  const wall = await (await guest.look()).json(); assert.deepEqual([wall.open, wall.resting, wall.more, wall.person, wall.contact], [true, false, false, null, ENV.ACCOUNTS_CONTACT]);
  assert.deepEqual(Object.keys(wall.cards[0]).sort(), ['activity', 'id', 'lit', 'mine', 'month', 'name', 'sentence']); assert.doesNotMatch(JSON.stringify(wall.cards), /ana|example|2026-12-23/);
  for (const body of [share, { do:'lamp', card:wall.cards[0].id }, { do:'report', card:wall.cards[0].id, why:0 }, { do:'block', card:wall.cards[0].id }, { do:'back', card:wall.cards[0].id }, { do:'all' }]) assert.equal((await guest.post(body)).status, 401, body.do);
  assert.equal((await guest.look('?of=mine')).status, 401); assert.equal(base.cards[0].lamps.size, 0);
}));

test('a card is a scene from the album, a sentence of ours and a month; nothing else gets through', () => site(async ({ base, browser }) => {
  const ana = browser(); await ana.enter('ana@example.test', null); assert.deepEqual(await (await ana.post(share)).json(), { error:'name' }); await ana.account({ do:'name', name:4 });
  const asked = base.asked.length; for (const no of [{ activity:'rude-words' }, { activity:['wheel'] }, { month:'2026-13' }, { month:'2026-12-23' }, { month:null }, { sentence:12 }, { sentence:-1 }, { sentence:'hello' }, { sentence:1.5 }]) assert.equal((await ana.post({ ...share, ...no })).status, 400, JSON.stringify(no));
  assert.equal(base.asked.length, asked, 'nothing of that reached the database');
  assert.deepEqual(await (await ana.post({ ...share, activity:'wheel' })).json(), { error:'visit' }); const r = await ana.post({ ...share, note:'call me', wish:'secret' }); assert.equal(r.status, 200);
  assert.deepEqual(base.asked.at(-1).body, { p_activity:'morning-lotus', p_month:'2026-12', p_sentence:3 }); const again = await ana.post(share); assert.equal(again.status, 409); assert.deepEqual(await again.json(), { error:'already' });
}));

test('a lamp is heard by the author alone, and only roughly', () => site(async ({ base, browser }) => {
  const ana = browser(); await ana.enter('ana@example.test'); await ana.post(share); const card = base.cards[0].id;
  for (let i = 0; i < 4; i++) { const b = browser(); await b.enter(`b${i}@example.test`, i); assert.deepEqual(await (await b.post({ do:'lamp', card })).json(), { done:true }); assert.equal((await (await b.look()).json()).cards[0].lit, true); }
  assert.deepEqual(await (await ana.post({ do:'lamp', card })).json(), { done:false }); const mine = await (await ana.look('?of=mine')).json(); assert.equal(mine.cards[0].lamps, 2); assert.equal((await (await browser().look()).json()).cards[0].lamps, undefined);
}));

test('reporting, not seeing somebody, seeing everybody again, taking back', () => site(async ({ base, browser }) => {
  const ana = browser(), ben = browser(); await ana.enter('ana@example.test'); await ana.post(share); await ben.enter('ben@example.test', 2, [WHEEL]); await ben.post({ ...share, activity:'wheel' }); const card = base.cards[1].id, seen = async b => (await (await b.look()).json()).cards.length;
  assert.equal((await ben.post({ do:'report', card, why:7 })).status, 400); assert.equal((await ben.post({ do:'report', card, why:'x' })).status, 400); assert.equal(await seen(ben), 2);
  await ben.post({ do:'block', card }); assert.equal(await seen(ben), 1); assert.equal(await seen(ana), 1); assert.equal((await (await ben.post({ do:'all' })).json()).unseen, false); assert.equal(await seen(ben), 2);
  await ben.post({ do:'report', card, why:1 }); assert.equal(await seen(ben), 1); assert.equal(await seen(browser()), 2); assert.equal((await (await ben.post({ do:'back', card })).json()).cards.length, 1); assert.equal(base.cards.length, 2, 'nobody takes down another card');
  assert.equal((await (await ana.post({ do:'back', card })).json()).cards.length, 0); assert.equal(await seen(browser()), 1);
}));

test('while the wall rests nothing is shown or hung up, and one can still take a card back', () => site(async ({ base, browser }) => {
  const ana = browser(); await ana.enter('ana@example.test'); await ana.post(share); base.wall.open = false; const wall = await (await ana.look()).json(); assert.deepEqual([wall.open, wall.resting, wall.cards], [true, true, []]); assert.deepEqual(await (await ana.post(share)).json(), { error:'resting' });
  const mine = await (await ana.look('?of=mine')).json(); assert.equal(mine.resting, true); assert.equal((await (await ana.post({ do:'back', card:mine.cards[0].id })).json()).cards.length, 0);
}));

test('the line comes in lengths of twelve, and the next one starts after a card', () => site(async ({ base, browser }) => {
  const b = browser(); for (let i = 0; i < 30; i++) base.hang({ by:'x' + i, name:i % 16, activity:SCENES[i % 16], sentence:i % 12, month:'2026-12' });
  const first = await (await b.look()).json(), second = await (await b.look('?after=' + first.cards.at(-1).id)).json(), third = await (await b.look('?after=' + second.cards.at(-1).id)).json();
  assert.deepEqual([first, second, third].map(p => [p.cards.length, p.more]), [[12, true], [12, true], [6, false]]); assert.equal(new Set([first, second, third].flatMap(p => p.cards.map(c => c.id))).size, 30);
  const last = first.cards.at(-1).id; base.cards.splice(base.cards.findIndex(c => c.id === last), 1); const lost = await (await b.look('?after=' + last)).json(); assert.deepEqual([lost.cards, lost.more, lost.lost], [[], true, true], 'taken back meanwhile: the line does not pretend to end');
  assert.equal((await (await b.look('?after=' + first.cards.at(-2).id)).json()).cards[0].id, second.cards[0].id);
  for (const after of ['', '1', "x'; drop table", '%00']) assert.equal((await b.look('?after=' + encodeURIComponent(after))).status, 400);
}));

test('other sites, oversized requests, floods and a database that is away', () => site(async ({ base, browser }) => {
  const b = browser(); await b.enter('ana@example.test'); assert.equal((await b.post(share, { 'sec-fetch-site':'cross-site' })).status, 403); assert.equal((await b.post({ ...share, x:'y'.repeat(2000) })).status, 400); for (const what of ['constructor', '__proto__', '', 7]) assert.equal((await b.post({ do:what })).status, 400);
  base.away = true; assert.equal((await b.look()).status, 503); assert.equal((await b.post(share)).status, 503); base.away = false; assert.equal((await b.post(share)).status, 200);
  const flood = browser(); let last; for (let i = 0; i < 241; i++) last = await flood.look(); assert.equal(last.status, 429);
}));

test('the page, the function and the database speak of the same scenes and sentences, and nothing is written to a log', async () => {
  const source = await readFile('prototype/api/cards.mjs', 'utf8'), sql = await readFile('database/migrations/0007_picture_cards.sql', 'utf8'); assert.doesNotMatch(source, /console\./);
  assert.deepEqual([.../activity in \(([^)]+)\)/.exec(sql)[1].matchAll(/'([a-z-]+)'/g)].map(m => m[1]), SCENES); assert.equal(+/sentence between 0 and (\d+)/.exec(sql)[1], SENTENCES - 1);
});
