// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake } from './visit.mjs';
import { createAct, advance, puff } from './act.mjs';
import { poseFor } from './camera.mjs';
import { INCENSE, LIP } from './place.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// The incense of the last visit, if there was one. A record that makes no sense is left alone and ignored.
const begin = reduced => { const last = album().filter(v => v?.activity === 'incense' && INCENSE[v.incense]).at(-1); return createVisit({ reduced, been: !!last, ...(last ? { incense: last.incense } : {}) }); };
let visit = begin(calm.matches), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', approach: 'skip', choose: 'take', kindle: 'skip', play: 'breathe', rest: 'rise', rise: 'skip' })[visit.phase];
const SECOND = () => ({ rest: 'breathe' })[visit.phase];
const guide = () => visit.stir > 0 ? 'stirred' : visit.owed > 0 ? 'heard' : visit.sea < .22 ? 'ready' : visit.sea < .62 ? 'pace' : 'quiet';
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t('map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip', more = SECOND();
  $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'rise'].includes(button) ? '' : 'none';
  $('second').hidden = !more; $('second').textContent = more ? t(more) : '';
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', choose: t('choose'), kindle: t('kindle'), play: t(guide()), rest: t('rest'), rise: t('wish'), shore: '' }[phase]);
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${{ arrive: 'arrive', approach: 'arrive', choose: 'choose', kindle: 'play', play: visit.sea > .4 ? 'gather' : 'play', rest: 'rest', rise: 'rest', shore: 'shore' }[phase]}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event, detail) {
  const before = visit; visit = step(visit, event, detail); if (visit === before) return; const moved = before.phase !== visit.phase;
  if (moved && visit.phase === 'arrive') { visit = begin(visit.reduced); act = createAct(visit); moment = null; kept = false; scene?.still(); }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (event === 'breathe') sound.breathe(); if (visit.reduced) settle(event === 'breathe', moved); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) { if (event === 'skip') hurry(); cut(); }
  present(); wake(); if (moved && visit.phase === 'shore' && (document.activeElement === document.body || document.activeElement === $('primary'))) $('map').focus({ preventScroll: true });
}
// Without motion, or in still pictures, everything simply arrives at its end.
// A breath is then one picture: the ember bright, the smoke thick between the peaks.
function settle(breath, moved) { if (still || !scene) return; act.seen = visit.breaths; for (const p of act.puffs) p.age = 99; const run = n => { for (let i = 0; i < n; i++) { move(1 / 24); scene.sim(1 / 24, act); } }; if (moved || !breath) run(visit.phase === 'play' ? 250 : 60); if (breath) { act.ember = 1.2; act.swell = 1; run(26); } }
function hurry() { if (scene && !still) for (let i = 0; i < (visit.phase === 'play' ? 130 : 40); i++) { move(1 / 24); scene.sim(1 / 24, act); } }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([1.6, 8, 2]); }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('primary').addEventListener('click', () => { const b = FIRST(); send(b); });
$('second').addEventListener('click', () => send(SECOND())); $('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
function leave() { const home = params.get('from'); if (home && /^\/(?![\/\\])/.test(home)) location.assign(home); else send('back'); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(visit.incense); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (scene && !still) capture(); const url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }, seated = () => visit.phase === 'play' || visit.phase === 'rest';
// A moving hand moves the air: every little stretch of its way becomes one ring of wind. A touch that stays in place is a breath.
let hand = null, way = 0, touched = false;
place.addEventListener('pointerdown', e => {
  touched = false;   if (e.button > 0) return; if (isMoving(visit)) return send('skip'); if (visit.paused) return; if (seated()) { touched = true; hand = null; way = 0; return; } if (visit.phase !== 'choose') return;
  if (still) return send('take'); if (!scene) return; const i = scene.dishAt(...ndc(e)); if (i >= 0) send('take', i);
});
place.addEventListener('pointerup', e => { if (touched && seated() && !visit.paused && way < .02) send('breathe'); touched = false; hand = null; way = 0; });
place.addEventListener('pointermove', e => {
  if (!scene || still || visit.paused) return; if (visit.phase === 'choose' && e.pointerType === 'mouse') { const i = scene.dishAt(...ndc(e)); if (i >= 0) send('look', i); place.style.cursor = i >= 0 ? 'pointer' : ''; return; } place.style.cursor = '';
  if (!seated() || visit.reduced) return; const n = ndc(e), at = scene.air(...n), now = performance.now(); if (!hand) { hand = { n, at, now }; return; } way += Math.hypot(n[0] - hand.n[0], n[1] - hand.n[1]) * .1; const dt = (now - hand.now) / 1000; if (dt < .05) return;
  if (dt < .4) { const v = at.map((c, i) => (c - hand.at[i]) / dt); if (Math.hypot(...v) > .5) stir(at.map((c, i) => (c + hand.at[i]) / 2), v.map(c => c * .42)); } hand = { n, at, now };
});
function stir(at, v) { puff(act, at, v); const fresh = visit.stir <= 0; visit = step(visit, 'stir'); if (fresh) present(); wake(); }
const loose = e => !e.target.closest?.('button, a, select, input, dialog');
addEventListener('keydown', e => {
  if ($('cardBox').open) return; if (e.key === 'Escape') { if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); return; }
  if (e.key === ' ' && loose(e) && seated()) { e.preventDefault(); if (!e.repeat) send('breathe'); return; }
  const go = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!go || e.target.tagName === 'SELECT') return;
  if (visit.phase === 'choose') { e.preventDefault(); send('look', visit.incense + go); } else if (seated() && scene && !still && !visit.reduced && !visit.paused) { e.preventDefault(); stir([-.9 * go, LIP + 2.4, 0], [1.5 * go, .2, 0]); }
});

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
let told = '';
function move(dt) { act.chosen = visit.incense; advance(act, visit, dt); }
function live(dt) { const was = visit; visit = tick(visit, dt); move(dt); if (was.phase === 'kindle') { if (was.t < 2.9 && visit.t >= 2.9) sound.light(); if (was.t < 7.75 && visit.t >= 7.75) sound.lid(); } sound.follow(act); const say_ = visit.phase === 'play' ? guide() : ''; if (visit.phase !== was.phase || say_ !== told) { told = say_; present(); } }
const draw = (dt, air = true) => scene.render(poseFor(visit, innerWidth / innerHeight, act), dt, act, air);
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
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step(visit, 'skip'); visit = { ...visit, reduced: true, stir: 0, owed: 0, incense: 0 }; present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const [{ createScene }, { unpack }, ...files] = await Promise.all([import('./engine/scene.mjs'), import('./engine/censer.mjs'), ...['lid', 'stem', 'hill'].map(n => fetch(new URL(`../assets/${n}.bin`, import.meta.url)))]);
  scene = await createScene(lake, { carving: await Promise.all(files.map(f => unpack(f.body))), pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, stir, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) { live(dt); scene.sim(dt, act); } if (show) draw(seconds, false); } };
