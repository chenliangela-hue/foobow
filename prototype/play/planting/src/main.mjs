// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake, ENOUGH } from './visit.mjs';
import { createAct, advance, stir } from './act.mjs';
import { poseFor } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// The maple planted last, if there is one. A record that makes no sense is left alone and ignored.
const planted = () => album().filter(v => v?.activity === 'plant-maple' && Array.isArray(v.spot) && v.spot.length === 2 && v.spot.every(Number.isFinite) && /^\d{4}-\d\d-\d\d$/.test(v.date)).at(-1) || null;
let visit = createVisit({ reduced: calm.matches, home: planted() }), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = !!visit.home;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: visit.home ? 'enterHome' : 'enter', approach: 'skip', choose: 'plant', plant: 'skip', settle: 'press', water: visit.pouring ? 'stop' : 'pour', rest: 'years', years: 'skip' })[visit.phase];
const SECOND = () => ({ water: visit.home && !visit.pouring ? 'years' : null, rest: visit.pouring ? 'stop' : 'more' })[visit.phase];
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.home ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t('map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip', more = SECOND();
  $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'enterHome', 'years'].includes(button) ? '' : 'none';
  $('second').hidden = !more; $('second').textContent = more ? t(more) : '';
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', choose: t('choose'), plant: t('planting'), settle: t('settle'), water: t(visit.home && !visit.wet ? 'waterHome' : 'water'), rest: t('rest'), years: t('wish'), shore: '' }[phase]);
  $('presses').hidden = phase !== 'settle'; [...$('presses').children].forEach((d, i) => d.classList.toggle('done', i < visit.pressed));
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(visit.home ? 'keptHome' : kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${{ arrive: 'arrive', approach: 'arrive', choose: 'choose', plant: 'choose', settle: 'settle', water: 'settle', rest: 'rest', years: 'rest', shore: 'shore' }[phase]}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event, detail) {
  const before = visit; visit = step(visit, event, detail); if (visit === before) return; const moved = before.phase !== visit.phase;
  if (event === 'press') { sound.pat(); act.dip.forEach((d, i) => { d.v += .5 + .25 * (i % 3); }); }
  if (event === 'years' && scene && !still) capture();
  if (moved && visit.phase === 'arrive') { const home = kept ? planted() : null; visit = createVisit({ reduced: visit.reduced, home }); act = createAct(visit); moment = null; kept = !!home; }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  sound.pour(visit.pouring); if (!visit.pouring) act.aim = null;
  if (visit.reduced) settle(); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) { if (event === 'skip') hurry(); cut(); }
  present(); wake(); if (moved && visit.phase === 'shore' && (document.activeElement === document.body || document.activeElement === $('primary'))) $('map').focus({ preventScroll: true });
}
// Without motion, or in still pictures, everything simply arrives at its end.
function settle() { for (let i = 0; i < (visit.pouring ? 1500 : 240); i++) { advance(act, visit, 1 / 60); if (visit.pouring && act.wet >= ENOUGH + .04) { visit = step(step(visit, 'wet', act.wet), 'stop'); sound.pour(false); } } }
function hurry() { for (let i = 0; i < 90; i++) advance(act, visit, 1 / 60); }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([act.seat[0], act.seat[1] + .3, act.seat[2]]); }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
const pour = on => send(on ? 'pour' : 'stop');
$('primary').addEventListener('click', () => { const b = FIRST(); act.aim = null; ({ enter: () => send('enter'), enterHome: () => send('enter'), skip: () => send('skip'), plant: () => send('plant'), press: () => send('press'), pour: () => pour(true), stop: () => pour(false), years: () => send('years') })[b]?.(); });
$('second').addEventListener('click', () => { const b = SECOND(); act.aim = null; b === 'years' ? send('years') : pour(b === 'more'); }); $('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); sound.pour(visit.pouring); present(); });
function leave() { const home = params.get('from'); if (home && /^\/(?![\/\\])/.test(home)) location.assign(home); else send('back'); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(visit.spot); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (!moment && scene && !still) capture(); const url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
const REACH = .36; let held = false;
const near = p => { const x = p.x - visit.spot.x, z = p.z - visit.spot.z, d = Math.hypot(x, z), k = Math.min(1, REACH / (d || 1)); return { x: x * k, z: Math.max(-.20, z * k) }; };
place.addEventListener('pointerdown', e => {
  if (isMoving(visit)) return send('skip'); if (visit.paused) return;
  if (still) { const next = { choose: 'plant', settle: 'press', water: 'pour' }[visit.phase]; if (next) send(next); return; }
  if (!scene) return; const at = ndc(e), leaf = visit.phase === 'choose' || visit.pouring ? -1 : scene.leafAt(...at, act.seat); if (leaf >= 0) { stir(act, leaf); sound.leaf(); wake(); return; }
  const p = scene.groundAt(...at); if (!p) return;
  if (visit.phase === 'choose') { send('spot', p); if (e.pointerType === 'mouse') send('plant'); else held = true; }
  else if (visit.phase === 'settle') { if (Math.hypot(p.x - visit.spot.x, p.z - visit.spot.z) < .6) send('press'); }
  else if (visit.phase === 'water' || visit.phase === 'rest') { if (visit.reduced) return pour(true); held = true; act.aim = near(p); place.setPointerCapture(e.pointerId); pour(true); }
});
place.addEventListener('pointermove', e => {
  if (!scene || still || visit.paused) return; const at = ndc(e), p = scene.groundAt(...at);
  if (visit.phase === 'choose' && p && (held || e.pointerType === 'mouse')) send('spot', p);
  if (held && visit.pouring && p) act.aim = near(p);
  if (e.pointerType === 'mouse') place.style.cursor = { choose: 'pointer', settle: 'pointer', water: 'grab', rest: 'grab' }[visit.phase] || '';
});
const letGo = () => { if (!held) return; held = false; if (visit.pouring) pour(false); }; place.addEventListener('pointerup', letGo); place.addEventListener('pointercancel', letGo);
addEventListener('keydown', e => {
  if ($('cardBox').open) return; if (e.key === 'Escape') { if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); return; }
  const go = { ArrowLeft: [-.07, 0], ArrowRight: [.07, 0], ArrowUp: [0, -.07], ArrowDown: [0, .07] }[e.key]; if (go && visit.phase === 'choose' && e.target.tagName !== 'SELECT') { e.preventDefault(); send('spot', { x: visit.spot.x + go[0], z: visit.spot.z + go[1] }); }
});

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) { const was = visit; visit = tick(visit, dt); advance(act, visit, dt); if (visit.pouring) { visit = step(visit, 'wet', act.wet); if (visit.phase === 'rest' && was.phase === 'water' && !held) visit = step(visit, 'stop'); if (!visit.pouring) sound.pour(false); } if (visit.phase !== was.phase || visit.pouring !== was.pouring) present(); }
const draw = dt => { act.narrow = innerWidth < innerHeight; scene.render(poseFor(visit, innerWidth / innerHeight), dt, act, visit.day); };
function loop(now) {
  frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now;
  if (visit.paused || params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) fit(); sound.tick();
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
  const [{ createScene }, vista] = await Promise.all([import('./engine/scene.mjs'), fetch(new URL('../assets/vista.webp', import.meta.url)).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none' }))]);
  scene = await createScene(lake, { vista, pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__hill = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, stir: i => stir(act, i), run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(dt); } };
