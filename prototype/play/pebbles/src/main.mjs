// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, open, canLift, keepsake } from './visit.mjs';
import { createAct, advance, stroke } from './act.mjs';
import { poseFor, tallness } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
const album = () => { try { const a = JSON.parse(localStorage.getItem(SAVE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
// Whether somebody was here before. What they built was never written down.
const begin = reduced => createVisit({ reduced, tall: tallness(innerWidth / innerHeight), been: album().some(v => v?.activity === 'pebbles') });
let answered = -1e4, hand = null, last_ = 'ready', visit = begin(calm.matches), act = createAct(visit), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), moment = null, kept = false;
const sound = createSound(), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => ({ arrive: 'enter', approach: 'skip', play: 'place', rest: 'wait', moon: 'skip' })[visit.phase], WORDS = { place: 'lay' };
const guide = () => { const left = visit.stones.filter(s => s.at === 'bar').length; return left === 1 && visit.hand === null ? 'near' : last_; };
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t === 'invite' && visit.been ? 'inviteHome' : e.dataset.t); });
  $('back').querySelector('span').textContent = t('map');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').querySelector('span').textContent = button ? t(WORDS[button] ?? button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = ['enter', 'wait'].includes(button) ? '' : 'none'; $('second').hidden = phase !== 'play'; $('second').textContent = t('sink');
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', play: t(guide()), rest: t('rest'), moon: t('wish'), shore: '' }[phase]);
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${{ arrive: 'arrive', approach: 'arrive', play: visit.evening > .3 ? 'gather' : 'play', rest: 'rest', moon: 'rest', shore: 'shore' }[phase]}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (before.phase === 'play' && visit.phase === 'rest') answered = performance.now();
  if (moved && visit.phase === 'arrive') { visit = begin(visit.reduced); act = createAct(visit); moment = null; kept = false; last_ = 'ready'; scene?.still(act); }
  if (visit.order.length > before.order.length) last_ = 'stands'; else if (visit.hand === null && visit.stones.some((s, i) => s !== before.stones[i] && s.at === 'stream')) last_ = 'parts';
  if (event === 'pause') { hand = null; place.classList.remove('has'); } if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (visit.reduced) settle(); if (moved && (visit.reduced || event === 'skip' || visit.phase === 'arrive')) { if (event === 'skip') hurry(); cut(); }
  present(); wake(); if (moved && visit.phase === 'shore' && (document.activeElement === document.body || document.activeElement === $('primary'))) $('map').focus({ preventScroll: true });
}
// Without motion, or in still pictures, everything simply arrives at its end.
function settle() { if (still || !scene) return; if (visit.phase === 'shore') visit = { ...visit, t: 14 }; for (let i = 0; i < 40; i++) { advance(act, visit, 1 / 24); scene.sim(1 / 24, act); } }
function hurry() { if (scene && !still) for (let i = 0; i < 40; i++) { advance(act, visit, 1 / 24); scene.sim(1 / 24, act); } }
function capture() { draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = scene.across([0, .4, 0]); }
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
const lake = $('lake'), place = $('scene'), button = $('primary'), ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }, live_ = () => scene && !still && !visit.paused, seated = () => live_() && open(visit);
const under = e => scene.stoneAt(...ndc(e), act, e.pointerType === 'mouse' ? .03 : .06, i => canLift(visit, i) && ['still', 'settling'].includes(act.stones[i].mode));
// Where the stone in the hand hangs. In front of the pile it comes toward the visitor, so that it never passes through it.
const hold = e => { const a = scene.hang(...ndc(e)), way = smooth(-.02, .12, act.top.y + .04 - a.y) * smooth(.55, .30, Math.abs(a.x)) * (visit.order.filter(i => i !== visit.hand).length ? .46 : 0); act.aim = { ...a, z: Math.max(a.z, way) }; };
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
place.addEventListener('pointerdown', e => { if (e.button > 0 || !e.isPrimary) return; if (isMoving(visit)) return send('skip'); touch(e); if (!seated() || hand) return; const i = under(e); if (i < 0) return; hand = { id: e.pointerId, i, x: e.clientX, y: e.clientY, at: performance.now(), far: 0, from: act.stones[i].to }; act.aim = null; send(['lift', i]); place.classList.add('has'); try { place.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
place.addEventListener('pointermove', e => { if (hand?.id === e.pointerId) { hand.far = Math.max(hand.far, Math.hypot(e.clientX - hand.x, e.clientY - hand.y)); if (hand.far > 6) hold(e); if (visit.reduced) draw(0); return; } touch(e); if (e.pointerType === 'mouse') place.classList.toggle('may', !!seated() && under(e) >= 0); });
// Let go: over the rock it joins the others, over the stream it goes in. A mere tap does what is nearest at hand.
function drop(e, gone) { if (!hand || e && hand.id !== e.pointerId) return; const h = hand, a = act.aim; hand = null; place.classList.remove('has'); if (visit.hand === null) return; if (gone) return send('home');
  if (h.far <= 6 || !a) return send(visit.stones[h.i].at === 'bar' ? 'place' : visit.stones[h.i].at === 'stack' ? 'sink' : 'place');
  if (Math.hypot(a.x / .62, Math.max(0, a.z) / .62) < 1) send(['set', 'stack', a.x, Math.min(a.z, .2)]); else if (visit.stones[h.i].at === 'bar' && Math.hypot(a.x - h.from.x, a.z - h.from.z) < .16) send('home'); else send(['set', 'stream', a.x, a.z]); }
addEventListener('pointerup', e => drop(e)); addEventListener('pointercancel', e => drop(e, true)); addEventListener('blur', () => drop(null, true)); place.addEventListener('contextmenu', e => { if (seated()) e.preventDefault(); });
button.addEventListener('click', () => { if (performance.now() - answered > 500) send(FIRST()); }); $('second').addEventListener('click', () => { if (performance.now() - answered > 500) send('sink'); });
// A hand that moves over the water leaves small waves in it.
let trail = null; function touch(e) { if (!live_() || visit.reduced || !(open(visit) || visit.phase === 'shore')) return; const n = ndc(e), at = scene.water(...n); if (!at) return; const far = trail ? Math.hypot(n[0] - trail[0], n[1] - trail[1]) : 1; trail = n; if (far > .002) stroke(act, at[0], at[1], Math.min(1, .3 + far * 10)); wake(); }
place.addEventListener('pointerleave', () => { trail = null; });
addEventListener('keydown', e => { if ($('cardBox').open) return; if (e.key === 'Escape') { if (hand) return drop(null, true); if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); } });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
const across = () => Object.fromEntries(act.events.flatMap(e => e.i === undefined ? [] : [[e.i, scene.across([act.stones[e.i].x, act.stones[e.i].y, act.stones[e.i].z])]]));
function live(dt) { const was = visit; visit = tick(visit, dt); advance(act, visit, dt); scene.sim(dt, act); sound.follow({ events: act.events, eve: act.eve, night: act.night, across: across() }); if (visit.phase !== was.phase) { present(); if (visit.phase === 'shore' && [document.body, button].includes(document.activeElement)) $('map').focus({ preventScroll: true }); } }
const draw = dt => scene.render(poseFor(visit, innerWidth / innerHeight), dt, act);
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
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step(visit, 'skip'); visit = { ...visit, hand: null, reduced: true }; present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('./engine/scene.mjs');
  scene = await createScene(lake, { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); scene.still(act); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(seconds); } };
