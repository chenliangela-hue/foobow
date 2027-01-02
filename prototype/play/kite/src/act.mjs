// The heavy paper, its three mends, the string and two silk tails. Numbers only; the picture is elsewhere.
import { LAYOUTS, TEARS, BRIDLE, TIPS, kitePoint, fieldOf } from './place.mjs';
const { max, min, sin, cos, exp, hypot, PI } = Math, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, k) => a + (b - a) * k;
export const rise = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const STEP = 1 / 120, finite = x => Number.isFinite(x) ? clamp(x, -1, 1) : 0;
const point = (x, y) => ({ x, y, px: x, py: y });
export const createAct = () => ({
  clock: 0, events: [], wind: 0, sink: 0, pull: 0, lift: 0, glow: 0, mist: 0, sky: 0, bend: 0, away: 1,
  papers: [0, 1, 2].map(() => ({ x: 0, y: 0, lift: 0, tilt: 0, laid: 0, light: 0 })),
  kite: { x: .56, y: .32, angle: 0, lean: 0, scale: .13 }, string: { points: [], segment: 0, length: 0, sag: 0 }, tails: [],
  view: { layout: LAYOUTS.wide, crop: [0, 0, 1, 1] },
  _phase: '', _layout: null, _mended: 0, _rest: 0, _gust: 0, _vx: 0, _vy: 0, _x: .56, _y: .32, _turnEnd: 0, _turnLast: 0,
  _laid: [null, null, null], _ready: false, _still: false, _handSeen: false
});

function goal(act, v, still) {
  const f = fieldOf(act.view), cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2, t = act.clock;
  let x = cx, y = cy;
  // At the end it stands aside, in the open part of the sky, and leaves room for the last words.
  if (v.phase === 'settle' || v.phase === 'shore') return [f[0] + (f[2] - f[0]) * .70 + (still ? 0 : (f[2] - f[0]) * .05 * sin(t * .21)), f[1] + (f[3] - f[1]) * (.12 + (still ? 0 : .06 * sin(t * .27)))];
  if (act._turnEnd - act.clock > 1e-8 && !still) { const a = (6 - clamp(act._turnEnd - act.clock, 0, 6)) / 6 * PI * 2; x += (f[2] - f[0]) * .38 * sin(a); y += (f[3] - f[1]) * .32 * sin(a * 2); }
  else if (act._handSeen && v.hand && Number.isFinite(v.hand.x) && Number.isFinite(v.hand.y)) { x = mix(f[0], f[2], (finite(v.hand.x) + 1) / 2); y = mix(f[1], f[3], (finite(v.hand.y) + 1) / 2); }
  else if (!still) { x += (f[2] - f[0]) * .23 * sin(t * .17); y += (f[3] - f[1]) * .22 * sin(t * .23 + .8); }
  return [clamp(x, f[0], f[2]), clamp(y, f[1], f[3])];
}

function fly(act, v) {
  act.clock += STEP; const f = fieldOf(act.view), [x, y] = goal(act, v, false);
  act.wind = .48 + .27 * sin(act.clock * .41) + .16 * sin(act.clock * 1.13 + 2);
  const gust = rise(.64, .86, act.wind); if (gust > .5 && act._gust <= .5) act.events.push({ kind: 'gust' }); act._gust = gust;
  act._vx += ((x - act._x) * 7.5 - act._vx * 4.5 + .018 * sin(act.clock * 2.2) * act.wind) * STEP;
  act._vy += ((y - act._y) * 7.5 - act._vy * 4.5 + .005 * sin(act.clock * 2.7)) * STEP;
  act._x = clamp(act._x + act._vx * STEP, f[0], f[2]); act._y = clamp(act._y + act._vy * STEP, f[1], f[3]);
  if (act._x === f[0] || act._x === f[2]) act._vx = 0; if (act._y === f[1] || act._y === f[3]) act._vy = 0;
}

function pose(act, v, still) {
  const L = act.view.layout, mend = v.phase === 'arrive' || v.phase === 'mend', up = act.lift, k = act.kite;
  const lean = still ? 0 : clamp(-act._vx * 1.5, -.23, .23) + .018 * sin(act.clock * 1.7) * act.wind;
  k.lean = mend ? 0 : lean; k.angle = mend ? 0 : lean * rise(.52, 1, up);
  k.x = mend ? L.rest[0] : up === 1 ? act._x : mix(L.rest[0], act._x, rise(0, 1, up));
  k.y = mend ? L.rest[1] : up === 1 ? act._y : mix(L.rest[1], act._y, rise(0, 1, up)) - sin(up * PI) * .12;
  // Paper approaches the eye, fills it, and recedes inside the mist. Nothing jumps at the far side.
  k.scale = mend ? L.wide : mix(L.wide, L.flying, rise(.48, 1, up)) + sin(up * PI) ** 4 * 1.65;
  act.bend = still ? 0 : (.35 + .65 * act.wind) * (.5 + .5 * sin(act.clock * 1.6));
  act.mist = still ? 0 : rise(.28, .51, up) * (1 - rise(.58, .91, up)) * .62; act.sky = rise(.39, .67, up);
  // Before the visitor sits down there is only the hill and the sky. The same mist leads to the stone.
  if (mend) { act.sky = rise(.34, .66, act.away); act.mist = still ? 0 : rise(0, .36, act.away) * (1 - rise(.64, 1, act.away)); }
}

function tails(act, still) {
  const L = act.view.layout, ratio = L.size[0] / L.size[1], k = act.kite, segment = L.flying * .10;
  for (let j = 0; j < 2; j++) {
    const [x, y] = kitePoint(L, k, TIPS[j]); let tail = act.tails[j];
    if (!tail || still) tail = act.tails[j] = { segment, points: Array.from({ length: 16 }, (_, i) => point(x + i * segment * .18, y + i * segment * Math.sqrt(1 - .18 ** 2) * ratio)) };
    const p = tail.points; tail.segment = segment; p[0].x = p[0].px = x; p[0].y = p[0].py = y;
    if (still) continue;
    for (let i = 1; i < p.length; i++) { const q = p[i], dx = (q.x - q.px) * .985, dy = (q.y - q.py) * .985; q.px = q.x; q.py = q.y; q.x += dx + STEP * STEP * (.07 + act.wind * .20 + .26 * sin(act.clock * 2.4 - i * .46 + j * 1.3)); q.y += dy + STEP * STEP * .30 * ratio; }
    // Silk does not fold sharply: every point leans a little towards the line of the two before it.
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[max(0, i - 2)], s = i === 1 ? 0 : .045; p[i].x += (2 * a.x - b.x - p[i].x) * s; p[i].y += (2 * a.y - b.y - p[i].y) * s; }
    // A forward constraint pass leaves every segment at its exact length, including on a turn of the window.
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = (b.y - a.y) / ratio, d = hypot(dx, dy); b.x = a.x + (d > 1e-10 ? dx / d : 0) * segment; b.y = a.y + (d > 1e-10 ? dy / d : 1) * segment * ratio; }
  }
}

function string(act) {
  const L = act.view.layout, ratio = L.size[0] / L.size[1], a = L.reel, b = kitePoint(L, act.kite, BRIDLE), dx = b[0] - a[0], dy = (b[1] - a[1]) / ratio, distance = hypot(dx, dy);
  const sag = (.012 + .055 * (1 - clamp(distance / .8))) * (1 - act.wind * .40), span = max(.01, Math.abs(dx)), curve = max(.03, span * span / (8 * sag));
  const middle = span / 2 + curve * Math.asinh(dy / (2 * curve * Math.sinh(span / (2 * curve)))), y0 = curve * Math.cosh(middle / curve);
  const raw = [], lengths = [0]; let length = 0;
  for (let i = 0; i <= 96; i++) { const u = i / 96, p = { x: mix(a[0], b[0], u), y: a[1] + (y0 - curve * Math.cosh((span * u - middle) / curve)) * ratio }; if (i) { const last = raw[i - 1]; length += hypot(p.x - last.x, (p.y - last.y) / ratio); lengths.push(length); } raw.push(p); }
  const points = []; let j = 1;
  for (let i = 0; i <= 32; i++) { const at = length * i / 32; while (j < 96 && lengths[j] < at) j++; const u = (at - lengths[j - 1]) / max(1e-12, lengths[j] - lengths[j - 1]); points.push({ x: mix(raw[j - 1].x, raw[j].x, u), y: mix(raw[j - 1].y, raw[j].y, u) }); }
  points[0] = { x: a[0], y: a[1] }; points[32] = { x: b[0], y: b[1] }; Object.assign(act.string, { points, segment: length / 32, length, sag }); act.pull = clamp(distance / (length || 1));
}

function papers(act, v, dt, still) {
  const L = act.view.layout, ratio = L.size[0] / L.size[1], count = clamp(Math.floor(v.mended || 0), 0, 3), c = act.view.crop;
  for (let i = 0; i < 3; i++) {
    const p = act.papers[i], target = kitePoint(L, act.kite, TEARS[i].at), next = i === count, laid = i < count;
    if (laid && i >= act._mended && act._ready) { act._laid[i] = { x: p.x, y: p.y, tilt: p.tilt, t: 0 }; act.events.push({ kind: 'paper' }); }
    const settle = act._laid[i]; if (settle && !v.paused) settle.t = min(.8, settle.t + dt);
    if (laid) {
      const f = still || !settle ? 1 : rise(0, .8, settle.t); p.x = f === 1 ? target[0] : mix(settle.x, target[0], f); p.y = f === 1 ? target[1] : mix(settle.y, target[1], f); p.tilt = f === 1 ? 0 : (settle?.tilt || 0) * (1 - f); p.lift = (1 - f) * .6; p.laid = f;
      p.light = still || f === 1 ? 0 : settle ? sin(f * PI) : 0;
    } else if (next && v.held) {
      let x = c[0] + (finite(v.hand?.x) + 1) * .5 * c[2], y = c[1] + (finite(v.hand?.y) + 1) * .5 * c[3];
      const d = hypot(x - target[0], (y - target[1]) / ratio), attraction = (1 - rise(L.wide * .07, L.wide * .26, d)) * .78;
      x = mix(x, target[0], attraction); y = mix(y, target[1], attraction); const ease = still ? 1 : 1 - exp(-dt * 14), dx = x - p.x;
      p.x += dx * ease; p.y += (y - p.y) * ease; p.tilt = still ? 0 : clamp(dx * 3, -.22, .22); p.lift = 1; p.laid = 0; p.light = 0;
    } else { p.x = L.papers[i][0]; p.y = L.papers[i][1] - (still || !next ? 0 : .002 * (.5 + .5 * sin(act.clock * 1.7))); p.lift = next && !still ? .12 : 0; p.tilt = 0; p.laid = 0; p.light = next && !still ? .35 + .15 * sin(act.clock * 1.2) : 0; }
  }
  act._mended = count;
  act.glow = count === 3 ? .55 + (still ? 0 : .08 * sin(act.clock * 1.1)) + act.sink * .45 : .12;
}

export function advance(act, v, dt) {
  act.events = []; if (v.paused) return act; dt = Number.isFinite(dt) ? clamp(dt, 0, .1) : 0;
  const still = !!v.reduced, L = act.view.layout, phase = v.phase, changed = act._phase !== phase, layout = act._layout !== L;
  // The contract has no pointer-present flag: its untouched {0,0} is idle until the hand first moves.
  if (v.hand && Number.isFinite(v.hand.x) && Number.isFinite(v.hand.y) && (v.hand.x !== 0 || v.hand.y !== 0)) act._handSeen = true;
  // The visit's countdown is observed once at the start. Its figure then belongs to the fixed simulation clock.
  const turn = Number.isFinite(v.turn) ? clamp(v.turn, 0, 6) : 0;
  if (turn > act._turnLast + .01) act._turnEnd = Math.round((act.clock + act._rest + dt + turn) / STEP) * STEP;
  act._turnLast = turn;
  if (layout) { const f = fieldOf(act.view); act._x = clamp(act._x, f[0], f[2]); act._y = clamp(act._y, f[1], f[3]); act._layout = L; act.tails = []; }
  if (changed) { if (phase === 'lift') act.events.push({ kind: 'lift' }); act._phase = phase; }
  const t = Number.isFinite(v.t) ? max(0, v.t) : 0;
  act.away = phase === 'arrive' ? 1 : phase === 'mend' && !still ? max(0, act.away - dt / 2.4) : 0;
  act.lift = phase === 'arrive' || phase === 'mend' ? 0 : phase === 'lift' && !still ? rise(0, 7, t) : 1;
  if (phase === 'settle' || phase === 'shore') act.sink = max(act.sink, still || phase === 'shore' ? 1 : rise(0, 10, t));
  // Initialise at time zero on every frame rate, including one whose first frame is shorter than a fixed step.
  if (!act.tails.length) { pose(act, v, still); tails(act, true); }
  if (still) { act._rest = 0; act.wind = 0; act._vx = act._vy = 0; [act._x, act._y] = goal(act, v, true); }
  else { act._rest += dt; while (act._rest + 1e-10 >= STEP) { act._rest = max(0, act._rest - STEP); fly(act, v); pose(act, v, false); tails(act, false); } }
  pose(act, v, still); papers(act, v, dt, still);
  // A frame without a simulation step can still change phase. Translate, without another constraint/integration pass.
  if (still) { if (!act._still || changed || layout) tails(act, true); }
  else if (!act.tails.length) tails(act, true);
  for (let j = 0; j < 2; j++) {
    const p = act.tails[j].points, [x, y] = kitePoint(L, act.kite, TIPS[j]), dx = x - p[0].x, dy = y - p[0].y;
    if (dx || dy) for (const q of p) { q.x += dx; q.px += dx; q.y += dy; q.py += dy; }
  }
  string(act); act._ready = true; act._still = still; return act;
}
