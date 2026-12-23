// The visit: pure rules, no page, no graphics, no clock of its own.
//
//   arrive ─enter→ approach ⇢ choose ─plant→ plant ⇢ settle ─press ×3→ water ─(earth is dark)→ rest ─years→ years ⇢ shore ─again→ arrive
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor.
// A maple planted before is still here: then approach leads straight to water, and nothing is planted twice.
export const DURATION = { approach: 3.2, plant: 4.4, years: 13 };
const NEXT = { approach: v => v.home ? 'water' : 'choose', plant: () => 'settle', years: () => 'shore' };
export const PRESSES = 3, ENOUGH = .52;                    // how much of the earth has to darken
export const FIELD = { x: .62, near: .36, far: -.52 };    // where a maple may stand
export const HOME = { x: 0, z: 0 };
export const within = (x, z) => ({ x: Math.max(-FIELD.x, Math.min(FIELD.x, x)), z: Math.max(FIELD.far, Math.min(FIELD.near, z)) });

// home: the record of a maple planted earlier, or null
export function createVisit({ reduced = false, home = null, today = new Date() } = {}) {
  const spot = home?.spot ? within(...home.spot) : { ...HOME };
  return { phase: 'arrive', t: 0, clock: 0, spot, home, age: home ? ageOf(home.date, today) : 0, pressed: home ? PRESSES : 0, wet: 0, pouring: false, day: .30, paused: false, reduced };
}
export const isMoving = v => v.phase in DURATION;
const go = (v, phase, extra) => { const n = { ...v, pouring: false, ...extra, phase, t: 0 }; return v.reduced && phase in NEXT ? go(n, NEXT[phase](n)) : n; };
export const dayFor = v => ({ arrive: .30, approach: .36, choose: .40, plant: .46, settle: .52 + .05 * v.pressed, water: .62 + .24 * Math.min(1, v.wet / ENOUGH), rest: .92, years: 1, shore: 1 })[v.phase];

export function step(v, event, detail) {
  if (event === 'again') return createVisit({ reduced: v.reduced, home: v.home });
  if (event === 'back') return createVisit({ reduced: v.reduced, home: v.home });
  if (event === 'pause') return v.paused ? v : { ...v, paused: true, pouring: false };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (v.paused) return v;
  if (event === 'skip') return isMoving(v) ? go(v, NEXT[v.phase](v)) : v;
  switch (v.phase + ' ' + event) {
    case 'arrive enter': return go(v, 'approach');
    case 'choose spot': return { ...v, spot: within(detail.x, detail.z) };
    case 'choose plant': return go(v, 'plant', detail && { spot: within(detail.x, detail.z) });
    case 'settle press': return v.pressed + 1 >= PRESSES ? go(v, 'water', { pressed: PRESSES }) : { ...v, pressed: v.pressed + 1 };
    case 'water pour': case 'rest pour': return v.pouring ? v : { ...v, pouring: true };
    case 'water stop': case 'rest stop': return v.pouring ? { ...v, pouring: false } : v;
    case 'water wet': case 'rest wet': { const n = { ...v, wet: Math.max(v.wet, detail) }; return v.phase === 'water' && n.wet >= ENOUGH ? { ...n, phase: 'rest', t: 0 } : n; }
    case 'rest years': return go(v, 'years');
    case 'water years': return v.home ? go(v, 'years') : v;   // a maple that is already growing needs nothing
    default: return v;
  }
}
export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v; dt = Math.min(dt, .1);
  const want = dayFor(v), n = { ...v, t: v.t + dt, clock: v.clock + dt, day: v.reduced ? want : v.day + (want - v.day) * (1 - Math.exp(-dt * .5)) };
  return isMoving(v) && n.t >= DURATION[v.phase] ? go(n, NEXT[v.phase](n)) : n;
}
// How far along its life the maple is, 0 a seedling, 1 the great tree at the end of the visit.
export const lifeOf = v => { if (v.phase === 'shore') return 1; if (v.phase !== 'years') return v.age; const u = Math.min(1, v.t / DURATION.years), s = u * u * (3 - 2 * u); return v.age + (1 - v.age) * s; };
// A maple planted on an earlier day has grown a little by itself. It never needs anything, and never goes back.
export function ageOf(date, today = new Date()) { const [y, m, d] = String(date).split('-').map(Number), days = Math.max(0, Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(y, m - 1, d)) / 864e5)); return Number.isFinite(days) ? .16 * (1 - Math.exp(-days / 60)) : 0; }
// The only thing a visit leaves behind.
export function keepsake(spot, date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'hill', activity: 'plant-maple', version: 1, date: day, spot: [spot.x, spot.z].map(n => Math.round(n * 100) / 100) };
}
