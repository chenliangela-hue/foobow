import { fishView } from './fish-view.mjs';
import { eastLake } from './east-lake.mjs';
// A small holding basket sits in the shallows. All the artwork is local to this scene.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const radians = Math.PI / 180;
const place = (name, x, y, angle = 0, size = 1) =>
  `<use href="#pond-${name}" transform="translate(${x} ${y}) rotate(${angle}) scale(${size})"/>`;

function banks(kind) {
  if (kind === 'river') {
    return `<g data-riverbed>
      ${repeat(24,i=>place('stone', 334+Math.sin(i*3)*32, i*6, 11*i, .45+(i%4)/4))}
      ${repeat(9,i=>place('reed',345+i*4,18,100+i*10, .72+i%4*.21))}
      ${repeat(12,i=>`<path d="M${40+i*23} -5q-42 50 -16 102t-17 144" stroke="#edfff7" stroke-width="${i%3+.45}" fill="none" opacity=".14" stroke-dasharray="2 13 45 18"/>`)}
      ${repeat(6,i=>`<g transform="translate(${65+i*38} ${40+i*17%45}) rotate(${i*62})"><path d="M-10 0Q1 -12 11 1Q2 10 -10 0" fill="${i%2?'#d48e4c':'#f2c461'}"/><path d="M-12 0L7 0" stroke="#8d5638"/></g>`)}
    </g>`;
  }
  if (kind === 'sea') {
    return `<g data-seabed>
      <path fill="#e4cc9a" opacity=".72" d="M-5 180Q90 190 158 286T340 335H-5Z"/>
      ${repeat(7,i=>`<path d="M-5 ${136+i*10} Q80 ${132+i*11} 161 ${235+i*8}T365 ${295+i*8}" stroke="#fffde0" stroke-width="${i%3+1}" opacity=".32" fill="none"/>`)}
      ${repeat(6,i=>`<g transform="translate(${148+i*28} ${300+i*19%28}) rotate(${i*31}) scale(${.45+i%3*.2})">
        ${repeat(5,j=>`<path transform="rotate(${72*j})" d="M-4 2 Q-4 -5 0 -15 Q4 -6 4 2Z" fill="#e67b52" stroke="#ffd897" stroke-width=".6"/>`)}
      </g>`)}
      ${repeat(9,i=>place('stone',335+i*19%45,12+i*13,21*i,1.2))}
      <g transform="translate(365 105)" stroke-linecap="round" fill="none">
        ${repeat(6,i=>`<g transform="rotate(${-79+i*14}) scale(${.65+.3*Math.sin(i*5)})" stroke="${i%2?'#ffc799':'#e47b63'}">
          <path d="M0 0Q-5 -20 3 -34T0 -73M2 -33Q-15 -45 -12 -57M4 -47Q19 -52 16 -67" stroke-width="5"/>
          <path d="M-10 -47L-21 -53M4 -60L-5 -66M14 -56L24 -60" stroke-width="3"/>
        </g>`)}
      </g>
    </g>`;
  }
  return '';
}

function pond(kind) {
  return `<svg viewBox="0 0 360 330" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="pond-deep" x2=".54" y2="1">
      <stop stop-color="#b6d7b4"/><stop offset=".32" stop-color="${kind==='sea'?'#42babd':kind==='river'?'#80ad8c':'#50a29b'}"/>
      <stop offset=".75" stop-color="${kind==='sea'?'#12688b':'#1d656a'}"/><stop offset="1" stop-color="#143e47"/>
    </linearGradient>
    <radialGradient id="pond-glow">
      <stop stop-color="#fff8c7"/><stop offset="1" stop-color="#e1f7ca" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pond-rock" cx=".37" cy=".24" r=".71">
      <stop stop-color="#bbbc98"/><stop offset=".46" stop-color="#829785"/>
      <stop offset=".83" stop-color="#506f69"/><stop offset="1" stop-color="#344f50"/>
    </radialGradient>
    <linearGradient id="pond-leaf" x2=".57" y2="1">
      <stop stop-color="#cad282"/><stop offset=".52" stop-color="#719957"/><stop offset="1" stop-color="#356755"/>
    </linearGradient>
    <linearGradient id="pond-petal" x2="0" y2="1">
      <stop stop-color="#e28d7e"/><stop offset=".46" stop-color="#ffdece"/><stop offset="1" stop-color="#fff6da"/>
    </linearGradient>
    <linearGradient id="pond-cane" x2=".35" y2="1">
      <stop stop-color="#ffe2a6"/><stop offset=".6" stop-color="#c38240"/><stop offset="1" stop-color="#935529"/>
    </linearGradient>
    <linearGradient id="pond-ivory" x2="0" y2="1">
      <stop stop-color="#bda78a"/><stop offset=".22" stop-color="#fff6da"/><stop offset=".52" stop-color="#fffeee"/>
      <stop offset=".8" stop-color="#fddfb4"/><stop offset="1" stop-color="#c79b77"/>
    </linearGradient>
    <linearGradient id="pond-gold" x2="0" y2="1">
      <stop stop-color="#c05c19"/><stop offset=".39" stop-color="#ffda62"/><stop offset=".61" stop-color="#ffbc28"/>
      <stop offset="1" stop-color="#b95814"/>
    </linearGradient>
    <pattern id="pond-scales" width="5" height="6" patternUnits="userSpaceOnUse">
      <path d="M2 0q-4 1.5 0 3t0 3M4.5 0q4 1.5 0 3t0 3" fill="none" stroke="#835431" stroke-width=".42" opacity=".4"/>
    </pattern>
    <filter id="pond-paper" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".59" numOctaves="3" stitchTiles="stitch" seed="26"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <g id="pond-stone">
      <ellipse cx="4" cy="4" rx="21" ry="13" fill="#112f2d" opacity=".54"/>
      <path d="M-20 0C-20-8-11-14-1-13S21-9 20 0S13 13 3 13S-19 11-20 0" fill="url(#pond-rock)"/>
      <path d="M-17-4Q-10-15 6-11Q-8-11-17-4" fill="#edeac2" opacity=".8"/>
      <path d="M13-6Q4-2 6 3T2 10M-7-10l-2 5-5 2" fill="none" stroke="#254740" opacity=".26" stroke-width=".65"/>
    </g>
    <g id="pond-reed">
      <path d="M0 1Q-5-34 25-66Q7-43 0 1" fill="#234f3a"/>
      <path d="M1-3Q1-33 25-66Q5-33 1-3" fill="#b6c776"/>
    </g>
    <g id="pond-pad">
      <path d="M0 0L-17 19C-41 1-19-29 6-24S35 9 18 18Q8 26-9 21Z" transform="translate(1 5)" fill="#0c4039" opacity=".55"/>
      <path d="M0 0L-17 19C-41 1-19-29 6-24S35 9 18 18Q8 26-9 21Z" fill="url(#pond-leaf)" stroke="#d6d987" stroke-width=".75"/>
      ${repeat(11, i => `<path d="M0 0Q-4-14 0-23" transform="rotate(${i * 30 - 120})" fill="none" stroke="#dbdc91" stroke-width=".65" opacity=".45"/>`)}
      <circle cx="-13" cy="-10" r="2.6" fill="#fffcdf" fill-opacity=".35" stroke="#edffea" stroke-width=".55"/>
      <circle cx="-14" cy="-11" r=".9" fill="#fff"/><circle cx="-9" cy="-8" r=".85" fill="#eef8dc"/>
    </g>
    <path id="pond-petal-shape" d="M0 0Q-10-9 0-21Q10-9 0 0" fill="url(#pond-petal)" stroke="#ffeaca" stroke-width=".45"/>
    <g id="pond-fin" stroke="#fefadd" stroke-width=".55">
      <path d="M11-7Q8-20-6-19Q-9-14 1-9Z" fill="url(#pond-ivory)" opacity=".85"/>
      <path d="M8-9L-4-18M6-9L-5-16M9-10L1-17" stroke="#ae743b" opacity=".54"/>
    </g>
    <g id="pond-tail">
      <path d="M4-2C-5-3-6-12-21-12C-16-9-18-3-10 0C-16 1-17 10-22 11C-8 13-5 3 4 2" fill="url(#pond-ivory)" stroke="#fff0b7" stroke-width=".65"/>
      <path d="M1-1Q-8-2-17-11M-1 0Q-10-1-16-7M1 1Q-9 3-18 10M-1 .5Q-10 1-15 6" fill="none" stroke="#cc8755" stroke-width=".6"/>
    </g>
    <path id="pond-body" d="M-31-2C-12-3-10-12 10-11C24-11 34-6 34 0C34 6 24 11 10 11C-10 12-12 3-31 2Z"/>
    <clipPath id="pond-flank"><use href="#pond-body"/></clipPath>
  </defs>

  <rect width="360" height="330" fill="url(#pond-deep)"/>
  <ellipse cx="152" cy="74" rx="143" ry="133" fill="url(#pond-glow)" opacity=".45"/>
  <path fill="#237772" opacity=".23" d="M0 0H120Q58 31 72 61T36 117T56 220L0 257Z"/>
  <path fill="#0e474b" opacity=".32" d="M360 44Q271 71 291 138T244 242T103 330H360Z"/>
  <path fill="#88c8ad" opacity=".26" d="M0 181Q17 208 100 213T152 275T272 330H0Z"/>
  <g opacity=".43">
    ${[[88,5,8,.55],[54,34,-27,1.25],[15,64,28,1.2],[5,98,55,.75],[34,103,4,.42],
      [288,319,26,1.67],[324,279,7,.83],[355,243,-34,1.1],[331,243,10,.4],[266,300,14,.52],
      [147,326,-15,.77],[114,309,19,.52],[23,188,18,.58],[2,164,-17,.87]].map(p => place('stone', ...p)).join('')}
  </g>
  <g stroke-linecap="round" stroke="#e0eebf" fill="none">
    <path d="M90 23Q123 18 142 23T201 24M65 51q38-8 65-1t62 1M20 85Q80 69 107 78T175 80M215 55q31 6 65 0M5 162q17-5 56 0t75-1M223 241q34-10 76-3t65-5M149 270q66 11 124-5" opacity=".23"/>
    <path d="M74 53q24-5 55 0M111 80q28 6 50 3M1 167q28-4 46 0M239 240q32-5 54 0M148 273q48 8 78 3" opacity=".24" stroke-width="2"/>
    ${repeat(32, i => {
      const x = 56 + i * 59 % 217;
      const y = 7 + (i * 47 % 145) + (x - 60) * .65;
      return `<path d="M${x} ${y}q${1 + i % 5} -1 ${3 + i % 6} 0" stroke-width="${.6 + i % 4 * .33}" opacity="${.27 + i % 3 * .18}"/>`;
    })}
  </g>
  <rect width="360" height="330" filter="url(#pond-paper)" opacity=".13"/>
  ${[[8,6,20,1.85],[54,-4,16,1.24],[-3,39,15,1.53],[331,313,-17,1.72],[361,277,-22,1.32],
    [295,335,8,.96],[297,300,10,.51],[359,334,6,1.2]].map(p => place('stone', ...p)).join('')}
  ${[-88,-67,-50,-30,-12,7,34].map((a,i) => place('reed',343,341,a,1.15+i%3*.4)).join('')}
  ${[56,78,97,124,151].map((a,i) => place('reed',-5,-7,a,1.1+i%4*.31)).join('')}
  ${banks(kind)}
  <g data-lilies opacity="${kind==='lake'?1:0}">
  ${place('pad',325,21,42,1.38)}${place('pad',278,42,126,.9)}${place('pad',347,62,-14,.78)}
  ${place('pad',21,138,-82,.76)}${place('pad',48,119,104,.46)}
  <g transform="translate(309 58)">
    <ellipse cx="0" cy="4" rx="24" ry="20" fill="#183e34" opacity=".57"/>
    ${repeat(10,i => place('petal-shape',0,0,36*i,1.18))}
    ${repeat(8,i => place('petal-shape',0,0,45*i+19,.82))}
    <circle r="6" fill="#e78c33"/>
    ${repeat(10,i => `<circle cx="${5.7*Math.sin(i*.628)}" cy="${5.7*Math.cos(i*.628)}" r="1.4" fill="#ffdf64"/>`)}
    <circle r="3" fill="#ffcd4b"/>
  </g>
  </g>
  <g transform="translate(65 266)">
    <g fill="none" stroke="#e8f3da" opacity=".43">
      <path d="M-49-28A57 53 0 0 1 57 0M55 11A56 53 0 0 1-57 6M-44-42A61 58 0 0 1 52-30M43 42Q26 61-17 57"/>
    </g>
    <circle cx="2" cy="7" r="49" fill="#17372f" opacity=".68"/>
    <circle r="46" fill="#28625c" stroke="#704324" stroke-width="9"/>
    <circle r="46" fill="none" stroke="url(#pond-cane)" stroke-width="6.7"/>
    <circle r="46" fill="none" stroke="#9b572f" stroke-width="6.3" stroke-dasharray=".85 2.36"/>
    <circle r="46" fill="none" stroke="#ffe2ab" stroke-width="8" stroke-dasharray="2.2 8.12"/>
    <circle r="41" fill="none" stroke="#e1af68" stroke-width="1.4"/>
    <path d="M-38-5A38 38 0 0 1 14-36M33 15Q27 32 5 36" fill="none" stroke="#b4d4aa"/>
    <g data-next-koi transform="translate(6 -3) rotate(-31) scale(.82)"></g>
  </g>
  <g data-water-cue transform="translate(183 154)">
    <ellipse rx="54" ry="48" fill="url(#pond-glow)" opacity=".28"/>
    <g fill="none" stroke="#fffdd9" stroke-linecap="round">
      <path d="M-40-11C-20-34 46-21 42 2S-32 31-42 7" opacity=".44"/>
      <path d="M-33-5C-22-21 32-19 32 0S-19 20-30 6" opacity=".66"/>
      <ellipse rx="19" ry="9" stroke-width="1.5"/>
    </g>
    <path d="M0 4Q-11 2 0-15Q11 2 0 4" fill="#fffdd9"/>
  </g>
  <g data-water-school></g>
  <g data-water-touch fill="none" stroke="#fffbd8" opacity="0"><ellipse rx="14" ry="10"/><ellipse rx="20" ry="15" opacity=".5"/></g>
</svg>`;
}

// The white, golden and tricolour coats share a silhouette but not their markings.
function seaBream() {
  return '<g transform="translate(-23 0)"><path data-tail d="M1 0L-18 -11L-12 0L-18 11Z" fill="#d77770"/></g>' +
    '<path d="M-26 0Q-4-23 30 0Q-4 23-26 0Z" fill="#eda29a" stroke="#b85b57"/>' +
    '<path d="M-15 0Q-2-12 21-2Q-2-4-15 0" fill="#fff0d1"/>' +
    '<path d="M9-8L-7-14L2-7 M9 8L-7 14L2 7" fill="#e47d6f"/>' +
    '<circle cx="19" cy="-4" r="1.7"/><circle cx="19" cy="4" r="1.7"/>';
}

function koi(index) {
  const coat = index % 3;
  const red = '<path fill="#e24f2c" d="M16-6Q18-10 25-8T30-2Q27 1 28 6L21 8Q13 3 16-6M-11-9Q-7-4-12 2L-7 8Q-3 12 4 8L8 10L11 3Q4-3 9-8L5-13ZM-17-6L-23-3L-25 1L-20 5L-16 3Z"/>';
  const ink = '<path fill="#273538" d="M14-10Q18-4 12 1Q13 6 21 6L17 12L6 11Q10 5 3 2Q0-2 1-5L7-4L9-9ZM-6-8Q-4-5-9 1L-14-2L-20 2L-21-6ZM-8 6L-13 3L-15 5L-8 10Z"/>';
  const gold = '<path fill="#e57619" d="M-23-2L-5-6L-2-2L2-8L6-5L11-7L10-2L16-3L13 5L8 4L6 8L-3 6L-5 2L-9 3Z"/>';
  return `
    <use href="#pond-body" fill="#103b37" opacity=".53" x="-3" y="6"/>
    <g transform="translate(-30 0)"><use data-tail href="#pond-tail"/></g>
    <use href="#pond-fin"/><use href="#pond-fin" transform="scale(1 -1)"/>
    <use href="#pond-fin" transform="translate(-15 0) scale(.53)"/>
    <use href="#pond-fin" transform="translate(-15 0) scale(.53 -.53)"/>
    <use href="#pond-body" fill="url(#pond-${coat === 1 ? 'gold' : 'ivory'})"/>
    <g clip-path="url(#pond-flank)">
      ${coat === 1 ? gold : coat === 2 ? red + ink : red}
      <rect x="-28" y="-12" width="42" height="24" fill="url(#pond-scales)"/>
      <path d="M-20-1Q-6-6 13-4Q0-5-20 0M15-3Q19-6 27-3Q22-3 16-1Z" fill="#fff8d5" opacity=".77"/>
      <path d="M-14 0Q-2-3 8 0Q-3 2-14 0" fill="#f4d99b" opacity=".75"/>
      <path d="M20-10Q14-7 17-3M20 10Q14 7 17 3" fill="none" stroke="#7a442a" stroke-width=".8" opacity=".7"/>
    </g>
    ${[1,-1].map(side => `<g transform="scale(1 ${side})">
      <circle cx="27" cy="6" r="1.85" stroke="#f7c778" stroke-width=".6" fill="#141d1b"/>
      <circle cx="27.4" cy="5.4" r=".57" fill="#fff"/>
      <path d="M31 2Q37 3 36 6" fill="none" stroke="#f8c87d" stroke-width=".85"/>
    </g>`).join('')}`;
}

// Keep one spot free so a seventh release changes the picture even without motion.
const pools = [[247,116], [108,108], [177,237], [266,213], [174,54], [87,184], [173,155]];
function choosePool(school, start, end) {
  const vx = end.x - start.x;
  const vy = end.y - start.y;
  const length = Math.hypot(vx, vy);
  // Favour the intended stroke and the open water farthest from other koi.
  const score = ([x, y]) => {
    const dx = x - start.x;
    const dy = y - start.y;
    const distance = Math.hypot(dx, dy);
    const gap = Math.min(130, ...school.map(({ pool }) => Math.hypot(x - pool[0], y - pool[1])));
    const alignment = length > 10 ? (dx * vx + dy * vy) / (Math.max(1, distance) * length) : 0;
    return .6 * Math.abs(distance - (length > 10 ? length : 85)) - 110 * alignment - gap;
  };
  const open = pools.filter(p => !school.some(f => f.pool === p));
  return open.sort((a, b) => score(a) - score(b))[0];
}

function swim(fish, elapsed) {
  const { body, tail, start, pool, bend, ripple } = fish;
  const t = Math.min(1, elapsed / 3450);
  const glide = 1 - (1 - t) ** 3;
  const angle = Math.atan2(pool[1] - start.y, pool[0] - start.x);
  const arc = bend * glide * (1 - glide);
  const x = start.x + (pool[0] - start.x) * glide - Math.sin(angle) * arc;
  const y = start.y + (pool[1] - start.y) * glide + Math.cos(angle) * arc;
  const kick = Math.sin(46 * t - 12 * t * t) * (1 - t);
  const yaw = Math.atan2(bend * (1 - 2 * glide), Math.hypot(pool[0] - start.x, pool[1] - start.y));
  const scale = fish.size * Math.min(1, .74 + 3 * t);
  fish.pose = { x, y, heading: angle + yaw + 5 * kick * radians, scale };
  body.setAttribute('transform', `translate(${x} ${y}) rotate(${(angle + yaw) / radians + 5 * kick}) scale(${scale})`);
  tail.setAttribute('transform', `rotate(${32 * kick + 7 * Math.sign(bend)})`);
  if (ripple) {
    const v = Math.min(1, elapsed / 1320);
    if (v === 1) {
      ripple.remove();
      fish.ripple = null;
    } else {
      ripple.setAttribute('transform', `translate(${start.x} ${start.y}) scale(${.25 + 1.5 * (2 * v - v * v)})`);
      ripple.setAttribute('opacity', 1 - v);
    }
  }
  return t < 1;
}

export default function fish({ stage, t, signal, update, reduced, water }) {
  if (water?.place?.id === 'lake') return eastLake({stage,t,signal,update,reduced});
  const habitat = water?.kind || water?.habitat || 'lake';
  const marine = habitat === 'sea';
  const drawFish = marine ? seaBream : koi;
  stage.innerHTML = pond(habitat);
  const basket = stage.querySelector('[data-next-koi]');
  const layer = stage.querySelector('[data-water-school]');
  const touch = stage.querySelector('[data-water-touch]');
  const school = [];
  let addModel;
  stage.dataset.habitat = habitat;
  if (!reduced()) {
    import('./koi-3d.mjs').then(({createShoal}) => {
      if (signal.aborted || reduced()) return;
      addModel = createShoal(stage, water, signal);
      if (addModel) school.forEach(addModel);
    }).catch(() => { stage.removeAttribute('data-three'); });
  }
  let pressed;
  let frame;
  let count = 0;
  basket.innerHTML = drawFish(count);
  update({
    action: marine ? t('Release a red sea bream','放一尾真鲷','Libérer une dorade','Soltar un pargo','ปล่อยปลาไท','真鯛を放す') : t('Release a koi', '放一条锦鲤', 'Libérer une carpe koï', 'Soltar una carpa koi', 'ปล่อยปลาคาร์ป', '鯉を放す'),
    hint: marine ? t('Tap to release a virtual sea bream, or swipe to guide it.','轻点放出虚拟真鲷，轻划引导方向。','Touchez pour libérer une dorade.','Toca para soltar un pargo.','แตะเพื่อปล่อยปลา','タップして真鯛を放します。') : t('Tap the water to release a koi. Swipe to guide it.', '轻点水面放出锦鲤，滑动可引导方向。', 'Touchez l’eau pour libérer une carpe koï. Glissez pour la guider.', 'Toca el agua para soltar una carpa koi. Desliza para guiarla.', 'แตะผิวน้ำเพื่อปล่อยปลาคาร์ป ปัดเพื่อกำหนดทิศทาง', '水面をタップして鯉を放します。スワイプで泳ぐ方向を選べます。'),
    count, total: 3, continueAfterComplete: true,
  });

  function draw(now) {
    frame = null;
    const still = reduced();
    let active = false;
    for (const member of school) {
      if (member.settled) continue;
      member.settled = !swim(member, still ? Infinity : Math.max(0, now - member.born));
      if (!member.settled) active = true;
    }
    if (active) frame = requestAnimationFrame(draw);
  }

  function release(start, end) {
    if (signal.aborted) return;
    stage.querySelector('[data-water-cue]')?.remove();
    const pool = choosePool(school, start, end);
    if (school.length === pools.length - 1) {
      const oldest = school.shift();
      oldest.body.remove();
      oldest.ripple?.remove();
    }
    layer.insertAdjacentHTML('beforeend', `<g data-water-koi="${count + 1}">${drawFish(count)}</g>`);
    const body = layer.lastElementChild;
    let ripple;
    if (!reduced()) {
      layer.insertAdjacentHTML('beforeend', `<g data-water-ripple fill="none" stroke="#f6ffe8">
        <ellipse rx="36" ry="26" stroke-width="1.3"/><ellipse rx="24" ry="17"/>
        <path d="M-29-19Q-3-37 32-19M-15 15Q8 21 23 8" stroke-width="2.2"/>
        <g fill="#fffce1" stroke="none"><circle cx="-32" cy="-5" r="2.5"/><circle cx="23" cy="-23" r="1.5"/>
        <circle cx="19" cy="12" r="2"/><circle cx="-7" cy="25" r="1.3"/></g></g>`);
      ripple = layer.lastElementChild;
    }
    const distance = Math.hypot(pool[0] - start.x, pool[1] - start.y);
    school.push({
      index: count, body, tail: body.querySelector('[data-tail]'), start, pool, ripple, born: performance.now(),
      bend: (count % 2 ? 1 : -1) * Math.min(distance, 70), size: [.99,.87,.95][count % 3],
    });
    count++;
    stage.dispatchEvent(new CustomEvent('koi-release', { bubbles: true }));
    basket.innerHTML = drawFish(count);
    if (!frame) draw(performance.now());
    else swim(school.at(-1), 0);
    addModel?.(school.at(-1));
    if (count === 3) {
      if (marine) return update({count,hint:t('Three sea bream are swimming free.','三尾真鲷游向大海。','Trois dorades nagent librement.','Tres peces nadan libres.','ปลาทั้งสามว่ายอย่างอิสระ','真鯛が三匹泳いでいます。')});
      fishView(stage,t,signal);
      update({ count, hint: t('Your koi are swimming. Release another if you like.', '锦鲤已游开。想再放一条，轻点水面就好。', 'Vos carpes nagent. Vous pouvez en libérer une autre.', 'Tus carpas ya nadan. Puedes soltar otra si quieres.', 'ปลาคาร์ปกำลังว่ายน้ำ ปล่อยเพิ่มได้ตามใจชอบ', '鯉が泳いでいます。もう一匹放すこともできます。') });
    } else if (count === 1) {
      update({ count, hint: t('One slips away. Swipe to guide the next.', '一尾游远。轻划水面，为下一尾引路。', 'Le premier s’éloigne. Glissez pour guider le suivant.', 'Uno se aleja. Desliza para guiar al siguiente.', 'ตัวแรกว่ายออกไป ปัดเพื่อนำทางตัวต่อไป', '一匹が泳ぎ出しました。指で次の鯉を導きましょう。') });
    } else if (count === 2) {
      update({ count, hint: t('Where will the third fish swim?', '第三尾鱼，会游向哪里？', 'Où ira la troisième carpe ?', '¿Adónde irá el tercer pez?', 'ตัวที่สามจะว่ายไปทางไหน', '三匹目はどこへ泳ぐでしょう。') });
    }
  }

  function move({ x, y }) {
    if (pressed) touch.setAttribute('transform', `translate(${x} ${y})`);
  }
  function cancel() {
    pressed = null;
    touch.setAttribute('opacity', '0');
  }
  function destroy() {
    cancelAnimationFrame(frame);
    cancel();
  }
  signal.addEventListener('abort', destroy, { once: true });
  return {
    activate() {
      const start = { x: 80, y: 250 };
      release(start, { x: 219, y: 113 });
    },
    down(point) {
      pressed = point;
      move(point);
      touch.setAttribute('opacity', '1');
    },
    move,
    up(point) {
      if (pressed) release(pressed, point);
      cancel();
    },
    cancel,
    destroy,
  };
}

