// The small server function behind accounts: closed until it is opened, the session out of reach of any page, and nothing kept or said that need not be.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { GET, POST, TERMS } from '../prototype/api/account.mjs';
import { ENV, fakeSupabase } from './fake-supabase.mjs';

const MAIL = 'Ana.Lotus@Example.test', KOI = { place:'lake', activity:'release-fish', fish:'kohaku', version:1, date:'2026-12-22' }, MAPLE = { place:'hill', activity:'plant-maple', spot:[.25,-.5], version:1, date:'2026-12-23' };
let address = 0;
async function site(run, { env = ENV, ...more } = {}) {
  const base = fakeSupabase(more), native = globalThis.fetch, before = {}; globalThis.fetch = base.fetch; const from = `192.0.2.${++address}`;
  for (const k of Object.keys(ENV)) { before[k] = process.env[k]; delete process.env[k]; if (env[k]) process.env[k] = env[k]; }
  let jar = ''; const take = r => { const c = r.headers.get('set-cookie'); if (c) jar = /Max-Age=0/.test(c) ? '' : c.split(';')[0]; return r; };
  const post = async (body, headers = {}) => take(await POST(new Request('https://foobow.com/api/account', { method:'POST', headers:{ 'sec-fetch-site':'same-origin', 'x-real-ip':from, ...(jar && { cookie:jar }), ...headers }, body:typeof body === 'string' ? body : JSON.stringify(body) })));
  const look = async () => take(await GET(new Request('https://foobow.com/api/account', { headers:{ 'sec-fetch-site':'same-origin', ...(jar && { cookie:'other=1; ' + jar }) } })));
  const enter = async (email = MAIL, lang = 'fr') => { await post({ do:'code', email, lang, agreed:true, age:true }); return post({ do:'enter', email, code:base.code, lang, agreed:true, age:true }); };
  try { await run({ base, post, look, enter, get jar() { return jar; }, set jar(v) { jar = v; } }); } finally { globalThis.fetch = native; for (const k of Object.keys(ENV)) before[k] === undefined ? delete process.env[k] : process.env[k] = before[k]; }
}

test('accounts are closed until every setting is there, and then nothing reaches the database', async () => {
  const without = k => ({ ...ENV, [k]:undefined });
  for (const env of [{}, ...Object.keys(ENV).map(without), { ...ENV, ACCOUNTS_OPEN:'no' }, { ...ENV, ACCOUNTS_CONTACT:'nobody' }, { ...ENV, SUPABASE_URL:'https://example.com' }]) await site(async ({ base, post, look }) => {
    const r = await look(); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { open:false });
    assert.equal((await post({ do:'code', email:MAIL, lang:'en', agreed:true, age:true })).status, 503); assert.equal(base.asked.length, 0);
  }, { env });
});

test('a code is sent only after both agreements, to one tidy address, in the language on screen', () => site(async ({ base, post }) => {
  for (const no of [{ agreed:false }, { age:false }, { agreed:'yes' }]) { const r = await post({ do:'code', email:MAIL, lang:'fr', agreed:true, age:true, ...no }); assert.equal(r.status, 400); assert.deepEqual(await r.json(), { error:'agree' }); }
  for (const email of ['', 'ana', 'ana@', '@x.test', 'a b@x.test', 'a@x.test,b@x.test', 'a@x.test\nb@x.test', 'a'.repeat(250) + '@x.test', 7, null]) assert.deepEqual(await (await post({ do:'code', email, lang:'fr', agreed:true, age:true })).json(), { error:'email' });
  assert.equal(base.asked.length, 0);
  const r = await post({ do:'code', email:` ${MAIL} `, lang:'fr', agreed:true, age:true }); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { sent:true }); assert.equal(r.headers.get('set-cookie'), null);
  const [counted, sent] = base.asked; assert.equal(sent.path, '/auth/v1/otp'); assert.deepEqual(sent.body, { email:'ana.lotus@example.test', create_user:true, data:{ lang:'fr' } });
  assert.equal(counted.path, '/rest/v1/rpc/account_try'); assert.match(counted.body.p_mark, /^code:[0-9a-f]{64}$/); assert.doesNotMatch(JSON.stringify(counted), /ana|192\.0\.2/i, 'the counter knows neither the email nor the network address');
}));

test('a known and an unknown address get the same answer', () => site(async ({ post, enter }) => {
  await enter(); const ask = async email => { const r = await post({ do:'code', email, lang:'en', agreed:true, age:true }); return [r.status, await r.text()]; };
  assert.deepEqual(await ask(MAIL), await ask('nobody@example.test'));
}));

test('the right code opens the account; the session is out of reach of every page', () => site(async s => {
  const r = await s.enter(), cookie = r.headers.get('set-cookie'), body = await r.json();
  assert.equal(r.status, 200); assert.match(cookie, /^__Host-foobow=[^;]+; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Strict$/); assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.deepEqual({ ...body.person, mark:typeof body.person.mark }, { mark:'string', name:null, language:'fr', agreed:TERMS, since:'2026-12-28', visits:[], email:'ana.lotus@example.test' });
  const secret = s.jar.split('=')[1]; for (const part of decodeURIComponent(secret).split('~')) assert.ok(!JSON.stringify(body).includes(part));
  assert.deepEqual(await (await s.look()).json(), { open:true, contact:ENV.ACCOUNTS_CONTACT, person:body.person });
}));

test('a wrong code says so, opens nothing, and guessing comes to an end', () => site(async ({ base, post, look }) => {
  await post({ do:'code', email:MAIL, lang:'en', agreed:true, age:true });
  const guess = code => post({ do:'enter', email:MAIL, code, lang:'en', agreed:true, age:true });
  const r = await guess('000000'); assert.equal(r.status, 401); assert.deepEqual(await r.json(), { error:'code' }); assert.equal(r.headers.get('set-cookie'), null);
  for (const bad of ['12345', '1234567', 'abcdef', 123456, null]) assert.deepEqual(await (await guess(bad)).json(), { error:'code' });
  assert.equal(base.asked.filter(a => a.path === '/auth/v1/verify').length, 1, 'what is no code is not even asked for');
  let last; for (let i = 0; i < 20; i++) last = await guess('111111'); assert.equal(last.status, 429); assert.deepEqual(await last.json(), { error:'wait' });
  assert.equal((await guess(base.code)).status, 429, 'not even with the right one'); assert.equal((await (await look()).json()).person, null);
}));

test('nobody can fill a mailbox with codes', () => site(async ({ base, post }) => {
  let last; for (let i = 0; i < 6; i++) last = await post({ do:'code', email:MAIL, lang:'en', agreed:true, age:true }); assert.equal(last.status, 429);
  assert.equal(base.asked.filter(a => a.path === '/auth/v1/otp').length, 5);
}));
test('patience does not help: a mailbox gets at most 12 codes in a day, and a code can be guessed 40 times in a day', () => site(async ({ base, post }) => {
  const day = async (body, rounds) => { let last; for (let r = 0; r < rounds; r++) { base.quarter(); for (let i = 0; i < 25; i++) last = await post({ email:MAIL, lang:'en', agreed:true, age:true, ...body }, { 'x-real-ip':`192.0.2.${r}` }); } return last; };
  assert.equal((await day({ do:'code' }, 5)).status, 429); assert.equal(base.asked.filter(a => a.path === '/auth/v1/otp').length, 12);
  assert.equal((await day({ do:'enter', code:'111111' }, 5)).status, 429); assert.equal(base.asked.filter(a => a.path === '/auth/v1/verify').length, 40);
}));
test('one network address cannot write to many mailboxes', () => site(async ({ base, post }) => {
  for (let i = 0; i < 40; i++) await post({ do:'code', email:`someone${i}@example.test`, lang:'en', agreed:true, age:true }); assert.equal(base.asked.filter(a => a.path === '/auth/v1/otp').length, 15);
}));

test('other sites cannot act for a person, and broken messages do nothing', () => site(async s => {
  await s.enter(); const n = s.base.asked.length;
  for (const site of ['cross-site','same-site','none']) assert.equal((await s.post({ do:'delete' }, { 'sec-fetch-site':site })).status, 403);
  for (const bad of ['', '{', 'null', '[]', { do:'everything' }, {}, { do:'name' }, { do:'name', name:16 }, { do:'name', name:'3' }, { do:'visits', keep:'all', drop:[] }, 'x'.repeat(60_000)]) assert.equal((await s.post(bad)).status, 400, JSON.stringify(bad).slice(0, 60));
  assert.equal(s.base.asked.length, n);
}));

test('a name from the list, and visits kept and taken out', () => site(async s => {
  await s.enter(); assert.equal((await (await s.post({ do:'name', name:3 })).json()).person.name, 3);
  assert.deepEqual((await (await s.post({ do:'visits', keep:[KOI, MAPLE], drop:[] })).json()).person.visits, [MAPLE, KOI]);
  assert.deepEqual((await (await s.post({ do:'visits', keep:[], drop:[{ activity:'plant-maple', date:'2026-12-23' }] })).json()).person.visits, [KOI]);
}));

test('a visit that carries a wish, a text, a place on earth or anything else is refused', () => site(async s => {
  await s.enter(); const n = s.base.asked.length;
  for (const more of [{ wish:'peace' }, { fish:'my secret' }, { spot:[30.55,114.41] }, { spot:'here' }, { seat:9 }, { date:'2026-13-01' }, { date:'today' }, { version:2 }, { activity:'<b>' }, { place:'Wuhan' }, { place:undefined }]) assert.equal((await s.post({ do:'visits', keep:[{ ...KOI, ...more }], drop:[] })).status, 400, JSON.stringify(more));
  assert.equal(s.base.asked.length, n);
}));

test('without a sign-in there is nothing to see or change', () => site(async ({ base, post, look }) => {
  for (const body of [{ do:'name', name:1 }, { do:'visits', keep:[], drop:[] }, { do:'delete' }]) { const r = await post(body); assert.equal(r.status, 401); assert.deepEqual(await r.json(), { error:'signin' }); }
  assert.equal((await (await look()).json()).person, null); assert.equal(base.asked.length, 0);
}));

test('a session that ran out is renewed without a word; one that was ended is forgotten', () => site(async s => {
  await s.enter(); s.base.life = 3600; const old = s.jar, r = await s.look();
  assert.equal((await r.json()).person.email, 'ana.lotus@example.test'); assert.notEqual(s.jar, old, 'the browser got the new one');
  s.base.life = 10; await s.enter(); s.base.sessions.clear(); const gone = await s.look();
  assert.equal((await gone.json()).person, null); assert.match(gone.headers.get('set-cookie'), /^__Host-foobow=; .*Max-Age=0/);
}, { life:10 }));

test('a renewed session is handed over even when the next step fails', () => site(async s => {
  await s.enter(); const old = s.jar, real = s.base.fetch; globalThis.fetch = (u, o) => String(u).includes('/rpc/') ? Promise.reject(new Error('away')) : real(u, o);
  assert.equal((await s.look()).status, 503); assert.notEqual(s.jar, old); globalThis.fetch = real; s.base.life = 3600; assert.equal((await (await s.look()).json()).person.email, 'ana.lotus@example.test');
}, { life:10 }));

test('when Supabase does not answer it says so and signs nobody out', () => site(async s => {
  await s.enter(); const jar = s.jar; s.base.away = true;
  for (const r of [await s.look(), await s.post({ do:'name', name:1 })]) { assert.equal(r.status, 503); assert.equal((await r.json()).error, 'away'); assert.equal(r.headers.get('set-cookie'), null); }
  assert.equal(s.jar, jar);
}));

test('a forged or damaged cookie is nobody', () => site(async s => {
  for (const jar of ['__Host-foobow=', '__Host-foobow=x', '__Host-foobow=a.b.c~d', '__Host-foobow=%', '__Host-foobow=' + 'e'.repeat(5000)]) { s.jar = jar; const r = await s.look(); assert.equal(r.status, 200); assert.equal((await r.json()).person, null, jar.slice(0, 40)); }
}));

test('leaving ends the session, deleting takes everything along', () => site(async s => {
  await s.enter(); await s.post({ do:'visits', keep:[KOI], drop:[] });
  assert.deepEqual(await (await s.post({ do:'leave' })).json(), { left:true }); assert.equal(s.jar, ''); assert.equal(s.base.sessions.size, 0);
  assert.equal((await (await s.enter()).json()).person.visits.length, 1, 'the album waits');
  assert.deepEqual(await (await s.post({ do:'delete' })).json(), { gone:true }); assert.equal(s.jar, ''); assert.equal(s.base.users.size + s.base.people.size, 0);
}));

test('leaving works even when Supabase is away', () => site(async s => { await s.enter(); s.base.away = true; assert.deepEqual(await (await s.post({ do:'leave' })).json(), { left:true }); assert.equal(s.jar, ''); }));

test('no secret key is asked for and nothing about a person is written to a log', async () => {
  const source = await readFile(new URL('../prototype/api/account.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /console\.|SERVICE_ROLE|SECRET/); assert.match(source, /ACCOUNTS_OPEN/);
});

test('the Account page speaks six languages, keeps no session and hands nothing to an address', async () => {
  const page = await readFile(new URL('../prototype/app/account.mjs', import.meta.url), 'utf8'), scene = await readFile(new URL('../prototype/play/welcome/src/main.mjs', import.meta.url), 'utf8');
  const words = new Function('return ' + /export const words = (\{[^]*?\n\});/.exec(page)[1])(); for (const [k, l] of Object.entries(words)) { assert.equal(l.length, 6, k); assert.equal(new Set(l).size, 6, k); assert.ok(l.every(s => s.trim()), k); assert.doesNotMatch(l[2], / [?!:;]/, k); }
  for (const source of [page, scene]) { assert.doesNotMatch(source, /document\.cookie|access_token|refresh_token|sessionStorage/); for (const line of source.split('\n').filter(l => /localStorage\.setItem/.test(l))) assert.doesNotMatch(line, /email|mailbox|code/i); for (const line of source.split('\n').filter(l => /[?&](lang|from)=/.test(l))) assert.doesNotMatch(line, /email|mailbox/i); }
});
