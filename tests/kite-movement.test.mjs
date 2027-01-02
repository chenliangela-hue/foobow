import test from 'node:test';
import assert from 'node:assert/strict';
import { createAct, advance } from '../prototype/play/kite/src/act.mjs';
import { LAYOUTS, TEARS, BRIDLE, PAPERS, layoutFor, cropOf, kitePoint, fieldOf } from '../prototype/play/kite/src/place.mjs';
import { createScene } from '../prototype/play/kite/src/engine/scene.mjs';

// The visit is built in another working copy. These are its agreed states.
const visit = (extra = {}) => ({ phase: 'fly', t: 0, clock: 0, been: [], paused: false, reduced: false, mended: 3, held: false, hand: { x: 0, y: 0 }, turn: 0, ...extra });
const view = (w = 1440, h = 900) => { const layout = LAYOUTS[layoutFor(w / h)]; return { layout, crop: cropOf(w, h, layout.size, layout.at) }; };
const live = (act, v, seconds, fps = 60, check = () => {}) => { for (let i = 0; i < Math.round(seconds * fps); i++) { v.t += 1 / fps; advance(act, v, 1 / fps); check(act); } return act; };
const distance = (a, b, ratio) => Math.hypot(a.x - b.x, (a.y - b.y) / ratio);
const ropes = (act, ratio) => {
  for (const rope of [act.string, ...act.tails]) {
    assert.ok(rope.segment > 0);
    for (let i = 0; i < rope.points.length; i++) {
      const p = rope.points[i]; assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
      if (i) assert.ok(distance(p, rope.points[i - 1], ratio) <= rope.segment * 1.04, 'a rope stretched');
    }
  }
  assert.equal(act.tails.length, 2); act.tails.forEach(t => assert.equal(t.points.length, 16));
  assert.deepEqual([act.string.points[0].x, act.string.points[0].y], act.view.layout.reel);
  const end = act.string.points.at(-1), tied = kitePoint(act.view.layout, act.kite, BRIDLE);
  assert.ok(Math.hypot(end.x - tied[0], end.y - tied[1]) < 1e-10);
};

test('wild hands stay in the free field, with the same flight at 30, 60 and 144 fps', () => {
  for (const layout of Object.values(LAYOUTS)) for (const hand of [{ x: -1, y: 1 }, { x: 1e20, y: -1e20 }, { x: NaN, y: Infinity }, null]) {
    const ends = [];
    for (const fps of [30, 60, 144]) {
      const act = createAct(); act.view = { layout, crop: [0, 0, 1, 1] }; const f = fieldOf(act.view);
      live(act, visit({ hand }), 4, fps, a => { assert.ok(a.kite.x >= f[0] && a.kite.x <= f[2]); assert.ok(a.kite.y >= f[1] && a.kite.y <= f[3]); ropes(a, layout.size[0] / layout.size[1]); }); ends.push({ ...act.kite, tails: act.tails });
    }
    for (const p of ends) assert.ok(Math.hypot(p.x - ends[0].x, p.y - ends[0].y) < .002);
    for (const p of ends) for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) assert.ok(distance(p.tails[j].points[i], ends[0].tails[j].points[i], layout.size[0] / layout.size[1]) < .002, 'silk depends on frame rate');
  }
});

test('turns, sudden reversals and a changed layout keep string and silk finite and within four percent', () => {
  const act = createAct(); act.view = view(); const v = visit();
  for (let i = 0; i < 720; i++) {
    if (i === 360) act.view = view(390, 844);
    v.hand = { x: i % 90 < 45 ? -10 : 10, y: Math.sin(i * .7) }; v.turn = i < 360 ? 6 - i / 60 : 0;
    advance(act, v, 1 / 60); ropes(act, act.view.layout.size[0] / act.view.layout.size[1]);
  }
});

test('the six-second figure uses the same fixed-step path and silk at every frame rate', () => {
  const ends = [30, 60, 144].map(fps => { const a = createAct(), v = visit(); for (let i = 1; i <= 6 * fps; i++) { v.turn = Math.max(0, 6 - i / fps); advance(a, v, 1 / fps); } return a; });
  for (const a of ends) { assert.ok(Math.hypot(a.kite.x - ends[0].kite.x, a.kite.y - ends[0].kite.y) < .002); for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) assert.ok(distance(a.tails[j].points[i], ends[0].tails[j].points[i], 1.5) < .002); }
});

test('an untouched centre hand wanders, and reduced motion freezes each phase immediately', () => {
  const a = createAct(), v = visit(); advance(a, v, 0); const start = { ...a.kite }; live(a, v, 8); assert.ok(Math.hypot(a.kite.x - start.x, a.kite.y - start.y) > .015);
  for (const phase of ['arrive', 'mend', 'lift', 'fly', 'settle', 'shore']) {
    const act = createAct(), v = visit({ phase, reduced: true, mended: phase === 'mend' ? 1 : 3, t: 2 });
    advance(act, v, 0); advance(act, v, 0); const image = JSON.stringify(act); live(act, v, 1); assert.equal(JSON.stringify(act), image, phase);
  }
});

test('carried papers are attracted to their tears and settle exactly in eight tenths of a second', () => {
  const act = createAct(); act.view = view(); const v = visit({ phase: 'mend', mended: 0 }); advance(act, v, 0);
  for (let i = 0; i < 3; i++) {
    v.held = true; const tear = kitePoint(act.view.layout, act.kite, TEARS[i].at), c = act.view.crop;
    v.hand = { x: (tear[0] - c[0]) / c[2] * 2 - 1, y: (tear[1] - c[1]) / c[3] * 2 - 1 };
    live(act, v, .5); const before = act.papers[i]; assert.ok(Math.hypot(before.x - tear[0], before.y - tear[1]) < .02);
    v.mended++; v.held = false; advance(act, v, 0); assert.equal(act.events.filter(e => e.kind === 'paper').length, 1);
    live(act, v, .8); const p = act.papers[i], target = kitePoint(act.view.layout, act.kite, TEARS[i].at);
    assert.equal(p.laid, 1); assert.equal(p.x, target[0]); assert.equal(p.y, target[1]); assert.equal(p.tilt, 0);
  }
});

test('lift is continuous, lasts seven seconds, and signals once; dusk only grows over ten seconds', () => {
  const act = createAct(); act.view = view(); const v = visit({ phase: 'mend' }); advance(act, v, 0); v.phase = 'lift'; let seen = 0, was = 0, previous = act.kite;
  live(act, v, 7, 60, a => { assert.ok(a.lift >= was); was = a.lift; seen += a.events.filter(e => e.kind === 'lift').length; assert.ok(Math.hypot(a.kite.x - previous.x, a.kite.y - previous.y) < .035); previous = { ...a.kite }; ropes(a, 1.5); });
  assert.equal(act.lift, 1); assert.equal(seen, 1); v.phase = 'settle'; v.t = 0; was = 0;
  live(act, v, 10, 60, a => { assert.ok(a.sink >= was); was = a.sink; }); assert.equal(act.sink, 1);
  v.t = 3; advance(act, v, .01); assert.equal(act.sink, 1);
});

test('reduced motion stands immediately, and pause freezes every moving number', () => {
  const act = createAct(); act.view = view(); const v = visit({ reduced: true }); advance(act, v, .001);
  const fixed = JSON.stringify(act); live(act, v, 2); assert.equal(JSON.stringify(act), fixed);
  v.phase = 'shore'; advance(act, v, 0); assert.equal(act.sink, 1); assert.equal(act.lift, 1);
  v.reduced = false; v.paused = true; const stopped = JSON.stringify(act); live(act, v, 2); assert.equal(JSON.stringify(act), stopped);
});

test('kite, papers, reel and tears fit every window, above the phone words', () => {
  for (const [w, h] of [[1440, 900], [1280, 720], [1024, 768], [844, 390], [768, 1024], [414, 896], [390, 844], [360, 740]]) {
    const V = view(w, h), L = V.layout, c = V.crop, inside = (x, y, name) => { const u = (x - c[0]) / c[2], v = (y - c[1]) / c[3]; assert.ok(u > 0 && u < 1 && v > 0 && v < 1, `${name} at ${w}x${h}: ${u}, ${v}`); };
    inside(...L.reel, 'reel'); const a = createAct(); a.view = V; advance(a, visit({ phase: 'mend', mended: 0, reduced: true }), 0);
    for (const p of [[0, 0], [1, 0], [0, 1], [1, 1]]) inside(...kitePoint(L, a.kite, p), 'kite corner');
    for (const tear of TEARS) inside(...kitePoint(L, a.kite, tear.at), 'tear');
    for (const p of a.papers) { inside(p.x - L.paper / 2, p.y, 'paper left'); inside(p.x + L.paper / 2, p.y + L.paper * L.size[0] / L.size[1] / 2, 'paper foot'); if (L === LAYOUTS.tall) assert.ok((p.y - c[1]) / c[3] < .74); }
    const field = fieldOf(V); for (const x of [field[0], field[2]]) for (const y of [field[1], field[3]]) { const kite = { x, y, angle: .2, scale: L.flying }; for (const p of [[0, 0], [1, 0], [0, 1], [1, 1]]) inside(...kitePoint(L, kite, p), 'flying kite'); }
  }
  assert.equal(PAPERS.length, 3); PAPERS.forEach(p => assert.ok(p[0] >= 0 && p[0] + p[2] <= 1));
});

// Contract checks with a fake driver, not a browser or evidence of shader compilation or picture quality.
function driver(t, { chip = 'Intel test', fail = '', linked = true } = {}) {
  const loaded = [], calls = [], listeners = {}, ext = { COMPLETION_STATUS_KHR: 999 }; let completed = 0, id = 0;
  const gl = new Proxy({
    getExtension: name => name === 'KHR_parallel_shader_compile' ? ext : null,
    getParameter: () => chip, getProgramParameter: (_, kind) => kind === ext.COMPLETION_STATUS_KHR ? ++completed > 1 : linked,
    getAttachedShaders: () => [], getUniformLocation: (_, name) => name,
    createProgram: () => ({ id: id++ }), createShader: () => ({ id: id++ }), createBuffer: () => ({ id: id++ }), createTexture: () => ({ id: id++ }),
    texImage2D: (...args) => { assert.ok(completed > 1, 'pictures uploaded before shader completion'); calls.push(['image', args.at(-1).src]); }, generateMipmap: () => calls.push(['mipmap']),
    drawArrays: (...args) => calls.push(['draw', ...args]),
    uniform1f: (name, value) => { assert.ok(Number.isFinite(value), `bad uniform ${name}`); },
    uniform4f: (name, ...values) => values.forEach(v => assert.ok(Number.isFinite(v), `bad uniform ${name}`)),
    uniform4fv: (name, values) => values.forEach(v => assert.ok(Number.isFinite(v), `bad uniform ${name}`)),
    bufferData: (_, data) => { for (const x of data) assert.ok(Number.isFinite(x), 'bad drawing vertex'); }
  }, { get: (target, name) => name in target ? target[name] : /^[A-Z_0-9]+$/.test(name) ? name : () => {} });
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'Image');
  globalThis.Image = class { set src(src) { this._src = src; loaded.push(src); this.width = src.endsWith('papers.webp') ? 1152 : 1024; this.height = src.endsWith('papers.webp') ? 384 : 1024; queueMicrotask(() => src.includes(fail || '\0') ? this.onerror() : this.onload()); } get src() { return this._src; } };
  t.after(() => { if (previous) Object.defineProperty(globalThis, 'Image', previous); else delete globalThis.Image; });
  const canvas = { clientWidth: 1440, clientHeight: 900, getContext: kind => kind === 'webgl' ? gl : null, addEventListener: (kind, fn) => { listeners[kind] = fn; }, getBoundingClientRect: () => ({ left: 37, top: 29, width: canvas.clientWidth, height: canvas.clientHeight }) };
  return { canvas, loaded, calls, listeners };
}

test('scene loads one layout, waits for shader completion, hits in client pixels and switches only to ready pictures', async t => {
  const d = driver(t), scene = await createScene(d.canvas, { pickLevel: () => 4 }), act = createAct(); act.view = scene.resize(1440, 900); advance(act, visit({ phase: 'mend', mended: 0 }), 0); scene.render(0, act);
  assert.equal(d.loaded.length, 6); assert.ok(d.loaded.every(src => !src.includes('tall-'))); assert.equal(d.calls.filter(c => c[0] === 'mipmap').length, 1, 'only the power-of-two kite can have mipmaps');
  const L = scene.layout, c = act.view.crop, at = ([x, y]) => [37 + (x - c[0]) / c[2] * 1440, 29 + (y - c[1]) / c[3] * 900];
  assert.equal(scene.near(...at(L.papers[0])).paper, true); assert.equal(scene.near(...at(kitePoint(L, act.kite, TEARS[0].at))).tear, true); assert.deepEqual(scene.near(-500, -500), { paper: false, tear: false });
  for (const size of [[1280, 720], [1024, 768], [844, 390]]) scene.resize(...size); assert.equal(d.loaded.length, 6);
  scene.resize(390, 844); assert.equal(d.loaded.length, 10); assert.equal(scene.layout, LAYOUTS.wide);
  await new Promise(resolve => setImmediate(resolve)); scene.resize(390, 844); assert.equal(scene.layout, LAYOUTS.tall); assert.equal(act.view.layout, LAYOUTS.tall);
  advance(act, visit({ phase: 'fly' }), 1 / 60); scene.render(1 / 60, act); assert.ok(d.calls.some(c => c[0] === 'draw'));
  scene.resize(1440, 900); assert.equal(d.loaded.length, 10); assert.equal(scene.setLevel(2), true); assert.equal(scene.setLevel(2), false);
});

test('scene refuses software drawing and missing pictures, and stops drawing after a lost context', async t => {
  await t.test('software is refused before downloading pictures', async t => { const d = driver(t, { chip: 'SwiftShader' }); await assert.rejects(createScene(d.canvas), /no graphics chip/); assert.equal(d.loaded.length, 0); });
  await t.test('an initial missing picture rejects cleanly', async t => { const d = driver(t, { fail: 'wide-day' }); await assert.rejects(createScene(d.canvas), /picture unavailable/); });
  await t.test('a bad shader rejects before drawing', async t => { const d = driver(t, { linked: false }); await assert.rejects(createScene(d.canvas), /kite shader/); assert.ok(!d.calls.some(c => c[0] === 'draw')); });
  await t.test('a missing second layout keeps the first painting and allows a retry', async t => { const d = driver(t, { fail: 'tall-day' }), scene = await createScene(d.canvas); scene.resize(390, 844); await new Promise(resolve => setImmediate(resolve)); assert.equal(scene.layout, LAYOUTS.wide); scene.resize(390, 844); assert.equal(d.loaded.length, 14); await new Promise(resolve => setImmediate(resolve)); assert.equal(scene.layout, LAYOUTS.wide); });
  await t.test('context loss hands over to the page once and suppresses draws', async t => { const d = driver(t); let lost = 0, prevented = false; const scene = await createScene(d.canvas, { onLost: () => lost++ }), act = createAct(); act.view = scene.resize(1440, 900); advance(act, visit(), 1 / 60); scene.render(0, act); const count = d.calls.length; d.listeners.webglcontextlost({ preventDefault: () => { prevented = true; } }); scene.render(1 / 60, act); assert.equal(lost, 1); assert.equal(prevented, true); assert.equal(d.calls.length, count); assert.deepEqual(scene.near(100, 100), { paper: false, tear: false }); });
});
