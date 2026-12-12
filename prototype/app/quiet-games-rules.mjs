const directions = [
  { opening: 1, opposite: 4, row: -1, column: 0 },
  { opening: 2, opposite: 8, row: 0, column: 1 },
  { opening: 4, opposite: 1, row: 1, column: 0 },
  { opening: 8, opposite: 2, row: 0, column: -1 },
];

export function waterPath(board, width, source) {
  const wet = new Set();
  const pending = board[source] & 8 ? [source] : [];
  for (const index of pending) {
    if (wet.has(index)) continue;
    wet.add(index);
    for (const { opening, opposite, row, column } of directions) {
      const nextColumn = index % width + column;
      const next = index + row * width + column;
      if (nextColumn >= 0 && nextColumn < width && board[index] & opening && board[next] & opposite) {
        pending.push(next);
      }
    }
  }
  return wet;
}

export const rotate = mask => ((mask << 1) & 15) | (mask >> 3);

export const mosaicPieces = [
  [[0, 0], [0, 1], [0, 2], [1, 0]],
  [[0, 0], [1, -2], [1, -1], [1, 0]],
  [[0, 0], [0, 1], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [1, 0], [1, 1]],
];

export function canPlace(board, piece, anchor) {
  const row = Math.floor(anchor / 4);
  const column = anchor % 4;
  const cells = [];
  for (const [y, x] of piece) {
    const next = (row + y) * 4 + column + x;
    if (row + y >= 4 || column + x < 0 || column + x >= 4 || board[next]) return [];
    cells.push(next);
  }
  return cells;
}

export function streamLayout(round) {
  const solution = [0, 6, 12, 0, 10, 9, 3, 10, 0, 10, 12, 0, 0, 3, 9, 0];
  const flip = round % 2 === 1;
  const masks = solution.map((_, index) => {
    const mirroredIndex = (3 - Math.floor(index / 4)) * 4 + index % 4;
    const mask = solution[flip ? mirroredIndex : index];
    const upright = flip ? (mask & 10) | ((mask & 1) << 2) | ((mask & 4) >> 2) : mask;
    return index % 2 ? rotate(rotate(upright)) : rotate(upright);
  });
  const source = flip ? 8 : 4;
  const outlet = source + 3;
  return { masks, source, outlet };
}

export function plantDeck(count, random = Math.random) {
  const deck = Array.from({ length: count * 2 }, (_, i) => i % count);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function transpose(piece) {
  const swapped = piece.map(([row, column]) => [column, row]);
  swapped.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const [top, leftmost] = swapped[0];
  return swapped.map(([row, column]) => [row - top, column - leftmost]);
}

export function trayLayout(round) {
  return round % 2 ? mosaicPieces.map(transpose) : mosaicPieces;
}
