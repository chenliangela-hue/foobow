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
const begin = reduced => createVisit({ reduced, been: album().some(v => v?.activity === 'pot-of-tea') });
let answered = -1e4, visit = begin(calm.matches), act = createAct(), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false, hot = 0;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive:'enter', pour:visit.level > 0 ? 'on' : visit.cup === 1 ? 'second' : visit.cup === 2 ? 'third' : 'pour', rest:'leave' })[visit.phase] ?? (isMoving(visit) ? visit.reduced ? 'next' : 'skip' : '');
const MEMORIES = ['boat', 'ride', 'branch'];
const line = () => ({ pour:visit.pouring ? visit.level > .36 ? 'seven' : '' : 'hand', tell:MEMORIES[visit.cup], rest:'rest', settle:'wish' })[visit.phase] ?? '';
const stillName = () => ({ tell:MEMORIES[visit.cup], rest:'rest', settle:'shore', shore:'shore', pour:visit.cup ? MEMORIES[visit.cup - 1] : 'arrive' })[visit.phase] ?? 'arrive';
const fromMap = () => !params.get('from') || /view=map/.test(params.get('from'));
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.dataset.cup = visit.cup; root.lang = locale; root.classList.toggle('light', ['settle', 'shore'].includes(phase) || act.sun > .5); document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t(fromMap() ? 'map' : 'home'); $('home').textContent = t(fromMap() ? 'map' : 'home');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  $('scene').setAttribute('aria-label', t(phase === 'pour' ? 'hand' : 'title'));
  const button = FIRST(), quiet = ['skip', 'next'].includes(button); $('primary').hidden = !button; $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'leave'].includes(button) ? '' : 'none';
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
  if (event === 'again' || event === 'home') { held = keyHeld = null; pointerClick = false; visit = begin(visit.reduced); act = createAct(); moment = null; kept = false; }
  if (event === 'pause' || event === 'resume') { if (visit.paused) releaseHands(); sound.hold(visit.paused); }
  if (event === 'skip') atOnce();
  advance(act, visit, 1e-6); followSound(); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) cut(); else if (visit.reduced) cut();
  present(); wake(); if (moved) lead();
}
function atOnce() { const now = visit; visit = { ...visit, reduced: true }; advance(act, visit, 1e-6); visit = now; }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = .42; }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); followSound(); sound.hold(visit.paused || document.hidden); present(); });
function leave() { const home = params.get('from'); location.assign(home && /^\/(?![\/\\])/.test(home) ? home : `../../app/?view=map&place=street&lang=${locale}`); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (scene && !still && !moment) capture(); const image = moment || new Image(); if (!moment) { image.src = 'assets/still-rest.webp'; await image.decode(); } const url = (await drawCard(image, COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), button = $('primary');
const early = e => e.timeStamp - answered < 700;
let held = null, keyHeld = null, pointerClick = false;
function releaseHands() { if (!held && !keyHeld) return; held = keyHeld = null; hot = 0; send('let'); }
function startHand(e, target) {
  if (target === button) pointerClick = false;
  if (e.button > 0 || !e.isPrimary || visit.paused || early(e) || visit.phase !== 'pour' || held || keyHeld) return;
  e.preventDefault(); pointerClick = target === button;
  held = { id:e.pointerId, target, at:performance.now(), cup:visit.cup }; hot = 1;
  try { target.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  send('hold');
}
function endHand(e, cancel = false) {
  if (held?.id !== e.pointerId) return;
  const hand = held; held = null; hot = 0; send('let');
  // A short button press invites the pot to finish. A long press is the hand alone.
  if (!cancel && hand.target === button && performance.now() - hand.at < 250 && visit.phase === 'pour' && visit.cup === hand.cup) send('pour');
}
for (const target of [place, button]) {
  target.addEventListener('pointerdown', e => startHand(e, target));
  target.addEventListener('pointerup', e => endHand(e));
  for (const type of ['pointercancel','lostpointercapture']) target.addEventListener(type, e => endHand(e, true));
  target.addEventListener('contextmenu', e => { if (visit.phase === 'pour') e.preventDefault(); });
  target.addEventListener('blur', releaseHands);
}
button.addEventListener('click', e => {
  if (pointerClick && e.detail !== 0) { pointerClick = false; return; }
  pointerClick = false; if (early(e) || visit.paused) return;
  send(visit.phase === 'pour' ? 'pour' : FIRST() === 'next' ? 'next' : FIRST());
});
addEventListener('keydown', e => {
  if ($('cardBox').open) return;
  if (e.key === 'Escape') { releaseHands(); if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('home'); return; }
  if (![' ', 'Enter'].includes(e.key) || ![place,button].includes(e.target)) return;
  if (e.repeat || keyHeld) { e.preventDefault(); return; }
  if (visit.phase !== 'pour') return;
  e.preventDefault(); if (e.repeat || keyHeld || held || visit.paused) return;
  keyHeld = { key:e.key, target:e.target, at:performance.now(), cup:visit.cup }; hot = 1; send('hold');
});
addEventListener('keyup', e => {
  if (keyHeld?.key !== e.key) return; e.preventDefault(); const hand = keyHeld; keyHeld = null; hot = 0; send('let');
  if (hand.target === button && performance.now() - hand.at < 250 && visit.phase === 'pour' && visit.cup === hand.cup) send('pour');
});
addEventListener('blur', releaseHands);

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function followSound() { sound.follow({ events:act.events, clock:act.clock, rain:1 - act.sun, pouring:visit.pouring && visit.t > .55 && !visit.paused, level:visit.level, sun:act.sun, phase:visit.phase, cup:visit.cup }); }
function live(dt) {
  const was = visit, before = line(), bright = act.sun > .5; visit = tick(visit, dt); advance(act, visit, dt); followSound();
  if (visit.phase !== was.phase) { answered = performance.now(); present(); lead(); } else if (line() !== before || (act.sun > .5) !== bright) present();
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
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; releaseHands(); if (visit.reduced && visit.phase === 'pour' && visit.pouring) visit = step(visit, 'pour'); advance(act, visit, 1e-6); present(); wake(); });
function rest() { releaseHands(); still = true; root.classList.remove('awake'); scene = null; visit = { ...visit, reduced:true }; if (visit.phase === 'pour' && visit.pouring) visit = step(visit, 'pour'); present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('./engine/scene.mjs');
  scene = await createScene(lake, { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); advance(act, visit, 1e-6); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(dt); } };
