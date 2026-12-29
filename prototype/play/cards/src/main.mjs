// Puts the line of cards together: rules (visit), movement (act), eye (camera), the lake of lamps with our cards in it, words, and the door to the server (/api/cards).
import { createVisit, step, tick, isMoving, createLine, add, move, first, without, lit, hungry } from './visit.mjs';
import { createAct, advance, ripple, inView, CARD } from './act.mjs';
import { createEye } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { SENTENCES, known, spoken, sceneOf, sentenceOf, toShare, picture, paint } from '../../../app/picture-card.mjs';
import { createSound } from '../../together/src/sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } }, tall = () => Math.min(1, Math.max(0, (1.25 - innerWidth / innerHeight) / .75));
let visit = createVisit({ reduced: calm.matches }), line = createLine(), act = createAct({ tall: tall(), wall: Date.now() / 1000 }), eye = createEye(tall), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, cards = null, still = false, governor = createGovernor();
let person = null, contact = '', said = '', busy = false, sure = false, choices = [], pick = { scene: 0, sentence: 0 }, lack = null, fetching = false; // person: null or { name } · said: the word for what just happened · lack: why no card can be made: 'none', 'all', 'named'
const sound = createSound(), t = (k, more) => { let s = COPY[locale][k]; for (const [a, b] of Object.entries(more ?? {})) s = s.replace(`{${a}}`, b); return s; };

// ---------------------------------------------------------------- the server
async function ask(where, body) {
  try {
    const r = await fetch('/api/' + where, { method: body ? 'POST' : 'GET', ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), signal: AbortSignal.timeout(20_000) });
    if (!body && r.status === 404) return { open: false }; const out = await r.json(); return r.ok ? out : { error: out.error || 'no' };
  } catch { return { error: 'away' }; }
}
const SAY = { signin: 'signin', wait: 'wait', already: 'already' };
function trouble(e) { if (e === 'signin') person = null; said = SAY[e] ?? 'failed'; if (e === 'resting') send('resting'); present(); }
async function open() {
  const r = await ask('cards'); if (r.open === false) return send('closed'); if (r.error) return send('away'); if (r.resting) return send('resting');
  person = r.person; contact = r.contact; line = add(createLine(), r.cards.filter(known), r.more); send('open'); faces.ready();
}
async function fill() { if (fetching || !hungry(line)) return; fetching = true; let r = {}; for (let i = 1; i < 5 && line.cards.at(-i); i++) { r = await ask('cards?after=' + line.cards.at(-i).id); if (!r.lost) break; } fetching = false; if (r.error || !r.cards || r.lost) return; line = add(line, r.cards.filter(known), r.more); present(); wake(); }

// ---------------------------------------------------------------- the painted cards: only those that can be seen, one in each picture so that nothing stumbles
const faces = (() => {
  const made = new Map(), waiting = new Set(); let T = null; const key = c => `${c.activity} ${c.sentence} ${c.name} ${c.month} ${locale}`;
  function get(c) { const k = key(c), have = made.get(k); if (have) { have.used = act.now; return have.texture; } if (!waiting.has(k)) { waiting.add(k); Promise.all([picture(c.activity), letters(c)]).then(([image]) => { queue.push([k, c, image]); wake(); }); } return null; }
  const queue = []; let wet = null; const size = () => governor.level > 2 ? [512, 640] : [800, 1000];
  function work(all = false) {
    if (wet) { made.set(...wet); wet = null; if (!all) return; } // one frame to paint, the next to hand it to the graphics chip
    do { const job = queue.shift(); if (!job) return; const [k, c, image] = job, paper = document.createElement('canvas'); [paper.width, paper.height] = size(); waiting.delete(k); if (!k.endsWith(' ' + locale)) continue; paint(paper, c, locale, image); const texture = new T.CanvasTexture(paper); texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = governor.level > 2 ? 2 : 8; const done = [k, { texture, used: act.now }]; if (all) made.set(...done); else wet = done; if (made.size > 18) { const [old, m] = [...made].sort((a, b) => a[1].used - b[1].used)[0]; m.texture.dispose(); made.delete(old); } } while (all);
  }
  return { get, work, use: three => { T = three; }, busy: () => queue.length + waiting.size > 0 || !!wet, ready: () => line.cards.slice(0, 3).forEach(c => picture(c.activity)), clear: () => { made.forEach(m => m.texture.dispose()); made.clear(); queue.length = 0; wet = null; waiting.clear(); } };
})();
const letters = c => { const serif = getComputedStyle(root).getPropertyValue('--serif'); return Promise.race([Promise.all([document.fonts.load(`48px ${serif}`, spoken(c, locale) + '福'), document.fonts.load(`30px ${serif}`, spoken(c, locale))]).catch(() => {}), new Promise(r => setTimeout(r, 4000))]); };
const front = () => line.cards[line.at] ?? null, draft = () => { const c = choices[pick.scene]; return c ? { ...c, sentence: pick.sentence, name: person?.name } : null; };
// On a device without the living lake the card in front is shown as a picture of its own.
let asked_ = 0; async function flat() { const c = ['make', 'asking'].includes(visit.phase) ? draft() : visit.phase === 'look' ? front() : null, turn = ++asked_; $('paper').hidden = !still || !c; if (!still || !c) return; const [image] = await Promise.all([picture(c.activity), letters(c)]); if (turn === asked_) paint($('paper'), c, locale, image); }

// ---------------------------------------------------------------- words
const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; }, show = (id, on) => { $(id).hidden = !on; };
const door = rename => `../welcome/?lang=${locale}&from=${encodeURIComponent('/play/cards/')}${rename ? '&rename' : ''}`, app = q => `../../app/?${q}&lang=${locale}`;
function present() {
  const { phase } = visit, card = front(), looking = phase === 'look', making = ['make', 'asking'].includes(phase), bare = ['closed', 'resting', 'away'].includes(phase); root.dataset.phase = phase; root.lang = locale; root.classList.toggle('pictures', still); document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { put(e.id || (e.id = 't-' + e.dataset.t), t(e.dataset.t)); }); $('back').querySelector('span').textContent = t('home');
  { const on = sound.on; $('sound').setAttribute('aria-pressed', on); $('sound').setAttribute('aria-label', t(on ? 'silence' : 'sound')); $('sound').title = t(on ? 'silence' : 'sound'); }
  const can = looking && !lack; put('invite', phase === 'waking' ? t('waking') : bare ? `${t(phase)}. ${t(phase + 'Note')}`.replace('。.', '。') : lack ? t(lack) : looking && !card ? t('empty') : t('intro'));
  show('make', can && !!person); put('make', t('make')); $('make').disabled = busy; $('make').className = card ? 'plain' : 'pill'; show('enter', looking && (!person || !!lack)); put('enter', !person ? t('guestMake') : lack === 'named' ? t('choose') : t('map')); $('enter').href = !person ? door() : lack === 'named' ? door(true) : app('view=map'); $('enter').className = card && !lack ? 'plain' : 'pill';
  show('mine', !!person && (looking || phase === 'resting')); $('mine').href = app('view=profile&page=posts'); show('again', phase === 'away'); show('craft', making);
  if (making) { const c = draft(); put('sceneName', sceneOf(c.activity, locale)); put('sentenceText', sentenceOf(c.sentence, locale)); for (const id of ['sceneBefore', 'sceneNext']) $(id).disabled = choices.length < 2 || phase === 'asking'; for (const id of ['hang', 'leave', 'sentenceBefore', 'sentenceNext']) $(id).disabled = phase === 'asking'; }
  for (const id of ['before', 'next', 'more', 'sceneBefore', 'sceneNext', 'sentenceBefore', 'sentenceNext']) { $(id).setAttribute('aria-label', t(id)); $(id).title = t(id); }
  const own = looking && card?.mine, lamp = looking && card && !card.mine && !card.lit; show('before', looking && line.cards.length > 1); show('next', looking && line.cards.length > 1); $('before').disabled = line.at === 0; $('next').disabled = line.at >= line.cards.length - 1; show('more', looking && card && !card.mine);
  show('primary', isMoving(visit) || own || lamp && !!person); $('primary').className = isMoving(visit) || own ? 'plain' : 'pill'; $('primary').disabled = busy; put('primary', isMoving(visit) ? t('skip') : own ? t(sure ? 'sure' : 'take') : t('lamp')); show('signin', lamp && !person); put('signin', t('guest')); $('signin').href = door();
  put('line', said ? t(said) : phase === 'asking' ? t('waking') : phase === 'hanging' ? t('hanging') : own ? t('yours') : looking && card?.lit ? t('lit') : looking && card && !line.more && line.cards.length > 1 && line.at === line.cards.length - 1 ? t('last') : '');
  put('card', looking && card ? spoken(card, locale) : ''); show('whys', !!person); show('write', !person); put('write', t('write', { contact })); if (still) { show('notice', true); put('notice', t('still')); } flat();
}
function lead() { const to = { look: line.cards.length ? 'primary' : 'make', make: 'hang', closed: 'back', resting: 'back', away: 'again' }[visit.phase], e = to && !$(to).hidden ? $(to) : null; e?.focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the way through
const move_ = dt => advance(act, visit, line, dt, { still: visit.reduced });
function send(event) { const before = visit; visit = step(visit, event); if (visit === before) return; const was = before.phase; if (visit.reduced) move_(1e-6); present(); wake(); if (visit.phase !== was && !(was === 'waking' && document.activeElement !== document.body)) lead(); }
function go(by) { if (visit.phase !== 'look') return; const next = move(line, by); if (next === line) return; line = next; said = ''; sure = false; if (visit.reduced) move_(1e-6); present(); wake(); fill(); }
$('before').addEventListener('click', () => go(-1)); $('next').addEventListener('click', () => go(1)); $('again').addEventListener('click', () => location.reload());
$('primary').addEventListener('click', async () => {
  if (isMoving(visit)) { send('skip'); return; } const card = front(); if (!card || busy || visit.phase !== 'look') return; if (card.mine && !sure) { sure = true; said = ''; present(); return; }
  busy = true; const r = await ask('cards', card.mine ? { do: 'back', card: card.id } : { do: 'lamp', card: card.id }); busy = false; sure = false; if (r.error) { trouble(r.error); return; }
  if (card.mine) { line = without(line, card.id); lack = null; said = 'taken'; } else if (r.done) { line = lit(line, card.id); said = ''; } else { line = without(line, card.id); said = 'failed'; } if (visit.reduced) move_(1e-6); present(); wake(); if ($('primary').hidden) ($('next').hidden || $('next').disabled ? $('make') : $('next')).focus({ preventScroll: true });
});
// ---- a card of one's own
const ALBUM = 'foobow.visits.v1'; const album = () => { try { const rows = JSON.parse(localStorage.getItem(ALBUM) ?? '[]'); return Array.isArray(rows) ? rows : []; } catch { return []; } }; let rows = [];
$('make').addEventListener('click', async () => {
  if (busy) return; busy = true; said = ''; present(); const [me, mine] = await Promise.all([ask('account'), ask('cards?of=mine')]); busy = false; if (me.error || mine.error || !me.person) { trouble(me.error || mine.error || 'signin'); return; }
  if (!Number.isInteger(me.person.name)) { lack = 'named'; present(); return; } person = { name: me.person.name }; rows = [...album(), ...me.person.visits]; choices = toShare(rows, mine.cards); if (!choices.length) { lack = mine.cards.length ? 'all' : 'none'; present(); return; }
  pick = { scene: 0, sentence: Math.floor(Math.random() * SENTENCES.length) }; send('make');
});
const turn = (what, by) => { if (visit.phase !== 'make') return; const n = what === 'scene' ? choices.length : SENTENCES.length; pick = { ...pick, [what]: (pick[what] + by + n) % n }; said = ''; present(); wake(); };
for (const [id, what, by] of [['sceneBefore', 'scene', -1], ['sceneNext', 'scene', 1], ['sentenceBefore', 'sentence', -1], ['sentenceNext', 'sentence', 1]]) $(id).addEventListener('click', () => turn(what, by));
$('leave').addEventListener('click', () => { said = ''; send('leave'); });
$('hang').addEventListener('click', async () => {
  const c = draft(); if (visit.phase !== 'make' || !c) return; send('ask'); const row = rows.find(r => r.activity === c.activity && r.date.startsWith(c.month));
  // the visit may still be on this device only: the account must know it before its picture can hang here
  const kept = await ask('account', { do: 'visits', keep: [row], drop: [] }), r = kept.error ? kept : await ask('cards', { do: 'share', ...choices[pick.scene], sentence: c.sentence }); if (r.error) { trouble(r.error); if (r.error !== 'resting') send('refused'); return; }
  const made = r.cards.find(x => x.activity === c.activity && x.month === c.month); line = first(line, { ...made, name: c.name, mine: true, lit: false }); act.at += 1; said = visit.reduced ? 'hung' : ''; send('hung');
});
// ---- reporting, and not seeing somebody
$('more').addEventListener('click', () => $('ask').showModal()); $('cancel').addEventListener('click', () => $('ask').close()); $('ask').addEventListener('click', e => { if (e.target === $('ask')) $('ask').close(); });
$('whys').addEventListener('click', async e => {
  const b = e.target.closest('button'), card = front(); if (!b || !card || busy) return; const why = b.dataset.why; busy = true; const r = await ask('cards', why ? { do: 'report', card: card.id, why: +why } : { do: 'block', card: card.id }); busy = false; $('ask').close(); if (r.error) { trouble(r.error); return; }
  if (why) line = without(line, card.id); else { const again = await ask('cards'); line = again.error ? without(line, card.id) : { ...add(createLine(), again.cards.filter(known), again.more), at: 0 }; } said = why ? 'reported' : 'hidden'; if (visit.reduced) move_(1e-6); present(); wake(); fill();
});
const leave = () => { const home = params.get('from'); location.assign(home && /^\/(?![\/\\])/.test(home) ? home : app('view=community&page=cards')); };
$('back').addEventListener('click', leave); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } faces.clear(); present(); wake(); });
addEventListener('keydown', e => { if (e.target.closest?.('select, dialog') || e.altKey || e.ctrlKey || e.metaKey) return; const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!by) return; if (visit.phase === 'look') go(by); else if (visit.phase === 'make') turn('sentence', by); });

// ---------------------------------------------------------------- the hand on the line: pull it along, or touch a card further on
let held = null; const span = () => Math.max(170, innerWidth * (.34 - .02 * tall()));
$('scene').addEventListener('pointerdown', e => { if (e.button > 0 || visit.phase !== 'look' || !line.cards.length) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, when: performance.now(), speed: 0 }; });
addEventListener('pointermove', e => { if (!held || e.pointerId !== held.id) return; const dx = e.clientX - held.x; if (Math.abs(dx) > 8) held.far = 1; if (!held.far || visit.reduced || still) return; act.held = true; act.drag = -dx / span(); held.speed = -(e.movementX || 0) / span(); wake(); });
addEventListener('pointerup', e => { if (!held || e.pointerId !== held.id) return; const h = held, dx = e.clientX - h.x; held = null; act.held = false; const by = Math.round(-dx / span() + h.speed * 9); act.drag = 0; if (h.far) { go(Math.abs(dx) > 40 && !by ? -Math.sign(dx) : Math.max(-3, Math.min(3, by))); wake(); return; }
  if (still || !scene) { go(e.clientX > innerWidth / 2 ? 1 : -1); return; } const hit = act.shown.filter(c => { const [x0, y0] = scene.onScreen(c.x - CARD.w / 2, c.y, c.z), [x1, y1] = scene.onScreen(c.x + CARD.w / 2, c.y - CARD.h, c.z), x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2; return x > x0 && x < x1 && y < y0 && y > y1; }).sort((a, b) => a.s - b.s)[0]; if (hit) { go(Math.round(hit.s)); return; }
  if (!visit.reduced) { const p = scene.onWater(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (p && Math.hypot(p[0], p[1]) < 40) { ripple(act, p[0], p[1], .6); wake(); } } });
addEventListener('pointercancel', () => { held = null; act.held = false; act.drag = 0; });
let rolled = 0; $('scene').addEventListener('wheel', e => { if (visit.phase !== 'look') return; const now = performance.now(), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) < 8 || now - rolled < 260) return; rolled = now; go(Math.sign(d)); }, { passive: true });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) { const was = visit.phase; visit = tick(visit, dt); move_(dt); sound.follow({ events: act.events, breath: act.breath, dawn: act.dawn, many: .15, near: 1, warm: act.own?.heat > .3 ? 1 : .3 }); if (visit.phase !== was) { if (was === 'hanging') said = 'hung'; present(); lead(); } }
function draw(dt) { act.tall = tall(); act.far = Math.min(inView(innerWidth / innerHeight, act.tall), governor.level > 2 ? 5.4 : 99); faces.work(visit.reduced); const mine = act.mine && (visit.phase === 'hanging' ? front() : draft()); cards.put(act, faces.get, act.mine && mine ? { ...act.mine, face: faces.get(mine) } : null); scene.render(eye.pose(visit, act, dt, visit.reduced), dt, act); }
function loop(now) { frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now; if (params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) { root.classList.toggle('weak', governor.level > 2); fit(); } if (visit.reduced) { move_(1e-6); draw(0); if (faces.busy()) wake(); } else { live(dt); draw(dt); wake(); } }
const wake = () => { if (!frame && scene && !still) frame = requestAnimationFrame(loop); }, fit = () => { if (scene && !still) { scene.resize(innerWidth, innerHeight); if (visit.reduced) { act.tall = tall(); move_(1e-6); draw(0); } } };
addEventListener('resize', () => { fit(); wake(); }); document.addEventListener('visibilitychange', () => { last = 0; sound.hold(document.hidden); wake(); }); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; if (visit.reduced) visit = step(visit, 'skip'); move_(1e-6); present(); wake(); });
function rest_still() { still = true; root.classList.remove('awake'); scene = null; visit = step({ ...visit, reduced: true }, 'skip'); present(); }
move_(1e-6); present(); const opened = open();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const [{ createScene }, { createCards }, T] = await Promise.all([import('../../together/src/engine/scene.mjs'), import('./engine/cards.mjs'), import('../../koi-release/vendor/three.js')]); faces.use(T); cards = createCards();
  scene = await createScene($('lake'), { guests: cards.meshes, pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest_still });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); root.classList.toggle('weak', governor.level > 2); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest_still(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still. They cannot hang up anything: only the server can.
if (params.has('debug')) window.__study = { opened, get visit() { return visit; }, get act() { return act; }, get line() { return line; }, get scene() { return scene; }, get governor() { return governor; }, faces, send, draw, go, turn, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) { live(dt); eye.pose(visit, act, dt); } if (show) draw(1 / 60); } };
