const words = {
  en: {
    title: 'Wind Chime Workshop', back: 'Back to games', reset: 'Rearrange',
    help: 'Tap a chime to move its paper sail. Match each shape to its outline.',
    names: ['Moon', 'Leaf', 'Raindrop'], heights: ['Low', 'Middle', 'High'],
    goal: 'Target', ready: 'Each tap lifts the sail. At the top, it drops back down.',
    matched: 'Matched', finished: 'All three chimes have caught the breeze.'
  },
  'zh-Hans': {
    title: '风铃小筑', back: '返回游戏', reset: '重新排列',
    help: '轻点风铃，移动纸签，让图案与虚线框里的轮廓重合。',
    names: ['月牙', '树叶', '雨滴'], heights: ['下方', '中间', '上方'],
    goal: '目标', ready: '每点一次，纸签上移一格。到顶后再点，就回到底部。',
    matched: '已对齐', finished: '三枚风铃都迎上了微风。'
  },
  fr: {
    title: 'Atelier de carillons', back: 'Retour aux jeux', reset: 'Réorganiser',
    help: 'Touchez un carillon pour déplacer son papier. Alignez chaque motif sur son contour.',
    names: ['Lune', 'Feuille', 'Goutte'], heights: ['En bas', 'Au milieu', 'En haut'],
    goal: 'Cible', ready: 'Le papier monte à chaque pression. Une fois en haut, il revient en bas.',
    matched: 'En place', finished: 'Les trois carillons ont trouvé la brise.'
  },
  es: {
    title: 'Taller de campanillas', back: 'Volver a los juegos', reset: 'Reordenar',
    help: 'Toca una campanilla para mover su papel. Haz coincidir cada figura con su contorno.',
    names: ['Luna', 'Hoja', 'Gota'], heights: ['Abajo', 'En medio', 'Arriba'],
    goal: 'Destino', ready: 'Cada toque sube el papel. Desde arriba vuelve a bajar del todo.',
    matched: 'En su sitio', finished: 'La brisa mueve las tres campanillas.'
  },
  th: {
    title: 'โรงประดิษฐ์กระดิ่งลม', back: 'กลับไปที่เกม', reset: 'จัดใหม่',
    help: 'แตะกระดิ่งเพื่อเลื่อนแผ่นกระดาษให้รูปตรงกับเส้นร่าง',
    names: ['พระจันทร์', 'ใบไม้', 'หยดฝน'], heights: ['ล่าง', 'กลาง', 'บน'],
    goal: 'เป้าหมาย', ready: 'แตะแต่ละครั้งเพื่อเลื่อนขึ้น เมื่อถึงด้านบนแล้วแตะอีกครั้งจะกลับลงมาด้านล่าง',
    matched: 'ตรงกันแล้ว', finished: 'กระดิ่งทั้งสามรับสายลมแล้ว'
  },
  ja: {
    title: '風鈴工房', back: 'ゲームに戻る', reset: '並べ直す',
    help: '風鈴をタップして短冊を動かし、絵柄を同じ形の輪郭に合わせましょう。',
    names: ['三日月', '葉っぱ', '雨粒'], heights: ['下', '中央', '上'],
    goal: '目標', ready: 'タップするたびに一段上がります。一番上でタップすると下に戻ります。',
    matched: 'ぴったり', finished: '三つの風鈴にそよ風が届きました。'
  }
};

// Each row is [starting heights, target heights], from low (0) to high (2).
// Every new layout starts with three distinct, unsolved sails.
const arrangements = [
  [[0, 1, 2], [2, 0, 1]],
  [[2, 0, 1], [0, 2, 2]],
  [[1, 2, 0], [0, 1, 2]],
  [[0, 2, 1], [1, 0, 0]]
];
const heights = ['low', 'middle', 'high'];
const positions = [409, 311, 213];

export function arrange(round) {
  const [start, targets] = arrangements[round % arrangements.length];
  return start.map((height, i) => ({ height, target: targets[i] }));
}

export function move(sail) {
  if (sail.height === sail.target) return sail;
  return { ...sail, height: (sail.height + 1) % 3 };
}

function workshop() {
  const requested = new URLSearchParams(location.search).get('lang');
  const lang = Object.hasOwn(words, requested) ? requested : 'en';
  const copy = words[lang];
  document.documentElement.lang = lang;
  document.title = copy.title + ' · Foobow';
  document.getElementById('title').textContent = copy.title;
  document.getElementById('instructions').textContent = copy.help;
  document.getElementById('back').href = '/app/?view=rituals&moment=chime&lang=' + lang + '#tactile-moments';
  document.getElementById('backLabel').textContent = copy.back;
  document.getElementById('resetLabel').textContent = copy.reset;

  const scene = document.getElementById('scene');
  const status = document.getElementById('status');
  const reset = document.getElementById('reset');
  const controls = [...scene.querySelectorAll('[data-chime]')];
  let round = 0;
  let sails;

  function draw(i) {
    const { height, target } = sails[i];
    const button = controls[i];
    const matched = height === target;
    button.dataset.height = heights[height];
    button.dataset.target = heights[target];
    button.setAttribute('aria-disabled', String(matched));
    const label = matched
      ? [copy.names[i], copy.matched]
      : [copy.names[i], copy.heights[height], copy.goal + ': ' + copy.heights[target]];
    button.setAttribute('aria-label', label.join(' · '));
    button.querySelector('.target').setAttribute('transform', 'translate(90 ' + positions[target] + ')');
    button.style.setProperty('--height', positions[height] + 'px');
    button.style.setProperty('--thread', positions[height] - 151 - 36);
  }

  function start() {
    sails = arrange(round);
    scene.dataset.solved = 'false';
    status.textContent = copy.ready;
    controls.forEach((button, i) => draw(i));
  }

  controls.forEach((button, i) => {
    const art = document.getElementById('art').content.cloneNode(true);
    for (const shape of art.querySelectorAll('.motif')) {
      shape.setAttribute('href', '#' + button.dataset.chime);
    }
    button.append(art);
    button.addEventListener('click', () => {
      const after = move(sails[i]);
      if (after === sails[i]) return;
      sails[i] = after;
      draw(i);
      const solved = sails.every(sail => sail.height === sail.target);
      scene.dataset.solved = String(solved);
      status.textContent = solved ? copy.finished : button.getAttribute('aria-label');
    });
    button.disabled = false;
  });
  reset.addEventListener('click', () => {
    round++;
    start();
    controls[0].focus();
  });
  reset.disabled = false;
  start();
}

if (typeof document !== 'undefined') workshop();
