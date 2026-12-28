// How many people are quiet at this moment. That is one rounded number and nothing else: no names, no places, nobody's words.
//
// RULE: never invent company. The page shows a lamp only for somebody who is really here, and when the number is not known it says so
// and shows the visitor's own lamp alone. The number comes from this site itself (/api/lake), which rounds it down.
export const bucket = n => !(n >= 1) ? 'unknown' : n < 2 ? 'one' : n < 3 ? 'two' : n < 10 ? 'few' : n < 100 ? 'tens' : 'hundreds';   // never an exact figure

// A random number for one visit. An older browser, or a page opened without https, has no ready-made way to get one.
export const number = (c = globalThis.crypto) => c.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, d => (+d ^ c.getRandomValues(new Uint8Array(1))[0] & 15 >> +d / 4).toString(16));
export const BEAT = 30, STALE = 95;   // seconds: how often one says "still here", and how long an old answer may be believed
async function ask(news) {
  const reply = await fetch('/api/lake', news ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(news), keepalive: true } : undefined);
  const { others } = await reply.json(); if (!reply.ok || !Number.isInteger(others) || others < 0) throw new Error('not known'); return others;
}
// look() from time to time, join() when the own lamp is on the water, leave() when the visitor goes. `now` is in seconds.
// The lamp's number is made anew each time, lives in this variable only and says nothing about the visitor.
export function createLake({ send = ask, name = number, changed = () => {}, now = () => performance.now() / 1000 } = {}) {
  let others = null, seen = 0, lamp = null, next = 0, tries = 0, turn = 0, gone = false; const told = n => { if (n === others) return; others = n; changed(); };
  async function ring() {
    const mine = ++turn; next = now() + BEAT; let n; try { n = await send(lamp ? { lamp } : null); } catch { n = null; } if (mine !== turn || gone) return;   // an answer to an old question
    if (n === null) next = now() + Math.min(BEAT * 2 ** Math.min(tries++, 3), 240); else { tries = 0; seen = now(); told(n); }
  }
  return {
    count: () => others,   // null: not known
    get lit() { return Boolean(lamp); },
    tick() { if (gone) return; if (others !== null && now() - seen > STALE) told(null); if (now() >= next) ring(); },
    join() { if (lamp) return; gone = false; lamp = name(); ring(); },
    // Whoever has left is not told any more who stayed: the last number stands for the farewell.
    leave() { gone = true; turn++; if (!lamp) return; const old = lamp; lamp = null; Promise.resolve().then(() => send({ lamp: old, leave: true })).catch(() => {}); },
    // Back at the shore for another lamp. The old one may still be in the count for a moment, so do not ask at once.
    again() { if (!gone) return; gone = false; next = now() + 8; seen = Math.max(seen, now() - STALE + 20); }
  };
}
