// Puts the pieces together: rules (visit), dew (dew), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake } from './visit.mjs';
import { createDew, touch, flow, waiting, nearest, busy, SEAT, DEWY } from './dew.mjs';
import { poseFor } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';
import { createSound } from '../../koi-release/src/sound.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
let visit = createVisit({ reduced: calm.matches }), dew = createDew(), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false;
const sound = createSound(null), t = k => COPY[locale][k];            // no music until its rights are recorded (#147)

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
function present() {
  const { phase, stir, rings, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $('back').querySelector('span').textContent = t('map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = { arrive: 'enter', approach: 'skip', look: rings ? 'follow' : 'touch', follow: 'skip' }[phase], quiet = button === 'skip';
  $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['skip', 'touch'].includes(button) ? 'none' : '';
  $('second').hidden = phase !== 'look' || !rings; $('second').textContent = t('more');
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', look: t({ still: 'look', rolling: 'rolling', ringing: 'ringing' }[stir]), follow: t('wish'), shore: '' }[phase]);
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${phase === 'look' ? (rings ? 'ring' : 'look') : phase === 'shore' ? 'shore' : 'arrive'}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase;
  if (event === 'follow') { if (!moment) capture(); sound.sweep(); }
  if (moved && visit.phase === 'arrive') { dew = createDew(); moment = null; kept = false; }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) cut();
  present(); wake(); if (moved && visit.phase === 'shore' && document.activeElement === document.body) $('map').focus({ preventScroll: true });
}
function capture() { if (!scene || still) return; draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([SEAT.x, SEAT.y, SEAT.z]); }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
function landed(list) {
  for (const r of list) { scene?.water.touch(r.x, r.z, r.strength, r.first ? .085 : .05, r.first ? 3.4 : 4.6); if (r.first) { scene?.lotus.nudge(r.x, r.z, .8); sound.drop(1); send('ring'); } else if (r.strength > .3) sound.drop(.35); }
}
function press(petal) {
  if (visit.phase !== 'look' || visit.paused) return; petal ??= DEWY.find(i => waiting(dew, i)) ?? DEWY[0];
  if (!waiting(dew, petal)) { touch(dew, petal); const near = nearest(dew, petal); if (near >= 0 && !busy(dew)) petal = near; }   // the touch travels through the flower to the nearest drop
  if (touch(dew, petal)) send('touch'); wake();
  if (visit.reduced || still) for (let i = 0; i < 500 && busy(dew); i++) { landed(flow(dew, 1 / 60)); if (!busy(dew)) { for (let k = 0; k < 45; k++) { landed(flow(dew, 1 / 60)); scene?.water.advance(1 / 60); } if (scene && !still) draw(0); } }
}
$('primary').addEventListener('click', () => { if (visit.phase === 'look' && !visit.rings) return press(); send({ arrive: 'enter', approach: 'skip', look: 'follow', follow: 'skip' }[visit.phase]); });
$('second').addEventListener('click', () => press()); $('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', async () => { await sound.toggle(); present(); });
function leave() { const home = params.get('from'); if (home && /^\/(?![\/\\])/.test(home)) location.assign(home); else send('back'); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'), list = Array.isArray(all) ? all : []; if (!list.some(v => v.place === mine.place && v.date === mine.date && v.activity === mine.activity)) localStorage.setItem(SAVE, JSON.stringify([...list, mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'), url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
place.addEventListener('pointerdown', e => {
  if (isMoving(visit)) return send('skip'); if (visit.paused) return; if (still) return press();
  if (visit.phase === 'look') { const petal = scene?.petalAt(...ndc(e), dew); if (petal != null) return press(petal); }
  const p = scene?.waterAt(...ndc(e)); if (p) { scene.water.touch(p.x, p.z, .7, .11); scene.lotus.nudge(p.x, p.z, .7); sound.drop(.6); }
});
place.addEventListener('pointermove', e => { if (scene && e.pointerType === 'mouse' && visit.phase === 'look') place.style.cursor = scene.petalAt(...ndc(e), dew) != null ? 'pointer' : ''; });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('cardBox').open) { if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); } });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) { const was = visit.phase; visit = tick(visit, dt); landed(flow(dew, dt)); if (visit.phase !== was) present(); }
const draw = dt => scene.render(poseFor(visit, innerWidth / innerHeight), dt, { dew, day: visit.day });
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
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step(visit, 'skip'); visit = { ...visit, reduced: true }; present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const [{ createScene }, vista] = await Promise.all([import('./engine/scene.mjs'), fetch(new URL('../assets/dawn.webp', import.meta.url)).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none' }))]);
  scene = await createScene(lake, { vista, pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__lake = { get visit() { return visit; }, set visit(v) { visit = { ...visit, ...v }; present(); }, get dew() { return dew; }, get scene() { return scene; }, get governor() { return governor; }, send, press, draw,
  run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) { live(dt); scene.water.advance(dt); } if (show) draw(dt); } };
