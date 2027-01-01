// Everything that moves by itself: the seed that falls, the birds that come, the light. Numbers in, numbers out, and no picture in here.
// A place is on the table { u: -1..1 from left to right, v: 0 near .. 1 far }, on the branch { branch: n } or beyond the picture { away: n }.
const { max, min, exp, abs, hypot, sin, PI } = Math;
export const rise = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Who comes, when (seconds after the visitor stepped back), and to which side. The boldest first, the largest last, as at a real table.
export const CAST = [
  { kind: 'sparrow', size: 1, comes: 4.5, side: -.30 }, { kind: 'sparrow', size: .95, comes: 9, side: .12 }, { kind: 'tit', size: .90, comes: 12.5, side: -.62 },
  { kind: 'brambling', size: 1.05, comes: 16, side: .46 }, { kind: 'sparrow', size: .97, comes: 19, side: -.02 }, { kind: 'magpie', size: 1.55, comes: 22.5, side: .74 }
];
export const RIGHT = .14, PERCHES = 3, SPREAD = .17, HANDFUL = 26, SPOTS = [[-.10, .42], [.34, .30], [-.46, .34], [.14, .62], [-.26, .66]];
const TALL = { u: .86, v: [.06, .94] }, keep = (u, v) => ({ u: max(-TALL.u, min(TALL.u, u)), v: max(TALL.v[0], min(TALL.v[1], v)) });
export const apart = (a, b) => hypot(a.u - b.u, (a.v - b.v) * .55); // the table is seen from the side: depth counts for less
const onTable = b => b.at.u !== undefined;
export function createAct(seed = 7) {
  let s = seed >>> 0; const random = () => { s = s + 0x6D2B79F5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { clock: 0, random, grains: [], marks: [], puffs: [], events: [], day: 0, near: 0, hand: null, away: 0, birds: CAST.map((c, i) => ({ ...c, i, at: { away: i }, from: null, doing: null, k: 0, turn: c.side < 0 ? 1 : -1, back: 0, due: Infinity, here: false })) };
}
// A handful of seed over one spot of the table. Without a spot it goes to the next good one.
export function scatter(act, n, spot) {
  const [u, v] = spot ? [spot.u, spot.v] : SPOTS[n % SPOTS.length], c = keep(u, v), r = act.random; act.hand = { ...c, t: 0 };
  for (let i = 0; i < HANDFUL; i++) { const far = SPREAD * 1.5 * Math.sqrt(-Math.log(1 - r() * .94)), a = r() * 2 * PI; act.grains.push({ ...keep(c.u + far * Math.cos(a), c.v + far * sin(a) * 1.2), wait: .18 + r() * .5, turn: r() * PI, tone: r(), eaten: false }); }
  act.events = act.told ? [{ kind: 'seed', at: c }] : [...act.events, { kind: 'seed', at: c }]; act.told = false; return c;
}
const start = (act, b, doing, time, to) => { b.doing = doing; b.k = 0; b.time = time; b.from = b.at; if (to) { b.to = to; const x = side(to) - side(b.at); if (abs(x) > .01) b.turn = x > 0 ? 1 : -1; } };
const side = p => p.u ?? (p.branch !== undefined ? -.55 + p.branch * .25 : p.away % 2 ? 1.6 : -1.6);
const freePerch = act => { for (let i = PERCHES - 1; i >= 0; i--) if (!act.birds.some(b => b.at.branch === i || b.to?.branch === i)) return { branch: i }; return null; };
const crowded = (act, b, p, room = .27) => act.birds.some(o => o !== b && [o.at, o.to].some(q => q?.u !== undefined && apart(q, p) < room * (.5 + (b.size + o.size) * .27)));
const gap = (act, b, p) => min(9, ...act.birds.filter(o => o !== b).flatMap(o => [o.at, o.to]).filter(q => q?.u !== undefined).map(q => apart(q, p)));
const fly = (act, b, to, slow = 1) => { start(act, b, 'fly', (to.away !== undefined || b.at.away !== undefined ? 1.5 : .85) * slow * (b.size > 1.5 ? 1.35 : 1), to); act.events.push({ kind: 'wing', bird: b.i }); if (b.from.branch !== undefined) act.events.push({ kind: 'shake', branch: b.from.branch }), act.puffs.push({ at: b.from, t: 0, size: 1 }); };
const food = act => act.grains.filter(g => !g.eaten && !(g.wait > 0));
// a free spot near seed, on this bird's own side if possible
function goodSpot(act, b) { const all = food(act), r = act.random; let best = null, least = 9; for (let i = 0; i < 24; i++) { const g = i < 16 && all.length ? all[r() * all.length | 0] : { u: b.side * r(), v: r() }, p = keep(g.u + (r() - .5) * .12, g.v + (r() - .5) * .2), d = abs(p.u - b.side) + (crowded(act, b, p) ? 3 : 0) + r() * .3; if (d < least) { least = d; best = p; } } return best; }
function decide(act, b) {
  const r = act.random, x = r();
  if (b.leaving) { if (b.at.away !== undefined) { b.here = false; b.due = Infinity; b.doing = null; return; } return fly(act, b, { away: 10 + b.i, light: true }, 1.9); }
  if (b.at.away !== undefined) { const p = b.size > 1.5 ? null : freePerch(act); b.here = true; return fly(act, b, p ?? goodSpot(act, b)); }
  if (b.at.branch !== undefined) { if (b.waits > 0) { b.waits--; if (x < .4) b.turn *= -1; return start(act, b, x < .55 ? 'look' : 'stand', .5 + r() * .9); } return fly(act, b, goodSpot(act, b)); }
  const g = food(act).filter(g => abs(g.u - b.at.u) < .5 && !(b.stays && g.u < RIGHT + .06)).sort((p, q) => apart(p, b.at) - apart(q, b.at))[0], reach = .06 * b.size + .03;
  if (!b.stays && crowded(act, b, b.at, .21) && x < .8) { const p = goodSpot(act, b); return hop(act, b, p); }
  if (x < .22) return start(act, b, 'look', .45 + r() * 1.3); if (x < .30) { b.turn *= -1; return start(act, b, 'stand', .35 + r() * .5); }
  if (x > .985 && b.size < 1.5 && !b.stays) { const p = freePerch(act); if (p) { b.waits = 1 + (r() * 3 | 0); return fly(act, b, p); } }
  if (g && apart(g, b.at) < reach) { if (abs(g.u - b.at.u) > .012) b.turn = g.u > b.at.u ? 1 : -1; b.aim = g; return start(act, b, 'peck', .30 + r() * .12); }
  if (g) return hop(act, b, { u: g.u - .035 * b.size * (g.u > b.at.u ? 1 : -1), v: g.v }); return x < .6 ? start(act, b, 'look', .8 + r() * 1.5) : hop(act, b, keep(max(b.stays ? RIGHT + .06 : -1, b.at.u + (r() - .5) * .3), b.at.v + (r() - .5) * .3));
}
function hop(act, b, to) { const d = max(.001, apart(to, b.at)), k = min(1, .12 / d * (b.size > 1.5 ? 1.5 : 1)), p = keep(b.at.u + (to.u - b.at.u) * k, b.at.v + (to.v - b.at.v) * k); if (crowded(act, b, p, .19) && gap(act, b, p) <= gap(act, b, b.at)) return start(act, b, 'look', .4 + act.random() * .6); /* somebody is in the way: wait */ start(act, b, 'hop', .21 + .03 * b.size, p); act.events.push({ kind: 'hop', bird: b.i }); }
function live(act, b, dt) {
  if (!b.here) { b.due -= dt; if (b.due > 0) return; b.waits = 2 + (act.random() * 3 | 0); decide(act, b); return; }
  if (!b.doing) return decide(act, b); const was = b.k; b.k += dt / b.time;
  if (b.doing === 'peck' && was < .5 && b.k >= .5) { act.events.push({ kind: 'peck', bird: b.i }); if (b.aim && food(act).length > 9) b.aim.eaten = true; b.aim = null; }
  if (b.doing === 'look' && was < .3 && b.k >= .3 && act.random() < .34) act.events.push({ kind: 'chirp', bird: b.i });
  if (b.k < 1) return;
  if (b.to) { b.at = b.to; b.to = null; if (b.doing === 'fly' && b.at.away === undefined) { act.puffs.push({ at: b.at, t: 0, size: b.size }); act.events.push({ kind: 'land', bird: b.i }); if (b.at.branch !== undefined) act.events.push({ kind: 'shake', branch: b.at.branch }); start(act, b, 'look', .5 + act.random() * .5); return; } if (b.doing === 'hop') { act.marks.push({ ...b.at, turn: b.turn, size: b.size }); if (act.marks.length > 90) act.marks.shift(); } }
  b.doing = null; decide(act, b);
}
// Somebody touches the table while the birds are there: the nearest go up to the branch, and after a while they trust again.
export function startle(act, p, still = false) { if (still) return 0; const near = act.birds.filter(b => b.here && onTable(b) && b.doing !== 'fly' && apart(b.at, p) < .34); for (const b of near) { const to = b.size < 1.5 && freePerch(act); if (to) { b.waits = 2 + (act.random() * 3 | 0); fly(act, b, to, .8); } else hop(act, b, keep(b.at.u + (b.at.u < p.u ? -.4 : .4), b.at.v + .2)); } for (const b of act.birds) if (b.here && !near.includes(b) && onTable(b) && b.doing !== 'fly') start(act, b, 'look', .9 + act.random()); return near.length; }
// Everybody in place at once: for still pictures and for whoever skips the waiting.
export function gather(act) { for (const b of act.birds) { const p = goodSpot(act, b); Object.assign(b, { here: true, at: p, from: p, to: null, doing: b.i % 3 === 0 ? 'peck' : b.i % 3 === 1 ? 'stand' : 'look', time: 1, k: .5, aim: null }); } for (const g of act.grains) g.wait = 0; act.puffs = []; }
export function advance(act, v, dt) {
  act.events = act.told ? [] : act.events; act.told = true; // what happened between two pictures is told once
  act.clock += dt; const still = v.reduced, ease = k => still ? 1 : 1 - exp(-dt * k), late = ['settle', 'shore'].includes(v.phase), watching = v.phase === 'hush' || v.phase === 'rest';
  if (act.hand && (act.hand.t += dt) > 1.6) act.hand = null; for (const g of act.grains) if (g.wait > 0) g.wait = still ? 0 : g.wait - dt; act.puffs = act.puffs.filter(p => (p.t += dt) < 1.6);
  const goal = { arrive: 0, approach: .08, feed: .16 + .03 * v.handfuls, hush: .30 + .32 * rise(3, 28, v.t), rest: .64, settle: .64 + .36 * rise(1, 12, v.t), shore: 1 }[v.phase]; act.day += (goal - act.day) * ease(.6);
  act.near += ((['feed'].includes(v.phase) ? 1 : v.phase === 'approach' ? rise(0, 6, v.t) : watching ? .42 : late ? .30 : 0) - act.near) * ease(v.phase === 'approach' ? 30 : .9);
  if (v.phase !== act.phase) { act.phase = v.phase;
    if (v.phase === 'hush') for (const b of act.birds) b.due = b.comes; if (v.phase === 'rest' && !act.birds.every(b => b.here)) gather(act);
    if (late) { if (!act.birds.some(b => b.here) && still) gather(act); for (const b of act.birds) if (b.i) { b.leaving = true; b.goes = still || v.phase === 'shore' ? 0 : 1.2 + (6 - b.i) * .55; }
    // the one who stays keeps clear of the last words: right of them on the table, or on the branch where they lie over the table (a phone held upright)
    if (late) { const b = act.birds[0], now = still || v.phase === 'shore', p = act.upright ? now ? { branch: PERCHES - 1 } : freePerch(act) ?? b.at : { u: .36, v: .42 }, there = act.upright ? b.at.branch !== undefined : b.at.u > RIGHT; b.stays = true; if (act.upright) b.waits = Infinity; if (now && !there) Object.assign(b, { here: true, at: p, from: p, to: null, doing: 'look', time: 1, k: .5, turn: act.upright ? 1 : -1 }); else if (b.here && !there) fly(act, b, p); } if (still || v.phase === 'shore') for (const b of act.birds) if (b.i) Object.assign(b, { here: false, due: Infinity, at: { away: 10 + b.i }, to: null, doing: null }); } }
  if (still) return act;
  for (const b of act.birds) { if (b.leaving && b.here && b.doing !== 'fly' && b.at.away === undefined) { if ((b.goes -= dt) <= 0) { b.doing = null; decide(act, b); continue; } } if (watching || late) live(act, b, dt); }
  return act;
}
// What a bird looks like now: which of its pictures, how high above its feet it is, how far on its way.
export function posture(b) {
  const k = max(0, min(1, b.k)); if (b.doing === 'fly') { const beat = b.k * b.time * (b.size > 1.5 ? 7.5 : 12.5), g = k > .86 ? 'up' : null; return { pose: g ?? (beat % 1 < .5 ? 'up' : 'down'), beat: beat % 1, way: rise(0, 1, k) * .35 + k * .65, lift: sin(PI * k), fly: true }; }
  if (b.doing === 'hop') return { pose: 'stand', way: k, lift: 4 * k * (1 - k), hop: true }; if (b.doing === 'peck') return { pose: k > .22 && k < .72 ? 'peck' : 'stand', way: 0, lift: 0 }; return { pose: b.doing === 'look' ? 'look' : 'stand', way: 0, lift: 0 };
}
