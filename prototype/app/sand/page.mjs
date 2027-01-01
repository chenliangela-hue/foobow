// Symbols: three lines drawn by hand in fine sand make one of eight old pictures of nature, and the wind uncovers it.
// The hand decides, never chance. The picture and the line a visitor may write are never stored, sent or put in an address.
import { FROM, PICTURES, ROWS, TO, cut, pictureOf, pull, strokes } from './lines.mjs';
import { WORDS } from './words.mjs';
const still = matchMedia('(prefers-reduced-motion: reduce)'), file = name => new URL(`../../assets/lake/sand/${name}.webp`, import.meta.url).href, { exp, max, min, sin } = Math, load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); }, ease = u => u * u * (3 - 2 * u), clamp = u => min(1, max(0, u));
// How each landscape moves: [sway, water begins at, mist lies at, cloud shadow], and where it glows: [x, y, size, strength].
const LIFE = { heaven: [0, 0, .78, 0], lake: [0, .46, 0, 0], fire: [0, 0, 0, 0], thunder: [.5, 0, 0, .3], wind: [1, 0, 0, .3], water: [0, .45, .2, 0], mountain: [0, 0, .66, 0], earth: [.25, 0, 0, .8] }, LAMP = { fire: [.5, .5, .20, .22], thunder: [.5, .42, .16, .26] };
// The sign of a picture, small: three lines, the first at the bottom.
const sign = lines => `<svg viewBox="0 0 30 26" aria-hidden="true">${lines.map((l, i) => strokes(l).map(([a, b]) => `<path d="M${((a - FROM) / (TO - FROM) * 28 + 1).toFixed(1)} ${22 - i * 9}H${((b - FROM) / (TO - FROM) * 28 + 1).toFixed(1)}"/>`).join('')).join('')}</svg>`;

export function createSand(root) {
  root.innerHTML = `<div class="sand-write"><p class="sand-got"></p><h2 id="sandTitle" tabindex="-1"></h2><p class="sand-intro"></p>
    <div class="sand-told"><p class="old"></p><p class="by"></p><p class="tell"></p><p class="ask"></p></div>
    <p class="sand-step"></p><div class="sand-acts"><button type="button" class="wish-press" data-sand="1"></button><button type="button" class="wish-press" data-sand="0"></button><button type="button" class="wish-press" data-sand="again"></button></div><p class="small sand-hint"></p>
    <div class="sand-own"><label class="year-line"><span class="wish-sr"></span><input type="text" maxlength="160" autocomplete="off" spellcheck="false" aria-describedby="sandOwn"></label><p id="sandOwn" class="small"></p></div>
    <p class="small sand-eight" id="sandEight"></p><div class="sand-signs" role="group" aria-labelledby="sandEight">${PICTURES.map((p, i) => `<button type="button" data-at="${i}">${sign(p.lines)}<span></span></button>`).join('')}</div>
    <details><summary></summary><p class="small"></p></details><output class="wish-sr" aria-live="polite"></output></div>
  <div class="sand-stage" role="group"><div class="sand-bed"></div><div class="sand-land"></div>${ROWS.map((y, i) => `<div class="sand-row" data-row="${i}" style="top:${y * 100}%"><i></i><i></i></div>`).join('')}<canvas aria-hidden="true"></canvas></div>`;
  const $ = q => root.querySelector(q), stage = $('.sand-stage'), rows = [...root.querySelectorAll('.sand-row')], signs = [...root.querySelectorAll('.sand-signs button')], field = $('input'), whole = $('[data-sand="1"]'), broken = $('[data-sand="0"]'), again = $('[data-sand=again]');
  let canvas = $('canvas'), locale = 'en', isOpen = false, lines = [], half = null, scene, making, box = { w: 1, h: 1 }, frame = 0, before = 0, look = [0, 0], aim = [0, 0], spoken = false;
  // What is to be seen in the sand: `marks` are strokes { row, from, to, age }, `hand` the stroke under the hand, which then settles into its row.
  let marks = [], hand = null, heat = 0, gone = 0, lift = 0, deep = 1, leaving = false, under = -1, laid = false, queue = [];
  const words = () => WORDS[locale], moving = () => !!scene && !scene.lost, at = () => pictureOf(lines), lands = new Map(), land = i => { if (!lands.has(i)) lands.set(i, load(file(PICTURES[i].id)).catch(e => { lands.delete(i); throw e; })); return lands.get(i); };

  function tell() {
    const w = words(), i = at(), done = i >= 0 && (spoken || !moving()), zh = locale === 'zh-Hans', h = $('h2'); root.classList.toggle('told', done); root.dataset.n = lines.length; $('.sand-got').textContent = w.got; h.classList.toggle('name', done);
    for (const q of ['.sand-got', '.sand-told', '.sand-own']) $(q).hidden = !done; for (const q of ['.sand-intro', '.sand-step', '.sand-hint', '.sand-eight', '.sand-signs']) $(q).hidden = done; whole.hidden = broken.hidden = done; whole.disabled = broken.disabled = lines.length > 2; for (const b of signs) b.disabled = lines.length > 2; again.hidden = !lines.length && !half; again.className = done ? 'wish-press' : 'wish-text';
    if (done) { const p = PICTURES[i]; h.innerHTML = `${sign(p.lines)}<b lang="zh-Hans"></b> <span></span>`; h.children[1].textContent = p.char; h.children[2].textContent = w.names[i]; const old = $('.old'); old.textContent = zh ? `${p.old}。` : w.lines[i]; $('.by').textContent = w.book; $('.tell').textContent = w.tells[i]; $('.ask').textContent = w.asks[i]; } else h.textContent = w.title;
    $('.sand-step').textContent = w.steps[min(2, lines.length)]; rows.forEach((r, k) => { r.className = `sand-row${lines[k] === 1 ? ' whole' : lines[k] === 0 ? ' broken' : k === lines.length ? half ? ` next ${half}` : ' next' : ''}`; }); stage.classList.toggle('done', i >= 0);
  }
  const ink = q => { const x = $(q); x.classList.remove('ink'); if (still.matches) return; void x.offsetWidth; x.classList.add('ink'); };
  function speak() { spoken = true; tell(); ink('h2'); ink('.sand-told'); const w = words(), i = at(); $('output').textContent = `${w.got}: ${w.names[i]}. ${w.tells[i]}`; $('h2').focus({ preventScroll: true }); }

  // ---- what happens
  const settled = (row, line) => strokes(line).map(([from, to], k) => ({ row, from, to, age: -k * .45 }));
  // A line is done. `drawn`: by the hand, so that it need not be drawn again.
  function put(line, drawn = false) {
    if (lines.length > 2 || leaving) return; const row = lines.length; lines.push(line); half = null; if (!drawn) { settle(); marks = marks.filter(m => m.row !== row).concat(settled(row, line)); }
    if (lines.length === 2) for (const last of [0, 1]) land(pictureOf([...lines, last])).catch(() => {}); tell(); const w = words(); if (lines.length < 3) { $('output').textContent = `${line ? w.whole : w.broken}. ${w.steps[lines.length]}`; start(); return; }
    const i = at(); $('.sand-land').style.backgroundImage = `url("${file(PICTURES[i].id)}")`; if (matchMedia('(max-width: 940px)').matches) root.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); if (!moving()) speak(); else start();
  }
  function smooth(focus) {
    field.value = ''; queue = []; const was = at() >= 0; lines = []; half = null; hand = null; spoken = false; $('output').textContent = ''; if (moving()) leaving = true; else { marks = []; heat = gone = lift = 0; } tell(); if (was) ink('h2'); if (focus) whole.focus({ preventScroll: true }); start();
  }
  whole.addEventListener('click', () => put(1)); broken.addEventListener('click', () => put(0)); again.addEventListener('click', () => smooth(true));
  signs.forEach((b, i) => b.addEventListener('click', () => { if (leaving || lines.length > 2) return; lines = []; half = null; hand = null; marks = []; const [a, c, d] = PICTURES[i].lines; if (!moving()) { put(a); put(c); put(d); return; } put(a); queue = [c, d].map((line, k) => ({ line, wait: .75 * (k + 1) })); for (const x of signs) x.disabled = true; whole.disabled = broken.disabled = true; }));

  // ---- the hand in the sand
  const spot = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }; let pulling = null;
  stage.addEventListener('pointerdown', e => { if (lines.length > 2 || leaving || queue.length || pulling || e.button > 0) return; settle(); pulling = { id: e.pointerId, points: [spot(e)] }; hand = { points: pulling.points, to: null, age: 0 }; });
  addEventListener('pointermove', e => { if (pulling?.id !== e.pointerId) return; const q = spot(e), last = pulling.points.at(-1); if (Math.hypot(q[0] - last[0], q[1] - last[1]) < .012) return; pulling.points.push([clamp(q[0]), clamp(q[1])]); if (pulling.points.length === 2) { try { stage.setPointerCapture(e.pointerId); } catch { /* the pointer has gone */ } } start(); });
  const finish = (e, kept) => {
    if (pulling?.id !== e.pointerId) return; const { points } = pulling, row = lines.length, had = half; pulling = null; const xs = points.map(q => q[0]), got = kept ? pull(half, min(...xs), max(...xs)) : { half, line: null };
    if (!kept || points.length < 2 || got.line === null && got.half === had) { hand = null; start(); return; }
    const side = got.line === 1 ? [FROM, TO] : strokes(0)[got.line === 0 ? had === 'left' ? 1 : 0 : got.half === 'left' ? 0 : 1]; if (got.line === 1) marks = marks.filter(m => m.row !== row);
    if (moving()) hand = { points, to: points[0][0] < points.at(-1)[0] ? side : [side[1], side[0]], row, age: 0 }; else hand = null;
    if (got.line !== null) put(got.line, true); else { half = got.half; tell(); start(); }
  };
  addEventListener('pointerup', e => finish(e, true)); addEventListener('pointercancel', e => finish(e, false));
  // The stroke under the hand comes to rest in its row.
  function settle() { if (hand?.to) marks.push({ row: hand.row, from: min(...hand.to), to: max(...hand.to), age: 9 }); hand = null; }
  const even = points => { const n = 16; if (points.length < 2) return points; const sum = [0]; for (let i = 1; i < points.length; i++) sum.push(sum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])); let k = 1; return Array.from({ length: n }, (_, i) => { const d = sum.at(-1) * i / (n - 1); while (k < points.length - 1 && sum[k] < d) k++; const u = clamp((d - sum[k - 1]) / max(1e-6, sum[k] - sum[k - 1])); return [0, 1].map(j => points[k - 1][j] + (points[k][j] - points[k - 1][j]) * u); }); };
  stage.addEventListener('pointermove', e => { const [x, y] = spot(e); aim = [(x - .5) * 2, (y - .5) * 2]; }); stage.addEventListener('pointerleave', () => { aim = [0, 0]; });

  // ---- the picture
  function size() { box = { w: stage.clientWidth || 1, h: stage.clientHeight || 1 }; const [x, y, w, h] = cut(box.w, box.h), l = $('.sand-land'); l.style.backgroundSize = `${100 / w}% ${100 / h}%`; l.style.backgroundPosition = `${w < 1 ? x / (1 - w) * 100 : 0}% ${h < 1 ? y / (1 - h) * 100 : 0}%`; const k = min(1.75, devicePixelRatio || 1); scene?.size(box.w * k, box.h * k); }
  function show(t, dt) {
    const { w, h } = box, i = at(); for (const k of [0, 1]) look[k] += (aim[k] - look[k]) * (1 - exp(-dt * 2)); for (const m of marks) m.age += dt;
    for (const q of queue) q.wait -= dt; while (queue.length && queue[0].wait <= 0) put(queue.shift().line);
    let held = []; if (hand) { held = even(hand.points); if (hand.to) { hand.age += dt; const u = ease(clamp(hand.age / .55)); held = held.map(([x, y], k) => [x + (hand.to[0] + (hand.to[1] - hand.to[0]) * k / (held.length - 1) - x) * u, y + (ROWS[hand.row] - y) * u]); if (hand.age >= .55) { settle(); held = []; } } }
    if (leaving) { gone = max(0, gone - dt / 1.5); heat = max(0, heat - dt / .7); deep = max(0, deep - dt / .8); if (!gone && !heat && !deep) { leaving = laid = false; marks = []; lift = 0; deep = 1; under = -1; } }
    else if (i >= 0 && !hand && marks.every(m => m.age > .9)) { heat = min(1, heat + dt / 1.5); if (under !== i) { under = i; land(i).then(p => { if (at() === i && moving()) { scene.under(p); laid = true; start(); } }, () => { if (at() === i && !spoken) speak(); }); } }
    if (!leaving && i >= 0 && heat >= 1 && laid) { gone = min(1, gone + dt / 3.6); lift = ease(clamp((gone - .30) / .55)); if (gone > .5 && !spoken) speak(); }
    const id = PICTURES[i]?.id ?? PICTURES[under]?.id, lamp = LAMP[id] ?? [0, 0, 1, 0], beat = id === 'thunder' ? max(0, sin(t * .7)) ** 6 : .8 + .14 * sin(t * 1.9) + .09 * sin(t * 4.3 + 1);
    scene.draw(t % 3600, { w, h, cut: cut(w, h), look, hand: held, heat: ease(heat), gone, lift, deep, guide: lines.length < 3 && !leaving && !hand && !queue.length ? ROWS[lines.length] : 0, life: LIFE[id] ?? [0, 0, 0, 0], lamp: [lamp[0], lamp[1], lamp[2], lamp[3] * beat],
      lines: marks.map(m => [m.from, m.from + (m.to - m.from) * ease(clamp(m.age / .8)), ROWS[m.row], m.age > 0 ? 1 : 0]) });
  }
  function tick(ms) { frame = 0; if (!isOpen || !moving()) return; const t = ms / 1000, dt = min(.1, max(0, t - before)); before = t; show(t, dt); start(); }
  function start() { if (frame || !isOpen || document.hidden || !moving()) return; frame = requestAnimationFrame(tick); }

  async function wake() {
    $('.sand-bed').style.backgroundImage = `url("${file('sand')}")`; if (still.matches || navigator.connection?.saveData || scene || making) return; making = (async () => {
      const [{ createScene }, sand] = await Promise.all([import('./scene.mjs'), load(file('sand'))]); if (!isOpen) return; const made = await createScene(canvas, { sand, onLost() { scene = undefined; root.classList.remove('live'); for (const q of queue) lines.push(q.line); queue = []; leaving = false; if (at() >= 0) { $('.sand-land').style.backgroundImage = `url("${file(PICTURES[at()].id)}")`; if (!spoken) speak(); } tell(); } });
      if (!isOpen) { made?.leave(); return; } if (!made) return; scene = made; marks = lines.flatMap((l, k) => settled(k, l).map(m => ({ ...m, age: 9 }))); if (half) marks.push({ row: lines.length, from: strokes(0)[half === 'left' ? 0 : 1][0], to: strokes(0)[half === 'left' ? 0 : 1][1], age: 9 }); size(); before = performance.now() / 1000; show(before, 0); root.classList.add('live'); start();
    })().catch(() => {}).finally(() => { making = undefined; });
  }
  new ResizeObserver(() => { if (!isOpen) return; size(); if (moving()) show(performance.now() / 1000, 0); }).observe(stage); document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  return {
    render(to) { locale = WORDS[to] ? to : 'en'; const w = words(); $('.year-line span').textContent = field.placeholder = w.line; $('#sandOwn').textContent = w.own; $('.sand-hint').textContent = w.hint; $('.sand-intro').textContent = w.intro; whole.textContent = w.whole; broken.textContent = w.broken; again.textContent = w.again; $('.sand-eight').textContent = w.eight; signs.forEach((b, i) => { b.lastChild.textContent = w.names[i]; }); $('summary').textContent = w.source; $('details p').textContent = w.note; stage.setAttribute('aria-label', w.stage); tell(); },
    open() { if (isOpen) return; isOpen = true; size(); for (const q of ['h2', '.sand-intro']) ink(q); void wake(); },
    clear() { field.value = ''; if (!isOpen) return; isOpen = false; cancelAnimationFrame(frame); frame = 0; if (scene) { scene.leave(); scene = undefined; const next = canvas.cloneNode(); canvas.replaceWith(next); canvas = next; } root.classList.remove('live'); lines = []; half = null; hand = null; pulling = null; marks = []; queue = []; heat = gone = lift = 0; deep = 1; under = -1; leaving = spoken = laid = false; $('output').textContent = ''; tell(); }
  };
}
