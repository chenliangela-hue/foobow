// How many others are quiet at this moment. A small function on the web host (Vercel) between the page and the database,
// so that no database key ever reaches a browser.
//
//   GET  /api/lake                       -> {"others": 12}   only look
//   POST /api/lake {"lamp": "<uuid>"}    -> {"others": 12}   my lamp is burning (again every half minute)
//   POST ... {"lamp": "...", "leave": true}                  put my lamp out now
//
// The number is rounded down in the database (migration 0004). When it cannot be known the answer is 503 and {"others": null}, never a guess.
// Nothing about a visitor is written to a log, and a network address is held in memory for two minutes at most, only to stop floods.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PLACE = /^https:\/\/[a-z0-9]+\.supabase\.co$/;
const WINDOW = 120_000, LAMPS = 60, CALLS = 400; // a whole meditation hall may share one address
const known = new Map();

const answer = (status, others, cache = 'no-store') => new Response(JSON.stringify({ others }), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });

export function tooMany(address, lamp, now = Date.now()) {
  if (known.size > 5000) for (const [k, v] of known) if (now - v.since > WINDOW) known.delete(k);
  if (known.size > 20_000) known.clear();
  let seen = known.get(address); if (!seen || now - seen.since > WINDOW) known.set(address, seen = { since: now, calls: 0, lamps: new Set() });
  seen.calls++; if (seen.calls > CALLS) return true; if (seen.lamps.has(lamp)) return false; if (seen.lamps.size >= LAMPS) return true; seen.lamps.add(lamp); return false;
}

async function ask(body) {
  const place = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, ''), key = (process.env.SUPABASE_PUBLISHABLE_KEY || '').trim(); if (!PLACE.test(place) || !key) return null;
  try {
    const reply = await fetch(`${place}/rest/v1/rpc/lake_of_lamps`, { method: 'POST', headers: { apikey: key, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(4000) });
    const others = reply.ok ? await reply.json() : null; return Number.isInteger(others) && others >= 0 ? others : null;
  } catch { return null; }
}

export async function GET() {
  const others = await ask({}); return others === null ? answer(503, null) : answer(200, others, 'public, max-age=0, s-maxage=5');
}

export async function POST(request) {
  // Only this site's own pages light lamps. Browsers set this header themselves and a page cannot change it.
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return answer(403, null);
  let body; try { const text = await request.text(); body = text.length <= 200 ? JSON.parse(text) : null; } catch { body = null; }
  if (!UUID.test(body?.lamp ?? '')) return answer(400, null);
  if (tooMany(request.headers.get('x-real-ip') || 'unknown', body.lamp)) return answer(429, null);
  const others = await ask({ p_lamp: body.lamp, p_leave: body.leave === true }); return answer(others === null ? 503 : 200, others);
}
