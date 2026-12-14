// A single mounted stage owns these illustrations. Progress is local to this
// practice; none of the actions below send messages or write a deed record.
export default function terrain(context) {
  switch (context.id) {
    case 'coastline-cleanup': return shore(context);
    case 'anonymous-blessing': return lanterns(context);
    case 'elder-crosswalk': return crossing(context);
  }
}

function illustrate({ stage, signal }, label, art) {
  stage.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 330" role="img" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  stage.firstElementChild.setAttribute('aria-label', label);
  // Vector stand-ins keep the touch targets visible if artwork is blocked.
  for (const image of stage.querySelectorAll('image')) {
    const { sprite, backdrop } = image.dataset;
    image.setAttribute('visibility', 'hidden');
    image.addEventListener('load', () => {
      if (sprite) image.previousElementSibling.setAttribute('visibility', 'hidden');
      image.setAttribute('visibility', 'visible');
    }, { once: true, signal });
    image.setAttribute('href', `../assets/foobow/${sprite ? 'sprites' : 'backgrounds'}/storybook/${sprite || backdrop}.webp`);
  }
}

function place(node, x, y, scale, duration = 0) {
  node.style.transition = duration ? `transform ${duration}ms cubic-bezier(.25,.7,.35,1)` : 'none';
  node.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
}

const close = (p, x, y, rx, ry = rx) => ((p.x - x) / rx) ** 2 + ((p.y - y) / ry) ** 2 <= 1;
const clamp = (n, a, b) => Math.max(a, Math.min(n, b));

const beach = `
<defs>
  <linearGradient id="terrain-sky" x2="0" y2="1"><stop stop-color="#80c5d3"/><stop offset="1" stop-color="#ffe5ad"/></linearGradient>
  <linearGradient id="terrain-sea" x2=".15" y2="1"><stop stop-color="#30778e"/><stop offset=".55" stop-color="#42b2b2"/><stop offset="1" stop-color="#c0e7cf"/></linearGradient>
  <linearGradient id="terrain-sand" x2=".5" y2="1"><stop stop-color="#d5a468"/><stop offset=".55" stop-color="#f9e3b2"/><stop offset="1" stop-color="#ebbe85"/></linearGradient>
  <pattern id="terrain-specks" width="53" height="32" patternUnits="userSpaceOnUse">
    <path d="M3 10h1m35-7h.2M16 26h1M46 19h.4" stroke="#9d6c41" stroke-opacity=".3" stroke-width="1.5"/>
    <path d="M1 20h1M33 16h3M21 6h.1" stroke="#fff4ce" stroke-opacity=".75" stroke-width="1.6"/>
  </pattern>
  <path id="terrain-break" d="M-5 214Q36 196 80 159T192 129Q227 133 271 116T365 103"/>
  <path id="terrain-gull" d="M-10-3q5-1 10 3 4-5 9-6-5 2-9 8-4-4-10-5" fill="#234d5f"/>
  <g id="terrain-shell">
    <ellipse rx="10" ry="3.5" cy="5" fill="#976440" opacity=".28"/>
    <path d="M-3 6-10-1Q-11-6-6-6Q-3-10 0-8Q4-10 6-6Q11-6 10-1L3 6Z" fill="#f8ceb2" stroke="#c78363"/>
    <path d="M0 5v-11M-2 5l-4-8M2 5l4-8" stroke="#fff5d6" stroke-width="1.7"/>
  </g>
  <g id="terrain-grass" fill="#55785a">
    <path d="M0 0q6-39-4-53Q14-40 7-6q6-28 24-36Q18-29 11-4q17-21 37-19Q28-18 19 0Z"/>
    <path d="M-3 0q-4-19-14-26Q2-19 5 0m10 0q6-33 22-33Q23-19 23 0" fill="#90a35f"/>
  </g>
</defs>
<path fill="url(#terrain-sand)" d="M0 0h360v330H0z"/>
<path fill="url(#terrain-specks)" d="M0 95h360v235H0z"/>
<path fill="url(#terrain-sky)" d="M0 0h360v91H0z"/>
<circle cx="112" cy="47" r="33" fill="#fff3bd" opacity=".2"/><circle cx="112" cy="47" r="21" fill="#fff1bb"/>
<path d="M-20 49q10-15 25-10Q23 16 42 38q13-3 18 3l36 7ZM77 60q30-7 48-5 29-12 53 0l35 6Z" fill="#fff5d5" opacity=".79"/>
<path d="M0 66q38-7 52 0t28 5l38 11H0m142-1 38-8 26-9 9 1 22-6 78 21" fill="#769e9a" opacity=".72"/>
<path d="M0 78H360V110Q303 101 270 124T166 138Q109 139 78 174T0 222Z" fill="#c59768" opacity=".56"/>
<path d="M0 78H360V103Q315 97 271 116T192 129Q117 123 80 159T0 212Z" fill="url(#terrain-sea)"/>
<g fill="none">
  <use href="#terrain-break" stroke="#dbf3df" stroke-width="11" opacity=".48"/>
  <use href="#terrain-break" stroke="#ffffe5" stroke-width="4.5" stroke-dasharray="22 3 7 2 51 1 1 4"/>
  <use href="#terrain-break" transform="translate(-35 -18)" stroke="#e2fff1" stroke-width="2" stroke-dasharray="14 4 1 2 25 34" opacity=".68"/>
  <path d="M0 87h29m8 1h34m-69 44 36-6m13-4 43-6m50-19 38 2 21-2m-58-11h32m26 4h44M46 109l27-2m-58 58 21-7m-32-8 10-3" stroke="#c0f1e5" opacity=".72"/>
  <path d="M96 81h32m-18 3h22m-43 3h27m-11 4h20m-29 3h17m1 4h20m-43 4h15m6 2h13m-32 10h8" stroke="#fff5ca" stroke-width="2" opacity=".85"/>
</g>
<path d="M223 83l26-13 26-3 12-7 53 1 20-8v40l-28 1-24-9-16 1-2-4Z" fill="#866854"/>
<path d="M222 82l21-15 16-1 18-13 26 1 25-8 32 3v19l-26-8-28 3-16 9-11-3-23 7Z" fill="#48765f"/>
<path d="M252 69l22-15 19 1-13 4-8 5Z M309 53l18-10 18 4-15 2Z" fill="#97af6f"/>
<g transform="translate(290 32)">
  <path d="M-9 24-5-2H5L9 24Z" fill="#fff1cd"/><path d="M-7 10-6 4H6l1 6Z" fill="#c45539"/>
  <path d="M1-1h4l4 25H2Z" fill="#764638" opacity=".24"/>
  <path d="M-6-11H6v10H-6z" fill="#374f51"/><path d="M-3-9h6v6h-6z" fill="#ffe9a0"/>
  <path d="M-8-10 0-17 8-10M-8-2H8v3H-8Z" fill="#af4939"/><path d="M-2 24v-6a2 2 0 0 1 4 0v6Z" fill="#674a40"/>
</g>
<path d="M306 57V46h15v10Z" fill="#fff1d7"/><path d="M303 47l8-7 13 1 4 6Z" fill="#b75336"/>
<path d="M336 47q-12-10-1-12q-5-8 3-9 3-8 10-1 10-5 10 7l7 5v18Z" fill="#245952"/>
<path d="M35 94l8 5h23l5-5Z" fill="#744937"/><path d="M54 66v27H39ZM56 73v19h12Z" fill="#fff5cd"/>
<path d="M32 101h31" stroke="#d5f1dc" stroke-width="1.7"/>
<use href="#terrain-gull" transform="translate(183 33)"/><use href="#terrain-gull" transform="translate(213 45) scale(.7)"/>
<use href="#terrain-shell" transform="translate(76 296) rotate(20)"/><use href="#terrain-shell" transform="translate(309 222) rotate(-28) scale(.72)"/>
<use href="#terrain-shell" transform="translate(115 182) rotate(-6) scale(.55)"/>
<path d="M-9 324q61-26 170 4 69-10 123-19t85 7v15H0Z" fill="#d9ab73"/>
<use href="#terrain-grass" transform="translate(352 327) scale(-1.42 1.42)"/><use href="#terrain-grass" transform="translate(300 332) scale(-.78 .78)"/>
<use href="#terrain-grass" transform="translate(0 332) scale(1.16)"/>
<g id="terrain-arrival" opacity="0">
  <g transform="translate(197 245)">
    <ellipse cy="26" rx="33" ry="5" fill="#97633d" opacity=".33"/>
    <path d="M-2 0v24l8 2M8-2v25l6 1" stroke="#aa6a33" stroke-width="2.7" fill="none"/>
    <path d="M-43-2Q-7-16 8-15q3-18 15-17 15 2 12 17L21-6Q14 22-22 4Z" fill="#fff7de"/>
    <path d="M-40-1q40-22 46-6 2 10-46 6Z" fill="#85a1a8"/><path d="M-40-1l17-7 6 7Z" fill="#2d4f5b"/>
    <circle cx="27" cy="-23" r="2.3" fill="#192f39"/><path d="M34-22l12 6-12 1Z" fill="#db872a"/>
  </g>
</g>`;

const debris = [
  [58, 201, 48, `<path d="M-6-20H6v7q7 3 7 10v21q0 7-7 6H-6q-7 1-7-6V-3q0-7 7-10Z" fill="#93e0eb"/><path d="M-7-25H7v6H-7ZM-13 0H13v13H-13Z" fill="#287b98"/><path d="M-8-5v22" stroke="#f2fff6" stroke-width="3" opacity=".84"/>`],
  [125, 268, -30, `<rect x="-14" y="-21" width="28" height="42" rx="6" fill="#df5c42"/><path d="M-12-17h24M-12 17h24M-13 8Q0 6 13-8" stroke="#f6e8bd" stroke-width="3"/><ellipse cy="-19" rx="12" ry="4" fill="#c4d2cd"/><ellipse cx="4" cy="-19" rx="4" ry="2" fill="#4a4a51"/>`],
  [180, 182, 26, `<path d="M-17-15h34l-6 36h-22Z" fill="#fff3d1"/><path d="M-16-6h32l-3 17h-26Z" fill="#219081"/><path d="M-18-13v-5h3v-4h30v4h3v5Z" fill="#704438"/><circle cy="2" r="4" fill="#ffcf7a" stroke="none"/>`],
  [252, 243, 50, `<path d="M-16-24l7 2 6-2 6 2 6-2 7 2-2 12 2 16-2 11 2 6-7-1-6 2-6-2-6 1-7-1 2-13-2-12 2-12Z" fill="#854e87"/><path d="M-15-16h30M-15 16h30" stroke="#efb2b3"/><path d="M-9-2Q-6-11 5-6Q14 0 5 8Q-10 10-9-2Z" fill="#ffe0a3"/>`],
  [314, 151, -53, `<path d="M-14-11h28v31h-28Z" fill="#eea535"/><path d="M-14-11l6-8v-4H8v4l6 8ZM4-11h10v31H4Z" fill="#ffeaaf"/><path d="M-8-19H8"/><path d="M-14 7L4 0v13l-18 4Z" fill="#c94c3a"/>`]
];

function shore(ctx) {
  const { t, stage, update, reduced } = ctx;
  const hint = t('Tap litter or sweep across it. Leave the shells.', '轻点或划过垃圾，把贝壳留在沙滩上。', 'Touchez les déchets ou glissez dessus. Laissez les coquillages.', 'Toca la basura o desliza el dedo sobre ella. Deja las conchas.', 'แตะหรือลากผ่านขยะ ทิ้งเปลือกหอยไว้บนหาด', 'ごみをタップするか、なぞって拾います。貝殻はそのままに。');
  const done = t('The sand is clear. A gull has landed.', '沙滩干净了，一只海鸥落了下来。', 'Le sable est propre. Une mouette s’est posée.', 'La arena está limpia. Ha llegado una gaviota.', 'หาดทรายสะอาดแล้ว นกนางนวลบินลงมาเกาะ', '砂浜がきれいになり、カモメが舞い降りました。');
  const actions = [
    t('Pick up the bottle', '捡起瓶子', 'Ramasser la bouteille', 'Recoger la botella', 'เก็บขวด', 'ボトルを拾う'),
    t('Pick up the can', '捡起易拉罐', 'Ramasser la canette', 'Recoger la lata', 'เก็บกระป๋อง', '空き缶を拾う'),
    t('Pick up the cup', '捡起纸杯', 'Ramasser le gobelet', 'Recoger el vaso', 'เก็บแก้ว', '紙コップを拾う'),
    t('Pick up the wrapper', '捡起包装袋', 'Ramasser l’emballage', 'Recoger el envoltorio', 'เก็บซองขนม', '包装紙を拾う'),
    t('Pick up the carton', '捡起饮料盒', 'Ramasser la brique', 'Recoger el cartón', 'เก็บกล่องเครื่องดื่ม', '紙パックを拾う')
  ];
  illustrate(ctx, t('A sandy cove below a lighthouse', '灯塔下的沙滩', 'Une plage sous un phare', 'Una cala bajo el faro', 'หาดทรายใต้ประภาคาร', '灯台の下の砂浜'), beach + debris.map(([x, y, angle, art]) => `
    <g transform="translate(${x} ${y})">
      <g class="terrain-litter" stroke="#443b37" stroke-width="1.5">
        <ellipse cy="14" rx="23" ry="8" fill="#463927" stroke="none" opacity=".28"/>
        <g transform="rotate(${angle})">${art}</g>
      </g>
      <circle r="24" fill="none" stroke="#fffbe0" stroke-width="2.5" opacity="0"/>
    </g>`).join(''));
  const items = [...stage.querySelectorAll('.terrain-litter')];
  const remaining = new Set(items.keys());
  const total = items.length;
  const refresh = () => update({ count: total - remaining.size, total, action: actions[remaining.values().next().value] || '', hint: remaining.size ? hint : done });
  function pick(i) {
    if (!remaining.delete(i)) return;
    const item = items[i];
    item.setAttribute('opacity', '0');
    if (!remaining.size) stage.querySelector('#terrain-arrival').setAttribute('opacity', '1');
    if (!reduced()) {
      item.animate([{ opacity: 1 }, { transform: 'translateY(-25px) scale(.25)', opacity: 0 }], 240);
      item.nextElementSibling.animate([{ opacity: 1, transform: 'scale(.55)' }, { opacity: 0, transform: 'scale(1.6)' }], 460);
      if (!remaining.size) stage.querySelector('#terrain-arrival').animate([{ opacity: 0, transform: 'translate(-44px,-65px)' }, { opacity: 1, transform: 'none' }], 580);
    }
    refresh();
  }
  // Check whole stroke segments, so even a fast sweep works on low-rate touchscreens.
  // Preview a sweep immediately but only commit at release; an interrupted
  // gesture (pinch, lost pointer, blur) must not finish the practice.
  const swept = new Set();
  let last;
  function sweep(p) {
    if (!last) return;
    const dx = p.x - last.x, dy = p.y - last.y;
    for (const i of remaining) {
      const [x, y] = debris[i];
      const f = clamp(((x - last.x) * dx + (y - last.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      if (close({ x: last.x + f * dx, y: last.y + f * dy }, x, y, 31)) {
        swept.add(i);
        items[i].setAttribute('opacity', '.3');
      }
    }
    last = p;
  }
  refresh();
  return {
    down(p) { last = p; }, move: sweep,
    up(p) {
      sweep(p);
      for (const i of swept) pick(i);
      swept.clear();
      last = null;
    },
    cancel() {
      for (const i of swept) items[i].setAttribute('opacity', '1');
      swept.clear();
      last = null;
    },
    activate() { pick(remaining.values().next().value); }
  };
}

const river = `
<defs>
  <linearGradient id="terrain-water" x2="0" y2="1"><stop stop-color="#14436b"/><stop offset=".38" stop-color="#b0b7b1"/><stop offset=".46" stop-color="#4c7d91"/><stop offset="1" stop-color="#123248"/></linearGradient>
  <radialGradient id="terrain-glow"><stop stop-color="#fffad8"/><stop offset=".38" stop-color="#ffab38" stop-opacity=".56"/><stop offset="1" stop-color="#ff9340" stop-opacity="0"/></radialGradient>
  <g id="terrain-lotus">
    <ellipse rx="112" ry="83" fill="url(#terrain-glow)" opacity=".55"/>
    <ellipse cy="49" rx="82" ry="21" fill="url(#terrain-glow)" opacity=".7"/>
    <path d="M-62 25c-67 13 6 30 83 23m10-2c42-3 65-12 34-19M-21 61h31m6-6h10m-55-3h16" fill="none" stroke="#ffe2a1" stroke-width="1.6" opacity=".68"/>
    <g fill="#ffdb8b" stroke="#ff9649" stroke-width="2">
      <path d="M0 36Q-51 0 0-49Q51 0 0 36Z"/>
      <path d="M1 34Q-46 48-56-18Q-23-19 1 34M-1 34Q46 48 56-18Q23-19-1 34Z" fill="#ef9575"/>
      <path d="M0 41Q-34 16 0-9Q34 16 0 41Z" fill="#fff0a9"/>
    </g>
    <image data-sprite="kyoto-lantern" x="-80" y="-66" width="160" height="140"/>
  </g>
  <g id="terrain-mote"><circle r="8" fill="url(#terrain-glow)"/><circle r="1.6" fill="#fffbd2"/></g>
</defs>
<path fill="url(#terrain-water)" d="M0 0h360v330H0z"/>
<path d="M0 75 95 96 180 126 260 88 360 37v118Q191 130 0 163Z" fill="#213e52"/>
<path d="M98 139Q180 128 263 139M100 135v18m47-22v16m66-16v16m48-12v18" fill="none" stroke="#142f3c" stroke-width="4"/>
<image data-backdrop="kyoto-blue-hour" width="360" height="330" preserveAspectRatio="xMidYMid slice"/>
<g id="terrain-dawn" opacity="0">
  <ellipse cx="180" cy="127" rx="240" ry="159" fill="url(#terrain-glow)" opacity=".25"/>
  <ellipse cx="180" cy="188" rx="128" ry="126" fill="url(#terrain-glow)" opacity=".15"/>
  <path d="M138 150h27m4-4h26m-11 8h25m-74 36h18m48-4h22m-117 49h17m112 15h14M58 270h35m177 12h27" stroke="#ffc672" stroke-width="1.1" opacity=".55"/>
</g>
<g fill="#ffeead">
  <use href="#terrain-mote" x="58" y="96"/><use href="#terrain-mote" x="285" y="133"/>
  <circle cx="185" cy="41" r="1.2"/><circle cx="232" cy="23" r="1"/><circle cx="93" cy="56" r=".9"/>
</g>`;

function lanterns(ctx) {
  const { stage, update, reduced, t } = ctx;
  const places = [[87, 198, .57], [267, 201, .62], [179, 161, .39]];
  const hints = [
    t('Tap the lotus or slide it toward the bridge. Your wish stays private.', '轻点莲灯，或把它推向桥边。心愿只留在这里。', 'Touchez le lotus ou glissez-le vers le pont. Votre vœu reste privé.', 'Toca el loto o deslízalo hacia el puente. Tu deseo es privado.', 'แตะดอกบัวหรือเลื่อนไปทางสะพาน คำอธิษฐานนี้เป็นส่วนตัว', '蓮をタップするか、橋の方へ滑らせます。願いは公開されません。'),
    t('A light for someone finding their way home.', '为归途中的人点一盏灯。', 'Une lumière pour qui rentre chez soi.', 'Una luz para quien vuelve a casa.', 'แสงสว่างให้คนที่กำลังกลับบ้าน', '家路をたどる人に、ひとつの灯りを。'),
    t('One more light for someone awake tonight.', '再为今夜未眠的人点一盏。', 'Une autre lumière pour qui veille ce soir.', 'Otra luz para quien sigue en vela.', 'อีกหนึ่งดวงให้คนที่ยังตื่นอยู่คืนนี้', '今夜も眠れない人に、もうひとつ。'),
    t('Three wishes drift on the river. Nothing was sent.', '三盏心愿灯浮在河上，没有发送任何消息。', 'Trois vœux flottent sur l’eau. Aucun message envoyé.', 'Tres deseos flotan en el río. No se envió ningún mensaje.', 'คำอธิษฐานสามข้อลอยไปกับสายน้ำ ไม่มีการส่งข้อความ', '川に三つの願いが浮かびました。メッセージは送信されていません。')
  ];
  const action = t('Float a lantern', '放一盏莲灯', 'Faire flotter un lotus', 'Soltar un farol', 'ลอยโคมดอกบัว', '灯りを浮かべる');
  const motes = [[24, 104, 120], [242, 308, 273], [186, 206, 148]];
  const sparkles = motes.map((row, i) => `<g class="terrain-sparks" opacity="0">${row.map((x, j) =>
    `<use href="#terrain-mote" x="${x}" y="${136 - (i * 18 + j * 47) % 100}"/>`).join('')}</g>`).join('');
  const flowers = places.map((_, i) =>
    `<g class="terrain-flower" opacity="${i ? 0 : 1}" style="transform:translate(180px,256px)"><use href="#terrain-lotus"/></g>`).join('');
  illustrate(ctx, t('Lotus lanterns on a river at dusk', '暮色里的河灯', 'Lotus lumineux au crépuscule', 'Flores de loto al anochecer', 'โคมดอกบัวในแม่น้ำยามค่ำ', '夕暮れの川の蓮灯り'), river + sparkles + flowers);
  const lights = stage.querySelectorAll('.terrain-flower');
  const sparks = stage.querySelectorAll('.terrain-sparks');
  const dawn = stage.querySelector('#terrain-dawn');
  let count = 0, held;
  const refresh = () => update({ hint: hints[count], action, count, total: lights.length });
  function activate() {
    if (!lights[count]) return;
    held = null;
    place(lights[count], ...places[count], reduced() ? 0 : 950);
    sparks[count].setAttribute('opacity', '1');
    count++;
    dawn.style.transition = reduced() ? 'none' : 'opacity 850ms';
    dawn.setAttribute('opacity', String(count / lights.length));
    if (lights[count]) {
      lights[count].setAttribute('opacity', '1');
      if (!reduced()) lights[count].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 180, fill: 'backwards' });
    }
    refresh();
  }
  function cancel() {
    if (held) place(lights[count], 180, 256, 1, reduced() ? 0 : 200);
    held = null;
  }
  refresh();
  return {
    activate, cancel,
    down(p) { if (lights[count] && close(p, 180, 256, 87, 66)) held = p; },
    move(p) {
      if (!held) return;
      const lift = clamp(held.y - p.y, -12, 89);
      place(lights[count], 180 + clamp(p.x - held.x, -106, 106), 256 - lift, 1 - lift / 210);
    },
    up(p) {
      if (!held) return;
      if (held.y - p.y > 16 || close(p, held.x, held.y, 12)) activate();
      else cancel();
    }
  };
}

const crossingArt = `
<defs>
  <linearGradient id="terrain-pole"><stop stop-color="#1c3530"/><stop offset=".46" stop-color="#597061"/><stop offset=".62" stop-color="#284339"/><stop offset="1" stop-color="#1d302e"/></linearGradient>
  <radialGradient id="terrain-walk"><stop stop-color="#cbf199"/><stop offset="1" stop-color="#4ae3ad" stop-opacity="0"/></radialGradient>
  <g id="terrain-print" fill="#22574d">
    <path d="M-4 0C-7-13 5-14 4-5L2 2H-3Z"/><path d="M-3 4h5v3q-4 3-5 0Z"/>
  </g>
</defs>
<path fill="#c0dbe1" d="M0 0h360v330H0z"/><path fill="#8aa881" d="M0 105l130 33 103-6 127-44v126H0Z"/>
<path fill="#b09c8d" d="M0 203h360v127H0z"/>
<path stroke="#fff0cc" stroke-width="10" d="M90 218h180M72 237h216M54 257h252M35 278h290"/>
<image data-backdrop="toronto-crosswalk" width="360" height="330" preserveAspectRatio="xMidYMid slice"/>
<g>
  <ellipse cx="37" cy="303" rx="33" ry="7" fill="#553422" opacity=".32"/>
  <rect x="36" y="38" width="16" height="258" rx="8" fill="url(#terrain-pole)"/>
  <path d="M27 299v-14l6-10v-28h22v28l6 10v14Z" fill="url(#terrain-pole)"/>
  <path d="M32 246h24m-28 42h32M34 163h20" stroke="#1b302b" stroke-width="5"/>
  <rect x="13" y="67" width="62" height="64" rx="10" fill="#213430" stroke="#e2993e" stroke-width="5"/>
  <rect x="17" y="71" width="54" height="56" rx="6" fill="#162526" stroke="#52605a"/>
  <g id="terrain-request">
    <path d="M34 103V89q3-6 6 0v9-14q3-6 6 0v14-12q3-6 6 0v12-7q3-6 6 0v14q0 13-13 13-9 0-14-8l-5-8q-1-5 4-4Z" fill="#ff966d" stroke="#ffdb96" stroke-width="1.5"/>
    <rect x="7" y="61" width="74" height="76" rx="15" fill="none" stroke="#fff8cf" stroke-width="2" stroke-dasharray="3 5"/>
  </g>
  <g id="terrain-go" opacity="0">
    <circle cx="44" cy="99" r="39" fill="url(#terrain-walk)" opacity=".43"/>
    <circle cx="48" cy="84" r="4.5" fill="#c3ffd3"/>
    <path d="M32 101l6-8 7-2-2 12-11 14m11-14 8 5 4 10m-10-26 7 7 6 2" fill="none" stroke="#baffcf" stroke-width="5"/>
  </g>
</g>
<g id="terrain-step" opacity="0">
  <ellipse rx="28" ry="18" fill="#fff5cc" stroke="#26524a" stroke-width="1.7"/>
  <use href="#terrain-print" transform="translate(-6 -2) rotate(168)"/><use href="#terrain-print" transform="translate(6 2) rotate(192) scale(-1 1)"/>
</g>
<g id="terrain-pair">
  <ellipse cy="-4" rx="74" ry="11" fill="#432f21" opacity=".34"/>
  <g stroke-width="4" stroke="#4b413c">
    <path d="M-46-51-48 0M-25-51-21 0M25-61 15 0M42-61 51 0" stroke-width="12"/>
    <path d="M-62-67-72 0M-59-121q27-22 48 0l4 77h-59Z" fill="#a53542"/>
    <path d="M-9-148q38-33 75 2l4 86H5Z" fill="#2b674a"/>
    <circle cx="-37" cy="-151" r="25" fill="#ecc499"/><circle cx="25" cy="-186" r="26" fill="#eec290"/>
    <path d="M-61-147Q-28-154-24-172q-35-19-37 25Z" fill="#efede5"/>
    <path d="M0-191q38-3 46 18 13-28-15-40Q5-220 0-191Z" fill="#493d34"/>
    <path d="M-43-151h1m12 0h1m42-31h1m12 0h1M-38-141q6 5 10 0m11 40L8-89l29-36M16-173q5 6 10 0" fill="none"/>
  </g>
  <image data-sprite="toronto-escort" x="-128" y="-228" width="256" height="232"/>
</g>`;

function crossing(ctx) {
  const { stage, t, update, reduced } = ctx;
  // Far curb, two stripes, then the near curb. Footprints always lead the pair.
  const stops = [[174, 205, .54], [179, 240, .68], [184, 270, .83], [180, 302, 1]];
  const request = t('Request a crossing', '按下过街按钮', 'Demander le passage', 'Pedir paso', 'ขอสัญญาณข้าม', '押しボタンを押す');
  const walk = t('Walk together', '一起往前走', 'Marcher ensemble', 'Caminar juntos', 'เดินไปด้วยกัน', '一緒に歩く');
  const first = t('Tap the signal on the left before crossing.', '先轻点左边的行人信号灯。', 'Touchez le feu à gauche avant de traverser.', 'Toca el semáforo a la izquierda antes de cruzar.', 'แตะสัญญาณไฟทางซ้ายก่อนข้ามถนน', '渡る前に左の信号をタップします。');
  const step = t('Tap the footprints or pull the pair toward you.', '轻点脚印，或把两人向下拖到路边。', 'Touchez les pas ou ramenez le duo vers vous.', 'Toca las huellas o acerca a las dos personas.', 'แตะรอยเท้าหรือลากทั้งคู่เข้าหาตัว', '足跡をタップするか、二人を手前に引きます。');
  const done = t('You reached the other side together.', '你们一起走到了对面。', 'Vous avez traversé ensemble.', 'Han llegado juntos al otro lado.', 'คุณข้ามถึงอีกฝั่งด้วยกันแล้ว', '二人で向こう側まで渡れました。');
  illustrate(ctx, t('An autumn crossing with an older neighbour', '陪年长的邻居走过秋日斑马线', 'Un passage piéton en automne', 'Un paso de peatones en otoño', 'ทางม้าลายในฤดูใบไม้ร่วง', '秋の横断歩道を近所の方と渡る'), crossingArt);
  const pair = stage.querySelector('#terrain-pair');
  const print = stage.querySelector('#terrain-step');
  const total = stops.length;
  let count = 0, held;
  function draw(duration = 0) {
    place(pair, ...stops[Math.max(0, count - 1)], reduced() ? 0 : duration);
    stage.querySelector('#terrain-request').setAttribute('opacity', count ? '0' : '1');
    stage.querySelector('#terrain-go').setAttribute('opacity', count ? '1' : '0');
    print.setAttribute('opacity', count && count < total ? '1' : '0');
    if (count && count < total) place(print, 180, stops[count][1], 1);
  }
  function advance(next) {
    held = null;
    count = Math.min(total, next);
    draw(count > 1 ? 440 : 0);
    update({ count, total, action: count ? walk : request, hint: !count ? first : count === total ? done : step });
  }
  function cancel() { held = null; draw(160); }
  advance(0);
  return {
    activate() { advance(count + 1); },
    cancel,
    down(p) {
      if (!count) {
        if (close(p, 44, 99, 44)) held = p;
      } else if (count < total) {
        const [x, y, scale] = stops[count - 1];
        if (close(p, x, y - 100 * scale, 94 * scale, 128 * scale) || close(p, 180, stops[count][1], 39, 32)) held = p;
      }
    },
    move(p) {
      if (!held || !count) return;
      const [x, y, scale] = stops[count - 1];
      const dy = clamp(p.y - held.y, 0, stops.at(-1)[1] - y);
      place(pair, x, y + dy, scale + dy * (1 - scale) / (stops.at(-1)[1] - y));
    },
    up(p) {
      if (!held) return;
      if (!count) return close(p, 44, 99, 44) ? advance(1) : cancel();
      if (close(p, held.x, held.y, 12)) return advance(count + 1);
      const dy = p.y - held.y;
      if (dy < 16) return cancel();
      const reach = stops[count - 1][1] + dy + 12;
      advance(Math.max(count + 1, stops.filter(([, y]) => y <= reach).length));
    }
  };
}
