import test from 'node:test'; import assert from 'node:assert/strict';
// Safari cannot blur canvas drawings, so the koi's close-up leaves use this instead.
test('a blur worked out by hand spreads like a true one, and keeps its colour', async () => {
  const { blurPixels } = await import(new URL('../prototype/play/koi-release/src/engine/soft.mjs', import.meta.url)), w = 101, d = new Uint8ClampedArray(w * w * 4);
  for (let y = 30; y < 71; y++) for (let x = 30; x < 71; x++) d.set([200, 100, 50, 255], (y * w + x) * 4);
  blurPixels(d, w, w, 6); const at = (x, y) => [...d.slice((y * w + x) * 4, (y * w + x) * 4 + 4)];
  assert.ok(at(50, 50)[3] > 250); assert.ok(Math.abs(at(30, 50)[3] - 132) < 8, 'half as strong at the edge'); assert.ok(at(5, 50)[3] < 2); assert.deepEqual(at(20, 50), at(50, 20));
  const [r, g, b] = at(27, 50); assert.ok(Math.abs(r - 200) < 4 && Math.abs(g - 100) < 4 && Math.abs(b - 50) < 4, 'no dark rim');
});
