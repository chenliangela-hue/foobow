import test from 'node:test';
import assert from 'node:assert/strict';
import { createGovernor, observe, firstLevel, fitPixels, LEVELS } from '../src/quality.mjs';

const feed = (g, ms, n) => { for (let i = 0; i < n; i++) g = observe(g, ms); return g; };

test('a struggling device steps down and stops at the floor', () => {
  let g = createGovernor(1);
  g = feed(g, 34, 60); assert.equal(g.level, 2);
  g = feed(g, 80, 3000); assert.equal(g.level, LEVELS.length - 1);
});

test('a very slow device is rescued within about a second, two levels at a time', () => {
  const g = feed(createGovernor(0), 90, 14);
  assert.equal(g.level, 2);
});

test('one long frame is forgiven', () => {
  let g = feed(createGovernor(1), 12, 60);
  g = observe(g, 400); g = observe(g, 120); g = feed(g, 12, 60);
  assert.equal(g.level, 1);
});

test('quality never oscillates: after stepping down it does not climb back', () => {
  let g = feed(createGovernor(0), 40, 40);
  const low = g.level;
  g = feed(g, 8, 4000);
  assert.equal(g.level, low);
});

test('the first guess suits the chip: discrete sharp, integrated and phones lighter, unknown in between', () => {
  assert.equal(firstLevel('ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 Ti Direct3D11)', 2), 0);
  assert.equal(firstLevel('ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 Ti Direct3D11)', 1), 1);
  assert.equal(firstLevel('ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)', 2), 1);
  assert.equal(firstLevel('ANGLE (Intel, Intel(R) UHD Graphics Direct3D11)', 1), 4);
  assert.equal(firstLevel('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)', 1), 3);
  assert.equal(firstLevel('Adreno (TM) 640', 3), 3);
  assert.equal(firstLevel('Google SwiftShader', 1), LEVELS.length - 1);
  assert.equal(firstLevel('', 1), 2);
});

test('a huge window never costs more pixels than the level allows, a phone keeps its sharpness', () => {
  for (const q of LEVELS) { const r = fitPixels(q, 2560, 1440, 2); assert.ok(2560 * 1440 * r * r <= q.pixels * 1e6 + 1); }
  assert.equal(fitPixels(LEVELS[1], 390, 844, 3), 1.25);
  assert.equal(fitPixels(LEVELS[2], 1440, 900, 1), 1);
});
