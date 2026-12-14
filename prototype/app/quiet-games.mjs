import { canPlace, plantDeck, rotate, streamLayout, trayLayout, waterPath } from './quiet-games-rules.mjs';
import { createBloom } from '../assets/lake/scene.mjs';
import { words } from './puzzle-copy.mjs';
import { specimen } from './specimen.mjs';

const dialog = document.querySelector('#quietPuzzle');
const title = dialog.querySelector('h2');
const instructions = dialog.querySelector('#puzzleInstructions');
const status = dialog.querySelector('[role="status"]');
const board = dialog.querySelector('.puzzle-board');
const palette = dialog.querySelector('.puzzle-palette');
const restart = dialog.querySelector('#puzzleRestart');
const next = dialog.querySelector('#puzzleNext');
const tiles = [...document.querySelectorAll('[data-quiet-puzzle]')];
const undo = dialog.querySelector('#puzzleUndo');
const garden = dialog.querySelector('.puzzle-bloom');
const flower = createBloom(garden);
let copy;
let current;
let replay = 0;

// All three boards have four columns. Leave Tab and modified shortcuts native.
board.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[event.key];
  if (!step) return;
  const cells = [...board.children];
  const from = cells.indexOf(event.target);
  if (from < 0) return;
  event.preventDefault();
  for (let i = from + step; cells[i]; i += step) {
    if (Math.abs(step) === 1 && Math.floor(i / 4) !== Math.floor(from / 4)) break;
    if (cells[i].disabled) continue;
    cells[i].focus();
    break;
  }
});

function tile(label, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.addEventListener('click', action);
  return button;
}

function finish(message) {
  status.textContent = message;
  dialog.dataset.solved = '';
  flower.show(1);
  board.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-disabled', 'true');
    button.tabIndex = -1;
  });
}

function stream() {
  const { masks, source, outlet } = streamLayout(replay);
  let complete = false;
  const labels = ['north', 'east', 'south', 'west'];
  const buttons = masks.map((mask, index) => {
    const button = tile('Channel', () => {
      if (complete) return;
      masks[index] = rotate(masks[index]);
      draw(true);
    });
    button.disabled = !mask;
    if (index === source) button.dataset.edge = 'spring';
    if (index === outlet) button.dataset.edge = 'pond';
    for (const direction of labels) {
      const arm = document.createElement('span');
      arm.className = direction;
      arm.setAttribute('aria-hidden', 'true');
      button.append(arm);
    }
    return button;
  });
  function draw(moved = false) {
    const wet = waterPath(masks, 4, source);
    // The channels never fork, so the last reachable tile is the water's edge.
    const edge = [...wet].at(-1);
    buttons.forEach((button, index) => {
      const openings = copy.directions.filter((_, bit) => masks[index] & (1 << bit));
      const marker = index === source ? copy.spring + ', ' : index === outlet ? copy.pond + ', ' : '';
      const water = wet.has(index) ? copy.water + ', ' : '';
      button.setAttribute('aria-label', masks[index] ? marker + water + openings.join(', ') : copy.stone);
      button.classList.toggle('wet', wet.has(index));
      button.classList.toggle('water-edge', index === edge);
      [...button.children].forEach((arm, bit) => { arm.hidden = !(masks[index] & (1 << bit)); });
    });
    complete = wet.has(outlet) && Boolean(masks[outlet] & 2);
    if (complete) return finish(copy.flow);
    status.textContent = edge === undefined ? copy.start
      : `${copy.water} · ${copy.row} ${Math.floor(edge / 4) + 1}, ${copy.col} ${edge % 4 + 1}`;
    if (moved) flower.show(wet.size / masks.filter(Boolean).length);
  }
  board.append(...buttons);
  draw();
}

function herbarium() {
  const deck = plantDeck(copy.plants.length);
  const matched = new Set();
  let open = [];
  const buttons = deck.map((id, index) => tile(`${copy.covered} ${index + 1}`, () => {
    if (matched.has(index)) return;
    // Leave a mismatch visible until the player starts the next pair.
    if (open.length === 2) open = [];
    if (open.includes(index)) return;
    open.push(index);
    if (open.length === 1) return draw();
    const [first, second] = open;
    if (deck[first] === deck[second]) {
      matched.add(first);
      matched.add(second);
      open = [];
      draw();
      if (matched.size === deck.length) finish(copy.collected);
      else flower.show(matched.size / deck.length);
    } else {
      draw(`${copy.plants[deck[first]]}, ${copy.plants[id]}. ${copy.again}`);
    }
  }));
  function draw(feedback) {
    buttons.forEach((button, index) => {
      const visible = matched.has(index) || open.includes(index);
      if (visible !== button.classList.contains('revealed')) {
        button.replaceChildren();
        if (visible) button.append(specimen(deck[index]));
      }
      button.setAttribute('aria-label', visible ? `${copy.plants[deck[index]]}, ${copy.tile} ${index + 1}` : `${copy.covered} ${index + 1}`);
      button.setAttribute('aria-disabled', String(matched.has(index)));
      button.classList.toggle('revealed', visible);
      button.classList.toggle('matched', matched.has(index));
    });
    const count = `${matched.size / 2} ${copy === words.en ? 'of' : '/'} 6 ${copy.pairs}`;
    status.textContent = feedback || (open.length === 1
      ? `${copy.plants[deck[open[0]]]} ${copy.revealed}`
      : count);
  }
  board.append(...buttons);
  draw();
}

function mosaic() {
  const names = ['Clay', 'Ochre', 'Jade', 'Indigo'];
  const cells = Array(16).fill('');
  const placed = [];
  const pieces = trayLayout(replay);
  let selected = 0;
  const buttons = cells.map((_, index) => tile('Empty cell', () => {
    if (selected < 0) return;
    clearPreview();
    const footprint = canPlace(cells, pieces[selected], index);
    if (!footprint.length) {
      status.textContent = copy.invalid;
      return;
    }
    for (const cell of footprint) cells[cell] = names[selected];
    placed.push({ piece: selected, footprint });
    selected = names.findIndex((name, id) => !placed.some(entry => entry.piece === id));
    draw();
    if (placed.length === pieces.length) finish(copy.complete);
    else flower.show(placed.length / pieces.length);
  }));
  function clearPreview() {
    buttons.forEach(button => button.classList.remove('fits'));
  }
  buttons.forEach((button, index) => {
    button.style.backgroundPosition = `${index % 4 * 100 / 3}% ${Math.floor(index / 4) * 100 / 3}%`;
    const show = () => {
      clearPreview();
      if (selected < 0) return;
      for (const cell of canPlace(cells, pieces[selected], index)) buttons[cell].classList.add('fits');
    };
    button.addEventListener('pointerenter', show);
    button.addEventListener('focus', show);
    button.addEventListener('pointerleave', clearPreview);
    button.addEventListener('blur', clearPreview);
  });
  const choices = names.map((name, index) => {
    const button = tile(copy.colors[index], () => { selected = index; draw(); });
    const preview = document.createElement('span');
    preview.className = 'piece-preview';
    preview.setAttribute('aria-hidden', 'true');
    const left = Math.min(...pieces[index].map(([, column]) => column));
    for (const [row, column] of pieces[index]) {
      const square = document.createElement('i');
      square.style.gridArea = `${row + 1} / ${column - left + 1}`;
      preview.append(square);
    }
    button.dataset.color = name;
    button.append(preview, copy.colors[index]);
    return button;
  });
  function draw() {
    clearPreview();
    let hasSpace = false;
    buttons.forEach((button, index) => {
      const fits = selected >= 0 && canPlace(cells, pieces[selected], index).length > 0;
      hasSpace ||= fits;
      button.classList.toggle('anchor', fits);
      button.dataset.color = cells[index];
      button.removeAttribute('aria-disabled');
      button.removeAttribute('tabindex');
      const label = copy.colors[names.indexOf(cells[index])] || copy.empty;
      button.setAttribute('aria-label', `${copy.row} ${Math.floor(index / 4) + 1}, ${copy.col} ${index % 4 + 1}, ${label}${fits ? ', ' + copy.anchor : ''}`);
    });
    choices.forEach((button, index) => {
      button.disabled = placed.some(entry => entry.piece === index);
      button.setAttribute('aria-pressed', String(selected === index));
    });
    undo.disabled = !placed.length;
    if (selected >= 0 && !hasSpace) {
      status.textContent = copy.invalid + ' ' + copy.undo;
      return;
    }
    status.textContent = selected < 0 ? '' : `${placed.length} / 4 ${copy.placed} · ${copy.colors[selected]} ${copy.selected}`;
  }
  undo.onclick = () => {
    const entry = placed.pop();
    for (const cell of entry.footprint) cells[cell] = '';
    selected = entry.piece;
    delete dialog.dataset.solved;
    flower.show(placed.length / pieces.length);
    draw();
  };
  palette.append(...choices);
  board.append(...buttons);
  draw();
}

const games = { stream, herbarium, mosaic };
function localize() {
  const lang = document.documentElement.lang;
  copy = words[lang] ?? words.en;
  dialog.lang = lang;
  undo.textContent = copy.undo;
  restart.textContent = copy.restart;
  dialog.querySelector('.puzzle-exit button').textContent = copy.back;
  for (const button of tiles) {
    button.querySelector('strong').textContent = copy[button.dataset.quietPuzzle][0];
  }
}
new MutationObserver(localize).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
localize();

function openBoard(game, round = 0) {
  current = game;
  replay = round;
  flower.close();
  delete dialog.dataset.solved;
  const [name, help] = copy[current];
  dialog.dataset.game = current;
  title.textContent = name;
  instructions.textContent = help;
  const index = tiles.findIndex(tile => tile.dataset.quietPuzzle === current);
  const following = tiles[(index + 1) % tiles.length].dataset.quietPuzzle;
  next.textContent = `${copy.next} · ${copy[following][0]} →`;
  next.onclick = () => openBoard(following);
  board.replaceChildren();
  palette.replaceChildren();
  undo.hidden = current !== 'mosaic';
  undo.onclick = null;
  games[current]();
  if (!dialog.open) dialog.showModal();
  flower.show(0);
  dialog.scrollTop = 0;
  title.focus({ preventScroll: true });
}

tiles.forEach(button => {
  button.addEventListener('click', () => openBoard(button.dataset.quietPuzzle));
  button.disabled = false;
});
restart.addEventListener('click', () => openBoard(current, replay + 1));
dialog.addEventListener('close', () => {
  flower.close();
});
