// The card page: one line, one view, one press of the seal. Nothing typed is stored, sent or put in an address.
import { COPY } from './words.mjs';
import { SCENES, pictureOf } from './scenes.mjs';
import { SIZE, paint, allowed, sealAt } from './paint.mjs';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createCard(root, nameOf) {
  root.innerHTML = `<div class="card-write"><h2 id="cardPageTitle" tabindex="-1"></h2><p class="hush"></p>
    <div class="card-line"><label for="cardLine"></label><textarea id="cardLine" rows="2" autocomplete="off" spellcheck="false" aria-describedby="cardHint"></textarea><button type="button" class="wish-text" data-do="other"></button></div>
    <fieldset class="card-views"><legend></legend><div>${SCENES.map((s, i) => `<label><input type="radio" name="cardView" value="${s.id}"${i ? '' : ' checked'}><i style="--n:${i}"></i></label>`).join('')}</div></fieldset>
    <div class="wish-acts"><button type="button" class="wish-press" data-do="press"></button><button type="button" class="wish-press" data-do="save" hidden></button><button type="button" class="wish-press quiet" data-do="share" hidden></button><button type="button" class="wish-text" data-do="change" hidden></button></div>
    <output aria-live="polite"></output><p id="cardHint" class="small"></p></div>
  <figure class="card-table"><img src="../assets/lake/rain-room.webp" alt="" decoding="async"><div class="card-glow"></div><div class="card-lift"><div class="card-sheet"><canvas width="${SIZE[0]}" height="${SIZE[1]}" role="img"></canvas><span class="card-shine"></span></div><span class="card-stamp" aria-hidden="true"><b>福</b><b>报</b></span></div></figure>`;
  const $ = q => root.querySelector(q), field = $('textarea'), canvas = $('canvas'), full = document.createElement('canvas'), status = $('output'), button = n => $(`[data-do=${n}]`), lift = $('.card-lift'), pictures = new Map();
  let locale = 'en', scene = SCENES[0], sealed = false, gold = 0, turn = 0, run = 0, able = false, shown = false;
  root.style.setProperty('--seal-x', sealAt.left * 100 + '%'); root.style.setProperty('--seal-y', sealAt.top * 100 + '%'); root.style.setProperty('--seal-w', sealAt.width * 100 + '%');
  const t = key => COPY[locale][key], message = () => field.value.trim() || t('lines')[0];
  // The card itself is large. On the page it is drawn again at the size it has there, so the words stay clear on a small screen.
  function onScreen() { const wide = Math.min(SIZE[0], Math.round((canvas.clientWidth || SIZE[0]) * Math.min(3, window.devicePixelRatio || 1) * 1.1)), high = Math.round(wide * SIZE[1] / SIZE[0]), g = canvas.getContext('2d'); if (canvas.width !== wide) { canvas.width = wide; canvas.height = high; } g.imageSmoothingQuality = 'high'; g.drawImage(full, 0, 0, wide, high); }
  function draw() {
    const picture = pictures.get(scene.id); able = allowed(message(), locale);
    const made = able && paint(full, { picture: picture instanceof Image ? picture : null, scene, message: message(), label: nameOf(scene.id, locale), locale, sealed, gold }); if (made) onScreen(); canvas.setAttribute('aria-label', `${nameOf(scene.id, locale)}. ${message()}`);
    button('press').disabled = !made || !(picture instanceof Image) && picture !== false; if (!able) status.textContent = t('short'); else if (!made) status.textContent = t('failed'); else if (!sealed) status.textContent = '';
  }
  // A picture is fetched when its view is chosen. Without it the card is still a card, on plain paper.
  function fetchView() { const mine = scene; if (!shown || pictures.has(mine.id)) return draw(); pictures.set(mine.id, undefined); draw(); const img = new Image(); img.onload = () => { pictures.set(mine.id, img); if (scene === mine) { canvas.classList.remove('comes'); void canvas.offsetWidth; canvas.classList.add('comes'); draw(); } }; img.onerror = () => { pictures.set(mine.id, false); if (scene === mine) draw(); }; img.src = pictureOf(mine); }
  function show() {
    const file = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'Foobow.png', { type: 'image/png' })] });
    root.classList.toggle('sealed', sealed); field.readOnly = sealed; for (const i of root.querySelectorAll('input')) i.disabled = sealed; button('press').hidden = button('other').hidden = sealed; button('save').hidden = button('change').hidden = !sealed; button('share').hidden = !sealed || !file;
  }
  function press() {
    if (!able || sealed) return; const mine = ++run; $('.card-table').scrollIntoView({ block: 'nearest', behavior: calm() ? 'instant' : 'smooth' }); const land = () => { sealed = true; status.textContent = t('done'); show(); button('save').focus({ preventScroll: true }); };
    if (calm()) { land(); gold = 1; draw(); return; }
    root.classList.add('pressing'); button('press').disabled = true;
    setTimeout(() => { if (mine !== run) return; land(); root.classList.remove('pressing'); root.classList.add('landed'); const t0 = performance.now(); const line = now => { if (mine !== run) return; const u = Math.min(1, (now - t0) / 1500); gold = 1 - (1 - u) ** 3; draw(); if (u < 1) requestAnimationFrame(line); }; requestAnimationFrame(line); }, 640);
  }
  function reopen() { run++; sealed = false; gold = 0; root.classList.remove('landed', 'pressing'); show(); draw(); }
  const png = () => new Promise(done => { try { full.toBlob(done, 'image/png'); } catch { done(null); } });
  async function save() { gold = 1; draw(); const blob = await png(); if (!blob) { status.textContent = t('failed'); return; } const a = document.createElement('a'); a.download = 'Foobow.png'; a.href = URL.createObjectURL(blob); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); status.textContent = t('saved'); }
  async function share() { gold = 1; draw(); const blob = await png(); if (!blob) { status.textContent = t('failed'); return; } try { await navigator.share({ files: [new File([blob], 'Foobow.png', { type: 'image/png' })] }); } catch { /* the visitor closed the list, or it is not allowed here */ } }
  const does = { press, save, share, change() { reopen(); field.focus(); }, other() { const all = t('lines'); turn = (turn + 1) % all.length; field.value = all[turn]; draw(); } };
  root.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) does[b.dataset.do](); });
  root.addEventListener('change', e => { if (e.target.name === 'cardView') { scene = SCENES.find(s => s.id === e.target.value); fetchView(); } });
  field.addEventListener('input', draw); field.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!sealed && able) press(); } });
  // The card turns a little towards the hand, and the lamplight moves over it.
  const table = $('.card-table'); table.addEventListener('pointermove', e => { if (calm()) return; const r = table.getBoundingClientRect(); lift.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); lift.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }); table.addEventListener('pointerleave', () => { lift.style.removeProperty('--tx'); lift.style.removeProperty('--ty'); });
  // On a narrow screen the card stays at the top. Whatever has the focus is moved out from under it.
  root.addEventListener('focusin', e => { const box = table.getBoundingClientRect(), it = (e.target.closest('label') || e.target).getBoundingClientRect(); if (getComputedStyle(table).position === 'sticky' && it.top < box.bottom) window.scrollBy({ top: it.top - box.bottom - 14, behavior: 'instant' }); });
  window.addEventListener('resize', () => { if (shown) draw(); });
  function render(next) {
    locale = COPY[next] ? next : 'en'; $('h2').textContent = t('title'); $('.hush').textContent = t('intro'); $('.card-line label').textContent = t('field'); $('legend').textContent = t('views'); $('#cardHint').textContent = t('hint'); field.placeholder = t('lines')[0]; for (const n of ['other', 'press', 'save', 'share', 'change']) button(n).textContent = t(n);
    for (const i of root.querySelectorAll('input')) i.setAttribute('aria-label', nameOf(i.value, locale)); status.textContent = sealed ? t('done') : ''; show(); draw(); document.fonts?.load?.('27px "Frame Roman"').then(() => draw()).catch(() => {});
  }
  return { render, open(focus) { shown = true; fetchView(); if (focus) $('h2').focus({ preventScroll: true }); }, clear() { shown = false; field.value = ''; turn = 0; reopen(); } };
}
