// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake } from './visit.mjs';
import { createAct, advance, stroke } from './act.mjs';
import { poseFor } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. How they breathed was never written down.
const begin = reduced => createVisit({ reduced, been: album().some(v => v?.activity === 'breath') });
let answered = -1e4, pressed = null, visit = begin(calm.matches), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', approach: 'skip', play: 'breathe', rest: 'board', board: 'skip' })[visit.phase], held = () => visit.phase === 'play';
const breathing = () => visit.phase === 'play' && !visit.own && visit.way !== 'none';
const guide = () => visit.tide >= .80 ? 'near' : visit.own && visit.tide < .5 ? 'alone' : visit.tide >= .30 ? 'rising' : 'ready';
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t('map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').querySelector('span').textContent = button ? t(button === 'breathe' ? visit.reduced ? 'breatheCalm' : breathing() ? 'letgo' : button : button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').classList.toggle('hold', held()); $('primary').querySelector('svg').style.display = ['enter', 'board'].includes(button) ? '' : 'none'; $('second').hidden = true;
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', play: t(guide()), rest: t('rest'), board: t('wish'), shore: '' }[phase]);
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${{ arrive: 'arrive', approach: 'arrive', play: visit.tide > .4 ? 'gather' : 'play', rest: 'rest', board: 'rest', shore: 'shore' }[phase]}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (before.phase === 'play' && visit.phase === 'rest') answered = performance.now();
  if (moved && visit.phase === 'arrive') { visit = begin(visit.reduced); act = createAct(visit); moment = null; kept = false; scene?.still(); }
  if (event === 'pause') pressed = null; if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (visit.reduced) settle(event === 'in'); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) { if (event === 'skip') hurry(); cut(); }
  present(); wake(); if (moved && visit.phase === 'shore' && (document.activeElement === document.body || document.activeElement === $('primary'))) $('map').focus({ preventScroll: true });
}
// Without motion, or in still pictures, everything simply arrives at its end.
// A breath is then one picture: the wave just home, and shining. In the open sea it is the whale, just up for air.
function settle(breath) { if (still || !scene) return; const run = (sec, as) => { for (let i = 0; i < sec * 24; i++) { advance(act, { ...visit, ...as }, 1 / 24); scene.sim(1 / 24, act); } }; if (visit.phase === 'shore') visit = { ...visit, t: 14.1 }; run(3, { way: 'none', air: 0 }); if (breath) { run(2.4, { way: 'in', air: 1 }); run(visit.phase === 'shore' ? 1.6 : 2.7, { way: 'out', air: .5 }); } }
function hurry() { if (scene && !still) for (let i = 0; i < 40; i++) { advance(act, visit, 1 / 24); scene.sim(1 / 24, act); } }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([1.5, 1, .6]); }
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
const lake = $('lake'), place = $('scene'), button = $('primary'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }, seated = () => ['play', 'rest', 'shore'].includes(visit.phase);
// Press and the air comes in; let go and it flows out. The whole picture, the button and the space bar all do the same.
const press = by => { if (pressed || visit.paused || !seated()) return; pressed = by; send('in'); }, release = by => { if (pressed !== by) return; pressed = null; send('out'); };
place.addEventListener('pointerdown', e => { if (e.button > 0) return; if (isMoving(visit)) return send('skip'); touch(e); press(e.pointerId); try { place.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
button.addEventListener('pointerdown', e => { if (e.button > 0 || !held()) return; press(e.pointerId); });
for (const name of ['pointerup', 'pointercancel']) addEventListener(name, e => release(e.pointerId)); addEventListener('blur', () => release(pressed)); for (const el of [place, button]) el.addEventListener('contextmenu', e => { if (seated()) e.preventDefault(); });
// A click without a finger or a key comes from a helper such as a screen reader: that is one whole breath.
button.addEventListener('click', e => { if (!held()) { if (performance.now() - answered > 500) send(FIRST()); return; } if (e.detail === 0 && !pressed) { send('in'); send('out'); } });
// A hand that moves over the water leaves light in it.
let trail = null; function touch(e) { if (!scene || still || visit.paused || visit.reduced || !seated()) return; const n = ndc(e), at = scene.water(...n); if (!at) return; const far = trail ? Math.hypot(n[0] - trail[0], n[1] - trail[1]) : 1; trail = n; if (far > .002) stroke(act, at[0], at[1], Math.min(1, .35 + far * 14)); wake(); }
// a mouse that comes back without its button pressed was let go somewhere else
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) release(e.pointerId); }); place.addEventListener('pointermove', touch); place.addEventListener('pointerleave', () => { trail = null; });
const loose = e => !e.target.closest?.('button, a, select, input, dialog'), key = e => (e.key === ' ' || e.key === 'Enter') && (e.target === button && held() || e.key === ' ' && loose(e) && seated());
addEventListener('keydown', e => { if ($('cardBox').open) return; if (e.key === 'Escape') { if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); return; } if (e.repeat && e.target === button) e.preventDefault(); if (key(e)) { e.preventDefault(); if (!e.repeat) press('key'); } });
addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && pressed === 'key') { e.preventDefault(); release('key'); } });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
let told = '';
function live(dt) { const was = visit; visit = tick(visit, dt); advance(act, visit, dt); if (was.phase === 'play' && visit.phase === 'rest') answered = performance.now(); sound.follow({ air: visit.air, way: visit.way, front: act.front, push: act.push, tide: act.tide, open: act.open, blow: act.whale.on ? act.whale.blow : -1 }); button.style.setProperty('--air', held() ? visit.air.toFixed(3) : 0); const say_ = visit.phase === 'play' ? guide() + breathing() : ''; if (visit.phase !== was.phase || say_ !== told) { told = say_; present(); if (visit.phase === 'shore' && was.phase !== 'shore' && [document.body, button].includes(document.activeElement)) $('map').focus({ preventScroll: true }); } }
const draw = (dt, sea = true) => scene.render(poseFor(visit, innerWidth / innerHeight), dt, act, sea);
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
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step(visit, 'skip'); visit = { ...visit, reduced: true, way: 'none', air: 0, own: false }; present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('./engine/scene.mjs');
  scene = await createScene(lake, { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, press, release, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) { live(dt); scene.sim(dt, act); } if (show) draw(seconds, false); } };
