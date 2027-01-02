import test from 'node:test';
import assert from 'node:assert/strict';
import { createAct, advance, paperPoint } from '../prototype/play/crane/src/act.mjs';
import { craneMesh, FLOATS } from '../prototype/play/crane/src/paper.mjs';
import { LAYOUTS, onRiver, riverOf, layoutFor, cropOf, fieldOf, restingAt, sheetOf, paperSpot, cornerPath } from '../prototype/play/crane/src/place.mjs';
import { createVisit, step, tick } from '../prototype/play/crane/src/visit.mjs';
import { createScene } from '../prototype/play/crane/src/engine/scene.mjs';

const view = (w = 1440, h = 900) => { const layout = LAYOUTS[layoutFor(w / h)]; return { layout, crop: cropOf(w, h, layout.size, layout.at) }; };
const flight = (options = {}) => { let v = step(createVisit(options), 'enter'); for (let i = 0; i < 3; i++) { v = step(v, 'place'); for (let j = 0; j < 54; j++) v = tick(v, 1 / 60); } return step(step(v, 'skip'), 'next'); };
const live = (a, v, seconds, fps = 60, check = () => {}) => { for (let i = 0; i < Math.round(seconds * fps); i++) { v = tick(v, 1 / fps); advance(a, v, 1 / fps); check(a, v); } return v; };
const finite = value => { if (typeof value === 'number') assert.ok(Number.isFinite(value), 'a moving number is not finite'); else if (value && typeof value === 'object') Object.values(value).forEach(finite); };

test('true visit hands, including hostile hands, stay in the field at 30, 60 and 144 fps', () => {
  for (const V of [view(), view(390, 844)]) for (const hand of [{ x: -1, y: 1 }, { x: 1e20, y: -1e20 }, { x: NaN, y: Infinity }, null]) {
    const ends = [30, 60, 144].map(fps => { const a = createAct({ flock: 28 }); a.view = V; const f = fieldOf(V); live(a, { ...flight(), hand }, 4, fps, a => { assert.ok(a.crane.x >= f[0] && a.crane.x <= f[2]); assert.ok(a.crane.y >= f[1] && a.crane.y <= f[3]); finite(a); }); return a.crane; });
    ends.forEach(p => assert.ok(Math.hypot(p.x - ends[0].x, p.y - ends[0].y) < .002));
  }
});

test('the seeded flock joins over 25 seconds, stays separated and in view, then rests exactly', () => {
  const a = createAct(), b = createAct(); a.view = b.view = view(); let joins = 0;
  const v = live(a, flight(), 27, 60, (a, v) => { advance(b, v, 1 / 60); joins += a.events.filter(e => e.kind === 'join').length; for (const p of a.birds) { assert.ok(p.x > 0 && p.x < 1 && p.y > 0 && p.y < .55); } });
  assert.deepEqual(a, b); assert.equal(joins, 90); assert.equal(a.flock, 1);
  for (let i = 0; i < a.birds.length; i++) for (let j = i + 1; j < a.birds.length; j++) assert.ok(Math.hypot(a.birds[i].x - a.birds[j].x, a.birds[i].y - a.birds[j].y) > .003, 'birds coincide');
  let morning = 0; const shore = live(a, step(v, 'leave'), 13, 60, a => { assert.ok(a.sink >= morning); morning = a.sink; finite(a); });
  assert.equal(shore.phase, 'shore'); assert.equal(a.sink, 1);
  a.birds.forEach((p, i) => { const at = restingAt(a.view.layout, i); assert.deepEqual([p.x, p.y], at); assert.equal(p.rest, 1); });
  assert.deepEqual([a.crane.x, a.crane.y], a.view.layout.nearest);
  advance(a, { ...shore, phase: 'settle', t: 2 }, .01); assert.equal(a.sink, 1);
});

test('a ring and sudden layout changes use the fixed 1/60 clock', () => {
  const ends = [30, 60, 144].map(fps => { const a = createAct({ flock: 28 }); a.view = view(); live(a, step(flight(), 'turn'), 6, fps); return a; });
  for (const a of ends) { assert.ok(Math.hypot(a.crane.x - ends[0].crane.x, a.crane.y - ends[0].crane.y) < .002); a.birds.forEach((p, i) => { assert.ok(Math.hypot(p.x - ends[0].birds[i].x, p.y - ends[0].birds[i].y) < .002); assert.ok(Math.abs(p.lean - ends[0].birds[i].lean) < .002); }); }
  const a = ends[0]; a.view = view(390, 844); live(a, flight(), 2, 60, finite);
});

test('each actual fold and undo returns exactly, without reading negative time as elapsed time', () => {
  const a = createAct(); let v = step(createVisit(), 'enter'); advance(a, v, 0);
  // Compare the material surface, independently of the free corner's idle invitation.
  const points = () => [[0, 0], [1, 0], [0, 1], [1, 1], [.3, .7]].map(p => paperPoint(...p, { ...a.sheet, curl: 0 }));
  for (let i = 0; i < 2; i++) { const before = points(); v = live(a, step(v, 'place'), .9); assert.equal(v.folded, i + 1); assert.equal(a.events.filter(e => e.kind === 'fold').length, 1); v = live(a, step(v, 'undo'), .9); assert.equal(v.folded, i); assert.deepEqual(points(), before); v = live(a, step(v, 'place'), .9); }
  v = live(a, step(v, 'place'), .9); assert.equal(v.folded, 3); assert.equal(a.sheet.fold3, 1);
});

test('cylindrical paper preserves its four material edges within three percent through all folds', () => {
  for (let fold = 0; fold < 3; fold++) for (const pull of [0, .1, .3, .5, .8, 1]) {
    const s = { fold1: fold > 0 ? 1 : pull, fold2: fold > 1 ? 1 : fold === 1 ? pull : 0, fold3: fold === 2 ? pull : 0, curl: 0 };
    for (const edge of [u => [u, 0], u => [u, 1], u => [0, u], u => [1, u]]) { let length = 0, previous = paperPoint(...edge(0), s); for (let i = 1; i <= 1024; i++) { const p = paperPoint(...edge(i / 1024), s); length += Math.hypot(...p.map((x, k) => x - previous[k])); previous = p; } assert.ok(Math.abs(length - 1) < .03, `edge stretched at fold ${fold}, pull ${pull}: ${length}`); }
  }
});

test('reduced motion and pause freeze immediately in every phase', () => {
  for (const phase of ['arrive', 'fold', 'wake', 'fly', 'settle', 'shore']) {
    const a = createAct({ flock: 28 }), v = { ...createVisit({ reduced: true }), phase, folded: phase === 'fold' ? 1 : 3 };
    advance(a, v, 0); const image = JSON.stringify(a); live(a, v, 2); assert.equal(JSON.stringify(a), image, phase);
    const paused = { ...v, reduced: false, paused: true }; live(a, paused, 2); assert.equal(JSON.stringify(a), image);
  }
});

test('the seven-second waking flight is continuous and reaches the open river', () => {
  const a = createAct({ flock: 28 }); let v = step(createVisit(), 'enter');
  for (let i = 0; i < 3; i++) v = live(a, step(v, 'place'), .9);
  let last = { ...a.crane }, through = 0, beats = 0;
  v = live(a, step(v, 'skip'), 7, 60, a => { assert.ok(Math.hypot(a.crane.x - last.x, a.crane.y - last.y) < .02); assert.ok(Math.abs(a.crane.size - last.size) < .02); assert.ok(a.through >= through); through = a.through; beats += a.events.filter(e => e.kind === 'wing').length; last = { ...a.crane }; });
  assert.equal(v.phase, 'fly'); assert.equal(a.through, 1); assert.ok(beats >= 2); finite(a);
});

test('sheet, crane, moon, house and all resting places fit eight windows', () => {
  for (const [w, h] of [[1440, 900], [1280, 720], [1024, 768], [844, 390], [768, 1024], [414, 896], [390, 844], [360, 740]]) {
    const V = view(w, h), L = V.layout, c = V.crop, inside = ([x, y], name) => { assert.ok(x > c[0] && x < c[0] + c[2] && y > c[1] && y < c[1] + c[3], `${name} outside ${w}x${h}`); };
    inside(L.moon, 'moon'); inside(L.window, 'window'); inside(L.nearest, 'first resting crane');
    const ratio = L.size[0] / L.size[1];
    for (const [point, radius] of [[L.moon,L.moonRadius],[onRiver(L,0,L.moon),L.moonRadius * L.glass.scale]]) for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) inside([point[0] + dx * radius,point[1] + dy * radius * ratio], 'moon edge');
    const flat = sheetOf(V); for (const p of [[0,0],[1,0],[0,1],[1,1]]) inside(paperSpot(L,flat,paperPoint(...p,flat)), 'desk paper');
    const s = sheetOf(V, true); for (const p of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = paperSpot(L, s, paperPoint(...p, s)); inside(q, 'paper'); assert.ok((q[1] - c[1]) / c[3] < (w < 600 ? .76 : .8), 'paper under words'); }
    assert.equal(L.rests.length, 28); for (let i = 0; i < 90; i++) inside(restingAt(L, i), 'resting place');
    const f = fieldOf(V); for (const x of [f[0], f[2]]) for (const y of [f[1], f[3]]) inside([x, y], 'flight');
    const path = cornerPath(L, s, 0); assert.ok(Math.hypot(path[1][0] - path[0][0], path[1][1] - path[0][1]) > .05);
  }
});

test('the crane is 32 whole paper faces that start inside the small folded triangle', () => {
  const m = craneMesh(); assert.equal(m.length, 32 * 3 * FLOATS);
  for (let i = 0; i < m.length; i += FLOATS) { const v = [...m.subarray(i, i + FLOATS)]; finite(v); assert.ok(Math.abs(Math.hypot(v[4], v[5], v[6]) - 1) < 1e-5); assert.ok(v[8] >= 0 && v[8] <= 1 && v[9] >= 0 && v[9] <= 1, 'outside the sheet'); assert.ok(v[10] >= 0 && v[11] >= 0 && v[10] + v[11] <= 1 + 1e-6, 'outside the triangle'); }
});

test('one river: behind the round window its water meets the far bank of the room, and it opens without a jump', () => {
  for (const L of Object.values(LAYOUTS)) {
    const near = (a, b, e, text) => assert.ok(Math.abs(a - b) < e, text), ratio = L.size[0] / L.size[1], { ring, radius } = L.room;
    near(onRiver(L, 0, [0, L.water])[1], L.room.water, .002, 'water line');
    for (const p of [L.moon, L.window]) { const [x, y] = onRiver(L, 0, p); assert.ok(Math.hypot(x - ring[0], (y - ring[1]) / ratio) < radius * .99, 'hidden behind the frame'); }
    assert.equal(riverOf(L, 1).scale, 1); riverOf(L, 1).at.forEach(n => near(n, 0, 1e-12, 'river out of place'));
    for (let k = 0, last = onRiver(L, 0, L.moon); k <= 1; k += .01) { const p = onRiver(L, k, L.moon); assert.ok(Math.hypot(p[0] - last[0], p[1] - last[1]) < .01); last = p; }
  }
});

test('asked for a ring, the flock draws close round the moon', () => {
  for (const V of [view(), view(390, 844)]) {
    const L = V.layout, ratio = L.size[0] / L.size[1], a = createAct(), spread = () => a.birds.reduce((s, p) => s + Math.abs(Math.hypot(p.x - L.moon[0], (p.y - L.moon[1]) / ratio) - L.moonRadius * 1.5), 0) / a.birds.length;
    a.view = V; const v = live(a, { ...flight(), hand: { x: -.9, y: .9 } }, 26), before = spread(); live(a, step(v, 'turn'), 5.5); assert.ok(spread() < before * .6, `${spread()} of ${before}`);
  }
});

// A fake driver proves contracts only. It does not compile GLSL or judge the moving picture.
function driver(t, { chip = 'Intel test', fail = '', linked = true, npot = false, complete = true, instances = true } = {}) {
  const loaded = [], calls = [], listeners = {}, ext = { COMPLETION_STATUS_KHR: 999 }; let completed = 0, id = 0;
  const gl = new Proxy({
    getExtension: n => n === 'KHR_parallel_shader_compile' ? ext : n === 'ANGLE_instanced_arrays' && instances ? { vertexAttribDivisorANGLE() {}, drawArraysInstancedANGLE: (...a) => calls.push(['draw', ...a]) } : null,
    getParameter: () => chip, getProgramParameter: (_, k) => k === ext.COMPLETION_STATUS_KHR ? complete && ++completed > 1 : linked,
    getAttachedShaders: () => [], getUniformLocation: (_, n) => n,
    createProgram: () => ({ id: id++ }), createShader: () => ({}), createBuffer: () => ({}), createTexture: () => ({}),
    texImage2D: (...args) => { assert.ok(completed > 1); const p = args.at(-1); assert.equal(p.width & (p.width - 1), 0); assert.equal(p.height & (p.height - 1), 0); calls.push(['image']); },
    generateMipmap: () => calls.push(['mipmap']), drawArrays: (...a) => calls.push(['draw', ...a]), drawElements: (...a) => calls.push(['draw', ...a]),
    uniform1f: (n, x) => assert.ok(Number.isFinite(x), n), uniform4fv: (n, a) => a.forEach(x => assert.ok(Number.isFinite(x), n)),
    bufferData: (_, a) => { if (typeof a !== 'number') for (const x of a) assert.ok(Number.isFinite(x)); }, bufferSubData: (_, o, a) => { for (const x of a) assert.ok(Number.isFinite(x)); }
  }, { get: (o, n) => n in o ? o[n] : /^[A-Z_0-9]+$/.test(n) ? n : () => {} });
  for (const [name, value] of Object.entries({ Image: class { set src(src) { this._src = src; loaded.push(src); this.width = npot && src.includes('wide-') ? 1536 : 1024; this.height = 1024; queueMicrotask(() => src.includes(fail || '\0') ? this.onerror() : this.onload()); } get src() { return this._src; } }, OffscreenCanvas: class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return { drawImage() {} }; } } })) { const old = Object.getOwnPropertyDescriptor(globalThis, name); globalThis[name] = value; t.after(() => old ? Object.defineProperty(globalThis, name, old) : delete globalThis[name]); }
  const canvas = { clientWidth: 1440, clientHeight: 900, getContext: k => k === 'webgl' ? gl : null, addEventListener: (k, fn) => { listeners[k] = fn; }, getBoundingClientRect: () => ({ left: 37, top: 29, width: canvas.clientWidth, height: canvas.clientHeight }) };
  return { canvas, loaded, calls, listeners };
}

test('without instancing each crane is drawn by itself', async t => {
  const d = driver(t, { instances: false }), scene = await createScene(d.canvas, { pickLevel: () => 4 }), a = createAct(); a.view = scene.resize(1440, 900); live(a, flight(), 26); const before = d.calls.length; scene.render(1 / 60, a);
  assert.ok(d.calls.slice(before).filter(c => c[0] === 'draw').length >= 29);
});

test('scene waits for shaders, mipmaps every picture, fetches a layout only on rotation, and batches the flock', async t => {
  const d = driver(t, { npot: true }), scene = await createScene(d.canvas, { pickLevel: () => 4 }), a = createAct(); a.view = scene.resize(1440, 900); let v = step(createVisit(), 'enter'); advance(a, v, 0); scene.render(0, a);
  assert.equal(d.loaded.length, 6); assert.equal(d.calls.filter(c => c[0] === 'mipmap').length, 6); assert.ok(d.loaded.every(s => !s.includes('tall-')));
  const c = a.view.crop, toClient = p => [37 + (p[0] - c[0]) / c[2] * 1440, 29 + (p[1] - c[1]) / c[3] * 900];
  assert.equal(scene.near(...toClient([a.sheet.x, a.sheet.y])).paper, true); assert.equal(scene.near(-500, -500).paper, false);
  for (let i = 0; i < 3; i++) { v = { ...v, folded: i }; advance(a, v, 0); scene.render(0, a); const p = cornerPath(a.view.layout, a.sheet, i); assert.equal(scene.pullAt(...toClient(p[0])), 0); assert.ok(scene.pullAt(...toClient(p[1])) > .999); }
  for (const size of [[1280, 720], [1024, 768], [844, 390]]) scene.resize(...size); assert.equal(d.loaded.length, 6);
  scene.resize(390, 844); assert.equal(d.loaded.length, 10); assert.equal(scene.layout, LAYOUTS.wide); await new Promise(r => setImmediate(r)); assert.equal(scene.layout, LAYOUTS.tall); assert.equal(a.view.layout, LAYOUTS.tall);
  live(a, flight(), 26); const before = d.calls.length; scene.render(1 / 60, a); const draws = d.calls.slice(before).filter(c => c[0] === 'draw'); assert.ok(draws.length <= 4, 'more than one painting, one flock and two rows of light');
  assert.equal(a.birds.filter(b => b.seen > 0).length, 28); assert.equal(scene.setLevel(2), true); assert.equal(scene.setLevel(2), false);
});

test('scene refuses software, missing art and bad shaders, and hands context loss over once', async t => {
  await t.test('software', async t => { const d = driver(t, { chip: 'SwiftShader' }); await assert.rejects(createScene(d.canvas), /no graphics chip/); assert.equal(d.loaded.length, 0); });
  await t.test('missing picture', async t => { const d = driver(t, { fail: 'wide-moon' }); await assert.rejects(createScene(d.canvas), /picture unavailable/); });
  await t.test('bad shader', async t => { const d = driver(t, { linked: false }); await assert.rejects(createScene(d.canvas), /crane shader/); assert.equal(d.calls.length, 0); });
  await t.test('failed rotated layout can retry', async t => { const d = driver(t, { fail: 'tall-night' }), scene = await createScene(d.canvas); scene.resize(390, 844); await new Promise(r => setImmediate(r)); assert.equal(scene.layout, LAYOUTS.wide); scene.resize(390, 844); assert.equal(d.loaded.length, 14); });
  await t.test('loss', async t => { const d = driver(t); let lost = 0; const scene = await createScene(d.canvas, { onLost: () => lost++ }), a = createAct(); advance(a, flight(), 0); scene.render(0, a); const count = d.calls.length; for (let i = 0; i < 2; i++) d.listeners.webglcontextlost({ preventDefault() {} }); scene.render(.1, a); assert.equal(lost, 1); assert.equal(d.calls.length, count); assert.deepEqual(scene.near(1, 1), { paper: false }); assert.equal(scene.pullAt(1, 1), 0); });
});
