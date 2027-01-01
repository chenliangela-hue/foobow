// Eight characters: four revolving lanterns show the old names of a moment. They begin with this very moment, so nobody has to give a date.
// Another moment may be looked at. It lives on this page only: it is never stored, sent or put in an address, and leaving forgets it.
import { ELEMENT, FIRST, KINDS, LAST, counts, hourOf, named, step, zoneAt } from './counts.mjs';
import { LINES, WORDS } from './words.mjs';
const still = matchMedia('(prefers-reduced-motion: reduce)'), file = name => new URL(`../../assets/lake/pillars/${name}.webp`, import.meta.url).href, { abs, exp, max, min, round, sin } = Math, load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
// The painting: its shape, the lower edge of its beam, where the lake begins and ends and where the floor begins (parts of its height). The lantern: where its silk is (left, top, right, bottom).
const SHAPE = 1.5, BEAM = .117, LINES_AT = [.585, .765, .855], SILK = [.0312, .2244, .9688, .6565];
// Which part of the painting fills a stage: its middle, and its whole height where it can.
export function cut(w, h) { const s = w / h; return s < SHAPE ? [.5 - s / SHAPE / 2, 0, s / SHAPE, 1] : [0, (1 - SHAPE / s) * .4, 1, SHAPE / s]; }
// Where the four lanterns hang, and how wide their silk is. The one that was chosen comes near, and the others make room.
export function hang(w, h, chosen = -1) {
  const plain = min(w * .175, h * .205), big = min(w * .40, h * .25), small = min(w * .125, h * .15), wide = KINDS.map((_, i) => chosen < 0 ? plain : i === chosen ? big : small), gap = (w - wide.reduce((a, b) => a + b, 0)) / 5; let x = 0;
  return wide.map((silk, i) => { x += gap + silk; return { x: x - silk / 2, y: chosen === i ? h * BEAM + silk * 1.5 : h * (chosen < 0 ? .42 + (i % 2 ? .035 : 0) : .33), silk }; });
}
// From one count to another by the short way round: never more than sixty names, and the same name at the start.
export const whirl = (from, to) => { const way = to - from; return abs(way) <= 60 ? from : to - (way % 60 || 60 * Math.sign(way)); };

export function createPillars(root) {
  root.innerHTML = `<div class="pillar-write"><h2 id="pillarTitle" tabindex="-1"></h2><p class="pillar-intro"></p><p class="pillar-when"><span></span> <time></time></p>
    <div class="pillar-eight" role="group">${KINDS.map((k, i) => `<button type="button" data-lamp="${i}"><small></small><b lang="zh-Hans"></b></button>`).join('')}</div>
    <div class="pillar-told"><p class="tells"></p><p class="pair"><b lang="zh-Hans"></b><span></span></p><p class="pair"><b lang="zh-Hans"></b><span></span></p><p class="old" lang="zh-Hans"></p><p class="line"></p><p class="ask"></p></div>
    <p class="small pillar-hint"></p><div class="pillar-acts"><button type="button" class="wish-press" data-turn="-1"></button><button type="button" class="wish-press" data-turn="1"></button><button type="button" class="wish-text" data-pillar="all"></button><button type="button" class="wish-text" data-pillar="now"></button></div>
    <details class="pillar-other"><summary></summary><label><span></span><input type="datetime-local" min="1900-06-02T00:00" max="2100-05-31T00:00" autocomplete="off" aria-describedby="pillarOwn"></label><p id="pillarOwn" class="small"></p></details>
    <details class="pillar-note"><summary></summary><p class="small"></p></details><output class="wish-sr" aria-live="polite"></output></div>
  <div class="pillar-stage"><div class="pillar-lake"></div><canvas aria-hidden="true"></canvas>${KINDS.map((k, i) => `<button type="button" class="pillar-lamp" data-lamp="${i}" tabindex="-1" aria-hidden="true"><i class="body"></i><i class="art"></i><b></b><i class="art"></i><span></span></button>`).join('')}</div>`;
  const $ = q => root.querySelector(q), stage = $('.pillar-stage'), lamps = [...stage.querySelectorAll('.pillar-lamp')], eight = [...root.querySelectorAll('.pillar-eight button')], field = $('input'), turns = [...root.querySelectorAll('[data-turn]')], toAll = $('[data-pillar=all]'), toNow = $('[data-pillar=now]');
  let canvas = $('canvas'), locale = 'en', isOpen = false, chosen = -1, moment = null, count = counts(Date.now()), scene, making, box = { w: 1, h: 1 }, frame = 0, last = 0, begun = 0, clock = 0, look = [0, 0], aim = [0, 0], drag = null, held = 0, gust = 0;
  const facing = KINDS.map(() => 0), lit = KINDS.map(() => 0), at = KINDS.map(() => ({ x: 0, y: 0, silk: 1 })), words = () => WORDS[locale], moving = () => !!scene && !scene.lost, time = () => moment ?? Date.now();
  const local = t => new Date(t + zoneAt(t) * 60000).toISOString().slice(0, 16);

  function tell(aloud = false) {
    const w = words(), zh = locale === 'zh-Hans', t = time(), has = chosen >= 0; root.classList.toggle('told', has); count = counts(t); const c = has ? named(count[KINDS[chosen]]) : null;
    $('h2').textContent = has ? w.lamps[chosen] : w.title; $('.pillar-intro').hidden = has; $('.pillar-intro').textContent = w.intro; $('.pillar-when span').textContent = moment === null ? w.moment : w.chosen; $('time').textContent = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short' }).format(t); $('time').dateTime = local(t);
    KINDS.forEach((k, i) => { const n = named(count[k]); for (const b of [eight[i], lamps[i]]) b.querySelector('b').textContent = n.text; eight[i].querySelector('small').textContent = lamps[i].querySelector('span').textContent = w.kinds[i]; eight[i].setAttribute('aria-pressed', i === chosen); lamps[i].classList.toggle('near', i === chosen); const [a, b] = lamps[i].querySelectorAll('.art'); for (const [el, cell] of [[a, n.stem], [b, n.branch + 12]]) { el.style.setProperty('--c', cell % 8); el.style.setProperty('--r', cell >> 3); } });
    $('.pillar-told').hidden = !has; for (const b of [...turns, toAll]) b.hidden = !has; toNow.hidden = moment === null; $('.pillar-hint').hidden = has;
    if (has) { const [a, b] = root.querySelectorAll('.pair'), [from, to] = hourOf(c.branch), two = n => `${String(n).padStart(2, '0')}:00`; $('.tells').textContent = w.tells[chosen]; a.firstChild.textContent = c.text[0]; a.lastChild.textContent = `${w.stems[c.stem]} · ${w.elements[ELEMENT(c.stem)]}`; b.firstChild.textContent = c.text[1]; b.lastChild.textContent = w.branches[c.branch] + (chosen === 3 ? ` · ${two(from)} ~ ${two(to)}` : ''); $('.old').textContent = `${LINES[c.stem]}。`; $('.old').hidden = !zh; $('.line').textContent = w.lines?.[c.stem] ?? ''; $('.line').hidden = zh; $('.ask').textContent = w.asks[chosen]; }
    if (aloud) $('output').textContent = has ? `${w.lamps[chosen]}: ${c.text}. ${w.stems[c.stem]}, ${w.branches[c.branch]}. ${w.lines?.[c.stem] ?? LINES[c.stem]}` : `${$('time').textContent}: ${KINDS.map(k => named(count[k]).text).join(' ')}`;
  }
  const ink = q => { const x = $(q); x.classList.remove('ink'); if (still.matches) return; void x.offsetWidth; x.classList.add('ink'); };

  // ---- what happens
  const beam = part => (BEAM - part[1]) / part[3] * box.h;
  function place() { const up = beam(cut(box.w, box.h)); hang(box.w, box.h, chosen).forEach((g, i) => { if (!moving()) at[i] = g; lamps[i].style.cssText = `left:${g.x}px;top:${g.y}px;--silk:${g.silk}px;--cord:${max(0, g.y - g.silk * 1.478 - up)}px`; }); }
  function choose(i, focus = false) { chosen = i; place(); tell(true); ink('h2'); if (i >= 0) ink('.pillar-told'); if (focus) $('h2').focus({ preventScroll: true }); if (matchMedia('(max-width: 940px)').matches) root.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); start(); }
  function go(t) { const before = count; moment = t; count = counts(time()); KINDS.forEach((k, i) => { facing[i] = whirl(facing[i], count[k]); }); tell(true); gust = min(1, gust + (KINDS.some(k => abs(count[k] - before[k]) > 2) ? 1 : .35)); start(); }
  const turn = (i, n) => { if (n) go(step(time(), KINDS[i], n)); };
  eight.forEach((b, i) => b.addEventListener('click', () => choose(i === chosen ? -1 : i))); turns.forEach(b => b.addEventListener('click', () => turn(chosen, +b.dataset.turn)));
  toAll.addEventListener('click', () => { const i = chosen; choose(-1); eight[i].focus({ preventScroll: true }); }); toNow.addEventListener('click', () => { field.value = ''; field.setCustomValidity(''); go(null); (chosen < 0 ? $('h2') : turns[0]).focus({ preventScroll: true }); });
  field.addEventListener('change', () => { const t = field.value ? new Date(field.value).getTime() : NaN, good = t >= FIRST && t <= LAST; field.setCustomValidity(good || !field.value ? '' : words().wrong); if (!field.value) return; if (!good) { field.reportValidity(); return; } go(t); });

  // ---- a hand on a lantern: a touch chooses it, a pull turns it
  lamps.forEach((b, i) => {
    b.addEventListener('pointerdown', e => { if (e.button) return; drag = { i, x: e.clientX, by: 0, id: e.pointerId }; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId) return; drag.by = -(e.clientX - drag.x) / (at[i].silk * .8); start(); });
    b.addEventListener('pointerup', e => { if (drag?.id !== e.pointerId) return; const by = drag.by, far = abs(e.clientX - drag.x); facing[i] += moving() ? by : 0; drag = null; if (far < 7) choose(i === chosen ? -1 : i); else { const n = round(by) || (abs(by) > .22 ? Math.sign(by) : 0); if (n) turn(i, n); else start(); } });
    b.addEventListener('pointercancel', () => { drag = null; start(); });
  });
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); aim = [((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2]; }); stage.addEventListener('pointerleave', () => { aim = [0, 0]; });

  // ---- the picture
  function size() { box = { w: stage.clientWidth || 1, h: stage.clientHeight || 1 }; const [x, y, w, h] = cut(box.w, box.h), lake = $('.pillar-lake'); lake.style.backgroundSize = `${100 / w}% ${100 / h}%`; lake.style.backgroundPosition = `${w < 1 ? x / (1 - w) * 100 : 0}% ${h < 1 ? y / (1 - h) * 100 : 0}%`; place(); const k = min(1.75, devicePixelRatio || 1); scene?.size(box.w * k, box.h * k); }
  function show(t, dt) {
    const goal = hang(box.w, box.h, chosen), part = cut(box.w, box.h), age = t - begun; for (const k of [0, 1]) look[k] += (aim[k] - look[k]) * (1 - exp(-dt * 2)); gust *= exp(-dt * .8);
    const all = KINDS.map((k, i) => { for (const p of ['x', 'y', 'silk']) at[i][p] += (goal[i][p] - at[i][p]) * (1 - exp(-dt * 3.4)); facing[i] += (count[k] - facing[i]) * (drag?.i === i ? 0 : 1 - exp(-dt * 2.4)); if (age > .25 + i * .38) lit[i] += (1 - lit[i]) * (1 - exp(-dt * 2.2)); const shown = facing[i] + (drag?.i === i ? drag.by : 0) + .035 * sin(t * .5 + i * 1.7); return { ...at[i], turn: ((shown % 60) + 60) % 60, lit: lit[i], sway: (.010 + gust * .035) * sin(t * (1.05 + i * .07) + i * 1.3) - look[0] * .010 }; });
    const order = [...all.keys()].sort((a, b) => all[a].silk - all[b].silk); scene.draw(t % 3600, { w: box.w, h: box.h, cut: part, look, lamps: order.map(i => all[i]), beam: beam(part) });
  }
  function tick(ms) { frame = 0; if (!isOpen || !moving()) return; const t = ms / 1000, dt = min(.1, max(0, t - last)); last = t; show(t, dt); start(); }
  function start() { if (frame || !isOpen || document.hidden || !moving()) return; frame = requestAnimationFrame(tick); }
  // While it shows the present, the hour may change before our eyes.
  function beat() { if (!isOpen || moment !== null || document.hidden) return; const now = counts(Date.now()), other = KINDS.some(k => now[k] !== count[k]); if (other || $('time').dateTime !== local(Date.now())) tell(other); start(); }

  async function wake() {
    for (const [k, f] of [['--lake', 'gallery'], ['--lantern', 'lantern'], ['--pictures', 'pictures']]) stage.style.setProperty(k, `url("${file(f)}")`);
    if (still.matches || navigator.connection?.saveData || scene || making) return; making = (async () => {
      const [{ createScene }, painting, body, pictures] = await Promise.all([import('./scene.mjs'), ...['gallery', 'lantern', 'pictures'].map(f => load(file(f)))]); if (!isOpen) return; const made = await createScene(canvas, { painting, lines: LINES_AT, frame: body, silk: SILK, pictures, onLost() { scene = undefined; root.classList.remove('live'); place(); } });
      if (!isOpen) { made?.leave(); return; } if (!made) return; scene = made; size(); hang(box.w, box.h, chosen).forEach((g, i) => { at[i] = { ...g }; facing[i] = count[KINDS[i]] - 5 - i * 2; lit[i] = 0; }); begun = last = performance.now() / 1000; show(begun, 0); root.classList.add('live'); start();
    })().catch(() => {}).finally(() => { making = undefined; });
  }
  new ResizeObserver(() => { if (!isOpen) return; size(); if (moving()) show(performance.now() / 1000, 0); }).observe(stage); document.addEventListener('visibilitychange', () => { if (!document.hidden) { beat(); start(); } });
  return {
    render(to) { locale = WORDS[to] ? to : 'en'; const w = words(); $('.pillar-hint').textContent = w.hint; $('.pillar-eight').setAttribute('aria-label', w.stage); turns[0].textContent = w.earlier; turns[1].textContent = w.later; toAll.textContent = w.all; toNow.textContent = w.now; const [other, note] = root.querySelectorAll('summary'); other.textContent = w.other; note.textContent = w.source; $('.pillar-other span').textContent = w.pick; $('#pillarOwn').textContent = w.own; $('.pillar-note p').textContent = w.note; tell(); },
    open() { if (isOpen) return; isOpen = true; tell(); size(); for (const q of ['h2', '.pillar-intro']) ink(q); clock = setInterval(beat, 5000); void wake(); },
    clear() { field.value = ''; field.setCustomValidity(''); moment = null; if (!isOpen) return; isOpen = false; clearInterval(clock); cancelAnimationFrame(frame); frame = 0; drag = null; if (scene) { scene.leave(); scene = undefined; const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; } root.classList.remove('live'); chosen = -1; $('output').textContent = ''; for (const d of root.querySelectorAll('details')) d.open = false; tell(); }
  };
}
