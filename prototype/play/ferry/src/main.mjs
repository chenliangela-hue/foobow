// Puts the pieces together: rules (visit), movement (act), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake, said } from './visit.mjs';
import { createAct, advance } from './act.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. Nothing else about that visit was written down.
const begin = reduced => createVisit({ reduced, been: album().some(v => v?.activity === 'old-ferry') });
let answered = -1e4, visit = begin(calm.matches), act = createAct(), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false, hot = 0;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', cross: 'row', ashore: 'leave' })[visit.phase] ?? (isMoving(visit) ? 'skip' : '');
// What she says stays for a while and then leaves the river to itself.
const SAID = ['first', 'slow', 'child', 'dawn']; let heardAt = 0, heard = 0;
const line = () => ({ cross: visit.clock - heardAt < (heard ? 11 : 1e9) || visit.reduced ? SAID[heard] : '', land: visit.t > 5.2 ? 'land' : '', ashore: visit.t < 7 && !visit.reduced ? 'land' : 'ashore', settle: visit.t > 3.5 ? 'wish' : '' })[visit.phase] ?? '';
const fromMap = () => !params.get('from') || /view=map/.test(params.get('from'));
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; root.classList.toggle('light', ['ashore', 'settle', 'shore'].includes(phase) || act.morning > .55); document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t(fromMap() ? 'map' : 'home'); $('home').textContent = t(fromMap() ? 'map' : 'home');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').hidden = !button; $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'leave'].includes(button) ? '' : 'none';
  const k = line();
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : k ? t(k) : '');
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); picture(phase === 'cross' && visit.way > .5 ? 'dawn' : { ashore: 'rest', settle: 'rest', shore: 'shore' }[phase] ?? 'arrive'); }
}
function picture(name) { const src = `assets/still-${name}.webp`; if ($('still').getAttribute('src') === src) return; $('still').src = src; $('tallStill').srcset = `assets/still-${name}-tall.webp`; }
// Whoever moves through the visit with a keyboard or a screen reader is taken along.
function lead() { const a = document.activeElement; if (a !== document.body && !a?.closest?.('#guide, #farewell')) return; (visit.phase === 'shore' ? $('map') : $('primary')).focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the visit
function send(event, side) {
  const before = visit; visit = step(visit, event, side); if (visit === before) return; const moved = before.phase !== visit.phase; if (moved) { answered = performance.now(); hot = 0; }
  if (event === 'again' || event === 'home') { visit = begin(visit.reduced); act = createAct(); heard = heardAt = 0; moment = null; kept = false; }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (event === 'skip') atOnce();
  if (visit.reduced) { heard = Math.max(heard, said(visit)); advance(act, visit, 1e-6); } if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) cut(); else if (visit.reduced) cut();
  present(); wake(); if (moved) lead();
}
function atOnce() { const now = visit; visit = { ...visit, reduced: true }; advance(act, visit, 1e-6); visit = now; }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = .42; }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
function leave() { const home = params.get('from'); location.assign(home && /^\/(?![\/\\])/.test(home) ? home : `../../app/?view=map&place=river&lang=${locale}`); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (scene && !still && !moment) capture(); const url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), inside = e => { const r = place.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const early = e => e.timeStamp - answered < 700;                            // pressed before the choice had changed: not an answer to the new one
// The oar goes where the hand pushes it. Pushing to a side is one stroke; a short touch is a stroke too, on the side that was touched.
let held = null;
place.addEventListener('pointerdown', e => { if (e.button > 0 || !e.isPrimary || visit.paused || early(e)) return; if (isMoving(visit)) return send('skip'); if (visit.phase !== 'cross') return; held = { id: e.pointerId, x: inside(e)[0], done: 0 }; try { place.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ } hot = 1; });
place.addEventListener('pointermove', e => { if (held?.id !== e.pointerId) return; const [x] = inside(e), gone = x - held.x; if (Math.abs(gone) < Math.min(.14, 70 / innerWidth)) return; const side = Math.sign(gone); held.x = x; if (held.done !== side) { held.done = side; send('stroke', side); } });
place.addEventListener('pointerup', e => { if (held?.id !== e.pointerId) return; if (!held.done) send('stroke', inside(e)[0] < .5 ? -1 : 1); held = null; hot = 0; }); for (const k of ['pointercancel', 'lostpointercapture']) place.addEventListener(k, () => { held = null; hot = 0; });
$('primary').addEventListener('click', e => { if (!early(e)) send(FIRST() === 'row' ? 'stroke' : FIRST()); });
addEventListener('keydown', e => {
  if ($('cardBox').open) return; const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (by && visit.phase === 'cross' && !e.repeat && !e.target.closest?.('select')) { e.preventDefault(); send('stroke', by); return; }
  if (e.key !== 'Escape') return; if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('home');
});

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) {
  const was = visit, before = line(), bright = act.morning > .55; visit = tick(visit, dt); advance(act, visit, dt); if (visit.phase === 'cross' && said(visit) > heard) { heard = said(visit); heardAt = visit.clock; }
  sound.follow({ events: act.events, clock: act.clock, speed: act.speed, morning: act.morning, far: ({ ashore: .4, settle: .4 + visit.t / 20, shore: 1 })[visit.phase] ?? 0 });
  if (visit.phase !== was.phase) { answered = performance.now(); present(); lead(); } else if (line() !== before || act.morning > .55 !== bright) present();
}
const draw = dt => scene.render(dt, act, { hot });
function loop(now) {
  frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now;
  if (visit.paused || params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) fit();
  if (visit.reduced) draw(0); else { live(dt); draw(dt); wake(); }
}
const wake = () => { if (!frame && scene && !still) frame = requestAnimationFrame(loop); };
const fit = () => { if (scene && !still) { scene.resize(innerWidth, innerHeight); if (visit.paused || visit.reduced) draw(0); } };
addEventListener('resize', () => { fit(); wake(); });
document.addEventListener('visibilitychange', () => { last = 0; sound.hold(document.hidden || visit.paused); wake(); });
addEventListener('pageshow', e => { if (e.persisted) { last = 0; wake(); } });
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; if (visit.reduced && isMoving(visit)) visit = step(visit, 'skip'); advance(act, visit, 1e-6); present(); wake(); });
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step({ ...visit, paused: false }, 'skip'); visit = { ...visit, reduced: true }; present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('./engine/scene.mjs');
  scene = await createScene(lake, { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); advance(act, visit, 1e-6); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(dt); } };
