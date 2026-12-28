// The small server function behind the lake of lamps: what it lets in, what it says, and that it never guesses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GET, POST, tooMany } from '../prototype/api/lake.mjs';

const LAMP = '3b241101-e2bb-4255-8caf-4136c566a962';
const post = (body, headers = {}) => POST(new Request('https://foobow.com/api/lake', { method:'POST', headers:{ 'sec-fetch-site':'same-origin', 'x-real-ip':'192.0.2.1', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
// Stands in for the database: remembers what it was asked and gives the answer the test wants.
async function behind(reply, run, env = { SUPABASE_URL:'https://example.supabase.co/', SUPABASE_PUBLISHABLE_KEY:'test-key' }) {
  const asked = [], native = globalThis.fetch, before = { ...process.env };
  globalThis.fetch = async (url, options) => { asked.push({ url, ...options, body:JSON.parse(options.body) }); if (reply instanceof Error) throw reply; return new Response(JSON.stringify(reply), { status: reply?.status ?? 200 }); };
  for (const k of ['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY']) { delete process.env[k]; if (env[k]) process.env[k] = env[k]; }
  try { await run(asked); } finally { globalThis.fetch = native; for (const k of ['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY']) { delete process.env[k]; if (before[k]) process.env[k] = before[k]; } }
}

test('looking asks for the number only, and the answer may be shared for five seconds', () => behind(12, async asked => {
  const reply = await GET();
  assert.equal(reply.status, 200); assert.deepEqual(await reply.json(), { others:12 }); assert.match(reply.headers.get('cache-control'), /s-maxage=5/);
  assert.equal(asked[0].url, 'https://example.supabase.co/rest/v1/rpc/lake_of_lamps'); assert.deepEqual(asked[0].body, {}); assert.equal(asked[0].headers.apikey, 'test-key');
}));

test('a lamp is lit, kept and put out by its random number and nothing else', () => behind(4, async asked => {
  const reply = await post({ lamp:LAMP, name:'somebody', city:'Wuhan' });
  assert.deepEqual(await reply.json(), { others:4 }); assert.equal(reply.headers.get('cache-control'), 'no-store');
  await post({ lamp:LAMP, leave:true });
  assert.deepEqual(asked.map(a => a.body), [{ p_lamp:LAMP, p_leave:false }, { p_lamp:LAMP, p_leave:true }]);
  assert.ok(asked.every(a => !JSON.stringify(a).includes('192.0.2.1')), 'the network address is not handed on');
}));

test('other sites, broken messages and wrong numbers do not reach the database', () => behind(4, async asked => {
  for (const site of ['cross-site','same-site','none']) assert.equal((await post({ lamp:LAMP }, { 'sec-fetch-site':site })).status, 403);
  assert.equal((await POST(new Request('https://foobow.com/api/lake', { method:'POST', body:JSON.stringify({ lamp:LAMP }) }))).status, 403);
  for (const bad of ['', '{', 'null', '[]', {}, { lamp:1 }, { lamp:'x' }, { lamp:LAMP+"'" }, { lamp:LAMP, more:'x'.repeat(300) }]) assert.equal((await post(bad)).status, 400, JSON.stringify(bad));
  assert.equal(asked.length, 0);
}));

test('when the number cannot be known it says so and never guesses', async () => {
  for (const reply of [new Error('away'), { status:500 }, { message:'no' }, null, -1, 1.5, '7']) await behind(reply, async () => {
    for (const r of [await GET(), await post({ lamp:LAMP })]) { assert.equal(r.status, 503); assert.deepEqual(await r.json(), { others:null }); assert.equal(r.headers.get('cache-control'), 'no-store'); }
  });
  for (const env of [{}, { SUPABASE_URL:'https://example.supabase.co' }, { SUPABASE_PUBLISHABLE_KEY:'k' }, { SUPABASE_URL:'https://example.com', SUPABASE_PUBLISHABLE_KEY:'k' }]) await behind(9, async asked => { assert.equal((await GET()).status, 503); assert.equal(asked.length, 0, 'the key goes to Supabase and nowhere else'); }, env);
});

test('one address cannot fill the lake, and a full hall of people still can sit together', () => {
  const lamp = i => `lamp-${i}`, now = 1e6;
  for (let i = 0; i < 60; i++) assert.equal(tooMany('192.0.2.9', lamp(i), now), false);
  assert.equal(tooMany('192.0.2.9', lamp(60), now), true); assert.equal(tooMany('192.0.2.9', lamp(3), now), false, 'those who are here stay');
  assert.equal(tooMany('192.0.2.10', lamp(60), now), false); assert.equal(tooMany('192.0.2.9', lamp(60), now + 121_000), false);
  let last; for (let i = 0; i < 401; i++) last = tooMany('192.0.2.11', lamp(1), now); assert.equal(last, true);
});
