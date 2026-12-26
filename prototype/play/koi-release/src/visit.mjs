// The visit: pure rules, no DOM, no GPU, no clock of its own.
// Every screen, renderer and test reads this one value.
//
//   arrive ─enter→ approach ⇢ meet ─release→ release ⇢ choose ─dive→ dive ⇢ swim
//     ↑                                                  └─stay→ shore ⇠ rise ←surface─┘
//     └──────────────────────────── again ───────────────────┘
//
// ⇢ passages are timed and can be skipped. Every other state waits for the visitor.

export const DURATION = { approach: 2.1, release: 3.4, dive: 1.8, rise: 1.6 };
const NEXT = { approach: 'meet', release: 'choose', dive: 'swim', rise: 'shore' };

export function createVisit({ reduced = false } = {}) {
  return {
    phase: 'arrive', t: 0, clock: 0,
    bond: 'away',        // away → called → near
    lean: 0,             // how far the visitor has leaned toward the koi, 0–1
    travel: 0, pace: 0, forward: false,
    dived: false, paused: false, reduced
  };
}

export const isMoving = v => v.phase in DURATION;

function go(v, phase, extra) {
  const next = { ...v, ...extra, phase, t: 0 };
  return v.reduced && phase in NEXT ? go(next, NEXT[phase]) : next;
}

export function step(v, event) {
  if (event === 'again') return createVisit(v);
  if (event === 'pause') return v.paused ? v : { ...v, paused: true, forward: false };
  if (event === 'resume') return v.paused ? { ...v, paused: false } : v;
  if (event === 'back') {
    if (v.phase === 'swim' || v.phase === 'dive') return go(v, 'rise', { paused: false, forward: false });
    return createVisit(v);
  }
  if (v.paused) return v;
  if (event === 'skip') return isMoving(v) ? go(v, NEXT[v.phase], { lean: v.phase === 'release' ? 1 : v.lean }) : v;

  switch (v.phase + ' ' + event) {
    case 'arrive enter': return go(v, 'approach');
    case 'meet ripple': return { ...v, bond: v.bond === 'near' ? 'near' : 'called' };
    case 'meet near': return v.bond === 'called' ? { ...v, bond: 'near' } : v;
    case 'meet release': return v.bond === 'near' ? go(v, 'release') : v;
    case 'choose dive': return go(v, 'dive', { dived: true, travel: 0, pace: 0 });
    case 'choose stay': return go(v, 'shore');
    case 'swim surface': return go(v, 'rise', { forward: false });
    case 'swim forward': return v.forward ? v : { ...v, forward: true };
    case 'swim drift': return v.forward ? { ...v, forward: false } : v;
    default: return v;
  }
}

export function tick(v, dt) {
  if (v.paused || !(dt > 0) || !Number.isFinite(dt)) return v;
  dt = Math.min(dt, .1);            // a sleeping tab resumes where it was
  const ease = 1 - Math.exp(-dt * 1.5);
  const next = { ...v, t: v.t + dt, clock: v.clock + dt };
  if (v.bond === 'near') next.lean = v.reduced ? 1 : v.lean + (1 - v.lean) * ease;
  if (v.phase === 'swim' && !v.reduced) {
    next.pace = v.pace + ((v.forward ? .95 : .2) - v.pace) * ease;
    next.travel = v.travel + next.pace * dt;
  }
  return isMoving(v) && next.t >= DURATION[v.phase] ? go(next, NEXT[v.phase]) : next;
}

// The only thing a visit leaves behind. Same record the East Lake screens already read.
export function keepsake(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return { place: 'lake', fish: 'kohaku', activity: 'release-fish', version: 1, date: day };
}
