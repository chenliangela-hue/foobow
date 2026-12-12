import { test } from 'node:test';
import assert from 'node:assert/strict';
import { waterPath, canPlace, mosaicPieces, streamLayout, trayLayout, plantDeck, rotate } from '../prototype/app/quiet-games-rules.mjs';
import { createBloom } from '../prototype/assets/lake/scene.mjs';

test('alternate boards are solvable, independent and repeatable', () => {
  for (const round of [0, 1]) {
    const { masks, source, outlet } = streamLayout(round);
    assert.equal(source, round ? 8 : 4);
    assert.equal(outlet, source + 3);
    assert.equal(waterPath(masks, 4, source).has(outlet), false);
    const cells = Array(16).fill('');
    const anchors = round ? [0, 5, 2, 10] : [0, 3, 8, 10];
    for (const [index, piece] of trayLayout(round).entries()) {
      const footprint = canPlace(cells, piece, anchors[index]);
      assert.equal(footprint.length, 4);
      footprint.forEach(cell => { cells[cell] = 'full'; });
    }
    masks.forEach((mask, i) => {
      for (let turn = 0; turn < 3 - i % 2; turn++) masks[i] = rotate(masks[i]);
    });
    assert.ok(waterPath(masks, 4, source).has(outlet));
    masks.fill(0);
    assert.ok(streamLayout(round).masks.some(Boolean));
  }
  assert.deepEqual(plantDeck(3, () => .99), [0,1,2,0,1,2]);
});

test('late graphics never attach to a closed puzzle and unavailable graphics stop retrying', async () => {
  let requests = 0;
  const events = [];
  const host = { isConnected: true };
  const view = createBloom(host, () => true, async () => {
    requests++;
    return { bloom: (_, progress) => events.push(progress), clearBloom: () => events.push('closed') };
  });
  const stale = view.show(.1);
  view.close();
  await stale;
  assert.deepEqual(events, []);
  await Promise.all([view.show(.4), view.show(.8)]);
  view.close();
  assert.deepEqual(events, [.8, 'closed']);
  assert.equal(requests, 1);
  let failures = 0;
  const unavailable = createBloom(host, () => true, async () => {
    failures++;
    throw new Error('unavailable');
  });
  await unavailable.show(1);
  await unavailable.show(1);
  assert.equal(failures, 1);
});

test('water follows matching openings from spring to pond', () => {
  assert.deepEqual([...waterPath([10, 10, 10, 10], 4, 0)], [0, 1, 2, 3]);
  assert.deepEqual([...waterPath([10, 5, 10, 10], 4, 0)], [0]);
  assert.deepEqual([...waterPath([10, 10, 0, 10], 2, 0)], [0, 1]);
});

test('mosaic pieces can fill the tray without wrapping or overlapping', () => {
  const board = Array(16).fill('');
  for (const [piece, anchor] of mosaicPieces.map((piece, index) => [piece, [0, 3, 8, 10][index]])) {
    const cells = canPlace(board, piece, anchor);
    assert.equal(cells.length, 4);
    for (const cell of cells) board[cell] = 'filled';
  }
  assert.ok(board.every(Boolean));
  assert.deepEqual(canPlace(Array(16).fill(''), mosaicPieces[0], 3), []);
  assert.deepEqual(canPlace(board, mosaicPieces[0], 0), []);
});
