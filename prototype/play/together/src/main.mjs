// Puts the pieces together: rules (visit), people (presence), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake } from './visit.mjs';
import { createAct, advance, greet } from './act.mjs';
import { bucket, createLake } from './presence.mjs';
import { poseFor } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
// The others are real people or nobody (see presence.mjs). While the number is not known, only the visitor's own lamp is shown.
const people = createLake({ changed: () => { if (visit.reduced) move(1e-6); present(); wake(); } }), others = () => people.count() ?? 0, begin = () => createAct(visit, { others: others(), wall: Date.now() / 1000, narrow: innerWidth < innerHeight });
let answered = -1e4, hand = null, visit = createVisit({ reduced: calm.matches }), act = begin(), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), kept = false, greeted = -1e4;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => visit.paused ? 'resume' : isMoving(visit) ? 'skip' : { arrive: 'enter', hold: 'light', lit: 'set', together: 'greet' }[visit.phase] ?? null;
const SECOND = () => visit.paused ? null : visit.phase === 'arrive' ? 'hush' : visit.phase === 'together' ? visit.view === 'high' ? 'sit' : 'rise' : null;
const LINES = { approach: 'hold', hold: 'hold', kindling: 'hold', lit: 'lit', sailing: 'sailing', fading: 'fading' };
const greeting = () => act.now - greeted < 9, number = () => people.count() === null ? NaN : people.count() + 1, among = () => visit.phase === 'together' ? greeting() ? number() > 1 ? 'greeted' : 'alone' : bucket(number()) : null;
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('invite').textContent = t('invite'); $('back').querySelector('span').textContent = t('home');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').hidden = !button; $('primary').querySelector('span').textContent = button ? t(button === 'greet' && !(number() > 1) ? 'touch' : button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = quiet || paused || button === 'greet' ? 'none' : '';
  const second = SECOND(); $('second').hidden = !second; $('second').textContent = second ? t(second) : ''; $('third').hidden = paused || phase !== 'together'; $('third').textContent = t('leave');
  const line = phase === 'sailing' && !(number() > 1) ? 'drifting' : LINES[phase]; say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : phase === 'together' ? t(among()) : line ? t(line) : ''); $('hint').textContent = phase === 'together' && !paused && !visit.reduced ? t('breath') : '';
  $('farewell').hidden = phase !== 'shore'; $('goneNote').textContent = t(number() > 1 ? 'goneNote' : number() === 1 ? 'goneAlone' : 'goneUnknown'); $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept;
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); const src = `assets/still-${{ hold: 'hold', lit: 'lit', together: visit.view === 'low' ? 'low' : 'together', shore: 'shore' }[phase] ?? 'arrive'}.webp`; if ($('still').getAttribute('src') !== src) $('still').src = src; }
}
// Whoever moves through the visit with a keyboard or a screen reader is taken along.
function lead() { const a = document.activeElement; if (a !== document.body && !a?.closest?.('#guide, #farewell')) return; (visit.phase === 'shore' ? $('home') : $('primary')).focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the visit
const move = dt => advance(act, visit, dt, { others: others(), still: visit.reduced });
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (moved) { answered = performance.now(); drop(null); act.side = 0; }
  if (event === 'leave' || event === 'back') people.leave(); if (event === 'set') people.join(); if (event === 'again' || event === 'back') { people.again(); act = begin(); kept = false; greeted = -1e4; }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused); if (event === 'pause') drop(null);
  if (visit.reduced) move(1e-6); if (visit.reduced || moved && ['skip', 'again', 'back'].includes(event)) cut();
  present(); wake(); if (moved) lead();
}
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
// A greeting is only a ring on this visitor's own water. Nothing is sent anywhere.
function hello(x, z) { if (visit.phase !== 'together' || visit.paused) return; greeted = act.now; greet(act, x, z); if (visit.reduced) { act.rings = []; } present(); wake(); }
const away = () => { const home = params.get('from'); location.assign(home && /^\/(?![\/\\])/.test(home) ? home : `../../app/?view=community&page=together&lang=${locale}`); };
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); present(); }); $('back').addEventListener('click', away); $('home').addEventListener('click', away); $('again').addEventListener('click', () => send('again')); $('third').addEventListener('click', e => { if (!early(e)) send('leave'); });
$('keep').addEventListener('click', () => { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keep').textContent = t('keptNot'); } });
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const place = $('scene'), early = e => e.timeStamp - answered < 700, EVENT = { hold: 'light', lit: 'set' };
place.addEventListener('pointerdown', e => {
  if (e.button > 0 || !e.isPrimary || visit.paused || early(e)) return; if (isMoving(visit)) { send('skip'); return; } if (!EVENT[visit.phase] && visit.phase !== 'together') return;
  hand = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, side: act.side }; try { place.setPointerCapture(e.pointerId); } catch { /* already gone */ } place.classList.add('has');
});
// Upwards coaxes the petals open and then pushes the lamp away from the shore. On the lake a touch makes a ring, and a pull turns the head.
place.addEventListener('pointermove', e => {
  if (hand?.id !== e.pointerId) return; const dx = e.clientX - hand.x, dy = e.clientY - hand.y; hand.far = Math.max(hand.far, Math.hypot(dx, dy));
  if (visit.phase === 'together') { if (hand.far > 8) act.side = Math.max(-1, Math.min(1, hand.side + dx / (innerWidth * .6))); return; } act.pull = Math.max(0, Math.min(1, -dy / (Math.min(innerHeight, 900) * .26))); if (act.pull >= 1) { const event = EVENT[visit.phase]; drop(null); send(event); }
});
function drop(e) {
  if (!hand || e && hand.id !== e.pointerId) return; const h = hand, pull = act.pull, up = e?.type === 'pointerup'; hand = null; act.pull = 0; place.classList.remove('has'); if (!up) return; const event = EVENT[visit.phase];
  if (event) { if (pull > .55 || h.far < 8) send(event); } else if (visit.phase === 'together' && h.far < 8 && scene) { const p = scene.onWater(h.x / innerWidth * 2 - 1, 1 - h.y / innerHeight * 2); if (p && Math.hypot(p[0], p[1] + 22) < 60) hello(p[0], p[1]); }
}
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', () => drop(null)); place.addEventListener('contextmenu', e => { if (visit.phase !== 'arrive') e.preventDefault(); });
const press = k => { if (k === 'greet') hello(); else if (k) { if (k === 'enter' && !sound.on) sound.toggle(); send(k === 'hush' ? 'enter' : k); } };
$('primary').addEventListener('click', e => { if (!early(e)) press(FIRST()); }); $('second').addEventListener('click', e => { if (!early(e)) press(SECOND()); });
addEventListener('keydown', e => { if (e.target.closest?.('select, input')) return; if (visit.phase === 'together' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); act.side = Math.max(-1, Math.min(1, act.side + (e.key === 'ArrowLeft' ? .34 : -.34))); if (visit.reduced) { act.gaze = act.side; wake(); } return; } if (e.key !== 'Escape') return; if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0, heard = null;
function live(dt) {
  const was = visit, said = among(); visit = tick(visit, dt); move(dt); sound.follow({ events: act.events, breath: act.breath, dawn: act.dawn, many: Math.min(1, act.shown / 120), near: visit.phase === 'together' ? act.low : ['arrive', 'approach'].includes(visit.phase) ? .7 : 1, warm: act.own.heat > .1 ? 1 : .25 });
  if (visit.phase !== was.phase) { present(); lead(); } else if (said !== among() || heard !== said) { heard = among(); present(); }
}
const draw = dt => scene.render(poseFor(visit, innerWidth / innerHeight, act), dt, act);
function loop(now) {
  frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now;
  if (visit.paused || params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) fit();
  if (visit.reduced) { move(1e-6); draw(0); } else { live(dt); draw(dt); wake(); }
}
const wake = () => { if (!frame && scene && !still) frame = requestAnimationFrame(loop); };
const fit = () => { if (scene && !still) { scene.resize(innerWidth, innerHeight); if (visit.paused || visit.reduced) draw(0); } };
addEventListener('resize', () => { fit(); wake(); });
document.addEventListener('visibilitychange', () => { last = 0; sound.hold(document.hidden || visit.paused); wake(); });
addEventListener('pageshow', e => { if (e.persisted) { last = 0; people.again(); if (OUT.includes(visit.phase)) people.join(); wake(); } });
// Out of sight nothing is said, and after about a minute the lamp is no longer counted. Closing the page puts it out at once.
const OUT = ['sailing', 'together'], ask = () => { if (!document.hidden) people.tick(); }; setInterval(ask, 1000); ask(); addEventListener('pagehide', () => people.leave());
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; if (visit.reduced && isMoving(visit)) visit = step(visit, 'skip'); move(1e-6); present(); wake(); });
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step({ ...visit, paused: false }, 'skip'); visit = { ...visit, reduced: true }; present(); }
move(1e-6); present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('./engine/scene.mjs');
  scene = await createScene($('lake'), { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still. The people on the lake stay real ones here too.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, get people() { return people; }, send, draw, hello, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(seconds % .1); } };
