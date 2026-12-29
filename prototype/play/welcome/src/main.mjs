// Puts signing in together: rules (visit), movement (act), eye (camera), the lake (the engine of the lake of lamps), words, and the door to the server (/api/account).
// The address and the six numbers live in the fields of this page only. They are never put into an address, a log or this browser's storage.
import { createVisit, step, tick, digits, isMoving } from './visit.mjs';
import { createAct, advance, ripple, row, HEART } from './act.mjs';
import { createEye } from './camera.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { COUNT, nameOf, sealOf } from '../../../app/nature-names.mjs';
import { createSound } from '../../together/src/sound.mjs';
import { createGovernor, observe, firstLevel } from '../../koi-release/src/quality.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)');
const stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } }, tall = () => Math.min(1, Math.max(0, (1.25 - innerWidth / innerHeight) / .75));
let visit = createVisit({ reduced: calm.matches }), act = createAct({ tall: tall(), wall: Date.now() / 1000 }), eye = createEye(tall), locale = pickLocale(params.get('lang') || stored() || navigator.language), scene = null, still = false, governor = createGovernor();
let mailbox = '', chosen = 0, met = false, trouble = null, note = null, resting = false, busy = false, rest_ = 0; // trouble: the word for what went wrong · note: a small good news
const sound = createSound(), t = (k, more) => { let s = COPY[locale][k]; for (const [a, b] of Object.entries(more ?? {})) s = s.replace(`{${a}}`, b); return s; };

// ---------------------------------------------------------------- the server
async function ask(body) {
  try {
    const r = await fetch('/api/account', { method: body ? 'POST' : 'GET', ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), signal: AbortSignal.timeout(20_000) });
    if (!body && r.status === 404) return { open: false }; const out = await r.json(); if (r.ok) return out; return { error: ['email', 'agree', 'code', 'wait', 'signin'].includes(out.error) ? out.error : 'away' };
  } catch { return { error: 'away' }; }
}
const SAY = { email: 'eEmail', agree: 'eAgree', code: 'eCode', wait: 'eWait', away: 'eAway', signin: 'eSignin' }, wrong = k => { trouble = k; note = null; };

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) { if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning'); setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240); }
const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
function present() {
  const { phase } = visit; root.dataset.phase = phase; root.lang = locale; root.classList.toggle('pictures', still); document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('back').querySelector('span').textContent = t('home');
  { const on = sound.on; $('sound').setAttribute('aria-pressed', on); $('sound').setAttribute('aria-label', t(on ? 'silence' : 'sound')); $('sound').title = t(on ? 'silence' : 'sound'); }
  put('invite', t(phase === 'closed' ? 'closed' : phase === 'waking' ? 'waking' : 'invite')); if (phase === 'closed') document.querySelector('.small').textContent = t('closedNote');
  { const [a, b] = t('agree').split('{terms}'), link = document.createElement('a'); Object.assign(link, { href: `../../terms/?lang=${locale}`, target: '_blank', rel: 'noopener', textContent: t('terms') }); $('agreeText').replaceChildren(a, link, b); }
  const said = trouble ? t(SAY[trouble]) : note ? t(note) : ''; put('mailSaid', phase === 'mail' ? said : ''); put('said', phase === 'mail' ? '' : said); $('email').setAttribute('aria-invalid', trouble === 'email'); $('code').setAttribute('aria-invalid', trouble === 'code'); $('send').setAttribute('aria-disabled', !ready());
  say({ sending: t('sending'), code: t('code'), asking: t('asking'), opening: t('opening'), name: t('pick') }[phase] ?? '');
  put('sent', phase === 'code' && mailbox && !said ? t('to', { email: mailbox }) : '');
  const name = phase === 'name'; for (const [id, k] of [['before', 'before'], ['next', 'next']]) { $(id).hidden = !name; $(id).setAttribute('aria-label', t(k)); $(id).title = t(k); }
  const first = name ? 'take' : isMoving(visit) && !(phase === 'sending' && !visit.sent) ? 'skip' : null; $('primary').hidden = !first; $('primary').textContent = first ? t(first) : ''; $('primary').className = first === 'skip' ? 'plain' : 'pill'; $('primary').disabled = busy;
  $('second').hidden = phase !== 'code'; $('second').textContent = t(resting ? 'soon' : 'again'); $('second').disabled = resting; $('third').hidden = phase !== 'code'; $('third').textContent = t('other');
  for (const id of ['name', 'mirror']) put(id, nameOf(chosen, locale)); $('farewell').hidden = phase !== 'home'; greet(); put('sealed', sealOf(chosen, locale));
  if (still) { const sixes = innerWidth / innerHeight < .8 ? 'code-tall' : 'code'; $('notice').hidden = false; $('notice').textContent = t('still'); const src = `assets/still-${{ code: sixes, asking: sixes, sending: sixes, opening: 'name', name: 'name', home: 'home' }[phase] ?? 'mail'}.webp`; if ($('still').getAttribute('src') !== src) $('still').src = src; }
}
// The name stays in one piece when the greeting needs a second line.
function greet() { const [a, b] = t(met ? 'back' : 'newcomer').split('{name}'), n = document.createElement('span'); n.textContent = nameOf(chosen, locale); $('hello').replaceChildren(a, n, b); }
function lead() { const to = { mail: 'email', code: 'code', name: 'primary', home: 'hello', closed: 'back' }[visit.phase]; if (to) $(to).focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the way through
const move = dt => advance(act, visit, dt, { still: visit.reduced });
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }
function send(event, more) {
  const before = visit; visit = step(visit, event, more); if (visit === before) return; const moved = before.phase !== visit.phase; if (moved && !['refused', 'wrong'].includes(event)) { trouble = null; note = null; }
  if (moved && visit.phase === 'code' && before.phase !== 'asking') type(''); if (visit.reduced) move(1e-6); if (visit.reduced && moved || event === 'skip' && moved) cut(); present(); wake(); if (moved) lead();
}
const whole = () => { const m = $('email').value.trim(); return /^[^\s@,;<>"']{1,64}@[^\s@,;<>"']+\.[^\s@,;<>"'.]{2,}$/.test(m); }, ready = () => whole() && $('age').checked && $('agree').checked;
const pact = () => ({ lang: locale, agreed: true, age: true });
function rest() { resting = true; clearTimeout(rest_); rest_ = setTimeout(() => { resting = false; present(); }, 60_000); }
$('mail').addEventListener('submit', async e => {
  e.preventDefault(); if (busy) return; if (!whole()) { wrong('email'); present(); $('email').focus(); return; } if (!ready()) { wrong('agree'); present(); ($('age').checked ? $('agree') : $('age')).focus(); return; }
  mailbox = $('email').value.trim(); busy = true; send('send'); const r = await ask({ do: 'code', email: mailbox, ...pact() }); busy = false; if (r.error) { wrong(r.error); send('refused'); } else { rest(); send('sent'); }
});
// Every letter makes a small ring on the water, and the lamp opens a little.
function written() { const m = $('email').value.trim(); act.typed = Math.min(1, m.length / 18) * (whole() ? 1 : .8); act.ready = ready(); if (trouble) trouble = null; if (visit.reduced) move(1e-6); present(); wake(); }
$('email').addEventListener('input', () => { if (!visit.reduced) ripple(act, act.own.x + (Math.random() - .5) * .3, act.own.z, .16); written(); }); for (const id of ['age', 'agree']) $(id).addEventListener('change', () => { if (!visit.reduced && $(id).checked) ripple(act, act.own.x, act.own.z, .35); written(); });

// Six numbers. One real field, so that a phone can offer the code from the email, and pasting, deleting and screen readers work as everywhere.
// (The idea is that of input-otp by Guilherme Rodz, MIT; no code was copied.)
function type(text) { const n = digits(text); $('code').value = n; act.count = n.length; [...$('digits').children].forEach((b, i) => { n[i] ? b.dataset.n = n[i] : delete b.dataset.n; b.classList.toggle('now', i === n.length); }); if (visit.reduced) move(1e-6); wake(); return n; }
$('code').addEventListener('input', () => { if (visit.phase !== 'code') { $('code').value = digits($('code').value); return; } const n = type($('code').value); if (trouble || note) { trouble = note = null; present(); } if (n.length === 6) setTimeout(enter, visit.reduced ? 0 : 700); });
$('code').addEventListener('select', () => { const c = $('code'), l = c.value.length; if (c.selectionStart !== l || c.selectionEnd !== l) c.setSelectionRange(l, l); });
async function enter() {
  const code = digits($('code').value); if (visit.phase !== 'code' || code.length !== 6 || busy) return; busy = true; send('ask'); const r = await ask({ do: 'enter', email: mailbox, code, ...pact() }); busy = false;
  if (r.error) { wrong(r.error); type(''); send(r.error === 'code' ? 'wrong' : 'refused'); return; } know(r.person); mark(r.person); send('right', { named: met });
}
// Tells the album on this device which account to match itself with (app/account.mjs). Never the address, never the session.
const NOTE = 'foobow.account.v1'; function mark(person) { try { if (!localStorage.getItem(NOTE)) localStorage.setItem(NOTE, JSON.stringify({ mark: person.mark, seen: [] })); } catch { /* private mode: the album stays as it is */ } }
function know(person) { met = Number.isInteger(person?.name); chosen = met ? person.name : Math.floor(Math.random() * COUNT); }
$('second').addEventListener('click', async () => { if (busy || resting) return; busy = true; rest(); present(); const r = await ask({ do: 'code', email: mailbox, ...pact() }); busy = false; if (r.error) wrong(r.error); else { trouble = null; note = 'sentAgain'; } type(''); present(); $('code').focus(); });
$('third').addEventListener('click', () => send('other'));

function turn(by) { chosen = (chosen + by + COUNT) % COUNT; if (!visit.reduced) { ripple(act, HEART[0], HEART[1], .7); $('named').classList.remove('turning'); void $('named').offsetWidth; $('named').classList.add('turning'); } present(); wake(); }
$('before').addEventListener('click', () => turn(-1)); $('next').addEventListener('click', () => turn(1));
$('primary').addEventListener('click', async () => {
  if (isMoving(visit)) { send('skip'); return; } if (visit.phase !== 'name' || busy) return;
  busy = true; present(); const r = await ask({ do: 'name', name: chosen }); busy = false; if (r.error === 'signin') { visit = createVisit({ reduced: visit.reduced }); send('guest'); wrong('signin'); present(); } else if (r.error) { wrong(r.error); present(); } else { met = false; send('take'); }
});
$('rename').addEventListener('click', () => send('rename'));
const away = to => { const home = params.get('from'); location.assign(!to && home && /^\/(?![\/\\])/.test(home) ? home : `../../app/?view=profile&page=${to || 'account'}&lang=${locale}`); };
$('back').addEventListener('click', () => away()); $('album').addEventListener('click', () => away('album')); $('sound').addEventListener('click', () => { sound.toggle(); present(); });
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });
addEventListener('keydown', e => { if (visit.phase !== 'name' || e.target.closest?.('select')) return; if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });
// a touch on the water still makes a ring, whatever else is going on
$('scene').addEventListener('pointerdown', e => { if (visit.reduced || !scene || e.button > 0) return; if (visit.phase === 'code') { $('code').focus(); } const p = scene.onWater(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (p && Math.hypot(p[0], p[1]) < 40) { ripple(act, p[0], p[1], .6); wake(); } });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0;
function live(dt) { const was = visit.phase; visit = tick(visit, dt); move(dt); sound.follow({ events: act.events, breath: act.breath, dawn: act.dawn, many: .1 + .1 * act.lit, near: 1, warm: act.lit || act.own.heat > .3 ? 1 : .25 }); if (visit.phase !== was) { if (visit.phase === 'code') type(''); present(); lead(); } }
function draw(dt) { act.tall = tall(); scene.render(eye.pose(visit, act, dt, visit.reduced), dt, act); if (['code', 'asking'].includes(visit.phase)) [...$('digits').children].forEach((b, i) => { const l = act.six[i], [x] = scene.onScreen(l.x, 0, l.z), [, y] = scene.onScreen(l.x, 0, l.z + .30 * l.size); b.style.transform = `translate(${((x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - y) / 2 * innerHeight + 8).toFixed(1)}px)`; }); }
function loop(now) { frame = 0; if (!scene || still || document.hidden) return; const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now; if (params.has('hold')) return; governor = observe(governor, ms); if (scene.setLevel(governor.level)) { root.classList.toggle('weak', governor.level > 2); fit(); } if (visit.reduced) { move(1e-6); draw(0); } else { live(dt); draw(dt); wake(); } }
const wake = () => { if (!frame && scene && !still) frame = requestAnimationFrame(loop); }, fit = () => { if (scene && !still) { scene.resize(innerWidth, innerHeight); if (visit.reduced) { act.tall = tall(); move(1e-6); draw(0); } } };
addEventListener('resize', () => { fit(); wake(); }); document.addEventListener('visibilitychange', () => { last = 0; sound.hold(document.hidden); wake(); });
// Coming back with the browser's own button shows the page as it was left; who is signed in is asked again.
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; if (visit.reduced) visit = step(visit, 'skip'); move(1e-6); present(); wake(); });
function rest_still() { still = true; root.classList.remove('awake'); scene = null; visit = step({ ...visit, reduced: true }, 'skip'); present(); }
move(1e-6); present();
ask().then(r => { if (r.open === false) send('closed'); else if (r.error) { send('guest'); wrong('away'); present(); } else if (r.person) { know(r.person); mark(r.person); send('known', { named: met }); if (met && params.has('rename')) send('rename'); } else send('guest'); });
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const { createScene } = await import('../../together/src/engine/scene.mjs');
  scene = await createScene($('lake'), { pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest_still });
  scene.resize(innerWidth, innerHeight); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); root.classList.toggle('weak', governor.level > 2); present(); wake();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest_still(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still. They cannot sign anybody in: only the server can.
if (params.has('debug')) window.__study = { get visit() { return visit; }, get act() { return act; }, get scene() { return scene; }, get governor() { return governor; }, send, draw, type, turn, run(seconds, show = true, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) { live(dt); eye.pose(visit, act, dt); } if (show) draw(1 / 60); } };
