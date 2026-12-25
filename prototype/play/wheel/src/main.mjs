// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, open, keepsake } from './visit.mjs';
import { createAct, advance } from './act.mjs';
import { poseFor } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. How long they turned it was never written down.
const begin = reduced => createVisit({ reduced, been: album().some(v => v?.activity === 'wheel') });
let answered = -1e4, hand = null, wrong = 0, visit = begin(calm.matches), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', approach: 'skip', play: 'push', rest: 'wait', dawn: 'skip' })[visit.phase];
const guide = () => wrong > 0 ? 'wrong' : visit.light > .62 ? 'clouds' : visit.light > .30 ? 'down' : visit.light > .04 ? 'first' : 'ready';
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t('map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'wait'].includes(button) ? '' : 'none'; $('second').hidden = phase !== 'play'; $('second').textContent = t('wind');
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', play: t(guide()), rest: t(wrong > 0 ? 'wrong' : 'rest'), dawn: t('wish'), shore: '' }[phase]);
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${{ arrive: 'arrive', approach: 'arrive', play: visit.light > .3 ? 'gather' : 'play', rest: 'rest', dawn: 'rest', shore: 'shore' }[phase]}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (before.phase === 'play' && visit.phase === 'rest') answered = performance.now();
  if (moved && visit.phase === 'arrive') { visit = begin(visit.reduced); act = createAct(visit); moment = null; kept = false; wrong = 0; scene?.still(); }
  if (event === 'pause') { drop(null); } if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (visit.reduced) settle(); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) { if (event === 'skip') hurry(); cut(); }
  present(); wake(); if (moved && visit.phase === 'shore' && (document.activeElement === document.body || document.activeElement === $('primary'))) $('map').focus({ preventScroll: true });
}
// Without motion, everything simply arrives at its end.
function settle() { if (visit.phase === 'shore') visit = { ...visit, t: 14 }; hurry(); }
function hurry() { if (scene && !still) { for (let i = 0; i < 40; i++) advance(act, visit, 1 / 24); scene.still(); } }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([0, 1.3, 0]); }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
function leave() { const home = params.get('from'); if (home && /^\/(?![\/\\])/.test(home)) location.assign(home); else send('back'); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (scene && !still) capture(); const url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), button = $('primary'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }, seated = () => scene && !still && !visit.paused && open(visit);
// A finger may begin beside the wheel; a hand that pulls to the left always turns it.
place.addEventListener('pointerdown', e => { if (e.button > 0 || !e.isPrimary) return; if (isMoving(visit)) return send('skip'); if (!seated() || hand) return; const [x, y] = ndc(e), w = scene.wheel(x, y, e.pointerType === 'mouse' ? .02 : .12); if (!w.on && e.pointerType === 'mouse') return; hand = { id: e.pointerId, x, from: x, far: 0, r: w.r, on: w.on }; send('hold'); place.classList.add('has'); try { place.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
place.addEventListener('pointermove', e => { if (hand?.id === e.pointerId) { for (const m of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x] = ndc(m); hand.far = Math.max(hand.far, Math.abs(x - hand.from)); if (x !== hand.x) send(['drag', (hand.x - x) / hand.r]); hand.x = x; } if (visit.against > .22) warn(); return; } if (e.pointerType === 'mouse') place.classList.toggle('may', !!seated() && scene.wheel(...ndc(e), .02).on); });
const warn = () => { if (wrong <= 0) { wrong = 3.5; present(); } };
// Let go, and it runs on by its own weight. A mere tap is a small push.
function drop(e) { if (!hand || e && hand.id !== e.pointerId) return; const h = hand; hand = null; place.classList.remove('has'); if (visit.hand) send('release'); if (e?.type === 'pointerup' && h.on && h.far < .012) send('push'); }
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', () => drop(null)); place.addEventListener('contextmenu', e => { if (seated()) e.preventDefault(); });
// What a finger pressed before the choice had changed is not an answer to the new one, however late the page hears of it.
button.addEventListener('click', e => { if (e.timeStamp - answered > 700) send(FIRST()); }); $('second').addEventListener('click', e => { if (e.timeStamp - answered > 700) send('wind'); });
addEventListener('keydown', e => { if ($('cardBox').open) return; if (e.key === 'Escape') { if (hand) return drop(null); if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); } });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) {
  const was = visit, before = guide(); visit = tick(visit, dt); advance(act, visit, dt); wrong = Math.max(0, wrong - dt); sound.follow({ events: act.events, spin: visit.spin, wind: act.wind, light: act.light, near: act.near, pan: scene ? scene.across([0, 1.3, 0]) * 2 - 1 : 0 });
  if (visit.phase !== was.phase) { if (was.phase === 'play') answered = performance.now(); if (!open(visit)) drop(null); present(); if (visit.phase === 'shore' && [document.body, button].includes(document.activeElement)) $('map').focus({ preventScroll: true }); } else if (guide() !== before) present();
}
const draw = dt => scene.render(poseFor(visit, innerWidth / innerHeight), dt, act, visit);
function loop(now) {
  frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now;
  if (visit.paused || params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) fit();
  if (visit.reduced) { visit = tick(visit, 1e-6); draw(0); } else { live(dt); draw(dt); wake(); }
}
const wake = () => { if (!frame && scene && !still) frame = requestAnimationFrame(loop); };
const fit = () => { if (scene && !still) { scene.resize(innerWidth, innerHeight); if (visit.paused || visit.reduced) draw(0); } };
addEventListener('resize', () => { fit(); wake(); });
document.addEventListener('visibilitychange', () => { last = 0; sound.hold(document.hidden || visit.paused); wake(); });
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; present(); wake(); });
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step(visit, 'skip'); hand = null; visit = { ...visit, hand: false, reduced: true }; present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('./engine/scene.mjs');
  scene = await createScene(lake, { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(seconds); } };
