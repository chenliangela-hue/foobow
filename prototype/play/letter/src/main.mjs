// Puts the pieces together: rules (visit), movement (act), eye (camera), picture (scene), words and sound.
import { createVisit, step, tick, isMoving, letterIn, linkFor, keepsake } from './visit.mjs';
import { createAct, advance } from './act.mjs';
import { poseFor } from './camera.mjs';
import { COPY, WORDS, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
let answered = -1e4, hand = null, visit = createVisit({ reduced: calm.matches, letter: letterIn(location.href) }), act = createAct(visit, innerWidth / innerHeight), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor(), kept = false, told = '';
const sound = createSound(), t = k => COPY[locale][k], spokenWords = id => WORDS[id][locale].replaceAll('\n', { 'zh-Hans': '，', ja: '' }[locale] ?? ' ');

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const FIRST = () => visit.paused ? 'resume' : isMoving(visit) ? 'skip' : { arrive: 'enter', choose: 'fold', ready: 'release', landed: 'open', read: 'reply' }[visit.phase] ?? null;
const LINES = { approach: 'choose', choose: 'choose', folding: 'folding', opening: 'choose', ready: 'ready', flight: 'flight', landing: 'landing', landed: 'landed', unfolding: 'read', read: 'read', daybreak: 'daybreak' };
const SECOND = () => visit.paused ? null : { arrive: 'hush', ready: 'unfold', read: 'keep' }[visit.phase] ?? null;
const night = () => visit.mode === 'read' && !(visit.phase === 'daybreak' && visit.t > 3.6);
function present() {
  const { phase, paused } = visit; root.dataset.phase = phase; root.lang = locale; root.classList.toggle('night', night()); document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('invite').textContent = t(visit.mode === 'read' ? 'inviteRead' : 'invite'); $('back').querySelector('span').textContent = t('home');
  for (const [id, on, yes, no] of [['pause', paused, 'resume', 'pause'], ['sound', sound.on, 'silence', 'sound']]) { $(id).setAttribute('aria-pressed', on); $(id).setAttribute('aria-label', t(on ? yes : no)); $(id).title = t(on ? yes : no); }
  const button = FIRST(), quiet = button === 'skip'; $('primary').hidden = !button; $('primary').querySelector('span').textContent = button ? t(button === 'enter' && visit.mode === 'read' ? 'enterRead' : button) : ''; $('primary').classList.toggle('pill', !quiet); $('primary').classList.toggle('plain', quiet); $('primary').querySelector('svg').style.display = quiet || paused ? 'none' : '';
  const second = SECOND(); $('second').hidden = !second; $('second').textContent = second ? t(second === 'keep' && kept ? 'kept' : second) : ''; $('second').disabled = second === 'keep' && kept;
  for (const [id, k] of [['prev', 'prev'], ['next', 'next']]) { $(id).hidden = phase !== 'choose' || paused; $(id).setAttribute('aria-label', t(k)); $(id).title = t(k); }
  const open = ['choose', 'read'].includes(phase); $('words').textContent = open ? spokenWords(visit.letter) : '';
  say(paused ? t('paused') : !scene && !still && phase !== 'arrive' ? t('waking') : still && open ? spokenWords(visit.letter) : LINES[phase] ? t(LINES[phase]) : '');
  $('farewell').hidden = phase !== 'shore'; $('quote').textContent = spokenWords(visit.letter); $('link').value = linkFor(visit.letter, location.href); $('copied').textContent = told ? t(told) : ''; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('share').hidden = !navigator.share;
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); const dark = visit.mode === 'read', src = `assets/still-${dark ? phase === 'read' ? 'read' : phase === 'landed' ? 'landed' : 'night' : { ready: 'ready', shore: 'shore' }[phase] ?? 'arrive'}.webp`; if ($('still').getAttribute('src') !== src) $('still').src = src; }
  letters();
}
// The words are painted with the page's own letters, so these have to be there first.
let inked = ''; function letters() { const key = visit.letter + locale; if (key === inked) return; inked = key; const face = getComputedStyle(root).getPropertyValue('--serif'); document.fonts.load(`400 90px ${face}`, WORDS[visit.letter][locale]).catch(() => {}).then(() => { act.version = (act.version ?? 0) + 1; if (scene && (visit.reduced || visit.paused)) draw(0); }); }
// Whoever moves through the visit with a keyboard or a screen reader is taken along.
function lead() { const a = document.activeElement; if (a !== document.body && !a?.closest?.('#guide, #farewell, .turn')) return; (visit.phase === 'shore' ? $('share').hidden ? $('copy') : $('share') : $('primary')).focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return; const moved = before.phase !== visit.phase; if (moved) { answered = performance.now(); drop(null); }
  if (['again', 'back', 'preview'].includes(event)) { const version = act.version; act = createAct(visit, innerWidth / innerHeight); act.version = version; told = ''; kept = false; if (event === 'again') act.ink = 0; }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused); if (event === 'pause') drop(null);
  if (visit.reduced) advance(act, visit, 1e-6, innerWidth / innerHeight); if (moved && (visit.reduced || ['skip', 'again', 'back', 'preview'].includes(event))) cut(); else if (visit.reduced) cut();
  present(); wake(); if (moved) lead();
}
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause')); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
$('back').addEventListener('click', () => { const home = params.get('from'); location.assign(home && /^\/(?![\/\\])/.test(home) ? home : `../../app/?view=community&lang=${locale}`); });
function keep() { const mine = keepsake(); try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(all)) throw new Error('album'); localStorage.setItem(SAVE, JSON.stringify([...all.filter(v => !(v?.activity === mine.activity && v.date === mine.date)), mine])); kept = true; present(); } catch { told = 'keptNot'; present(); } }
$('keep').addEventListener('click', keep); $('again').addEventListener('click', () => send('again')); $('preview').addEventListener('click', () => send('preview'));
// The link leaves this page only by the visitor's own hand: copied, or handed to an app of their own choice.
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('link').value); told = 'copied'; } catch { $('link').select(); told = 'byHand'; } present(); });
$('share').addEventListener('click', async () => { try { await navigator.share({ title: t('title'), text: t('message'), url: $('link').value }); } catch { /* they changed their mind */ } }); $('link').addEventListener('focus', e => e.target.select());
$('prev').addEventListener('click', () => send('other:-1')); $('next').addEventListener('click', () => send('other:1'));
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), place = $('scene'), early = e => e.timeStamp - answered < 700, free = () => !visit.paused && ['choose', 'ready', 'landed'].includes(visit.phase);
place.addEventListener('pointerdown', e => {
  if (e.button > 0 || !e.isPrimary || visit.paused || early(e)) return; if (isMoving(visit)) { send('skip'); return; } if (!free()) return;
  hand = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { place.setPointerCapture(e.pointerId); } catch { /* already gone */ } place.classList.add('has');
});
// Sideways turns to another letter. Down folds it, up lets it fly, and any pull opens the one that came.
const pulled = () => { const h = Math.min(innerHeight, 900) * .30; return visit.phase === 'choose' ? hand.dy / h : visit.phase === 'ready' ? -hand.dy / h : Math.hypot(hand.dx, hand.dy) / h; };
place.addEventListener('pointermove', e => {
  if (hand?.id !== e.pointerId) return; hand.dx = e.clientX - hand.x; hand.dy = e.clientY - hand.y; const side = visit.phase === 'choose' && Math.abs(hand.dx) > Math.abs(hand.dy);
  act.side = side ? Math.max(-1, Math.min(1, hand.dx / 160)) : 0; act.pull = side ? 0 : Math.max(0, Math.min(1, pulled())); if (act.pull >= 1) act2();
});
const act2 = () => { const event = { choose: 'fold', ready: 'release', landed: 'open' }[visit.phase]; drop(null); send(event); };
function drop(e) { if (!hand || e && hand.id !== e.pointerId) return; const h = hand, done = e?.type === 'pointerup'; hand = null; act.side = 0; const pull = act.pull; act.pull = 0; place.classList.remove('has'); if (!done) return; if (visit.phase === 'choose' && Math.abs(h.dx) > 48 && Math.abs(h.dx) > Math.abs(h.dy)) send(h.dx < 0 ? 'other:1' : 'other:-1'); else if (pull > .62) { hand = h; act2(); } else if (visit.phase === 'landed' && Math.hypot(h.dx, h.dy) < 6) send('open'); }
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', () => drop(null)); place.addEventListener('contextmenu', e => { if (free()) e.preventDefault(); });
$('primary').addEventListener('click', e => { if (early(e)) return; const event = FIRST(); if (event === 'enter' && !sound.on) sound.toggle(); send(event); });
$('second').addEventListener('click', e => { if (early(e)) return; const k = SECOND(); if (k === 'keep') keep(); else send(k === 'hush' ? 'enter' : k); });
addEventListener('keydown', e => {
  if (e.target.closest?.('select, input')) return; const by = { ArrowLeft: 'other:-1', ArrowRight: 'other:1' }[e.key]; if (by && visit.phase === 'choose') { e.preventDefault(); send(by); return; }
  if (e.key !== 'Escape') return; if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back');
});

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) {
  const was = visit, dark = night(); visit = tick(visit, dt); advance(act, visit, dt, innerWidth / innerHeight); sound.follow({ events: act.events, wind: act.wind, night: act.night, geese: Boolean(act.geese), warm: visit.phase === 'arrive' ? .15 : ['ready', 'flight', 'shore', 'unfolding', 'read'].includes(visit.phase) ? 1 : .5 });
  if (visit.phase !== was.phase) { present(); lead(); } else if (dark !== night()) present();
}
const draw = dt => { act.words = WORDS[act.letterShown][locale]; act.locale = locale; scene.render(poseFor(visit, innerWidth / innerHeight, act), dt, act); };
function loop(now) {
  frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now;
  if (visit.paused || params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) fit();
  if (visit.reduced) draw(0); else { live(dt); draw(dt); wake(); }
}
const wake = () => { if (!frame && scene && !still) frame = requestAnimationFrame(loop); };
const fit = () => { if (scene && !still) { scene.resize(innerWidth, innerHeight); if (visit.paused || visit.reduced) { advance(act, visit, 1e-6, innerWidth / innerHeight); draw(0); } } };
addEventListener('resize', () => { fit(); wake(); });
document.addEventListener('visibilitychange', () => { last = 0; sound.hold(document.hidden || visit.paused); wake(); });
addEventListener('pageshow', e => { if (e.persisted) { last = 0; wake(); } });
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; if (visit.reduced && isMoving(visit)) visit = step(visit, 'skip'); advance(act, visit, 1e-6, innerWidth / innerHeight); present(); wake(); });
function rest() { still = true; root.classList.remove('awake'); scene = null; if (isMoving(visit)) visit = step({ ...visit, paused: false }, 'skip'); visit = { ...visit, reduced: true }; present(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('./engine/scene.mjs');
  scene = await createScene(lake, { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) live(dt); if (show) draw(seconds % .1); } };
