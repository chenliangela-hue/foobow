// Puts the pieces together: rules (visit), doors and deeds (doors), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, allLit, nextDoor, keepsake } from './visit.mjs';
import { ROOMS, doorOf, deedAddress, homeOf } from './doors.mjs';
import { createAct, advance, stir } from './act.mjs';
import { poseFor } from './camera.mjs';
import { doorway, middle } from './place.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. Which doors they lit, and which deed they chose, was never written down.
const begin = (reduced, door) => createVisit({ reduced, been: album().some(v => v?.activity === 'five-lamps'), door });
let answered = -1e4, visit = begin(calm.matches, doorOf(params.get('door')) ?? undefined), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', door: 'light', rest: 'leave' })[visit.phase] ?? (isMoving(visit) ? 'skip' : '');
const awake = () => act.whole > 7;                                          // the neighbours have lit their lamps
const tale = () => visit.door ? 'tale' + visit.door : visit.t < 11 ? 'they' : 'bloom';
const line = () => ({ door: 'touch', bloom: visit.t > (visit.door ? 2 : 4) ? tale() : '', stroll: awake() ? allLit(visit) ? 'all' : 'others' : '', rest: allLit(visit) ? 'all' : 'others', home: 'wish' })[visit.phase] ?? '';
const fromMap = () => !params.get('from') || /view=map/.test(params.get('from'));
const make = (tag, props = {}, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
let shown = '';
function doors() {
  const { phase, door, lit } = visit, now = [phase === 'choose', door, lit, locale].join(); if (now === shown) return; shown = now;
  const room = ROOMS[door]; $('dName').textContent = t('room:' + room.id);
  $('dList').replaceChildren(...room.deeds.map(d => { const a = make('a', { href: deedAddress(d, locale) }, make('span', { textContent: t('deed:' + d) })); a.insertAdjacentHTML('beforeend', ARROW); a.dataset.deed = d; return make('li', {}, a); }));
  const had = $('doors').contains(document.activeElement); $('doors').setAttribute('aria-label', t('doors'));
  $('doors').replaceChildren(...ROOMS.map((r, i) => { const b = make('button', { type: 'button', textContent: t('kind:' + r.id) }); if (lit[i]) b.append(make('span', { className: 'sr', textContent: ` · ${t('lit')}` })); b.classList.toggle('lit', lit[i]); if (i === door) b.setAttribute('aria-current', 'true'); b.addEventListener('click', () => send('door:' + i)); return b; }));
  if (had) $('doors').children[door].focus({ preventScroll: true });
}
// On a phone the row of doors is longer than the screen: the one you stand at stays in sight.
function reach() { const row = $('doors'), here = row.children[visit.door]; row.scrollLeft = here.offsetLeft - (row.clientWidth - here.offsetWidth) / 2; }
function present() {
  const { phase, paused } = visit, here = phase === 'door' || phase === 'choose'; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`; doors();
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t('map'); $('home').textContent = t(fromMap() ? 'home' : 'map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').hidden = !button; $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'leave'].includes(button) ? '' : 'none';
  $('second').hidden = phase !== 'door' || nextDoor(visit) === null; $('second').textContent = t('later'); $('doors').hidden = !here || paused; $('door').hidden = phase !== 'choose' || paused; $('later').hidden = nextDoor(visit) === null; if (!$('doors').hidden) reach();
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' && phase !== 'choose' ? t('waking') : line() ? t(line()) : '');
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); const src = `assets/still-${here || phase === 'walk' || phase === 'bloom' ? (visit.lit[visit.door] ? 'lit-' : 'dark-') + visit.door : { arrive: 'arrive', approach: 'arrive', stroll: 'rest', rest: 'rest', home: 'shore', shore: 'shore' }[phase]}.webp`; if ($('still').getAttribute('src') !== src) $('still').src = src; }
}
// Whoever moves through the visit with a keyboard or a screen reader is taken along.
function lead() { const a = document.activeElement; if (a !== document.body && !a?.closest?.('#guide, #door, #doors, #farewell') || a?.getClientRects().length && a !== document.body && a.closest('#doors')) return; ({ choose: $('dName'), shore: $('map') }[visit.phase] ?? $('primary')).focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (moved) answered = performance.now();
  if (event === 'again' || event === 'back') { visit = begin(visit.reduced); act = createAct(visit); moment = null; kept = false; }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (visit.reduced) advance(act, visit, 1e-6); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) cut();
  present(); wake(); if (moved) lead();
}
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([middle(9), 1.5, -9]); }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
function leave() { const home = params.get('from'); location.assign(home && /^\/(?![\/\\])/.test(home) ? home : `../../app/?view=map&place=street&lang=${locale}`); }
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
// Before somebody goes to a deed, this page remembers the door in its own address, so that going back leads there and not to the start.
$('dList').addEventListener('click', e => { if (e.target.closest('a')) try { history.replaceState(history.state, '', homeOf(location.search, visit.door, locale)); } catch { /* a page opened from a file */ } });
$('keep').addEventListener('click', () => { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); } });
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (scene && !still) capture(); const url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
const early = e => e.timeStamp - answered < 700;                            // pressed before the choice had changed: not an answer to the new one
const on = e => { const d = doorway(visit.door); return !scene || still ? true : scene.touches(...ndc(e), d.lamp, d.flower, e.pointerType === 'mouse' ? .16 : .24); };
place.addEventListener('pointerdown', e => { if (e.button > 0 || !e.isPrimary || visit.paused || early(e)) return; if (isMoving(visit)) send('skip'); else if (visit.phase === 'door' && on(e)) send('light'); else if (['choose', 'rest', 'shore'].includes(visit.phase)) stir(act); });
place.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') place.classList.toggle('may', !visit.paused && visit.phase === 'door' && on(e)); });
for (const [id, event] of [['primary', FIRST], ['second', () => 'next'], ['later', () => 'next'], ['whole', () => 'whole']]) $(id).addEventListener('click', e => { if (!early(e)) send(event()); });
addEventListener('keydown', e => { if ($('cardBox').open || e.key !== 'Escape') return; if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) {
  const was = visit, before = line(); visit = tick(visit, dt); advance(act, visit, dt); sound.follow({ events: act.events, lamps: act.lamps, walking: isMoving(visit) && visit.phase !== 'bloom', wind: act.wind, all: act.all, bloom: act.blooms[visit.door], pan: scene ? scene.across(doorway(visit.door).lamp) * 2 - 1 : 0 });
  if (visit.phase !== was.phase) { present(); lead(); } else if (line() !== before) present();
}
const draw = dt => scene.render(poseFor(visit, innerWidth / innerHeight), dt, act);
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
