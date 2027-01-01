// Dream reflection: a valley at night, and eight very old dreams in its mist. A hand brushes the mist aside; a dream that is touched comes near and tells its story.
// No dream is a sign of anything. Which one was met, and the line a visitor may write, are never stored, sent or put in an address.
import { createMist, wipe, step, open as opened, spot, walk } from './mist.mjs';
import { BOOKS, DREAMS, WORDS } from './words.mjs';
const still = matchMedia('(prefers-reduced-motion: reduce)'), file = name => new URL(`../../assets/lake/dreams/${name}.webp`, import.meta.url).href, { min, max, sin, abs } = Math;
const ease = u => u * u * u * (u * (6 * u - 15) + 10), load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
// The painting: its shape, and where its lamp stands.
const SHAPE = 1.5, LAMP = [.160, .862];
// Which part of it fills a stage: always its left side with the moon and the bed, and always its foot.
export function cut(w, h) { const s = w / h; return s < SHAPE ? [0, 0, s / SHAPE, 1] : [0, 1 - SHAPE / s, 1, SHAPE / s]; }
// A dream that has been met stands in the middle.
export const near = (w, h) => ({ x: w * .5, y: h * .45, size: min(w * .94, h * .80, 620) });

export function createDreams(root) {
  root.innerHTML = `<div class="dream-write"><h2 id="dreamTitle" tabindex="-1"></h2><p class="dream-intro"></p>
    <div class="dream-verse"><p class="old" lang="zh-Hans"></p><p class="line"></p><p class="by"></p><p class="told"></p></div>
    <div class="dream-ask"><h3></h3><p></p></div>
    <div class="dream-acts"><button type="button" class="wish-press" data-dream="next"></button><button type="button" class="wish-text" data-dream="back"></button></div><p class="small dream-hint"></p>
    <div class="dream-own"><label class="year-line"><span class="wish-sr"></span><input type="text" maxlength="160" autocomplete="off" spellcheck="false" aria-describedby="dreamOwn"></label><p id="dreamOwn" class="small"></p></div>
    <details><summary></summary><p class="small"></p></details><output class="wish-sr" aria-live="polite"></output></div>
  <div class="dream-stage" role="group"><div class="dream-night"></div><canvas aria-hidden="true"></canvas><i class="dream-near" aria-hidden="true"></i>${DREAMS.map((d, i) => `<button type="button" class="dream-spot" data-at="${i}" style="--c:${i % 4};--r:${i >> 2}"><i></i><span></span></button>`).join('')}</div>`;
  const $ = q => root.querySelector(q), stage = $('.dream-stage'), spots = [...root.querySelectorAll('.dream-spot')], field = $('input'), next = $('[data-dream=next]'), back = $('[data-dream=back]'), big = $('.dream-near');
  let canvas = $('canvas'), locale = 'en', isOpen = false, at = -1, met = [], told = false, scene, making, mist = createMist(), box = { w: 1, h: 1 }, frame = 0, last = 0, begun = 0, since = 0, lift = DREAMS.map(() => 0), thick = 1, look = [0, 0], aim = [0, 0], hand = null;
  const words = () => WORDS[locale], now = () => performance.now() / 1000, moving = () => !!scene && !scene.lost;

  function tell() {
    const w = words(), has = told && at >= 0, d = has ? w.dreams[at] : null; root.classList.toggle('told', has); root.dataset.at = at < 0 ? '' : DREAMS[at].id;
    $('h2').textContent = has ? d.name : w.title; $('.dream-intro').textContent = has ? w.got : w.intro; for (const q of ['.dream-verse', '.dream-ask', '.dream-own']) $(q).hidden = !has; back.hidden = !has; $('.dream-hint').hidden = has; next.textContent = w.next; back.textContent = w.back;
    if (has) { const zh = locale === 'zh-Hans'; $('.old').textContent = `${DREAMS[at].line}。`; $('.old').hidden = !zh; $('.line').textContent = d.line; $('.line').hidden = zh; $('.by').textContent = zh ? DREAMS[at].book : locale === 'ja' ? DREAMS[at].ja : BOOKS[at]; $('.told').textContent = d.told; $('.dream-ask h3').textContent = w.ask; $('.dream-ask p').textContent = d.ask; }
    spots.forEach((b, i) => { b.disabled = at >= 0; b.querySelector('span').textContent = w.dreams[i].name; b.classList.toggle('met', met.includes(i)); });
  }
  const ink = q => { const x = $(q); x.classList.remove('ink'); if (still.matches) return; void x.offsetWidth; x.classList.add('ink'); };
  function speak() { told = true; tell(); for (const q of ['h2', '.dream-verse', '.dream-ask']) ink(q); const d = words().dreams[at]; $('output').textContent = `${words().got}: ${d.name}. ${d.line || DREAMS[at].line} ${d.told} ${d.ask}`; $('h2').focus({ preventScroll: true }); }

  // ---- what happens
  function meet(i) {
    if (i === at) return; const before = at; at = i; if (met.length >= DREAMS.length) met = []; if (!met.includes(i)) met.push(i); told = false; since = now(); field.value = ''; stage.classList.add('near'); big.style.setProperty('--c', i % 4); big.style.setProperty('--r', i >> 2);
    root.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); if (!moving()) { big.classList.remove('comes'); void big.offsetWidth; big.classList.add('comes'); speak(); return; }
    if (before < 0) tell(); start();
  }
  function leave(focus = true) { if (at < 0) return; const was = at; at = -1; told = false; field.value = ''; stage.classList.remove('near'); $('output').textContent = ''; tell(); ink('h2'); if (focus) (moving() ? next : spots[was]).focus({ preventScroll: true }); start(); }
  next.addEventListener('click', () => meet(walk(at, met.length >= DREAMS.length ? [] : met))); back.addEventListener('click', () => leave());
  spots.forEach((b, i) => { b.addEventListener('click', () => meet(i)); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) b.dataset.held = ''; start(); }); b.addEventListener('blur', () => delete b.dataset.held); });

  // ---- the hand in the mist
  const place = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  stage.addEventListener('pointermove', e => { if (!moving()) return; const [x, y] = place(e), t = e.timeStamp; aim = [(x - .5) * 2, (y - .5) * 2]; if (hand && at < 0) { const dx = x - hand.x, dy = y - hand.y, far = Math.hypot(dx, dy), n = min(24, Math.ceil(far / .03)) || 1; for (let i = 1; i <= n; i++) wipe(mist, hand.x + dx * i / n, hand.y + dy * i / n, .17 * min(box.w, box.h) / box.w, .055 + .30 * min(.08, far) / .08, dx * 5, dy * 5, box.h / box.w); } hand = { x, y, t }; start(); });
  for (const name of ['pointerleave', 'pointercancel']) stage.addEventListener(name, () => { hand = null; aim = [0, 0]; });
  stage.addEventListener('pointerdown', e => { if (!moving() || at >= 0) return; const [x, y] = place(e); hand = { x, y }; for (let i = 0; i < 3; i++) wipe(mist, x, y, .20 * min(box.w, box.h) / box.w, .3, 0, 0, box.h / box.w); start(); });

  // ---- the picture
  function size() {
    box = { w: stage.clientWidth || 1, h: stage.clientHeight || 1 }; DREAMS.forEach((_, i) => { const s = spot(i, box.w, box.h); spots[i].style.cssText += `;left:${s.x}px;top:${s.y}px;--size:${s.size}px`; }); const n = near(box.w, box.h); big.style.cssText += `;left:${n.x}px;top:${n.y}px;--size:${n.size}px`; const [x, y, w, h] = cut(box.w, box.h); $('.dream-night').style.backgroundSize = `${100 / w}% ${100 / h}%`; $('.dream-night').style.backgroundPosition = `${w < 1 ? x / (1 - w) * 100 : 0}% ${h < 1 ? y / (1 - h) * 100 : 0}%`;
    const k = min(1.5, devicePixelRatio || 1); scene?.size(box.w * k, box.h * k);
  }
  function show(t, dt) {
    const n = near(box.w, box.h), things = []; for (const k of [0, 1]) look[k] += ((at < 0 ? aim[k] : aim[k] * .4) - look[k]) * (1 - Math.exp(-dt * 2));
    thick += ((at < 0 ? 1 : 1.16) - thick) * (1 - Math.exp(-dt * 1.3)); let held = 0;
    DREAMS.forEach((_, i) => {
      lift[i] = min(1, max(0, lift[i] + (i === at ? dt / 2.1 : -dt / 1.5))); const u = ease(lift[i]), s = spot(i, box.w, box.h), bob = sin(t * .55 + i * 1.9), sway = sin(t * .37 + i * 2.6), deep = .6 + .4 * sin(i * 2.4); if (lift[i] > held) held = lift[i];
      const x = s.x + (n.x - s.x) * u + sway * s.size * .03 - look[0] * 10 * deep, y = s.y + (n.y - s.y) * u + bob * s.size * .035 - look[1] * 7 * deep - sin(u * Math.PI) * box.h * .03; things.push({ i, x: x / box.w, y: y / box.h, size: s.size * 1.12 + (n.size - s.size * 1.12) * u, seen: at >= 0 && i !== at ? 1 - min(1, (now() - since) / 1.2) * .78 : 1, turn: sway * .035 * (1 - u), u });
      const seen = at < 0 && opened(mist, s.x / box.w, s.y / box.h) > .42; if (spots[i].classList.contains('seen') !== seen) spots[i].classList.toggle('seen', seen); if ('held' in spots[i].dataset && at < 0) wipe(mist, s.x / box.w, s.y / box.h, .17 * min(box.w, box.h) / box.w, dt * 2.4, 0, 0, box.h / box.w);
    });
    things.sort((a, b) => a.u - b.u); const h = things.at(-1), least = min(box.w, box.h); scene.draw(t % 1800, { m: mist, w: box.w, h: box.h, cut: cut(box.w, box.h), look, things, thick, dim: held, held: [h.x, h.y, h.size * .50 / least, held > 0 ? ease(held) : 0] });
  }
  function tick(ms) {
    frame = 0; if (!isOpen || !moving()) return; const t = ms / 1000, dt = min(.25, max(0, t - last)); last = t; const age = t - begun; step(mist, dt);
    if (at < 0 && age < 5) { const s = spot(0, box.w, box.h); wipe(mist, s.x / box.w + sin(age * 1.6) * .05, s.y / box.h + sin(age * 2.3) * .03, .16 * min(box.w, box.h) / box.w, dt * 1.5, .2 * dt, 0, box.h / box.w); } // a first breath of wind
    if (at >= 0 && !told && now() - since > 1.1) speak(); show(t, dt); start();
  }
  function start() { if (frame || !isOpen || document.hidden || !moving()) return; frame = requestAnimationFrame(ms => { if (ms / 1000 - last > 1) last = ms / 1000 - 1 / 60; tick(ms); }); }

  async function wake() {
    stage.style.setProperty('--atlas', `url("${file('dreams')}")`); $('.dream-night').style.backgroundImage = `url("${file('valley')}")`;
    if (still.matches || navigator.connection?.saveData || scene || making) return; making = (async () => {
      const [{ createScene }, painting, atlas] = await Promise.all([import('./scene.mjs'), load(file('valley')), load(file('dreams'))]); if (!isOpen) return; const made = await createScene(canvas, { painting, lamp: LAMP, atlas, onLost() { scene = undefined; root.classList.remove('live'); } });
      if (!isOpen) { made?.leave(); return; } if (!made) return; scene = made; size(); begun = last = now(); show(begun, 0); root.classList.add('live'); start();
    })().catch(() => {}).finally(() => { making = undefined; });
  }
  new ResizeObserver(() => { if (!isOpen) return; size(); if (moving()) show(now(), 0); }).observe(stage); document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  return {
    render(to) { locale = WORDS[to] ? to : 'en'; const w = words(); $('.year-line span').textContent = field.placeholder = w.line; $('#dreamOwn').textContent = w.own; $('.dream-hint').textContent = w.hint; $('summary').textContent = w.source; $('details p').textContent = w.note; stage.setAttribute('aria-label', w.stage); tell(); },
    open() { if (isOpen) return; isOpen = true; size(); for (const q of ['h2', '.dream-intro']) ink(q); void wake(); }, // the words arrive as they will later, so a small graphics chip has met the effect before anything moves
    clear() { field.value = ''; if (!isOpen) return; isOpen = false; cancelAnimationFrame(frame); frame = 0; if (scene) { scene.leave(); scene = undefined; const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; } root.classList.remove('live'); stage.classList.remove('near'); at = -1; met = []; told = false; lift = DREAMS.map(() => 0); mist = createMist(); thick = 1; hand = null; $('output').textContent = ''; tell(); }
  };
}
