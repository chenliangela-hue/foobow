const labels = {
  en: {
    title: 'Koi Pond', back: 'Back to games', reset: 'Start over', release: 'Release a fish',
    hint: 'Tap the water to release a virtual koi.', water: 'Release a virtual koi in the pond',
    first: 'A koi slips into the water.', school: 'Koi in the pond: {n}.',
    full: 'Seven koi swim together. Start over whenever you like.', clear: 'The pond is quiet again.'
  },
  'zh-Hans': {
    title: '锦鲤池', back: '返回游戏', reset: '重新开始', release: '放一尾鱼',
    hint: '轻点水面，放一尾虚拟锦鲤。', water: '在池中放一尾虚拟锦鲤',
    first: '一尾锦鲤轻轻游入水中。', school: '池中有 {n} 尾锦鲤。',
    full: '七尾锦鲤结伴游动。想再玩时，点「重新开始」。', clear: '池水又恢复了平静。'
  },
  fr: {
    title: 'Le bassin aux koïs', back: 'Retour aux jeux', reset: 'Recommencer', release: 'Libérer un poisson',
    hint: 'Touchez l’eau pour libérer un koï virtuel.', water: 'Libérer un koï virtuel dans le bassin',
    first: 'Un koï glisse dans l’eau.', school: 'Koïs dans le bassin : {n}.',
    full: 'Sept koïs nagent ensemble. Recommencez à votre rythme.', clear: 'Le bassin retrouve son calme.'
  },
  es: {
    title: 'Estanque de kois', back: 'Volver a los juegos', reset: 'Reiniciar', release: 'Soltar un pez',
    hint: 'Toca el agua para soltar un koi virtual.', water: 'Soltar un koi virtual en el estanque',
    first: 'Un koi se desliza en el agua.', school: 'Kois en el estanque: {n}.',
    full: 'Siete kois nadan juntos. Reinicia cuando quieras.', clear: 'El estanque vuelve a estar en calma.'
  },
  th: {
    title: 'บ่อปลาคาร์ป', back: 'กลับไปที่เกม', reset: 'เริ่มใหม่', release: 'ปล่อยปลา',
    hint: 'แตะผิวน้ำเพื่อปล่อยปลาคาร์ปเสมือนจริง', water: 'ปล่อยปลาคาร์ปเสมือนจริงลงในบ่อ',
    first: 'ปลาคาร์ปว่ายลงน้ำอย่างนุ่มนวล', school: 'ปลาคาร์ปในบ่อ {n} ตัว',
    full: 'ปลาคาร์ปทั้งเจ็ดว่ายไปด้วยกัน เริ่มใหม่ได้เมื่อต้องการ', clear: 'บ่อน้ำกลับมาสงบอีกครั้ง'
  },
  ja: {
    title: '錦鯉の池', back: 'ゲームに戻る', reset: '最初から', release: '一匹放す',
    hint: '水面をタップして、バーチャルな錦鯉を放しましょう。', water: '池にバーチャルな錦鯉を一匹放す',
    first: '錦鯉がそっと水に入りました。', school: '池で{n}匹の錦鯉が泳いでいます。',
    full: '七匹の錦鯉が集まりました。いつでもやり直せます。', clear: '池に静けさが戻りました。'
  }
};

function locale(tag) {
  const code = tag?.toLowerCase().split('-')[0];
  if (code === 'zh') return 'zh-Hans';
  return Object.hasOwn(labels, code) ? code : null;
}

const selected = locale(new URLSearchParams(location.search).get('lang'));
const language = selected || locale(navigator.language) || 'en';
const copy = labels[language];
const get = selector => document.querySelector(selector);
const water = get('#water');
const waiting = get('#waiting');
const school = get('#school');
const release = get('#release');
const reset = get('#reset');
const status = get('#status');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

document.documentElement.lang = language;
document.title = copy.title + ' · Foobow';
get('h1').textContent = copy.title;
get('#hint').textContent = copy.hint;
get('#back span').textContent = copy.back;
get('#reset span').textContent = copy.reset;
get('#release span').textContent = copy.release;
water.setAttribute('aria-label', copy.water);
if (selected) {
  const back = new URL(get('#back').href);
  back.searchParams.set('lang', language);
  get('#back').href = back.href;
}

// Resting places are relative to the water, so a rotation never strands a fish.
// Each new arrival is a visual change, not a point or a saved accomplishment.
const places = [
  [66, 24, '#dc4c23', 1], [29, 65, '#eeb039', .9], [48, 48, '#293c42', .83],
  [77, 69, '#ce502f', .88], [27, 23, '#d95621', .76], [49, 83, '#e59919', .8],
  [81, 44, '#303f48', .67]
];
let count = 0;

function feedback(text) {
  const full = count === places.length;
  water.dataset.count = String(count);
  waiting.hidden = count > 0;
  reset.classList.toggle('ready', full);
  for (const control of [water, release]) control.setAttribute('aria-disabled', String(full));
  status.textContent = text;
}

function ripple(x, y) {
  const ring = document.createElement('span');
  ring.className = 'ring';
  ring.style.left = x + '%';
  ring.style.top = y + '%';
  school.append(ring);
  const pulse = ring.animate([
    { scale: '.08', opacity: 1 }, { scale: '1.2', opacity: 0 }
  ], { duration: 1650, easing: 'ease-out' });
  pulse.onfinish = pulse.oncancel = () => ring.remove();
}

function glide(fish, originX, originY, x, y, width, height) {
  // Aim at the resting place with a small side-to-side bend along the way.
  const dx = (originX - x) * width / 100;
  const dy = (originY - y) * height / 100;
  const angle = Math.atan2(-dy, -dx);
  fish.style.rotate = angle + 'rad';
  if (reduced.matches || !fish.animate) return;

  ripple(originX, originY);
  const bend = Math.min(width, height) * .085;
  const frames = [0, .25, .5, .75, 1].map(t => {
    const arc = Math.sin(t * Math.PI * 2) * bend;
    const xOffset = dx * (1 - t) - Math.sin(angle) * arc;
    const yOffset = dy * (1 - t) + Math.cos(angle) * arc;
    const turn = Math.sin(t * Math.PI * 2) * 15;
    return {
      translate: `calc(-50% + ${xOffset}px) calc(-50% + ${yOffset}px)`,
      rotate: (angle * 180 / Math.PI + turn) + 'deg'
    };
  });
  fish.animate(frames, { duration: 3400, easing: 'cubic-bezier(.19, .6, .38, 1)' });
}

function addKoi(event) {
  if (count === places.length) return;
  const [x, y, color, size] = places[count];
  const rect = water.getBoundingClientRect();
  const byTouch = event.currentTarget === water && event.detail > 0;
  const originX = byTouch ? (event.clientX - rect.left) / rect.width * 100 : 50;
  const originY = byTouch ? (event.clientY - rect.top) / rect.height * 100 : count ? 75 : 50;
  const fish = waiting.querySelector('.fish').cloneNode(true);
  Object.assign(fish.style, { left: x + '%', top: y + '%', color, scale: String(size) });
  school.append(fish);
  glide(fish, originX, originY, x, y, rect.width, rect.height);
  count++;
  if (count === places.length) feedback(copy.full);
  else feedback(count === 1 ? copy.first : copy.school.replace('{n}', count));
}

// A single click path covers mouse, touch, keyboard and assistive activation.
for (const control of [water, release]) {
  control.addEventListener('click', addKoi);
  control.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  });
}
reset.addEventListener('click', () => {
  school.replaceChildren();
  count = 0;
  feedback(copy.clear);
});
reduced.addEventListener('change', () => {
  if (reduced.matches) school.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
});
