// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake } from './visit.mjs';
import { createAct, advance } from './act.mjs';
import { poseFor } from './camera.mjs';
import { SEATS } from './hall.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// The cushion of the last visit, if there was one. A record that makes no sense is left alone and ignored.
const begin = reduced => { const last = album().filter(v => v?.activity === 'sit-awhile' && SEATS[v.seat]).at(-1); return createVisit({ reduced, been: !!last, ...(last ? { seat: last.seat } : {}) }); };
let visit = begin(calm.matches), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false, breathed = false;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', approach: 'skip', choose: 'sit', sit: 'skip', breathe: 'once', rest: 'rise', rise: 'skip' })[visit.phase];
const SECOND = () => ({ breathe: visit.wind ? 'own' : 'wind', rest: 'bell' })[visit.phase];
const guide = () => visit.wind ? 'windOn' : visit.reduced ? 'breatheStill' : visit.breath || (breathed ? 'pace' : 'breathe');
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t('map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip', more = SECOND();
  $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'rise'].includes(button) ? '' : 'none';
  $('second').hidden = !more; $('second').textContent = more ? t(more) : '';
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', choose: t('choose'), sit: t('sitting'), breathe: t(guide()), rest: t('rest'), rise: t('wish'), shore: '' }[phase]);
  $('breath').hidden = phase !== 'breathe' && phase !== 'rest' || visit.reduced;
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${{ arrive: 'arrive', approach: 'arrive', choose: 'choose', sit: 'closed', breathe: visit.open > .6 ? 'half' : visit.open > .2 ? 'ajar' : 'closed', rest: 'rest', rise: 'rest', shore: 'shore' }[phase]}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event, detail) {
  const before = visit; visit = step(visit, event, detail); if (visit === before) return; const moved = before.phase !== visit.phase;
  if (event === 'bell') sound.bell(); if (event === 'out' || event === 'breathe') breathed = true;
  if (event === 'rise' && scene && !still) { visit = before; capture(); visit = step(visit, event, detail); }
  if (moved && visit.phase === 'arrive') { visit = begin(visit.reduced); act = Object.assign(createAct(visit), { smoke: act.smoke }); moment = null; kept = breathed = false; }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (visit.reduced) settle(); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) { if (event === 'skip') hurry(); cut(); }
  present(); wake(); if (moved && visit.phase === 'shore' && (document.activeElement === document.body || document.activeElement === $('primary'))) $('map').focus({ preventScroll: true });
}
// Without motion, or in still pictures, everything simply arrives at its end.
function settle() { if (still) return; for (let i = 0; i < 150; i++) advance(act, visit, 1 / 24); if (visit.phase === 'rest' || visit.phase === 'shore') { act.inside = 99; advance(act, visit, 1 / 60); } act.ring = 99; }
function hurry() { if (scene && !still) for (let i = 0; i < 36; i++) advance(act, visit, 1 / 24); }
function capture() { act.ring = 99; draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([.25, 1, -5]); }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('primary').addEventListener('click', () => { const b = FIRST(); send(b === 'once' ? 'breathe' : b); });
$('second').addEventListener('click', () => { const b = SECOND(); send(b === 'own' ? 'wind' : b); }); $('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
function leave() { const home = params.get('from'); if (home && /^\/(?![\/\\])/.test(home)) location.assign(home); else send('back'); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(visit.seat); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (!moment && scene && !still) capture(); const url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }, sitting = () => visit.phase === 'breathe' || visit.phase === 'rest';
place.addEventListener('pointerdown', e => {
  if (isMoving(visit)) return send('skip'); if (visit.paused) return;
  if (still) { const next = { choose: 'sit', breathe: 'breathe' }[visit.phase]; if (next) send(next); return; }
  if (!scene) return; const at = ndc(e);
  if (visit.phase === 'choose') { const i = scene.seatAt(...at); if (i >= 0) send('sit', i); }
  else if (sitting()) { if (scene.bowlAt(...at)) return send('bell'); if (visit.reduced) return send('breathe'); try { place.setPointerCapture(e.pointerId); } catch { /* already gone */ } send('in'); }
});
place.addEventListener('pointermove', e => {
  if (!scene || still || visit.paused || e.pointerType !== 'mouse') return; const at = ndc(e), i = visit.phase === 'choose' ? scene.seatAt(...at) : -1; if (i >= 0) send('seat', i);
  place.style.cursor = i >= 0 || sitting() && scene.bowlAt(...at) ? 'pointer' : sitting() ? 'grab' : '';
});
const letGo = () => { if (visit.own) send('out'); }; place.addEventListener('pointerup', letGo); place.addEventListener('pointercancel', letGo); addEventListener('blur', letGo);
const loose = e => !e.target.closest?.('button, a, select, input, dialog');
addEventListener('keydown', e => {
  if ($('cardBox').open) return; if (e.key === 'Escape') { if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); return; }
  if (e.key === ' ' && loose(e) && sitting()) { e.preventDefault(); if (!e.repeat) send(visit.reduced ? 'breathe' : 'in'); return; }
  const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!go || visit.phase !== 'choose' || e.target.tagName === 'SELECT') return; e.preventDefault();
  const s = SEATS[visit.seat]; let best = -1, d = 1e9; SEATS.forEach((c, i) => { const x = c.x - s.x, z = c.z - s.z, on = x * go[0] + z * go[1], off = Math.abs(x * go[1]) + Math.abs(z * go[0]), far = on + off * 2; if (on > .15 && far < d) { d = far; best = i; } }); if (best >= 0) send('seat', best);
});
addEventListener('keyup', e => { if (e.key === ' ' && loose(e)) letGo(); });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
const line = $('breath').firstElementChild;
function live(dt) { const was = visit; visit = tick(visit, dt); advance(act, visit, dt); sound.follow(act.open, act.breath); line.style.transform = `scaleX(${(.06 + .94 * visit.lungs).toFixed(3)})`; if (visit.phase !== was.phase || visit.breath !== was.breath) present(); }
const draw = dt => scene.render(poseFor(visit, innerWidth / innerHeight), dt, act, visit.day);
function loop(now) {
  frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now;
  if (visit.paused || params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) fit(); sound.tick(act.open);
  if (visit.reduced) { visit = tick(visit, 1e-6); draw(0); } else { live(dt); draw(dt); wake(); }
}
const wake = () => { if (!frame && scene && !still) frame = requestAnimationFrame(loop); };
const fit = () => { if (scene && !still) { scene.resize(innerWidth, innerHeight); if (visit.paused || visit.reduced) draw(0); } };
addEventListener('resize', () => { fit(); wake(); });
document.addEventListener('visibilitychange', () => { last = 0; letGo(); sound.hold(document.hidden || visit.paused); wake(); });
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; present(); wake(); });
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step(visit, 'skip'); visit = { ...visit, reduced: true, wind: false, breath: null }; present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const [{ createScene }, ...pictures] = await Promise.all([import('./engine/scene.mjs'), ...[0, 1, 2].map(i => fetch(new URL(`../assets/light-${i}.webp`, import.meta.url)).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none' })))]);
  scene = await createScene(lake, { pictures, act, pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__hall = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(dt); } };
