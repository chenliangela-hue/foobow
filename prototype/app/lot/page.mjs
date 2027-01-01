// Draw a lot: take the bamboo tube and shake it. One lot climbs out, turns into the rod of a hanging scroll, and two lines of an old poem paint themselves onto the silk.
// Nothing is foretold. Which lot came, and anything typed here, is never stored, sent or put in an address.
import { LOTS, createBag, createTube, push, step } from './draw.mjs';
import { WORDS, POEMS_JA } from './words.mjs';
const still = matchMedia('(prefers-reduced-motion: reduce)'), file = name => new URL(`../../assets/lake/lots/${name}.webp`, import.meta.url).href, { min, max, PI, sin, abs } = Math;
const part = (t, a, b) => min(1, max(0, (t - a) / (b - a))), ease = u => u * u * (3 - 2 * u), out = u => 1 - (1 - u) ** 3;
// The scene in seconds after the lot has left the tube.
const PLAY = { rise: [0, .55], fly: [.35, 1.6], aside: [.45, 1.7], words: 1.5, rod: [1.45, 1.75], unroll: [1.7, 3.9], ink: [2.1, 4.4], hue: [3.2, 7.2], write: 3.5, end: 7.3 };
// Sizes of the painted things, in parts of their picture (see docs/prd-v3-delivery.md for where they come from).
export const TUBE = { ratio: 620 / 1168, inner: .411, lip: .0325, mouth: .0172, foot: .985 }, BAR = .925;
const load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };

export function createLots(root, { random } = {}) {
  root.innerHTML = `<div class="lot-write"><h2 id="lotTitle" tabindex="-1"></h2><p class="lot-intro"></p>
    <div class="lot-verse"><p class="lot-lines"><span></span><span></span></p><p class="lot-by"></p></div>
    <div class="lot-ask"><h3></h3><p></p></div>
    <div class="lot-acts"><button type="button" class="wish-press" data-lot="shake"></button><button type="button" class="wish-text" data-lot="back"></button></div><p class="small lot-hint"></p>
    <div class="lot-own"><label class="year-line"><span class="wish-sr"></span><input type="text" maxlength="120" autocomplete="off" spellcheck="false" aria-describedby="lotOwn"></label><p id="lotOwn" class="small"></p></div>
    <details><summary></summary><p class="small"></p></details><output class="wish-sr" aria-live="polite"></output></div>
  <figure class="lot-stage"><img class="lot-air" alt="" decoding="async"><div class="lot-scroll" aria-hidden="true"><div class="lot-silk"><div class="lot-picture"><img class="lot-painting" alt="" decoding="async"><canvas></canvas><p lang="zh-Hans"><span></span><span></span><i class="lot-seal"><b>福</b><b>报</b></i></p></div></div><img class="lot-roller" alt="" decoding="async"><img class="lot-rod" alt="" decoding="async"></div><canvas class="lot-tube" aria-hidden="true"></canvas></figure>`;
  const $ = q => root.querySelector(q), stage = $('.lot-stage'), scroll = $('.lot-scroll'), canvas = $('.lot-tube'), pen = canvas.getContext('2d'), painting = $('.lot-painting'), field = $('input'), go = $('[data-lot=shake]'), back = $('[data-lot=back]');
  let live = $(".lot-picture canvas"); const bag = createBag(random); let locale = 'en', open = false, phase = 'tube', tube = createTube(), lot = -1, next = -1, at = 0, last = 0, frame = 0, hand = 0, things, layer, making, pictures = new Map(), box = { w: 0, h: 0, k: 1 }, told = false, helped = 0, closing = 0, seed = 1;
  const words = () => WORDS[locale], clock = () => performance.now() / 1000;
  const picture = i => { const { id } = LOTS[i]; if (!pictures.has(id)) pictures.set(id, load(file(id)).catch(() => { pictures.delete(id); return null; })); return pictures.get(id); };

  function tell() {
    const w = words(), has = phase !== 'tube' && told, l = has ? LOTS[lot] : null, x = has ? w.lots[lot] : null; root.dataset.phase = phase; root.classList.toggle('told', has);
    $('h2').textContent = has ? x.name : w.title; $('.lot-intro').textContent = has ? w.got : w.intro; for (const q of ['.lot-verse', '.lot-ask', '.lot-own']) $(q).hidden = !has; back.hidden = !has; $('.lot-hint').hidden = has;
    go.textContent = has ? w.again : w.shake; go.setAttribute('aria-disabled', String(phase === 'going')); back.textContent = w.back; $('.lot-hint').textContent = phase === 'going' || tube.risen > .45 ? w.almost : w.hint;
    if (has) { const lines = locale === 'zh-Hans' ? l.lines.map((s, i) => s + '，。'[i]) : x.lines; $('.lot-lines').children[0].textContent = lines[0]; $('.lot-lines').children[1].textContent = lines[1]; $('.lot-by').textContent = `${w.poets[l.poet]} ${/^(zh|ja)/.test(locale) ? `《${locale === 'ja' ? POEMS_JA[lot] : l.poem}》` : ''}`.trim(); $('.lot-ask h3').textContent = w.think; $('.lot-ask p').textContent = x.ask; }
  }
  function write() { // the couplet on the silk: two columns, from right to left, one character after the other
    const columns = [...$('.lot-picture p').querySelectorAll(':scope > span')], l = LOTS[lot]; let n = 0; $('.lot-picture').dataset.lot = l.id;
    l.lines.forEach((line, i) => columns[i].replaceChildren(...[...line].map(c => { const b = document.createElement('b'); b.textContent = c; b.style.setProperty('--n', n++); return b; }))); $('.lot-seal').style.setProperty('--n', n + 1);
  }
  const ink = q => { const x = $(q); x.classList.remove('ink'); if (still.matches) return; void x.offsetWidth; x.classList.add('ink'); };
  function announce() { told = true; tell(); for (const q of ['h2', '.lot-verse', '.lot-ask']) ink(q); const x = words().lots[lot]; $('output').textContent = `${words().got}: ${x.name}. ${locale === 'zh-Hans' ? LOTS[lot].lines.join('，') : x.lines.join(' ')} ${x.ask}`; $('h2').focus({ preventScroll: true }); }

  // ---- the tube and its lots, drawn on one canvas in front of everything
  function size() { const r = stage.getBoundingClientRect(), wide = scroll.offsetWidth; box = { w: r.width, h: r.height, k: min(2, devicePixelRatio || 1), left: scroll.offsetLeft - wide / 2, top: scroll.offsetTop - scroll.offsetHeight / 2, wide }; canvas.width = Math.round(box.w * box.k); canvas.height = Math.round(box.h * box.k); const p = live.getBoundingClientRect(); layer?.size(min(900, live.clientWidth * box.k || p.width), min(1350, live.clientHeight * box.k || p.height)); }
  function place(s) { // where the tube stands: in the middle, later aside
    const narrow = box.w < 560, u = phase === 'tube' ? 0 : ease(part(s, ...PLAY.aside)), big = min(box.h * .58, box.w * .95), small = narrow ? big * .62 : min(box.h * .36, box.w * .34), h = big + (small - big) * u;
    const x0 = box.w * .5, x1 = narrow ? -h * .4 : max(h * .29, box.left - h * .32), y0 = box.h * .90, y1 = narrow ? box.h * 1.05 : box.h * .95; return { h, x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, seen: narrow ? 1 - u : 1 };
  }
  function draw(s) {
    const g = pen, k = box.k; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, box.w, box.h); if (!things) return;
    const p = place(s), w = p.h * TUBE.ratio, lip = p.h * TUBE.lip, half = w * TUBE.inner, rise = phase === 'tube' ? 0 : ease(part(s, ...PLAY.rise)), top = -p.h * TUBE.foot;
    const night = document.body.classList.contains('dark'), body = night ? things.night : things.tube, tall = p.h * .80, thin = tall * things.lot.width / things.lot.height;
    if (p.seen > .01) {
      g.save(); g.globalAlpha = p.seen; g.translate(p.x, p.y);
      const shade = g.createRadialGradient(0, 0, 0, 0, 0, half * 2.1); shade.addColorStop(0, night ? 'rgba(0,0,0,.62)' : 'rgba(58,34,14,.44)'); shade.addColorStop(.5, night ? 'rgba(0,0,0,.28)' : 'rgba(58,34,14,.16)'); shade.addColorStop(1, 'rgba(58,34,14,0)'); g.save(); g.translate(half * .22 - tube.lean * half * .5, 0); g.scale(1, .17); g.fillStyle = shade; g.beginPath(); g.arc(0, 0, half * 2.1, 0, 7); g.fill(); g.restore();
      g.rotate(tube.lean * .55); g.drawImage(body, -w / 2, top, w, p.h);
      // the lots: those at the back of the mouth first
      const order = tube.sticks.map((x, i) => [x, i, sin(i * 2.399 + .6)]).sort((a, b) => a[2] - b[2]);
      for (const [x, i, deep] of order) {
        if (i === tube.chosen && rise >= 1) continue; const up = x.up * p.h * .42, sx = x.at * half * .80 * (1 - deep * deep * .25), sy = top + lip + deep * p.h * TUBE.mouth * .55;
        g.save(); g.translate(sx, sy - p.h * .17 - up); g.rotate(x.swing * .8 + x.at * .10); g.drawImage(things.lot, -thin / 2, 0, thin, tall); g.fillStyle = `rgba(${night ? '8,10,22' : '46,26,10'},${(.30 - .30 * (deep * .5 + .5)).toFixed(3)})`; g.fillRect(-thin * .42, thin * .5, thin * .84, tall * .4); g.restore();
      }
      // and the front of the tube over them
      g.beginPath(); g.moveTo(-w, top + lip); g.lineTo(-half, top + lip); g.ellipse(0, top + lip, half, p.h * TUBE.mouth, 0, PI, 0, true); g.lineTo(w, top + lip); g.lineTo(w, 10); g.lineTo(-w, 10); g.closePath(); g.clip(); g.drawImage(body, -w / 2, top, w, p.h); g.restore();
    }
    if (phase !== 'tube' && rise >= 1 && s < PLAY.rod[1]) { // the lot in flight, until it lies where the rod is
      const u = ease(part(s, PLAY.rise[1], PLAY.fly[1])), v = out(part(s, PLAY.rise[1], PLAY.fly[1])), stick = tube.sticks[tube.chosen], x0 = p.x + stick.at * half * .6, y0 = p.y + top + lip - p.h * (.17 + stick.up * .42) + tall * .5, rod = $('.lot-rod'), x1 = box.left + box.wide / 2, y1 = box.top + rod.offsetHeight * BAR, long = tall + (box.wide * .99 - tall) * u;
      g.save(); g.globalAlpha = 1 - part(s, ...PLAY.rod); g.translate(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v - sin(u * PI) * box.h * .05); g.rotate(u * PI / 2 + (stick.swing * .8 + stick.at * .10) * (1 - u)); g.shadowColor = 'rgba(255,206,128,.85)'; g.shadowBlur = 34 * sin(u * PI) * k; g.drawImage(things.lot, -thin / 2, -long / 2, thin, long); g.restore();
    }
  }
  function show(s) { // everything that follows the clock of the scroll
    const roll = phase === 'tube' ? 0 : ease(part(s, ...PLAY.unroll)) * (closing ? 1 - ease(part(clock(), closing, closing + .7)) : 1); scroll.style.setProperty('--open', roll.toFixed(4)); scroll.style.opacity = phase === 'tube' ? 0 : closing ? 1 - part(clock(), closing + .55, closing + .8) : part(s, ...PLAY.rod);
    scroll.classList.toggle('written', phase !== 'tube' && s > PLAY.write); if (layer && phase !== 'tube') layer.draw(clock() % 900, part(s, ...PLAY.ink), part(s, ...PLAY.hue)); draw(s);
  }
  function tick(ms) {
    frame = 0; if (!open) return; const now = ms / 1000, dt = min(.25, max(0, now - last)); last = now;
    if (phase === 'tube') {
      if (helped > now) push(tube, sin((helped - now) * 23) * 1.05, dt); else if (hand) push(tube, hand, dt); hand = 0;
      const before = tube.risen > .45; step(tube, dt); if (before !== tube.risen > .45) $('.lot-hint').textContent = words().almost; if (tube.out) leave();
    } else { step(tube, dt); const s = clock() - at; if (!told && s > PLAY.words && !closing) { phase = 'lot'; announce(); } if (closing && clock() > closing + .85) return settle(); }
    show(clock() - at); const moving = phase !== 'tube' || tube.rattle > .002 || abs(tube.lean) > .001 || helped > now || held; if (moving && !(phase === 'lot' && !layer && clock() - at > PLAY.end)) wake();
  }
  function wake() { if (!frame && open && !document.hidden) frame = requestAnimationFrame(ms => tick(ms)); }
  function start() { if (!frame) last = performance.now() / 1000; wake(); }

  // ---- what happens
  async function prepare() { // the next lot is chosen and its picture fetched before the tube is shaken, so nobody waits for it
    if (next < 0) next = bag.next(); await picture(next); if (!open) return;
    if (still.matches || navigator.connection?.saveData || layer || making) return; making = (async () => { const { createScroll } = await import('./paint.mjs'); const made = await createScroll(live, { onLost() { layer = undefined; live.classList.remove('on'); painting.classList.add('shown'); } }); if (!open) { made?.leave(); return; } layer = made ?? undefined; size(); show(clock() - at); })().catch(() => {}).finally(() => { making = undefined; });
  }
  async function dress(mine) { // hang the painting of this lot into the scroll
    const image = await picture(mine); if (lot !== mine || phase === 'tube') return; if (image) { painting.src = image.src; const air = $('.lot-air'); air.src = image.src; air.classList.add('on'); } painting.classList.toggle('shown', !layer);
    if (layer && image) { const map = await picture.map; if (!map || lot !== mine || !layer) { painting.classList.add('shown'); live.classList.remove('on'); return; } layer.show(LOTS[mine].id, mine, image, map); live.classList.add('on'); }
  }
  function leave() { phase = 'going'; lot = next; next = -1; at = clock(); told = false; helped = 0; held = null; root.classList.remove('shaking'); write(); tell(); root.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); picture.map ||= load(file('maps')).catch(() => null); void dress(lot); start(); }
  function shake() {
    if (phase === 'going' || closing) return; if (phase === 'lot') return putBack(true); if (next < 0) next = bag.next();
    if (still.matches) { tube.out = true; tube.risen = 1; leave(); at = clock() - PLAY.end; phase = 'lot'; announce(); step(tube, 0); show(PLAY.end); return; } helped = performance.now() / 1000 + 9; start();
  }
  let goOn = false;
  function putBack(again) { if (phase !== 'lot' || closing) return; goOn = again; if (still.matches) { settle(); return; } closing = clock(); start(); }
  function settle() { const again = goOn; goOn = false; closing = 0; phase = 'tube'; told = false; lot = -1; tube = createTube(++seed); step(tube, 0); $('.lot-air').classList.remove('on'); field.value = ''; live.classList.remove('on'); tell(); ink('h2'); show(0); $('output').textContent = ''; void prepare(); if (again) shake(); else go.focus({ preventScroll: true }); start(); }
  go.addEventListener('click', shake); back.addEventListener('click', () => putBack(false));

  // By hand: hold the tube and move it from side to side.
  let held = null; const over = e => { const r = canvas.getBoundingClientRect(), p = place(0); return phase === 'tube' && abs(e.clientX - r.left - p.x) < p.h * .30 && e.clientY - r.top > p.y - p.h * 1.3 && e.clientY - r.top < p.y + 14; };
  stage.addEventListener('pointerdown', e => { if (e.button || !over(e)) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; stage.setPointerCapture(e.pointerId); root.classList.add('shaking'); helped = 0; e.preventDefault(); start(); });
  stage.addEventListener('pointermove', e => { if (held?.id !== e.pointerId) { if (e.pointerType !== 'touch') stage.style.cursor = over(e) ? 'grab' : ''; return; } const dx = e.clientX - held.x, dy = e.clientY - held.y; held.x = e.clientX; held.y = e.clientY; hand += (dx + dy * .45) / 16; hand = max(-1.5, min(1.5, hand)); start(); });
  const letGo = e => { if (held?.id !== e.pointerId) return; held = null; root.classList.remove('shaking'); }; stage.addEventListener('pointerup', letGo); stage.addEventListener('pointercancel', letGo); stage.addEventListener('touchstart', e => { if (held) e.preventDefault(); }, { passive: false });
  new ResizeObserver(() => { if (!open) return; size(); show(clock() - at); }).observe(stage); document.addEventListener('visibilitychange', () => { if (open && !document.hidden) start(); });
  new MutationObserver(() => { if (open) show(clock() - at); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  return {
    render(to) { locale = WORDS[to] ? to : 'en'; const w = words(); $('.year-line span').textContent = field.placeholder = w.line; $('#lotOwn').textContent = w.own; $('summary').textContent = w.source; $('details p').textContent = w.note; stage.setAttribute('aria-label', w.tube); tell(); },
    async open() {
      if (open) return; open = true; $('.lot-rod').src = file('rod'); $('.lot-roller').src = file('roller'); step(tube, 0); size(); show(0); void prepare();
      things ??= await Promise.all(['tube', 'tube-night', 'lot'].map(n => load(file(n)))).then(([a, night, one]) => ({ tube: a, night, lot: one })).catch(() => undefined); if (!open) return; canvas.classList.add('comes'); size(); if (!still.matches) { push(tube, .8, .05); } start(); show(clock() - at);
    },
    clear() { field.value = ''; if (!open) return; open = false; cancelAnimationFrame(frame); frame = 0; layer?.leave(); layer = undefined; if (live.isConnected && !still.matches) { const fresh = live.cloneNode(); live.replaceWith(fresh); live = fresh; } phase = 'tube'; lot = -1; told = false; closing = 0; helped = 0; $('.lot-air').classList.remove('on'); held = null; tube = createTube(++seed); tell(); }
  };
}
