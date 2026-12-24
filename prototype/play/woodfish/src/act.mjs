// Everything that moves: the mallet, the sound that spreads, rain that slows as it passes, clouds that part. Numbers in, numbers out.
import { FISH, STRIKE, MOUTH, LATE, LATE_STEP, on } from './place.mjs';
const { sin, cos, exp, min, max, PI } = Math, clamp = n => max(0, min(1, n)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const RAIN = 3.1, CONTACT = .075;                  // how fast rain falls here, metres a second; from the touch to the knock, seconds
export function createAct(visit) {
  return advance({ seen: visit.knocks, swing: 9, due: false, knocks: Array.from({ length: 4 }, () => ({ at: [0, 0, 0], age: 99 })), next: 0, fall: 0, held: 0, past: new Float32Array(1024), times: new Float32Array(1024).fill(-1), head: 0, late: new Float32Array(LATE + 1), clock: 0, slow: 1,
    calm: visit.calm, moon: 0, rain: 1, focus: 0, kick: 0, push: 0, inside: 0, glow: FISH.map(() => 0), turns: FISH.map(f => f.turn), lift: 0, eye: { ...FISH[visit.fish] }, hits: 0, wind: .3, mallet: null, chosen: visit.fish }, visit, 0);
}
export function knock(act, i, at = MOUTH) { act.knocks[act.next] = { at: on(i, at), age: 0 }; act.next = (act.next + 1) % 4; act.push = min(act.push + 1.15, 2); act.inside = 1; act.hits++; }
export function advance(act, visit, dt) {
  const toward = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)), { phase } = visit, playing = phase === 'play' || phase === 'rest', f = FISH[visit.fish];
  act.clock += dt; if (visit.knocks !== act.seen) { if (visit.knocks > act.seen) { act.swing = 0; act.due = true; } act.seen = visit.knocks; }
  act.swing += dt; if (act.due && act.swing >= CONTACT) { act.due = false; knock(act, visit.fish); }
  let youngest = 99; for (const k of act.knocks) { k.age += dt; youngest = min(youngest, k.age); }
  // Rain nearly stops as the sound goes by, hangs a while, and lets go again.
  act.slow = youngest > 9 ? 1 : .035 + .965 * smooth(.95, 3.3, youngest); act.fall += RAIN * dt; act.held += RAIN * (1 - act.slow) * dt;
  act.head = (act.head + 1) % 1024; act.past[act.head] = act.held; act.times[act.head] = act.clock;
  for (let i = 0, j = 0; i <= LATE; i++) { const when = act.clock - i * LATE_STEP; while (j < 1022 && act.times[(act.head - j - 1 + 1024) % 1024] >= when) j++; const a = (act.head - j + 1024) % 1024, b = (a + 1023) % 1024, ta = act.times[a], tb = act.times[b]; act.late[i] = tb < 0 || ta <= tb || ta < when ? act.past[a] : act.past[b] + (act.past[a] - act.past[b]) * clamp((when - tb) / (ta - tb)); }
  act.calm = toward(act.calm, visit.calm, 1.6); act.rain = max(0, 1 - act.calm * 1.03) ** 1.15; act.moon = toward(act.moon, smooth(.55, 1, visit.calm), .9);
  act.focus = toward(act.focus, playing && youngest < 1.9 ? 1 : 0, youngest < 1.9 ? 6 : 1.1);
  { const n = Math.ceil(dt * 90), h = dt / n; for (let i = 0; i < n; i++) { act.push += (-act.kick * 240 - act.push * 11) * h; act.kick += act.push * h; } } // small steps, or slow frames would shake it apart
  act.inside = toward(act.inside, 0, 1.9);
  act.glow = act.glow.map((g, i) => toward(g, phase === 'choose' && i === visit.fish ? .75 + .25 * sin(visit.clock * 1.8) : 0, 5)); act.turns = act.turns.map((v, i) => toward(v, i === visit.fish && !['arrive', 'approach', 'choose'].includes(phase) ? FISH[i].face : FISH[i].turn, 1.7)); for (const k of ['x', 'z', 's']) act.eye[k] = toward(act.eye[k], f[k], 3.2); act.fine = phase === 'near' && visit.t > .8 || playing || phase === 'rise' ? visit.fish : -1; act.wind = toward(act.wind, .25 + .2 * sin(act.clock * .3), .6);
  act.lift = toward(act.lift, playing || phase === 'near' && visit.t > 1.5 ? 1 : phase === 'rise' || phase === 'shore' ? 0 : 0, 2.2); act.mallet = mallet(act, visit, f); return act;
}
// Where the mallet is: it rests on the table, or waits before the fish, or swings. head: its middle; axis: from the head to the hand.
function mallet(act, visit, f) {
  const k = f.s / .142, t = act.swing, r = .0175 * (.62 + .38 * k), hover = .150 + .004 * sin(act.clock * 1.1);
  // down in CONTACT seconds, then thrown back a little further than it came from, and settling
  const away = t < CONTACT ? hover * (1 - (t / CONTACT) ** 2.2) : hover * (1 - exp(-(t - CONTACT) * 9) * cos((t - CONTACT) * 10)) , at = on(visit.fish, STRIKE), c = cos(f.face), s = sin(f.face), dir = [.66, .50, .56], out = [c * dir[0] + s * dir[2], dir[1], -s * dir[0] + c * dir[2]];
  const play = at.map((v, i) => v + out[i] * (away + r * .95)), rest = [f.x + f.s * 1.42 + .02, .50 + r + .006, f.z + .10], u = act.lift * act.lift * (3 - 2 * act.lift), tip = 1 - away / hover;
  const ax = n => { const l = Math.hypot(...n); return n.map(v => v / l); }, axisPlay = ax([.47, -.46 - .14 * tip, .76]), axisRest = ax([.16, .012, 1]), arc = sin(PI * u) * .12;
  return { head: rest.map((v, i) => v + (play[i] - v) * u + (i === 1 ? arc : 0)), long: 1 + 1.5 * u, axis: ax(axisRest.map((v, i) => v + (axisPlay[i] - v) * u)), r };
}
