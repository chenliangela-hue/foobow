// Puts the pieces together: rules (visit), movement (act), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake } from './visit.mjs';
import { createAct, advance } from './act.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. Nothing else about that visit was written down.
const begin = reduced => createVisit({ reduced, been: album().some(v => v?.activity === 'paper-crane') });
let answered = -1e4, visit = begin(calm.matches), act = createAct(), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false, hot = 0;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive:'enter', fold:visit.folded < 3 ? ['first','second','last'][visit.folded] : visit.reduced ? 'next' : 'skip', fly:'turn' })[visit.phase] ?? (isMoving(visit) ? visit.reduced ? 'next' : 'skip' : '');
const line = () => ({ fold:visit.folded === 3 ? 'folded' : 'hand', wake:'wake', fly:'fly', settle:'wish' })[visit.phase] ?? '';
const stillName = () => ({ fold:visit.folded === 3 ? 'crane' : visit.folded ? 'half' : 'sheet', wake:'crane', fly:'fly', settle:'shore', shore:'shore' })[visit.phase] ?? 'arrive';
const fromMap = () => !params.get('from') || /view=map/.test(params.get('from'));
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.dataset.folded = visit.folded; root.lang = locale; root.classList.remove('light'); document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t(fromMap() ? 'map' : 'home'); $('home').textContent = t(fromMap() ? 'map' : 'home');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  $('scene').setAttribute('aria-label', t(phase === 'fold' ? 'hand' : phase === 'fly' ? 'fly' : 'title'));
  const button = FIRST(), quiet = ['skip', 'next'].includes(button); $('primary').hidden = !button; $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'leave'].includes(button) ? '' : 'none';
  $('second').hidden = phase !== 'fly' && !(phase === 'fold' && visit.folded > 0 && visit.folded < 3 && !visit.held); $('second').textContent = t(phase === 'fold' ? 'undo' : 'leave');
  $('cardBox').setAttribute('aria-label', t('card')); $('cardClose').setAttribute('aria-label', t('home'));
  const k = line();
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : k ? t(k) : '');
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); picture(stillName()); }
}
function picture(name) { const src = `assets/still-${name}.webp`; if ($('still').getAttribute('src') === src) return; $('still').src = src; $('tallStill').srcset = `assets/still-${name}-tall.webp`; }
// Whoever moves through the visit with a keyboard or a screen reader is taken along.
function lead() { const a = document.activeElement; if (a !== document.body && !a?.closest?.('#guide, #farewell')) return; (visit.phase === 'shore' ? $('map') : $('primary')).focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (moved) { answered = performance.now(); hot = 0; }
  if (event === 'again' || event === 'home') { held = null; visit = begin(visit.reduced); act = createAct(); moment = null; kept = false; }
  if (event === 'pause' || event === 'resume') { if (visit.paused) releaseHands(); sound.hold(visit.paused); }
  if (event === 'skip') atOnce();
  advance(act, visit, 1e-6); followSound(); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) cut(); else if (visit.reduced) cut();
  present(); wake(); if (moved || event === 'undo') lead();
}
function atOnce() { const now = visit; visit = { ...visit, reduced: true }; advance(act, visit, 1e-6); visit = now; }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = .42; }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); followSound(); sound.hold(visit.paused || document.hidden); present(); });
function leave() { const home = params.get('from'); location.assign(home && /^\/(?![\/\\])/.test(home) && !/[\u0000-\u0020\u007f\\]/.test(home) ? home : `../../app/?view=map&place=river&lang=${locale}`); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (scene && !still && !moment) capture(); const image = moment || new Image(); if (!moment) { image.src = 'assets/still-fly.webp'; await image.decode(); } const url = (await drawCard(image, { ...COPY[locale], fish:t('title') }, locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), button = $('primary');
const early = e => e.timeStamp - answered < 700;
let held = null;
const hit = e => scene?.near(e.clientX, e.clientY) || { paper:false };
const pullAt = e => scene?.pullAt(e.clientX, e.clientY) ?? e.clientX / innerWidth;
const moveHand = e => send(['move', e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]);
function releaseHands() { held = null; hot = 0; send('drop'); }
place.addEventListener('pointerdown', e => {
  if (e.button > 0 || !e.isPrimary || visit.paused || early(e) || held || e.target.closest?.('button, a, select, label, dialog')) return;
  if (visit.phase === 'fly') { e.preventDefault(); moveHand(e); return; }
  if (visit.phase !== 'fold' || visit.folded === 3) return;
  const near = hit(e); if (!near.paper && !(e.pointerType === 'touch' && e.clientY >= innerHeight * .5)) return;
  e.preventDefault(); held = { id:e.pointerId, x:e.clientX, y:e.clientY, at:pullAt(e), pull:visit.pull, moved:false }; hot = 1;
  try { place.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  send('take');
});
place.addEventListener('pointermove', e => {
  if (!e.isPrimary || visit.paused) return;
  if (visit.phase === 'fly') { e.preventDefault(); moveHand(e); return; }
  if (held?.id !== e.pointerId) return;
  e.preventDefault(); if (Math.hypot(e.clientX-held.x, e.clientY-held.y) > 8) held.moved = true; send(['pull', pullAt(e) - held.at + held.pull]);
});
place.addEventListener('pointerup', e => {
  if (held?.id !== e.pointerId) return;
  e.preventDefault(); const hand = held; held = null; hot = 0;
  const tap = !hand.moved && Math.hypot(e.clientX-hand.x, e.clientY-hand.y) <= 8;
  if (!tap) send(['pull', pullAt(e) - hand.at + hand.pull]);
  send(tap ? 'place' : 'drop');
});
for (const type of ['pointercancel','lostpointercapture']) place.addEventListener(type, e => { if (held?.id === e.pointerId) releaseHands(); });
for (const target of [place,button,$('second')]) target.addEventListener('contextmenu', e => { if (['fold','fly'].includes(visit.phase)) e.preventDefault(); });
place.addEventListener('blur', releaseHands);
button.addEventListener('click', e => {
  if (early(e) || visit.paused) return;
  send(visit.phase === 'fold' && visit.folded < 3 ? 'place' : FIRST());
});
$('second').addEventListener('click', e => { if (!early(e) && !visit.paused) send(visit.phase === 'fold' ? 'undo' : 'leave'); });
addEventListener('keydown', e => {
  if ($('cardBox').open) return;
  if (e.key === 'Escape') { releaseHands(); if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('home'); return; }
  if (![place,button,$('second')].includes(e.target)) return;
  const arrows = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] };
  if (visit.phase === 'fly' && arrows[e.key]) { e.preventDefault(); send(['lean', ...arrows[e.key]]); return; }
  if (![' ', 'Enter'].includes(e.key)) return;
  if (e.repeat) { e.preventDefault(); return; }
  if (e.target === place) { e.preventDefault(); if (!visit.paused && !early(e)) send(visit.phase === 'fold' && visit.folded < 3 ? 'place' : FIRST()); }
});
addEventListener('blur', releaseHands);

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function followSound() { sound.follow({ events:act.events, clock:act.clock, wind:act.wind, pull:visit.pull, flock:act.flock, beat:act.beat, sink:act.sink, phase:visit.phase, folded:visit.folded }); }
function live(dt) {
  const was = visit, before = line(); visit = tick(visit, dt); advance(act, visit, dt); followSound();
  if (visit.phase !== was.phase) { answered = performance.now(); present(); lead(); } else if (line() !== before || visit.folded !== was.folded) present();
}
const draw = dt => scene?.render(dt, act, { hot });
function loop(now) {
  frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now;
  if (visit.paused || params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) fit();
  if (visit.reduced) draw(0); else { live(dt); draw(dt); wake(); }
}
const wake = () => { if (!frame && scene && !still) frame = requestAnimationFrame(loop); };
const fit = () => { if (scene && !still) { scene.resize(innerWidth, innerHeight); if (visit.paused || visit.reduced) draw(0); } };
addEventListener('resize', () => { fit(); wake(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseHands(); last = 0; sound.hold(document.hidden || visit.paused); wake(); });
addEventListener('pageshow', e => { if (e.persisted) { last = 0; wake(); } });
function quietFold() { if (visit.phase !== 'fold' || visit.t >= 0 || !visit.reduced) return; if (visit.t === -1) visit = step({ ...visit, t:0 }, 'place'); else visit = { ...visit, pull:0, t:0 }; }
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; quietFold(); releaseHands(); advance(act, visit, 1e-6); present(); wake(); });
function rest() { releaseHands(); still = true; root.classList.remove('awake'); scene = null; visit = { ...visit, reduced:true }; quietFold(); advance(act, visit, 1e-6); followSound(); present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('./engine/scene.mjs');
  scene = await createScene(lake, { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  act.view = scene.resize(innerWidth, innerHeight); advance(act, visit, 1e-6); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(dt); } };
