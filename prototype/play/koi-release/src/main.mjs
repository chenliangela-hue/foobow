// Puts the pieces together: rules (visit), life (koi-brain), eye (camera-path), picture (stage), words and sound.
import { createVisit, step, tick, isMoving, keepsake } from './visit.mjs';
import { createKoi, swim, notice, depart, guide } from './koi-brain.mjs';
import { poseFor, look, ahead, guideTarget } from './camera-path.mjs';
import { createGovernor, observe, firstLevel } from './quality.mjs';
import { COPY, LOCALES, NAMES, pickLocale } from './copy.mjs';
import { createSound } from './sound.mjs';

const $ = id => document.getElementById(id), root = document.documentElement, params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = 'foobow.visits.v1', CALL_AT = { x: .02, z: -.12 };
const seedLake = () => [createKoi({ x: -1.15, z: -2.5, y: -.55, heading: .4, seed: 1, home: { x: -.7, z: -2.45, r: .95 } }), createKoi({ x: 1.6, z: -7, y: -1.1, heading: -1.2, seed: 2 }), createKoi({ x: -1.4, z: -8, y: -1, heading: -1.8, seed: 3 })];

let visit = createVisit({ reduced: calm.matches }), koi = seedLake(), gaze = { yaw: 0, pitch: 0, aimYaw: 0, aimPitch: 0 };
let locale = pickLocale(params.get('lang') || localStorage.getItem('foobow.locale.v1') || navigator.language), stage = null, governor = createGovernor(), evening = 0, moment = null, kept = false, still = false;
// No score in this public copy: put a cleared track's URL here (rights: #147). Water and ripple sounds need no file.
const MUSIC = null, sound = createSound(MUSIC), t = k => COPY[locale][k];

// ---------------------------------------------------------------- words
let spoken = '';
function say(text) {
  if (text === spoken) return; spoken = text; const el = $('line'); el.classList.add('turning');
  setTimeout(() => { el.textContent = spoken; el.classList.remove('turning'); }, visit.reduced ? 0 : 240);
}
function present() {
  const { phase, bond, paused } = visit; root.dataset.phase = phase; root.lang = locale; document.title = `${t('title')} · Foobow 福报`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $('whereFish').textContent = phase === 'swim' ? t('view') : t('fish');
  $('back').querySelector('span').textContent = t(phase === 'swim' || phase === 'dive' ? 'surface' : 'map');
  $('pause').setAttribute('aria-pressed', paused); $('pause').setAttribute('aria-label', t(paused ? 'resume' : 'pause')); $('pause').title = t(paused ? 'resume' : 'pause');
  $('sound').setAttribute('aria-pressed', sound.on); $('sound').setAttribute('aria-label', t(sound.on ? 'silence' : 'sound')); $('sound').title = t(sound.on ? 'silence' : 'sound');
  const button = { arrive: 'enter', approach: 'skip', meet: bond === 'near' ? 'release' : 'call', release: 'skip', choose: 'dive', dive: 'skip', swim: 'forward', rise: 'skip' }[phase];
  $('primary').querySelector('span').textContent = button ? t(button) : ''; $('primary').classList.toggle('pill', button !== 'skip'); $('primary').classList.toggle('plain', button === 'skip'); $('primary').querySelector('svg').style.display = ['skip', 'call', 'forward'].includes(button) ? 'none' : '';
  $('primary').hidden = phase === 'swim' && visit.reduced;
  $('second').hidden = phase !== 'choose'; $('second').textContent = t('stay');
  say(paused ? t('paused') : !stage && !still && phase !== 'arrive' ? t('waking') : { arrive: '', approach: '', meet: t(bond === 'near' ? 'near' : bond === 'called' ? 'coming' : 'meet'), release: t('wish'), choose: t('choose'), dive: '', swim: t('look'), rise: '', shore: '' }[phase]);
  $('farewell').hidden = phase !== 'shore'; $('keep').textContent = t(kept ? 'kept' : 'keep'); $('keep').disabled = kept; $('cardSave').querySelector('span').textContent = '↓ PNG';
  if (still) { $('notice').hidden = false; $('notice').textContent = t('still'); $('still').src = `assets/still-${phase === 'swim' ? 'swim' : ['meet', 'release', 'choose'].includes(phase) ? 'meet' : 'shore'}.webp`; }
}

// ---------------------------------------------------------------- the visit
function send(event) {
  const before = visit; visit = step(visit, event); if (visit === before) return;
  const from = before.phase, to = visit.phase;
  if (event === 'release') { capture(); depart(koi[0], { x: -2.4, z: -17 }); stage?.water.touch(koi[0].x - .3, koi[0].z + .2, .55, .16, 2.6); sound.sweep(); }
  if (event === 'again' || to === 'arrive') { koi = seedLake(); gaze = { yaw: 0, pitch: 0, aimYaw: 0, aimPitch: 0 }; kept = false; moment = null; }
  if (event === 'dive') { gather(); gaze = { yaw: 0, pitch: 0, aimYaw: 0, aimPitch: 0 }; }
  if (event === 'surface' || (event === 'back' && to !== 'arrive')) { gaze.aimYaw = 0; gaze.aimPitch = 0; }
  if (event === 'pause' || event === 'resume') sound.hold(visit.paused);
  if (from !== to && (visit.reduced || event === 'skip' || to === 'arrive')) cut();
  present(); wake();
  // keyboard and screen-reader visitors land on the next thing to do
  if (from !== to && document.activeElement === document.body && to === 'shore') $('map').focus({ preventScroll: true });
}
// the released koi and two companions wait just ahead of the swimmer
function gather() {
  koi.forEach((k, i) => { const p = ahead(0, [4.6, 3.6, 6][i], [-.5, .9, -1.1][i], [-.15, -.35, -.1][i]); if (i || Math.hypot(k.x, k.z) > 6) Object.assign(k, { x: p.x, z: p.z, y: p.y, heading: -Math.PI / 2 + [.7, 2.6, -.5][i], speed: .3 }); });
}
function capture() { if (!stage || still) return; draw(0); const c = $('lake'); moment = document.createElement('canvas'); moment.width = c.width; moment.height = c.height; moment.getContext('2d').drawImage(c, 0, 0); moment.focus = stage.across(koi[0]); }
let cutting; function cut() { root.classList.add('cut', 'cutting'); clearTimeout(cutting); cutting = setTimeout(() => root.classList.remove('cutting'), 260); }

function call(point = CALL_AT) {
  if (visit.phase !== 'meet' || visit.paused) return;
  stage?.water.touch(point.x, point.z, 1, .13); stage?.lotus.nudge(point.x, point.z, 1); sound.drop();
  notice(koi[0], { x: Math.max(-1.15, Math.min(1.15, point.x)), z: Math.max(-1.3, Math.min(.7, point.z)) }); send('ripple');
  settle();
}
// Without motion the koi is simply there. Runs again when the lake is ready, for a touch that came early.
function settle() {
  if (visit.phase !== 'meet' || visit.bond !== 'called' || !(still || (visit.reduced && stage))) return;
  for (let i = 0; i < 700; i++) swim(koi[0], 1 / 60); if (!still) for (let i = 0; i < 20; i++) stage.water.advance(1 / 20); send('near');
}
$('primary').addEventListener('click', () => { const { phase, bond } = visit; if (phase === 'meet' && bond !== 'near') return call(); send({ arrive: 'enter', approach: 'skip', meet: 'release', release: 'skip', choose: 'dive', dive: 'skip', rise: 'skip' }[phase]); });
$('second').addEventListener('click', () => send('stay'));
$('back').addEventListener('click', leave); $('map').addEventListener('click', leave);
$('again').addEventListener('click', () => send('again'));
$('pause').addEventListener('click', () => send(visit.paused ? 'resume' : 'pause'));
$('sound').addEventListener('click', async () => { await sound.toggle(); present(); });
function leave() { const home = params.get('from'); if (['arrive', 'shore'].includes(visit.phase) && home && /^\/(?!\/)/.test(home)) location.assign(home); else send('back'); }
$('keep').addEventListener('click', () => {
  const mine = keepsake();
  try { const all = JSON.parse(localStorage.getItem(SAVE) || '[]'), list = Array.isArray(all) ? all : []; if (!list.some(v => v.place === mine.place && v.date === mine.date && v.fish === mine.fish)) localStorage.setItem(SAVE, JSON.stringify([...list, mine])); kept = true; present(); } catch { $('keepNote').textContent = t('keptNot'); }
});
$('card').addEventListener('click', async () => { const { drawCard } = await import('./card.mjs'), art = await drawCard(moment || $('still'), COPY[locale], locale), url = art.toDataURL('image/png'); $('cardImage').src = url; $('cardImage').alt = `${t('wish')} ${t('cardLine')}`; $('cardSave').href = url; $('cardBox').showModal(); });
$('cardClose').addEventListener('click', () => $('cardBox').close());
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale;
$('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } present(); });

// ---------------------------------------------------------------- hands
const lake = $('lake'), scene = $('scene'); let drag = null, trail = 0;
const ndc = e => { const r = lake.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
scene.addEventListener('pointerdown', e => {
  drag = { x: e.clientX, y: e.clientY, yaw: gaze.aimYaw, pitch: gaze.aimPitch }; scene.setPointerCapture?.(e.pointerId);
  if (isMoving(visit) && visit.phase !== 'release') return send('skip');
  if (visit.phase === 'meet') { const p = stage?.touchPoint(...ndc(e)); if (p) call(p); else if (still) call(); }
  else if (['release', 'choose', 'arrive', 'shore'].includes(visit.phase) && !visit.paused) { const p = stage?.touchPoint(...ndc(e)); if (p) { stage.water.touch(p.x, p.z, .8, .12); stage.lotus.nudge(p.x, p.z, .8); sound.drop(.7); } }
});
scene.addEventListener('pointermove', e => {
  if (visit.phase === 'swim' && drag) { const k = 1.5 * Math.PI / 180 / 6; gaze.aimYaw = Math.max(-1.4, Math.min(1.4, drag.yaw + (e.clientX - drag.x) * k)); gaze.aimPitch = Math.max(-.44, Math.min(.44, drag.pitch + (e.clientY - drag.y) * k)); }
  else if (drag && visit.phase === 'meet' && !visit.paused && performance.now() - trail > 70) { trail = performance.now(); const p = stage?.touchPoint(...ndc(e)); if (p) { stage.water.touch(p.x, p.z, .32, .09, 4); stage.lotus.nudge(p.x, p.z, .25); } }
});
for (const n of ['pointerup', 'pointercancel']) scene.addEventListener(n, () => { drag = null; });
const hold = v => { send(v ? 'forward' : 'drift'); $('primary').classList.toggle('holding', v); };
$('primary').addEventListener('pointerdown', () => visit.phase === 'swim' && hold(true)); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) $('primary').addEventListener(n, () => visit.phase === 'swim' && hold(false));
const keys = new Set();
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('cardBox').open) { if (visit.paused) send('resume'); else if (visit.phase !== 'arrive') send('back'); return; }
  if (visit.phase !== 'swim') return; const k = e.key;
  if (/^Arrow/.test(k)) { if (e.target.tagName === 'SELECT') return; e.preventDefault(); keys.add(k); }
  if ((k === ' ' || k === 'Enter') && e.target === $('primary') && !e.repeat) { e.preventDefault(); hold(true); }
});
addEventListener('keyup', e => { keys.delete(e.key); if ((e.key === ' ' || e.key === 'Enter') && visit.phase === 'swim') hold(false); });

// ---------------------------------------------------------------- one clock
let last = 0, frame = 0, bubbleIn = 2, scriptFade = 1;
function live(dt) {
  const was = visit.phase; visit = tick(visit, dt); if (visit.phase !== was) { if (visit.phase === 'choose' || visit.phase === 'shore' || visit.phase === 'meet' || visit.phase === 'swim') present(); else present(); }
  const below = ['dive', 'swim', 'rise'].includes(visit.phase);
  if (below) {
    const s = visit.clock, lead = visit.travel;
    guide(koi[0], guideTarget(visit, innerWidth / innerHeight));   // never leaves the frame
    guide(koi[1], ahead(lead, 3.7 + .8 * Math.sin(s * .17 + 2), .5 + 1.5 * Math.sin(s * .24 + 2.6), -.28 + .12 * Math.sin(s * .27)));
    guide(koi[2], ahead(lead, 5.0 + Math.sin(s * .13), -.8 + 1.6 * Math.sin(s * .20 + 4.4), .02 + .14 * Math.sin(s * .22 + 1)));
    const c = ahead(lead, 6.2, -1.6, -.1); stage.shoal.centre.value.lerp(stage.shoal.centre.value.clone().set(c.x, c.y, c.z), Math.min(1, dt * .8));
    if ((bubbleIn -= dt) < 0) { bubbleIn = 1.8 + Math.random() * 3.4; const k = koi[Math.random() < .7 ? 0 : 1]; stage.bubbles.blow(k.x + Math.cos(k.heading) * .5, k.y + .02, k.z + Math.sin(k.heading) * .5, 2 + Math.random() * 4 | 0, .04); }
  }
  koi.forEach((k, i) => { if (i && !below) return; swim(k, dt); });
  const k = koi[0], w = stage.water;
  if (k.y > -.42 && !below) {
    const cx = Math.cos(k.heading), cz = Math.sin(k.heading), near = 1 - Math.min(1, (-k.y - .1) / .32), beat = Math.sin(k.phase - 5);
    w.wake(k.x - cx * .50 - cz * beat * .10, k.z - cz * .50 + cx * beat * .10, .00042 * near * (.4 + k.speed) * k.amp * Math.sign(beat), .10);
    if (k.speed > .3) w.wake(k.x + cx * .42, k.z + cz * .42, .00055 * near * k.speed, .09);
    if (k.mood === 'near' && Math.sin(k.age * 2.3) > .97 && k.age - (k.sipped || 0) > 1.2) { k.sipped = k.age; w.touch(k.x + cx * .5, k.z + cz * .5, .10, .07, 4.2); }
  }
  if (visit.phase === 'meet' && k.mood === 'near' && visit.bond === 'called') send('near');
  const turnX = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), turnY = (keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowDown') ? 1 : 0);
  if (visit.phase === 'swim') { gaze.aimYaw = Math.max(-1.4, Math.min(1.4, gaze.aimYaw - turnX * dt * .9)); gaze.aimPitch = Math.max(-.44, Math.min(.44, gaze.aimPitch + turnY * dt * .6)); }
  gaze = look(gaze, dt);
  const dusk = visit.phase === 'shore' ? 1 : 0; evening += (dusk - evening) * (1 - Math.exp(-dt * (dusk ? .42 : 3)));
}
function draw(dt) {
  const pose = poseFor(visit, innerWidth / innerHeight, koi[0]), under = ['swim', 'rise', 'dive'].includes(visit.phase); pose.yaw += gaze.yaw; pose.pitch += gaze.pitch;
  const s = visit.clock; if (!visit.reduced) { pose.x += .035 * Math.sin(s * .31); pose.y += pose.y > .4 ? .018 * Math.sin(s * .43) : pose.y < -.45 ? .014 * Math.sin(s * .6) : 0; }
  stage.cast.forEach((c, i) => { c.group.visible = i === 0 || under; c.show(koi[i]); }); stage.shadows(koi); stage.shoal.mesh.visible = under;
  sound.submerge(pose.y < 0); stage.render(pose, dt, { fade: scriptFade, evening });
}
function loop(now) {
  frame = 0; if (!stage || still || document.hidden) return;
  const ms = now - last, dt = last ? Math.min(ms / 1000, .1) : 0; last = now;
  if (!visit.paused && !params.has('hold')) { governor = observe(governor, ms); if (stage.setLevel(governor.level)) fit(); live(visit.reduced ? 0 : dt); draw(visit.reduced ? 0 : dt); if (!visit.reduced) wake(); }
}
const wake = () => { if (!frame && stage && !still) frame = requestAnimationFrame(loop); };
const fit = () => { if (stage && !still) { stage.resize(innerWidth, innerHeight); if (visit.paused || visit.reduced) draw(0); } };
addEventListener('resize', () => { fit(); wake(); });
document.addEventListener('visibilitychange', () => { last = 0; sound.hold(document.hidden || visit.paused); wake(); });
calm.addEventListener('change', () => { visit = { ...visit, reduced: calm.matches }; present(); wake(); });

function rest() { still = true; root.classList.remove('awake'); stage = null; if (isMoving(visit)) visit = step(visit, 'skip'); visit = { ...visit, reduced: true }; present(); settle(); }
present();
try {
  if (params.has('still')) throw new Error('still pictures requested');
  const [{ createStage }, vista] = await Promise.all([import('./engine/stage.mjs'), fetch(new URL('../assets/vista.webp', import.meta.url)).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none' }))]);
  stage = await createStage(lake, { vista, pickLevel: chip => { governor = createGovernor(params.has('level') ? +params.get('level') : firstLevel(chip, devicePixelRatio)); return governor.level; }, checks: params.has('debug'), onLost: rest });
  stage.resize(innerWidth, innerHeight); stage.water.advance(1 / 60);
  // rehearse the waterline once, unseen, so the first dive does not stumble
  stage.cast.forEach((c, i) => { c.group.visible = true; c.show(koi[i]); }); stage.shoal.mesh.visible = true; stage.render({ ...poseFor(visit, innerWidth / innerHeight), y: .02, pitch: 0 }, 0, { fade: 0 });
  await new Promise(r => setTimeout(r)); draw(1 / 60); await new Promise(r => setTimeout(r)); root.classList.add('awake'); present(); wake(); settle();
} catch (error) { console.info('Foobow: still pictures.', error.message); rest(); }

// Review tools: ?debug lets a reviewer or a test hold any moment still.
if (params.has('debug')) window.__lake = {
  get visit() { return visit; }, set visit(v) { visit = { ...visit, ...v }; present(); }, get koi() { return koi; }, get stage() { return stage; }, get governor() { return governor; }, send, call, draw, gaze: g => { gaze = { ...gaze, ...g }; }, evening: v => { evening = v; },
  run(seconds, dt = 1 / 60) { for (let i = 0; i < seconds / dt; i++) { live(dt); stage.water.advance(dt); stage.lotus.drift(dt, 0); } draw(dt); }
};
