import test from 'node:test';
import assert from 'node:assert/strict';
import { poseFor, look, LOOK } from '../src/camera-path.mjs';
import { createVisit, step, tick } from '../src/visit.mjs';

const at = (phase, t = 0, extra = {}) => ({ ...createVisit(), phase, t, ...extra });

for (const aspect of [16 / 9, 1280 / 680, 1, 390 / 844]) {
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
