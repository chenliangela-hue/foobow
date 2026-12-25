// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, full, keepsake } from './visit.mjs';
import { createAct, advance } from './act.mjs';
import { poseFor, tallness } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. How many lanterns they sent was never written down.
const begin = reduced => createVisit({ reduced, been: album().some(v => v?.activity === 'lantern') });
let answered = -1e4, hand = null, visit = begin(calm.matches), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', approach: 'skip', play: visit.alone || visit.hand || full(visit) ? 'letgo' : 'light', rise: 'skip', rest: 'up', drift: 'skip' })[visit.phase];
const guide = () => full(visit) ? visit.hand ? 'fullHand' : 'full' : visit.hand || visit.alone ? visit.warm > .55 ? 'lighter' : 'first' : visit.warm > 0 ? 'early' : 'ready';
const heard = () => visit.phase === 'rise' && visit.t > 6.5;      // the far shore has begun to answer
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t('map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').setAttribute('aria-disabled', phase === 'play' && button === 'letgo' && !full(visit)); $('primary').querySelector('svg').style.display = ['enter', 'up'].includes(button) ? '' : 'none'; $('second').hidden = phase !== 'rest'; $('second').textContent = t('more');
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', play: t(guide()), rise: heard() ? t('answer') : '', rest: t('rest'), drift: t('wish'), shore: '' }[phase]);
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${{ arrive: 'arrive', approach: 'arrive', play: full(visit) ? 'full' : 'play', rise: 'rest', rest: 'rest', drift: 'shore', shore: 'shore' }[phase]}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (before.phase === 'play' && moved) answered = performance.now();
  if (moved && visit.phase === 'arrive') { visit = begin(visit.reduced); act = createAct(visit); moment = null; kept = false; scene?.still(); }
  if (event === 'pause') { drop(null); } if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (visit.reduced) settle(); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) { if (event === 'skip') hurry(); cut(); }
  present(); wake(); if (moved && visit.phase === 'shore' && (document.activeElement === document.body || document.activeElement === $('primary'))) $('map').focus({ preventScroll: true });
}
// Without motion, everything simply arrives at its end.
function settle() { if (visit.phase === 'shore') visit = { ...visit, t: 14 }; hurry(); }
function hurry() { if (scene && !still) { act.tall = tallness(innerWidth / innerHeight); for (let i = 0; i < 60; i++) advance(act, visit, 1 / 24); scene.still(); } }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([act.at[0], act.at[1] + .5, act.at[2]]); }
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
const lake = $('lake'), place = $('scene'), button = $('primary'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }, near = () => scene && !still && !visit.paused && visit.phase === 'play';
// Holding the paper warms it; an opened hand lets a full lantern go. A finger may begin a little beside it.
place.addEventListener('pointerdown', e => { if (e.button > 0 || !e.isPrimary) return; if (isMoving(visit)) { if (e.timeStamp - answered > 700) send('skip'); return; } if (!near() || hand || !scene.lantern(...ndc(e), act, e.pointerType === 'mouse' ? .02 : .10).on) return; hand = { id: e.pointerId }; send('hold'); place.classList.add('has'); try { place.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
place.addEventListener('pointermove', e => { if (!hand && e.pointerType === 'mouse') place.classList.toggle('may', !!near() && scene.lantern(...ndc(e), act, .02).on); });
// Only a hand that opens lets it go. A hand that is called away leaves it where it is.
function drop(e) { if (!hand || e && hand.id !== e.pointerId) return; hand = null; place.classList.remove('has', 'may'); if (visit.hand) send(e?.type === 'pointerup' ? 'open' : 'drop'); }
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', () => drop(null)); place.addEventListener('contextmenu', e => { if (near()) e.preventDefault(); });
// What a finger pressed before the choice had changed is not an answer to the new one, however late the page hears of it.
button.addEventListener('click', e => { if (e.timeStamp - answered > 700) send(FIRST()); }); $('second').addEventListener('click', e => { if (e.timeStamp - answered > 700) send('more'); });
addEventListener('keydown', e => { if ($('cardBox').open) return; if (e.key === 'Escape') { if (hand) return drop(null); if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); } });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) {
  const was = visit, before = guide() + heard(); act.tall = tallness(innerWidth / innerHeight); visit = tick(visit, dt); advance(act, visit, dt); sound.follow({ events: act.events, heat: act.glow ?? 0, near: act.free ? Math.exp(-act.sky * .25) : 1, wind: act.wind, many: Math.min(1, act.sky / 40), pan: scene ? scene.across(act.at) * 2 - 1 : 0 });
  if (visit.phase !== was.phase) { if (!near()) drop(null); present(); if (visit.phase === 'shore' && [document.body, button].includes(document.activeElement)) $('map').focus({ preventScroll: true }); } else if (guide() + heard() !== before) present();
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
