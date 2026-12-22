import test from 'node:test';
import assert from 'node:assert/strict';
import { pick } from '../src/engine/crowd.mjs';

// one plane: only what lies in front of the eye (z < 0) is visible
const front = [{ x: 0, y: 0, z: -1, w: 0 }], eye = { x: 0, y: 0, z: 0 };
const stone = (z, r = .2) => ({ x: 0, y: 0, z, r });

test('stones behind the eye are never drawn', () => {
  const { near, far } = pick([stone(4), stone(-3)], eye, front);
  assert.deepEqual([...near, ...far], [1]);
});

test('a stone that only reaches into view is still drawn', () => {
  const { near } = pick([stone(.15)], eye, front);
  assert.deepEqual(near, [0]);
});

test('large on screen gets the fine mesh, small gets the light one', () => {
  const { near, far } = pick([stone(-1), stone(-20), stone(-20, 3)], eye, front);
  assert.deepEqual(near, [0, 2]); assert.deepEqual(far, [1]);
});

test('the closest is drawn first, so what it hides costs nothing', () => {
  const { near } = pick([stone(-3, 1), stone(-1, 1), stone(-2, 1)], eye, front);
  assert.deepEqual(near, [1, 2, 0]);
});

test('a pebble too far to see is left out', () => {
  const { near, far } = pick([stone(-40, .05)], eye, front);
  assert.equal(near.length + far.length, 0);
});
