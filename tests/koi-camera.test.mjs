import test from 'node:test';
import assert from 'node:assert/strict';
import { poseFor, look, LOOK, ahead, guideTarget, LOOP } from '../prototype/play/koi-release/src/camera-path.mjs';
import { createKoi, depart, guide, notice, swim } from '../prototype/play/koi-release/src/koi-brain.mjs';
import { createVisit, step, tick } from '../prototype/play/koi-release/src/visit.mjs';

const at = (phase, t = 0, extra = {}) => ({ ...createVisit(), phase, t, ...extra });

for (const aspect of [1440 / 900, 1280 / 680, 820 / 1180, 390 / 844]) {
  test(`one unbroken camera, level horizon, aspect ${aspect.toFixed(2)}`, () => {
    let v = createVisit(), last = poseFor(v, aspect), crossings = 0;
    const script = { 30: 'enter', 160: 'ripple', 220: 'near', 240: 'release', 520: 'dive', 700: 'surface' };
    for (let i = 0; i < 900; i++) {
      if (script[i]) v = step(v, script[i]);
      v = tick(v, 1 / 60);
      const p = poseFor(v, aspect);
      assert.ok(Math.hypot(p.x - last.x, p.y - last.y, p.z - last.z) < .34, `jump in ${v.phase} at ${v.t}`);
      assert.ok(Math.abs(p.pitch - last.pitch) < .06, `pitch snap in ${v.phase}`);
      assert.equal(p.roll, 0);
      if (Math.sign(p.y) !== Math.sign(last.y)) crossings++;
      last = p;
    }
    assert.equal(crossings, 2, 'the waterline is crossed once down and once up');
  });
}

// Project the actual swimming koi, including steering lag, onto a level perspective camera.
// Horizontal coordinates of -1 and 1 are the left and right edges.
function projectX(pose, aspect, x, y, z) {
  const dx = x - pose.x, dz = z - pose.z;
  const across = dx * Math.cos(pose.yaw) - dz * Math.sin(pose.yaw);
  const along = -dx * Math.sin(pose.yaw) - dz * Math.cos(pose.yaw);
  const depth = along * Math.cos(pose.pitch) + (y - pose.y) * Math.sin(pose.pitch);
  assert.ok(depth > 0, 'koi is ahead of the camera');
  return across / (depth * aspect * Math.tan(pose.fov * Math.PI / 360));
}

function extent(pose, aspect, koi) {
  return Math.max(...[-.55, .47].map(end => {
    const x = koi.x + end * Math.cos(koi.heading), z = koi.z + end * Math.sin(koi.heading);
    return Math.abs(projectX(pose, aspect, x, koi.y, z));
  }));
}

test('a quick release and a long wait both leave space for the first turn in portrait', () => {
  const aspect = 390 / 844;
  for (const dwell of [5, 10, 21]) {
    const koi = createKoi({ x: -1.15, y: -.55, z: -2.5, heading: .4 });
    let v = step(createVisit(), 'enter');
    const advance = () => {
      swim(koi, 1 / 60);
      v = tick(v, 1 / 60);
      if (v.bond === 'called' && koi.mood === 'near') v = step(v, 'near');
    };
    for (let i = 0; i < 132; i++) advance();
    notice(koi, { x: .02, z: -.12 });
    v = step(v, 'ripple');
    for (let i = 0; i < dwell * 60; i++) advance();
    v = step(v, 'release');
    assert.equal(v.phase, 'release');
    depart(koi, { x: -2.4, z: -17 });
    for (let i = 0; i < 205; i++) {
      assert.ok(extent(poseFor(v, aspect, koi), aspect, koi) < 1, 'cropped after ' + dwell + 's');
      advance();
    }
    assert.equal(v.phase, 'choose');
  }
});

test('390 × 844 keeps the nose and tail in view through a full forward swim', () => {
  const aspect = 390 / 844;
  let v = at('swim', 0, { clock: 18, forward: true, dived: true });
  const koi = createKoi({ ...ahead(0, 4.6, -.5, -.15), heading: -Math.PI / 2 });
  let worst = 0;
  for (let i = 0; i < 60 * 95; i++) {
    v = tick(v, 1 / 60);
    guide(koi, guideTarget(v, aspect));
    swim(koi, 1 / 60);
    worst = Math.max(worst, extent(poseFor(v, aspect, koi), aspect, koi));
  }
  assert.ok(v.travel >= LOOP * 2 * Math.PI);
  assert.ok(worst < 1, 'furthest edge distance ' + worst.toFixed(3));
});

test('the swimming guide stays above the desktop caption as the lake deepens', () => {
  const aspect = 1440 / 900;
  let v = at('swim', 0, { clock: 18, forward: true, dived: true });
  const koi = createKoi({ ...ahead(0, 4.6, -.5, -.15), heading: -Math.PI / 2 });
  for (let i = 0; i < 60 * 10; i++) {
    v = tick(v, 1 / 60);
    guide(koi, guideTarget(v, aspect));
    swim(koi, 1 / 60);
    const p = poseFor(v, aspect);
    const distance = (p.x - koi.x) * Math.sin(p.yaw) + (p.z - koi.z) * Math.cos(p.yaw);
    const lowest = Math.atan2(koi.y - .13 - p.y, distance - .55) - p.pitch;
    const bottom = .5 - .5 * Math.tan(lowest) / Math.tan(p.fov * Math.PI / 360);
    assert.ok(bottom < .83, 'tail reaches the controls');
  }
});

test('staying ashore and resurfacing both settle at the same lake view', () => {
  for (const aspect of [1440 / 900, 390 / 844]) {
    const home = poseFor(at('shore', 10), aspect);
    const dive = poseFor(at('shore', 10, { dived: true, travel: 16 }), aspect);
    for (const key of Object.keys(home)) assert.ok(Math.abs(home[key] - dive[key]) < 1e-8, key);
  }
});

test('the sunset stays inside the portrait frame while the lens crosses the waterline', () => {
  const aspect = 390 / 844;
  const crossing = poseFor(at('dive', 1.02), aspect);
  for (const x of [16.1 - 2.37, 16.1 + 2.37]) {
    assert.ok(Math.abs(projectX(crossing, aspect, x, 13.4, -49)) < 1);
  }
});

test('looking around is bounded and never faster than 30 degrees a second', () => {
  let l = { yaw: 0, pitch: 0, aimYaw: 0, aimPitch: 0 };
  l = { ...l, aimYaw: 9, aimPitch: 9 };
  for (let i = 0; i < 1200; i++) {
    const n = look(l, 1 / 60);
    assert.ok(Math.abs(n.yaw - l.yaw) <= LOOK.rate / 60 + 1e-9);
    l = n;
  }
  assert.ok(l.pitch <= LOOK.pitch + 1e-9);
});
