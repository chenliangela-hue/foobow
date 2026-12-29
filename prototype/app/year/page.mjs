// The turning year: a round gate onto the lake, with the real sun and moon on its rim. Turning the sun walks through the twenty-four solar terms.
// Nothing typed here is stored, sent or put in an address, and no place is asked for.
import { sun, moon, moonShape, reach, stretch, move, angleOf, seasonOf, TERMS } from './sky.mjs';
import { WORDS, PLACES } from './words.mjs';
const RAD = Math.PI / 180, still = matchMedia('(prefers-reduced-motion: reduce)');
// Summer stands at the top of the rim, winter at the foot, and the year goes round with the clock.
export const spot = (longitude, r) => { const a = (longitude - 90) * RAD; return [+(Math.sin(a) * r).toFixed(2), +(-Math.cos(a) * r).toFixed(2)]; };
export const longitudeAt = (x, y) => (Math.atan2(x, -y) / RAD + 90 + 360) % 360;
// The lit part of a moon of radius r, seen upright: the growing moon is lit on the right.
export function moonPath(angle, r) { const k = Math.cos(angle * RAD) * r, grows = angle < 180; return `M0 ${-r}A${r} ${r} 0 0 ${grows ? 1 : 0} 0 ${r}A${Math.abs(k).toFixed(2)} ${r} 0 0 ${(k > 0) === grows ? 0 : 1} 0 ${-r}Z`; }

function rim() {
  let out = '';
  for (let i = 0; i < 72; i++) { const a = angleOf(0, 0) + i * 5, long = i % 3 === 0, [x1, y1] = spot(a, long ? 364 : 368), [x2, y2] = spot(a, long ? 452 : 377); out += `<path class="${long ? 'edge' : 'tick'}" d="M${x1} ${y1}L${x2} ${y2}"/>`; }
  TERMS.forEach((name, i) => { const middle = angleOf(i) + 7.5, [x, y] = spot(middle, 411), a = ((middle - 90) % 360 + 360) % 360, foot = a > 90 && a < 270; out += `<g class="term" data-term="${i}" transform="translate(${x} ${y}) rotate(${(foot ? a + 180 : a).toFixed(1)})"><rect x="-52" y="-42" width="104" height="84" rx="8"/><text y="12">${name}</text></g>`; });
  return out;
}
export function createYear(root, { lunarDay, toPage }) {
  root.innerHTML = `<div class="year-write"><p class="year-when"></p><h2 id="yearTitle" tabindex="-1"><span></span> <i lang="zh-Hans" aria-hidden="true"></i></h2><p class="year-days"></p>
    <div class="year-sign"><h3></h3><p class="old"></p><p class="plain"></p></div>
    <p class="year-moon"><svg viewBox="-13 -13 26 26" aria-hidden="true"><circle r="11"/><path/></svg><span></span></p>
    <div class="year-act"><h3></h3><p></p><a class="wish-press"></a></div>
    <div class="year-walk"><button type="button" class="wish-text" data-by="-1"></button><button type="button" class="wish-text" data-by="1"></button><button type="button" class="wish-text" data-by="0"></button></div>
    <label class="year-line"><span class="wish-sr"></span><input type="text" maxlength="120" autocomplete="off" spellcheck="false" aria-describedby="yearOwn"></label><p id="yearOwn" class="small"></p>
    <details><summary></summary><p class="small"></p></details><output class="wish-sr" aria-live="polite"></output></div>
  <figure class="year-stage"><img class="year-air" alt="" decoding="async"><div class="year-gate"><div class="year-view"><img class="year-shore" alt="" decoding="async"></div>
    <svg class="year-rim" viewBox="-540 -540 1080 1080"><defs><linearGradient id="yearWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3322"/><stop offset=".3" stop-color="#241910"/><stop offset=".62" stop-color="#1a120c"/><stop offset="1" stop-color="#3d2a1b"/></linearGradient><linearGradient id="yearGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dfa6"/><stop offset=".45" stop-color="#b98a45"/><stop offset=".7" stop-color="#8a6230"/><stop offset="1" stop-color="#ecc983"/></linearGradient><radialGradient id="yearSun"><stop offset="0" stop-color="#fffbe9"/><stop offset=".55" stop-color="#ffe3a0"/><stop offset="1" stop-color="#f0b050"/></radialGradient><radialGradient id="yearHalo"><stop offset="0" stop-color="#ffd88a" stop-opacity=".85"/><stop offset=".4" stop-color="#ffc766" stop-opacity=".28"/><stop offset="1" stop-color="#ffbe55" stop-opacity="0"/></radialGradient><radialGradient id="yearPale"><stop offset="0" stop-color="#f3f0e4" stop-opacity=".5"/><stop offset="1" stop-color="#f3f0e4" stop-opacity="0"/></radialGradient></defs>
      <circle class="track" r="478"/><circle class="track far" r="514"/><circle class="wood" r="408"/><circle class="gold" r="452"/><circle class="gold thin" r="446"/><circle class="gold" r="364"/>
      <g role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="71" class="year-ring"><circle class="hold" r="444"/>${rim()}<g class="moon"><circle class="pale" r="42"/><g><circle class="dark" r="17"/><path class="lit"/></g></g><g class="sun"><circle class="halo" r="86"/><circle class="disc" r="20"/><circle class="reach" r="46"/></g><circle class="focus" r="534"/></g></svg></div><figcaption></figcaption></figure>`;
  const $ = q => root.querySelector(q), ring = $('.year-ring'), sunAt = $('.sun'), moonAt = $('.moon'), shoreImg = $('.year-shore'), air = $('.year-air'), field = $('input'), gate = $('.year-gate'), marks = [...root.querySelectorAll('.term')];
  let locale = 'en', now = Date.now(), t = now, aim = now, here = stretch(now), open = false, run = 0, layer, making, wanted = '', ready = false;
  const words = () => WORDS[locale], isToday = () => { const s = stretch(now); return Math.abs(s.from - here.from) < 36e5; };

  // The sun and the moon, wherever the shown day puts them.
  function sky() {
    const [x, y] = spot(sun(t), 478), at = spot(moon(t), 514), shape = moonShape(t); sunAt.setAttribute('transform', `translate(${x} ${y})`); moonAt.setAttribute('transform', `translate(${at[0]} ${at[1]})`);
    // On the rim its lit side looks towards the sun, as in the sky.
    const toSun = Math.atan2(y - at[1], x - at[0]) / RAD + (shape.angle < 180 ? 0 : 180); $('.moon .lit').setAttribute('d', moonPath(shape.angle, 17)); $('.moon > g').setAttribute('transform', `rotate(${toSun.toFixed(1)})`);
    const next = stretch(t); if (next.from !== here.from && Math.abs(next.from - here.from) > 36e5) { here = next; tell(); }
  }
  function go(to, seconds = 1.1) {
    aim = to; const mine = ++run, from = t; if (still.matches || !open || seconds === 0) { t = to; sky(); paint(); return; }
    const start = performance.now(); paint(); const step = ms => { if (mine !== run) return; const u = Math.min(1, Math.max(0, (ms - start) / 1000 / seconds)), k = 1 - (1 - u) ** 3; t = from + (to - from) * k; sky(); if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  // The shore behind the gate: the painting of the season, and the water that moves when the device can do it.
  function paint() {
    if (!open) return; const season = seasonOf(stretch(aim).term), night = document.body.classList.contains('dark'), key = season + (night ? '-night' : ''); if (key === wanted) return; wanted = key;
    const picture = new Image(); picture.src = new URL(`../../assets/lake/year/${key}.webp`, import.meta.url).href;
    picture.decode().then(async () => {
      if (wanted !== key) return; const moves = !still.matches && !navigator.connection?.saveData;
      if (moves && !ready) { ready = true; await new Promise(r => (window.requestIdleCallback ?? setTimeout)(r)); }
      const place = () => { shoreImg.src = air.src = picture.src; for (const i of [shoreImg, air]) { i.classList.remove('comes'); void i.offsetWidth; i.classList.add('comes'); } };
      if (!layer || layer.gone) place(); if (!moves) return;
      const { createShore } = await import('../../assets/lake/shore.mjs'), plate = await createImageBitmap(picture);
      if (!layer || layer.gone) { making ??= createShore(shoreImg, { most: 7e5 }).finally(() => { making = undefined; }); layer = await making; } if (wanted !== key || !open) return; if (!layer) return;
      layer.show(plate, { season, night }); if (shoreImg.src !== picture.src) setTimeout(() => { if (wanted === key) place(); }, 900);
    }).catch(() => { /* Without its painting the gate is a quiet, dark circle, and every word is still there. */ });
  }
  function rest() { layer?.leave(); layer = undefined; wanted = ''; }

  const day = (at, more = {}) => new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', ...more }), span = (a, b) => `${day().format(a)} – ${day().format(b)}`, ink = part => { if (!open || still.matches) return; part.classList.remove('ink'); void part.offsetWidth; part.classList.add('ink'); };
  function tell() {
    const w = words(), { term, part } = here, line = w.terms[term], today = isToday(), [old, plain] = locale === 'zh-Hans' ? line.signs[part].split('·') : ['', line.signs[part]], shape = moonShape(today ? now : (here.from + here.to) / 2);
    const middle = today ? now : (here.from + here.to) / 2, was = $('h2 span').textContent, page = toPage(PLACES[term]);
    $('.year-when').textContent = today ? `${w.today} · ${day().format(now)}` : day(0, { year: 'numeric' }).format(middle); $('h2 span').textContent = line.name; $('h2 i').textContent = /^(zh|ja)/.test(locale) ? '' : TERMS[term];
    $('.year-days').textContent = span(here.begins, here.ends - 864e5); $('.year-sign h3').textContent = today ? w.five : span(here.from, here.to - 864e5); $('.old').textContent = old; $('.old').hidden = !old; $('.plain').textContent = plain;
    $('.year-moon path').setAttribute('d', moonPath(shape.angle, 11)); $('.year-moon span').textContent = `${w.moon[shape.name]} · ${lunarDay(new Date(middle), locale)}`;
    $('.year-act h3').textContent = w.act; $('.year-act p').textContent = line.act; const link = $('.year-act a'); link.hidden = !page; if (page) { link.href = page.address; link.textContent = page.label; }
    $('[data-by="0"]').hidden = today; marks.forEach((m, i) => m.classList.toggle('on', i === term)); ring.setAttribute('aria-valuenow', term * 3 + part); ring.setAttribute('aria-valuetext', `${line.name}. ${plain}`);
    ink($('.year-sign')); if (was !== line.name) { ink($('h2')); ink($('.year-act p')); }
  }
  const say = () => { const s = stretch(aim), line = words().terms[s.term]; $('output').textContent = `${line.name}. ${line.signs[s.part].split('·').at(-1)}`; };
  root.addEventListener('click', e => { const b = e.target.closest('[data-by]'); if (!b) return; const by = +b.dataset.by; if (by) go(move(aim, by)); else { go(now, 1.6); ring.focus({ preventScroll: true }); } say(); });
  ring.addEventListener('blur', () => ring.classList.remove('byhand'));
  ring.addEventListener('keydown', e => { ring.classList.remove('byhand'); const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[e.key]; if (by) go(move(aim, by), .5); else if (e.key === 'Home') go(now, 1.6); else return; e.preventDefault(); });
  // By hand: take the sun, or touch the rim anywhere.
  let held = null; const under = e => { const r = gate.getBoundingClientRect(); return longitudeAt(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); };
  ring.addEventListener('pointerdown', e => { if (e.button) return; held = { id: e.pointerId, moved: false, x: e.clientX, y: e.clientY, term: e.target.closest('.term')?.dataset.term }; ring.setPointerCapture(e.pointerId); e.preventDefault(); ring.classList.add('byhand'); ring.focus({ preventScroll: true }); });
  ring.addEventListener('pointermove', e => { if (held?.id !== e.pointerId) return; if (!held.moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 5) return; held.moved = true; root.classList.add('turning'); run++; t = aim = reach(under(e), t); sky(); paint(); });
  const letGo = e => { if (held?.id !== e.pointerId) return; const { moved, term } = held; held = null; root.classList.remove('turning'); if (e.type === 'pointerup' && !moved) go(reach(term ? angleOf(+term) + 2.5 : under(e), aim)); }; ring.addEventListener('pointerup', letGo); ring.addEventListener('pointercancel', letGo);
  // The gate is deep: the shore behind it shifts a little as one looks from the side.
  const stage = $('.year-stage'); stage.addEventListener('pointermove', e => { if (still.matches || e.pointerType === 'touch') return; const r = stage.getBoundingClientRect(); gate.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); gate.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
  new MutationObserver(paint).observe(document.body, { attributes: true, attributeFilter: ['class'] }); still.addEventListener('change', () => { if (!open) return; rest(); paint(); });

  return {
    render(next) {
      locale = WORDS[next] ? next : 'en'; const w = words(); $('[data-by="-1"]').textContent = w.earlier; $('[data-by="1"]').textContent = w.later; $('[data-by="0"]').textContent = w.back; $('.year-line span').textContent = field.placeholder = w.line; $('#yearOwn').textContent = w.own; $('summary').textContent = w.source; $('details p').textContent = w.note; $('figcaption').textContent = w.hint; ring.setAttribute('aria-label', w.year); marks.forEach((m, i) => { m.querySelector('text').textContent = locale === 'ja' ? w.terms[i].name : TERMS[i]; }); tell();
    },
    open() { if (open) return; open = true; now = Date.now(); here = stretch(now); t = still.matches ? now : now - 45 * 864e5; aim = now; tell(); if (still.matches) go(now, 0); else { sky(); go(now, 2.6); } },
    clear() { field.value = ''; if (open) { open = false; run++; rest(); } }
  };
}
