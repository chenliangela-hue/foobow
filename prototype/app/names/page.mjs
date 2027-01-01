// Baby names: a crabapple branch over still water. Each of its twelve buds opens on one character from the Book of Songs, comes down to the water and floats. Two together make a name.
// Nobody is asked for a name or a birthday. What was opened and the line a visitor may write are never stored, sent or put in an address.
import { COUNT, add, bud, cut, float, nextBud, title } from './branch.mjs';
import { NAMES, WORDS } from './words.mjs';
const still = matchMedia('(prefers-reduced-motion: reduce)'), file = name => new URL(`../../assets/lake/names/${name}.webp`, import.meta.url).href, { PI, cos, exp, max, min, sin } = Math, load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
const ease = u => u * u * (3 - 2 * u), clamp = u => min(1, max(0, u)), whole = x => x - Math.floor(x), ALL = Array.from({ length: COUNT }, (_, i) => i), PETALS = 15;

export function createNames(root) {
  root.innerHTML = `<div class="names-write"><p class="names-got"></p><h2 id="namesTitle" tabindex="-1"></h2><p class="names-intro"></p>
    <ul class="names-told">${[0, 1].map(() => `<li><b lang="zh-Hans"></b><div><p class="mean"></p><p class="old" lang="zh-Hans"></p><p class="line"></p><p class="by"></p></div></li>`).join('')}</ul><p class="names-ask"></p>
    <p class="small names-hint"></p><div class="names-acts"><button type="button" class="wish-press" data-names="next"></button><button type="button" class="wish-text" data-names="swap"></button><button type="button" class="wish-text" data-names="clear"></button></div>
    <div class="names-own"><label class="year-line"><span class="wish-sr"></span><input type="text" maxlength="160" autocomplete="off" spellcheck="false" aria-describedby="namesOwn"></label><p id="namesOwn" class="small"></p></div>
    <details><summary></summary><p class="small"></p></details><output class="wish-sr" aria-live="polite"></output></div>
  <div class="names-stage" role="group"><div class="names-pond"></div><canvas aria-hidden="true"></canvas>${[0, 1].map(() => `<div class="names-float" aria-hidden="true"><i class="leaf"></i><i class="flower"></i></div>`).join('')}${ALL.map(i => `<button type="button" class="names-bud" data-at="${i}"><i></i></button>`).join('')}${[0, 1].map(() => `<b class="names-char" lang="zh-Hans" aria-hidden="true"></b>`).join('')}</div>`;
  const $ = q => root.querySelector(q), stage = $('.names-stage'), buds = [...root.querySelectorAll('.names-bud')], chars = [...root.querySelectorAll('.names-char')], floats = [...root.querySelectorAll('.names-float')], rows = [...root.querySelectorAll('.names-told li')], field = $('input'), [next, swap, clear] = ['next', 'swap', 'clear'].map(k => $(`[data-names=${k}]`));
  let canvas = $('canvas'), locale = 'en', isOpen = false, afloat = [], last = -1, told = '', scene, making, box = { w: 1, h: 1 }, frame = 0, before = 0, begun = 0, look = [0, 0], aim = [0, 0], rings = [], leaving = [];
  // Each flower: `grown` on the branch, `open`, and how far it has come `down`; (x, y, size): where it floats.
  const fresh = () => ALL.map(() => ({ grown: 1, open: 0, down: 0, x: 0, y: 0, size: 0 })); let flowers = fresh();
  const words = () => WORDS[locale], moving = () => !!scene && !scene.lost, name = () => afloat.map(i => NAMES[i].char).join('');

  function tell() {
    const w = words(), n = afloat.length, zh = locale === 'zh-Hans'; root.classList.toggle('told', n > 0); root.dataset.n = n; $('.names-got').hidden = $('.names-ask').hidden = $('.names-own').hidden = !n; $('.names-got').textContent = n > 1 ? w.pair : w.got; $('.names-intro').hidden = $('.names-hint').hidden = n > 0; clear.hidden = !n; swap.hidden = n < 2; next.textContent = n ? w.next : w.first;
    const h = $('h2'); h.classList.toggle('name', n > 0); if (n) { h.innerHTML = '<b lang="zh-Hans"></b> <span lang="zh-Latn-pinyin"></span>'; h.firstChild.textContent = name(); h.lastChild.textContent = title(afloat.map(i => NAMES[i].say)); } else h.textContent = w.title;
    rows.forEach((row, k) => { const i = afloat[k]; row.hidden = i === undefined; if (row.hidden) return; const c = NAMES[i], q = s => row.querySelector(s); q('b').textContent = c.char; row.classList.toggle('two', n > 1); q('.mean').textContent = w.mean[i]; q('.old').textContent = `${c.line}。`; q('.old').hidden = !zh; q('.line').textContent = w.lines?.[i] ?? ''; q('.line').hidden = zh; q('.by').textContent = zh ? `《诗经 · ${c.poem}》` : `${w.book}, ${c.no}`; });
    buds.forEach((b, i) => { b.setAttribute('aria-label', afloat.includes(i) ? NAMES[i].char : w.bud.replace('{n}', i + 1)); b.disabled = afloat.includes(i); });
  }
  const ink = q => { const x = $(q); x.classList.remove('ink'); if (still.matches) return; void x.offsetWidth; x.classList.add('ink'); };
  // The characters over the water. They are written when their flower has landed.
  function write() { chars.forEach((b, k) => { const i = afloat[k], landed = i !== undefined && (!moving() || flowers[i].down > .97); if (landed) { const g = float(k, afloat.length, box.w, box.h); if (b.textContent !== NAMES[i].char || !b.classList.contains('seen')) { b.textContent = NAMES[i].char; b.classList.remove('seen'); void b.offsetWidth; b.classList.add('seen'); } b.style.cssText = `left:${g.x}px;top:${g.y - g.size * 1.19}px;font-size:${g.size * .50}px`; } else b.classList.remove('seen'); }); }
  function speak(focus = true) { told = name(); tell(); ink('h2'); if (!afloat.length) { $('output').textContent = ''; return; } ink('.names-told'); const w = words(); $('output').textContent = `${afloat.length > 1 ? w.pair : w.got}: ${name()}, ${title(afloat.map(i => NAMES[i].say))}. ${afloat.map(i => w.mean[i]).join(', ')}.`; if (focus) $('h2').focus({ preventScroll: true }); }

  // ---- what happens
  function open(i) {
    if (afloat.includes(i)) return; const was = afloat; afloat = add(afloat, i); last = i; for (const k of was) if (!afloat.includes(k)) drift(k); buds[i].disabled = true;
    if (matchMedia('(max-width: 940px)').matches) root.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); if (!moving()) { place(); write(); speak(); return; } start();
  }
  function drift(i) { const f = flowers[i]; if (moving() && f.down > .05) leaving.push({ i, x: f.x, y: f.y, size: f.size, age: 0 }); flowers[i] = { grown: 0, open: 0, down: 0, x: 0, y: 0, size: 0 }; }
  function away(focus) { for (const i of afloat) drift(i); afloat = []; field.value = ''; place(); write(); speak(false); if (focus) next.focus({ preventScroll: true }); start(); }
  buds.forEach((b, i) => b.addEventListener('click', () => open(i))); next.addEventListener('click', () => open(nextBud(last, afloat))); clear.addEventListener('click', () => away(true)); swap.addEventListener('click', () => { afloat.reverse(); place(); write(); speak(false); start(); });
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); aim = [((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2]; }); stage.addEventListener('pointerleave', () => { aim = [0, 0]; });
  stage.addEventListener('pointerdown', e => { const r = stage.getBoundingClientRect(), y = (e.clientY - r.top) / r.height; if (moving() && y > .5 && !e.target.closest('button')) ring((e.clientX - r.left) / r.width, y, .7); });
  const ring = (x, y, strength) => { rings.push([x, y, 0, strength]); if (rings.length > 4) rings.shift(); start(); };

  // ---- the picture
  function place() {
    buds.forEach((b, i) => { const g = bud(i, box.w, box.h); b.style.cssText = `left:${g.fx}px;top:${g.fy}px;--size:${g.size}px;--stalk:${g.fy - g.y}px`; }); floats.forEach((f, k) => { const g = float(k, max(1, afloat.length), box.w, box.h); f.classList.toggle('seen', afloat[k] !== undefined); f.style.cssText = `left:${g.x}px;top:${g.y}px;--size:${g.size}px`; });
  }
  function size() { box = { w: stage.clientWidth || 1, h: stage.clientHeight || 1 }; const [x, y, w, h] = cut(box.w, box.h), pond = $('.names-pond'); pond.style.backgroundSize = `${100 / w}% ${100 / h}%`; pond.style.backgroundPosition = `${w < 1 ? x / (1 - w) * 100 : 0}% ${h < 1 ? y / (1 - h) * 100 : 0}%`; place(); write(); const k = min(1.75, devicePixelRatio || 1); scene?.size(box.w * k, box.h * k); }
  function show(t, dt) {
    const { w, h } = box, age = t - begun, hung = [], water = []; for (const k of [0, 1]) look[k] += (aim[k] - look[k]) * (1 - exp(-dt * 2)); rings = rings.map(([x, y, s, k]) => [x, y, s + dt, k]).filter(r => r[2] < 5);
    flowers.forEach((f, i) => {
      const k = afloat.indexOf(i), b = bud(i, w, h), wind = sin(t * .9 + i * 1.3) * .05 + sin(t * .41 + b.fx * .01) * .05 - look[0] * .03, full = b.size * 2.05; f.grown = min(1, f.grown + dt / 1.8); if (k >= 0) f.open = min(1, f.open + dt / 1.5);
      const grow = ease(f.grown) * ease(clamp(age * .9 - i * .07)), length = b.fy - b.y, x2 = b.x + sin(wind) * length, y2 = b.y + cos(wind) * length, loose = f.down > 0;
      if (k >= 0 && f.open >= 1) { const g = float(k, afloat.length, w, h), was = f.down; if (!was) Object.assign(f, { x: g.x, y: g.y, size: g.size }); f.down = min(1, f.down + dt / 1.9); for (const [q, v] of [['x', g.x], ['y', g.y], ['size', g.size]]) f[q] += (v - f[q]) * (1 - exp(-dt * 3)); if (was < .9 && f.down >= .9) ring(f.x / w, f.y / h, 1); if (was <= .97 && f.down > .97) { write(); if (told !== name() && afloat.every(j => flowers[j].down > .97)) speak(); } }
      if (loose || f.down > 0) { const u = ease(f.down), bob = sin(t * .8 + i) * h * .0035 * u; water.push({ open: 1, x: x2 + (f.x - x2) * u + sin(u * PI * 1.6) * w * .05 * (1 - u), y: y2 + (f.y - y2) * u * u + bob, size: full + (f.size * 1.02 - full) * u, turn: PI * (1 - ease(clamp(u * 1.5))) + sin(t * .7 + i * 2) * .025 * u, leaf: ease(clamp((f.down - .55) / .35)), seen: 1 }); return; }
      hung.push({ open: f.open, x: x2, y: y2, size: full * (.35 + .65 * grow) * (.80 + .20 * f.open), turn: PI - wind * 1.6, seen: grow, stalk: { x: b.x, y: b.y, x2, y2, seen: grow } });
    });
    for (const l of leaving) { l.age += dt; const u = l.age / 4.5; water.push({ open: 1, x: l.x + u * u * w * .5, y: l.y - u * h * .03, size: l.size * (1 - u * .15), turn: sin(t * .7) * .03, leaf: 1, seen: 1 - ease(clamp(u * 1.15 - .1)) }); } leaving = leaving.filter(l => l.age < 4.5);
    const petals = Array.from({ length: PETALS }, (_, i) => { const u = whole(t * (.030 + i % 5 * .006) + i * .381), near = i % 5 === 0, across = whole(i * .618 + Math.floor(t * (.030 + i % 5 * .006) + i * .381) * .27), fall = u / .86, lies = u > .86; return { i: i % 6, near, x: (across * 1.1 - .15 + min(1, fall) * .22 + sin(u * 17 + i) * .02) * w, y: (.10 + min(1, fall) * (.42 + i % 4 * .11)) * h, size: w ** .5 * (near ? 1.5 : .85 + i % 3 * .18), turn: lies ? i : u * 9 + i, thin: lies ? 1 : max(.18, Math.abs(cos(u * 21 + i))), seen: (1 - clamp((u - .90) / .10)) * clamp(u * 12) * .95 }; });
    while (rings.length < 4) rings.push([0, 0, 9, 0]); scene.draw(t % 3600, { w, h, cut: cut(w, h), look, rings: rings.slice(-4), hung, afloat: water, petals }); rings = rings.filter(r => r[3]);
  }
  function tick(ms) { frame = 0; if (!isOpen || !moving()) return; const t = ms / 1000, dt = min(.1, max(0, t - before)); before = t; show(t, dt); start(); }
  function start() { if (frame || !isOpen || document.hidden || !moving()) return; frame = requestAnimationFrame(tick); }

  async function wake() {
    stage.style.setProperty('--sheet', `url("${file('flowers')}")`); $('.names-pond').style.backgroundImage = `url("${file('pond')}")`;
    if (still.matches || navigator.connection?.saveData || scene || making) return; making = (async () => {
      const [{ createScene }, painting, sheet] = await Promise.all([import('./scene.mjs'), load(file('pond')), load(file('flowers'))]); if (!isOpen) return; const made = await createScene(canvas, { painting, sheet, onLost() { scene = undefined; root.classList.remove('live'); place(); write(); if (told !== name()) speak(false); } });
      if (!isOpen) { made?.leave(); return; } if (!made) return; scene = made; for (const i of afloat) Object.assign(flowers[i], { open: 1, down: 1, ...float(afloat.indexOf(i), afloat.length, box.w, box.h) }); size(); begun = before = performance.now() / 1000; show(begun, 0); root.classList.add('live'); start();
    })().catch(() => {}).finally(() => { making = undefined; });
  }
  new ResizeObserver(() => { if (!isOpen) return; size(); if (moving()) show(performance.now() / 1000, 0); }).observe(stage); document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  return {
    render(to) { locale = WORDS[to] ? to : 'en'; const w = words(); $('.year-line span').textContent = field.placeholder = w.line; $('#namesOwn').textContent = w.own; $('.names-hint').textContent = w.hint; $('.names-intro').textContent = w.intro; $('.names-ask').textContent = w.ask; swap.textContent = w.swap; clear.textContent = w.clear; $('summary').textContent = w.source; $('details p').textContent = w.note; stage.setAttribute('aria-label', w.stage); tell(); },
    open() { if (isOpen) return; isOpen = true; size(); for (const q of ['h2', '.names-intro']) ink(q); void wake(); },
    clear() { field.value = ''; if (!isOpen) return; isOpen = false; cancelAnimationFrame(frame); frame = 0; if (scene) { scene.leave(); scene = undefined; const next = canvas.cloneNode(); canvas.replaceWith(next); canvas = next; } root.classList.remove('live'); afloat = []; last = -1; told = ''; flowers = fresh(); leaving = []; rings = []; $('output').textContent = ''; for (const b of chars) b.classList.remove('seen'); tell(); }
  };
}
