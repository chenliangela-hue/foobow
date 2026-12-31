// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, keepsake, MOST } from './visit.mjs';
import { createAct, advance, scatter, startle, gather } from './act.mjs';
import { spotAt, layoutFor } from './place.mjs';
import { poseFor } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. How much they gave was never written down.
const begin = reduced => createVisit({ reduced, been: album().some(v => v?.activity === 'winter-birds') }), seed = params.has('debug') ? 7 : Math.random() * 1e9 | 0;
const newAct = s => Object.defineProperty(createAct(s), 'upright', { get: () => innerWidth <= 640 && innerHeight > innerWidth }); // a phone held upright
let answered = -1e4, visit = begin(calm.matches), act = newAct(seed), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false, shy = 0;
const lean = { x: 0, y: 0, tx: 0, ty: 0 }, sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', feed: visit.handfuls ? 'back' : 'scatter', rest: 'leave' })[visit.phase] ?? (isMoving(visit) ? 'skip' : '');
const line = () => ({ feed: ['first', 'some'][visit.handfuls] ?? (visit.handfuls < MOST ? 'some' : 'plenty'), hush: shy > 0 ? 'shy' : act.birds.filter(b => b.here).length > 2 ? 'many' : act.birds[0].here && act.birds[0].at.branch !== undefined ? 'one' : act.birds[0].here ? '=' : 'quiet', rest: shy > 0 ? 'shy' : 'rest', settle: visit.t > 4 ? 'wish' : '' })[visit.phase] ?? '';
let shown = ''; const words = () => { const k = line(); return k === '=' ? shown : shown = k; };
const fromMap = () => !params.get('from') || /view=map/.test(params.get('from'));
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; root.classList.toggle('light', ['settle', 'shore'].includes(phase)); document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t(fromMap() ? 'map' : 'home'); $('home').textContent = t(fromMap() ? 'map' : 'home');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').hidden = !button; $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'leave'].includes(button) ? '' : 'none';
  $('second').hidden = !(phase === 'feed' && visit.handfuls > 0 && visit.handfuls < MOST); $('second').textContent = t('scatter'); const k = words();
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : k ? t(k) : '');
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); picture({ arrive: 'arrive', approach: 'arrive', feed: visit.handfuls ? 'feed' : 'arrive', hush: 'rest', rest: 'rest', settle: 'shore', shore: 'shore' }[phase]); }
}
function picture(name) { const src = `assets/still-${name}.webp`; if ($('still').getAttribute('src') === src) return; $('still').src = src; $('tallStill').srcset = `assets/still-${name}-tall.webp`; }
// Whoever moves through the visit with a keyboard or a screen reader is taken along.
function lead() { const a = document.activeElement; if (a !== document.body && !a?.closest?.('#guide, #farewell')) return; (visit.phase === 'shore' ? $('map') : $('primary')).focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the visit
function send(event, spot) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (moved) { answered = performance.now(); shy = 0; }
  if (event === 'again' || event === 'home') { visit = begin(visit.reduced); act = newAct(seed + 1); moment = null; kept = false; }
  if (visit.handfuls > before.handfuls && event === 'scatter') scatter(act, before.handfuls, spot);
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (event === 'skip' && visit.phase === 'shore') { advance(act, visit, 1e-6); act.day = 1; act.near = .3; }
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
$('card').addEventListener('click', async () => { const { drawCard } = await import('../../koi-release/src/card.mjs'); if (scene && !still && !moment) capture(); const url = (await drawCard(moment || $('still'), COPY[locale], locale)).toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), inside = e => { const r = place.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const early = e => e.timeStamp - answered < 700;                            // pressed before the choice had changed: not an answer to the new one
// which spot of the table is under the finger: the table is slanted, so its nearness is found in two steps
function under(e) { if (!scene || still) return null; const L = scene.layout, [x, y] = inside(e), cam = poseFor(visit, act, lean); let z = .7, p; for (let i = 0; i < 4; i++) { p = scene.point(x, y, cam, z); const w = Math.max(0, Math.min(1, (p[1] - L.table.far) / (L.table.near - L.table.far))); z = L.table.zFar + (L.table.zNear - L.table.zFar) * w; } return spotAt(L, p[0], p[1]); }
place.addEventListener('pointerdown', e => {
  if (e.button > 0 || !e.isPrimary || visit.paused || early(e)) return; const { phase } = visit; if (phase === 'approach' || phase === 'settle') { send('skip'); return; }
  const spot = under(e); if (phase === 'feed' && spot) { send('scatter', spot); return; } if ((phase === 'rest' || phase === 'hush') && spot && startle(act, spot, visit.reduced)) { shy = 5; present(); }
});
// The picture leans a little towards the pointer, like a head that wants to see better.
place.addEventListener('pointermove', e => { if (visit.reduced || visit.paused) return; const [x, y] = inside(e); lean.tx = x * 2 - 1; lean.ty = y * 2 - 1; });
place.addEventListener('contextmenu', e => { if (visit.phase === 'feed') e.preventDefault(); });
$('primary').addEventListener('click', e => { if (!early(e)) send(FIRST()); }); $('second').addEventListener('click', e => { if (!early(e)) send('scatter'); });
addEventListener('keydown', e => {
  if ($('cardBox').open) return; const by = { ArrowLeft: [-.4, 0], ArrowRight: [.4, 0], ArrowUp: [0, -.4], ArrowDown: [0, .4] }[e.key];
  if (by && scene && !still && !visit.reduced && !e.target.closest?.('select')) { e.preventDefault(); lean.tx = Math.max(-1, Math.min(1, lean.tx + by[0])); lean.ty = Math.max(-1, Math.min(1, lean.ty + by[1])); return; }
  if (e.key !== 'Escape') return; if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('home');
});

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) {
  const was = visit, before = line(); visit = tick(visit, dt); advance(act, visit, dt); if (shy > 0) shy -= dt; const f = 1 - Math.exp(-dt * 1.6); lean.x += (lean.tx - lean.x) * f; lean.y += (lean.ty - lean.y) * f;
  sound.follow({ events: act.events, clock: act.clock, day: act.day, birds: act.birds.map(b => ({ kind: b.kind, pan: (b.to ?? b.at).u ?? -.5 })) });
  if (visit.phase !== was.phase) { answered = performance.now(); shy = 0; present(); lead(); } else if (line() !== before) present();
}
const draw = dt => scene.render(poseFor(visit, act, lean), dt, act);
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
  scene.resize(innerWidth, innerHeight); advance(act, visit, 1e-6); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, lean, send, draw, gather: () => gather(act), layoutFor, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(seconds); } };
