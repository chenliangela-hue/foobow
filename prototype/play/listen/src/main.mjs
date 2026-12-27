// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, someHeard, allHeard, nextSound, keepsake } from './visit.mjs';
import { SOUNDS } from './place.mjs';
import { createAct, advance, stir, turn, face, found, reached } from './act.mjs';
import { poseFor } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. What they heard was never written down.
const begin = reduced => createVisit({ reduced, been: album().some(v => v?.activity === 'listen-to-water') });
let answered = -1e4, hand = null, visit = begin(calm.matches), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', listen: allHeard(visit) ? 'wait' : 'hear', rest: 'sit' })[visit.phase] ?? (isMoving(visit) ? 'skip' : '');
const line = () => ({ listen: visit.last === null ? 'first' : 'heard' + visit.last, dawn: visit.t > 6.5 ? 'dawn' : '', rest: 'rest', settle: visit.t > 7 ? 'wish' : '' })[visit.phase] ?? '';
const fromMap = () => !params.get('from') || /view=map/.test(params.get('from'));
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; root.classList.toggle('light', ['rest', 'settle', 'shore'].includes(phase) || phase === 'dawn' && visit.t > 7); document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t(fromMap() ? 'map' : 'home'); $('home').textContent = t(fromMap() ? 'map' : 'home');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').hidden = !button; $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'sit', 'wait'].includes(button) ? '' : 'none';
  $('second').hidden = !(phase === 'arrive' || phase === 'listen' && someHeard(visit) && !allHeard(visit)); $('second').textContent = t(phase === 'arrive' ? 'hush' : 'enough');
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : line() ? t(line()) : '');
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); const src = `assets/still-${{ arrive: 'arrive', approach: 'arrive', listen: visit.last === null ? 'arrive' : SOUNDS[visit.last].id, dawn: 'rest', rest: 'rest', settle: 'shore', shore: 'shore' }[phase]}.webp`; if ($('still').getAttribute('src') !== src) $('still').src = src; }
}
// Whoever moves through the visit with a keyboard or a screen reader is taken along.
function lead() { const a = document.activeElement; if (a !== document.body && !a?.closest?.('#guide, #farewell')) return; (visit.phase === 'shore' ? $('map') : $('primary')).focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (moved) answered = performance.now();
  if (event === 'again' || event === 'back') { visit = begin(visit.reduced); act = createAct(visit); moment = null; kept = false; hand = null; }
  if (event === 'pause') drop(null); if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (event === 'skip' && visit.phase === 'rest') while (act.whole < 17) advance(act, visit, .1);         // whatever was still on its way has arrived
  if (event.startsWith('hear')) face(act, visit.last);
  if (visit.reduced) advance(act, visit, 1e-6); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) cut(); else if (visit.reduced) cut();
  present(); wake(); if (moved) lead();
}
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = .5; }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
function leave() { const home = params.get('from'); location.assign(home && /^\/(?![\/\\])/.test(home) ? home : `../../app/?view=map&place=lake&lang=${locale}`); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('keep').addEventListener('click', () => { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (scene && !still) capture(); const url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
const early = e => e.timeStamp - answered < 700;                            // pressed before the choice had changed: not an answer to the new one
const free = () => !visit.paused && ['listen', 'rest'].includes(visit.phase);
place.addEventListener('pointerdown', e => {
  if (e.button > 0 || !e.isPrimary || visit.paused || early(e)) return; if (isMoving(visit)) { if (visit.phase !== 'dawn' || visit.t > 3) send('skip'); return; }
  if (!free() || !scene || still) return; hand = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; try { place.setPointerCapture(e.pointerId); } catch { /* already gone */ } place.classList.add('has');
});
// The picture follows the hand, as a page would: to look left, draw it to the right.
place.addEventListener('pointermove', e => {
  if (hand?.id !== e.pointerId) return; const dx = e.clientX - hand.x, dy = e.clientY - hand.y; hand.x = e.clientX; hand.y = e.clientY; hand.far += Math.abs(dx) + Math.abs(dy); if (hand.far < 6) return;
  const k = (e.pointerType === 'mouse' ? 1.5 : 1.9) / Math.min(900, Math.max(innerWidth, 380)); act.hand = true; turn(act, -dx * k, dy * k * .6); if (visit.reduced) { settleLook(); draw(0); }
});
function drop(e) { if (!hand || e && hand.id !== e.pointerId) return; const tap = e?.type === 'pointerup' && hand.far < 6; hand = null; act.hand = false; place.classList.remove('has'); if (tap) touch(e); }
// a tap: towards a sound that is still hidden, if it is nearest there; otherwise it touches the water
function touch(e) { const [x, y] = ndc(e), at = act.look + Math.atan(x * Math.tan(poseFor(visit, innerWidth / innerHeight, act).fov * Math.PI / 360) * innerWidth / innerHeight); let n = null, best = .42; SOUNDS.forEach((s, i) => { const d = Math.abs(s.at - at); if (visit.phase === 'listen' && !visit.heard[i] && d < best) { best = d; n = i; } }); if (n !== null) { go(n); return; } const p = scene.water(x, y); if (p) stir(act, ...p); }
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', () => drop(null)); place.addEventListener('contextmenu', e => { if (free()) e.preventDefault(); });
// Somebody who presses a button is turned towards the sound, and it opens as soon as they look at it.
function go(n) { if (visit.reduced || still || !scene) send('hear:' + n); else face(act, n); }
function settleLook() { advance(act, visit, 1e-6); const n = reached(act.look); if (n !== null && !visit.heard[n] && visit.phase === 'listen') send('hear:' + n); }
$('primary').addEventListener('click', e => { if (early(e)) return; const event = FIRST(); if (event === 'hear') { const n = act.want !== null && !visit.heard[act.want] ? act.want : nextSound(visit); go(n); return; } if (event === 'enter' && !sound.on) sound.toggle(); send(event); });
$('second').addEventListener('click', e => { if (!early(e)) send(visit.phase === 'arrive' ? 'enter' : 'enough'); });
addEventListener('keydown', e => {
  if ($('cardBox').open) return; const by = { ArrowLeft: -.22, ArrowRight: .22 }[e.key];
  if (by && free() && scene && !still && !e.target.closest?.('select')) { e.preventDefault(); act.hand = false; turn(act, by); if (visit.reduced) { settleLook(); draw(0); } return; }
  if (e.key !== 'Escape') return; if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back');
});

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) {
  const was = visit, before = line(), bright = visit.t > 7; visit = tick(visit, dt); advance(act, visit, dt); sound.follow({ events: act.events, ways: SOUNDS.map(s => s.at), look: act.look, open: act.open, near: act.near, day: act.day, sun: act.sun, wind: act.wind, inside: visit.phase !== 'arrive' });
  const n = hand && act.hand && Math.abs(act.goal - act.look) > .12 ? null : found(act, visit); if (n !== null) { const goal = act.goal, lean = act.lean; send('hear:' + n); if (hand) { act.goal = goal; act.lean = lean; act.want = null; } }
  if (visit.phase !== was.phase) { present(); lead(); } else if (line() !== before || visit.phase === 'dawn' && visit.t > 7 !== bright) present();
}
const draw = dt => scene.render(poseFor(visit, innerWidth / innerHeight, act), dt, act);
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
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(seconds); } };
