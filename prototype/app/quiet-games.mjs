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
const undo = dialog.querySelector('#puzzleUndo');
const garden = dialog.querySelector('.puzzle-bloom');
const flower = createBloom(garden);
let copy;
let current;
let replay = 0;
let attempt = 0;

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
  board.querySelectorAll('button').forEach(button => button.setAttribute('aria-disabled', 'true'));
}

function turnCount(count) {
  const singular = { en: 'turn', fr: 'coup', es: 'turno' }[dialog.lang];
  return count + ' ' + (count === 1 && singular ? singular : copy.turns);
}

function stream() {
  const { masks, source, outlet } = streamLayout(replay);
  let turns = 0;
  let complete = false;
  const labels = ['north', 'east', 'south', 'west'];
  const buttons = masks.map((mask, index) => {
    const button = tile('Channel', () => {
      if (complete) return;
      masks[index] = rotate(masks[index]);
      turns += 1;
      draw();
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
  function draw() {
    const wet = waterPath(masks, 4, source);
    buttons.forEach((button, index) => {
      const openings = copy.directions.filter((_, bit) => masks[index] & (1 << bit));
      const marker = index === source ? copy.spring + ', ' : index === outlet ? copy.pond + ', ' : '';
      button.setAttribute('aria-label', masks[index] ? marker + openings.join(', ') : copy.stone);
      button.classList.toggle('wet', wet.has(index));
      [...button.children].forEach((arm, bit) => { arm.hidden = !(masks[index] & (1 << bit)); });
    });
    complete = wet.has(outlet) && Boolean(masks[outlet] & 2);
    status.textContent = turns ? turnCount(turns) : copy.start;
    if (turns && !complete) flower.show(wet.size / 12);
    if (complete) finish(`${copy.flow} ${turnCount(turns)}`);
  }
  board.append(...buttons);
  draw();
}

function herbarium() {
  const deck = plantDeck(copy.plants.length);
  const thisAttempt = attempt;
  const matched = new Set();
  let open = [];
  let turns = 0;
  const buttons = deck.map((id, index) => tile(`${copy.covered} ${index + 1}`, () => {
    if (matched.has(index) || open.includes(index) || open.length === 2) return;
    open.push(index);
    draw();
    if (open.length < 2) return;
    turns += 1;
    const [first, second] = open;
    if (deck[first] === deck[second]) {
      matched.add(first);
      matched.add(second);
      open = [];
      draw();
      if (matched.size === deck.length) finish(`${copy.collected} ${turnCount(turns)}`);
      else flower.show(matched.size / deck.length);
    } else {
      const feedback = `${copy.plants[deck[first]]}, ${copy.plants[id]}. ${copy.again}`;
      status.textContent = feedback;
      window.setTimeout(() => {
        if (attempt !== thisAttempt) return;
        open = [];
        draw(feedback);
      }, 950);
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
      : `${count} · ${turnCount(turns)}`);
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
    buttons.forEach((button, index) => {
      button.dataset.color = cells[index];
      button.removeAttribute('aria-disabled');
      button.setAttribute('aria-label', `${copy.row} ${Math.floor(index / 4) + 1}, ${copy.col} ${index % 4 + 1}, ${copy.colors[names.indexOf(cells[index])] || copy.empty}`);
    });
    choices.forEach((button, index) => {
      button.disabled = placed.some(entry => entry.piece === index);
      button.setAttribute('aria-pressed', String(selected === index));
    });
    undo.disabled = !placed.length;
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
  for (const button of document.querySelectorAll('[data-quiet-puzzle]')) {
    button.querySelector('strong').textContent = copy[button.dataset.quietPuzzle][0];
  }
}
new MutationObserver(localize).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
localize();

function render() {
  attempt += 1;
  flower.close();
  delete dialog.dataset.solved;
  const [name, help] = copy[current];
  dialog.dataset.game = current;
  title.textContent = name;
  instructions.textContent = help;
  board.replaceChildren();
  palette.replaceChildren();
  undo.hidden = current !== 'mosaic';
  undo.onclick = null;
  games[current]();
}

document.querySelectorAll('[data-quiet-puzzle]').forEach(button => {
  button.addEventListener('click', () => {
    current = button.dataset.quietPuzzle;
    replay = 0;
    render();
    dialog.showModal();
    flower.show(0);
    title.focus();
  });
  button.disabled = false;
});
restart.addEventListener('click', () => { replay += 1; render(); flower.show(0); title.focus(); });
dialog.addEventListener('close', () => {
  attempt += 1;
  flower.close();
});
