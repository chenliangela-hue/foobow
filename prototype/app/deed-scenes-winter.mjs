// Winter Birds • a cedar feeder at first light. All coordinates are in stage space.
const perches = [
  { name: 'bunting', x: 70, y: 157, size: .87, facing: 1, landing: 94, depth: 251 },
  { name: 'robin', x: 169, y: 200, size: 1.03, facing: 1, landing: 198, depth: 280 },
  { name: 'tit', x: 294, y: 96, size: .9, facing: -1, landing: 259, depth: 251 },
];

function copy(t) {
  return {
    action: t('Scatter seeds', '撒下谷粒', 'Disperser des graines', 'Esparcir semillas', 'โปรยเมล็ดพืช', '種をまく'),
    hints: [
      t('Tap to scatter seeds in the snow.', '轻点画面，把谷粒撒在雪地上。', 'Touchez la scène pour semer des graines.', 'Toca para esparcir semillas en la nieve.', 'แตะเพื่อโปรยเมล็ดพืชบนหิมะ', 'タップして雪の上に種をまこう。'),
      t('Two little birds are still waiting.', '还有两只小鸟在等你。', 'Deux petits oiseaux attendent encore.', 'Dos pajaritos siguen esperando.', 'นกอีกสองตัวกำลังรออยู่', 'あと二羽が待っています。'),
      t('One more bird is waiting.', '还有一只小鸟在等你。', 'Un dernier oiseau attend.', 'Queda un pajarito esperando.', 'นกอีกตัวกำลังรออยู่', 'もう一羽が待っています。'),
      t('All three are pecking in the snow.', '三只小鸟都来啄食了。', 'Les trois oiseaux picorent dans la neige.', 'Los tres picotean en la nieve.', 'นกทั้งสามตัวกำลังจิกกินเมล็ดพืช', '三羽とも雪の上で種をついばんでいます。'),
    ],
  };
}

// Layered, reusable cut-paper shapes keep the canopy and snow cover crisp even
// at small sizes. The freestanding birds below are separate from the landscape.
const scenery = `
  <defs>
    <linearGradient id="wb-sky" x2="0" y2="1">
      <stop stop-color="#6aa3b7"/><stop offset=".31" stop-color="#b6d8d5"/>
      <stop offset=".62" stop-color="#fee3b7"/><stop offset="1" stop-color="#f9ae83"/>
    </linearGradient>
    <radialGradient id="wb-light">
      <stop stop-color="#fff9cf"/><stop offset=".45" stop-color="#ffe4a1" stop-opacity=".8"/>
      <stop offset="1" stop-color="#ffd3a5" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wb-snow" x2=".25" y2="1">
      <stop stop-color="#fffdf1"/><stop offset=".65" stop-color="#deeff0"/><stop offset="1" stop-color="#a3c5d4"/>
    </linearGradient>
    <linearGradient id="wb-pine" x2="1" y2=".65">
      <stop stop-color="#619e94"/><stop offset=".6" stop-color="#327575"/><stop offset="1" stop-color="#184f5e"/>
    </linearGradient>
    <linearGradient id="wb-plank" x2="0" y2="1">
      <stop stop-color="#fad494"/><stop offset=".12" stop-color="#da8f58"/><stop offset="1" stop-color="#994d31"/>
    </linearGradient>
    <linearGradient id="wb-pad" x2=".08" y2="1">
      <stop stop-color="#bfd9df"/><stop offset=".2" stop-color="#fcfbee"/>
      <stop offset=".69" stop-color="#fffaf0"/><stop offset="1" stop-color="#c4dfe8"/>
    </linearGradient>
    <g id="wb-pine-tier">
      <path fill="url(#wb-pine)" d="M0-50Q-5-26-30-6Q-40 3-18-2Q-23 6-5 1Q4 7 10 2Q28 5 23-2Q39 1 28-9Q10-25 0-50"/>
      <path fill="url(#wb-snow)" d="M0-53C-6-51-8-31-24-18C-37-9-30-4-20-8Q-19-3-7-7Q-1-1 8-8C18-5 19-7 19-10C28-5 32-10 24-18Q8-32 4-49Q2-54 0-53"/>
      <path fill="#fffced" d="M0-53Q-4-54-10-38Q-14-29-24-18Q-29-15-29-11Q-9-17-3-30L0-27Q2-44 5-46Q3-53 0-53"/>
    </g>
    <g id="wb-fir">
      <path d="M-4 0L0-85 5 0" fill="#715749"/>
      <use href="#wb-pine-tier" transform="translate(0 -15) scale(1.12 1.1)"/>
      <use href="#wb-pine-tier" transform="translate(0 -35) scale(.93 1)"/>
      <use href="#wb-pine-tier" transform="translate(0 -55) scale(.72 .88)"/>
      <use href="#wb-pine-tier" transform="translate(0 -73) scale(.51 .72)"/>
    </g>
    <path id="wb-far" d="M0-60L-8-36H-5L-12-22H-8L-17-6H-3V0H3V-6H17L8-22H12L5-36H9Z"/>
    <path id="wb-glint" d="M0-6Q.7-.9 4.5 0Q.6.6 0 6Q-.6.7-4.5 0Q-.7-.9 0-6"/>
    <path id="wb-track" d="M-4-3L0 0 4-3M0-5V1.6" stroke="#85aec0" stroke-width="1.55" stroke-linecap="round" fill="none"/>
    <g id="wb-berry">
      <circle r="5.2" fill="#a63526"/><circle cy="-.8" r="4.5" fill="#ee6140"/><circle cx="-1.5" cy="-2.2" r="1.5" fill="#ffbc86"/>
    </g>
    <g id="wb-spray">
      <path d="M0 0Q-19-7-29-20Q-23-20-8-11Q-25-28-23-31Q-18-31-4-13Q-11-32-6-35Q-2-31 0-11Q6-34 10-32Q13-27 5-8Q25-27 25-21Q26-16 8-4Q22-9 25-5Q20 0 0 0" fill="#175361"/>
      <path d="M-2-4L-22-18M-1-5L-18-25M0-4L-5-29M3-4L9-26M5-5L19-17" fill="none" stroke="#4b9185" stroke-width="2" stroke-linecap="round"/>
      <use href="#wb-berry" x="0" y="-9"/><use href="#wb-berry" x="-7" y="-2"/><use href="#wb-berry" x="4" y="-1"/>
    </g>
  </defs>
  <rect width="360" height="178" fill="url(#wb-sky)"/>
  <circle cx="161" cy="64" r="104" fill="url(#wb-light)"/>
  <circle cx="161" cy="64" r="31" fill="#fff8d6" opacity=".33"/>
  <circle cx="161" cy="64" r="25" fill="#fffde3"/>
  <path fill="#fff5da" opacity=".64" d="M27 49Q57 37 71 43Q93 30 115 46L144 49ZM198 29Q212 25 220 25Q232 14 245 23Q262 21 275 29ZM119 77Q153 75 180 76Q211 64 240 77Z"/>
  <path fill="#9eb9c1" d="M0 117L68 53 101 81 128 68 173 107 228 54 251 73 267 62 360 120V182H0"/>
  <path fill="#e3eded" d="M84 93L128 68 149 90 130 82 126 89 120 82ZM172 107L228 54 251 73 230 64 223 81 217 74 196 98Z"/>
  <path fill="#fff6dc" d="M128 68L120 82 93 89ZM178 103L228 54 217 74 214 71 198 92Z"/>
  <path fill="#739da7" d="M0 129Q72 83 136 115T238 106T360 87V186H0"/>
  <g fill="#578b91">
    ${Array.from({ length: 21 }, (_, i) => `<use href="#wb-far" transform="translate(${i * 18} ${158 + (i % 4) * 4}) scale(${.66 + ((i * 7) % 11) * .061})"/>`).join('')}
  </g>
  <path fill="url(#wb-snow)" d="M0 137Q61 114 142 141Q175 150 209 140T360 137V232H0"/>
  <g opacity=".77">
    <use href="#wb-fir" transform="translate(109 162) scale(.65)"/>
    <use href="#wb-fir" transform="translate(134 176) scale(.46)"/>
    <use href="#wb-fir" transform="translate(227 159) scale(.58)"/>
    <use href="#wb-fir" transform="translate(262 162) scale(.83)"/>
  </g>
  <path fill="url(#wb-snow)" d="M0 179Q92 137 160 167T360 151V247H0"/>
  <use href="#wb-fir" transform="translate(293 189) scale(.87)"/>
  <use href="#wb-fir" transform="translate(10 191) scale(1.85)"/>
  <use href="#wb-fir" transform="translate(346 194) scale(1.36)"/>
  <path fill="url(#wb-snow)" d="M0 195C89 221 111 159 200 190S287 166 360 186V252H0"/>
  <path d="M103 194Q143 163 196 188Q153 175 103 194" fill="#fffcec"/>
  <ellipse cx="192" cy="138" rx="125" ry="90" fill="url(#wb-light)" opacity=".22"/>

  <!-- A crooked, berry-laden perch. -->
  <path d="M369 15Q345 24 334 7L325-5H360Z" fill="#563d38"/>
  <path d="M370-5L342-5C357 69 306 91 231 93Q272 120 334 94L368 76Z" fill="#593f3b"/>
  <path d="M370 41Q345 102 239 94Q288 110 331 88L368 65" fill="#9e5b3c"/>
  <path d="M251 94Q240 73 216 72Q233 70 239 79Q236 63 239 60Q239 79 259 91" fill="#5c3c37"/>
  <path fill="url(#wb-snow)" d="M364 38Q348 44 336 65C317 89 298 82 286 87Q265 85 250 91Q233 87 228 95Q226 104 247 100Q270 106 291 98Q307 101 323 90Q334 93 343 80Q352 85 364 76Z"/>
  <use href="#wb-spray" transform="translate(241 79) rotate(-24) scale(.71)"/>
  <use href="#wb-spray" transform="translate(350 36) rotate(-41) scale(1.45)"/>
  <use href="#wb-spray" transform="translate(368 27) rotate(-105) scale(1.16)"/>
  <use href="#wb-spray" transform="translate(331 6) rotate(-96) scale(1.13)"/>

  <!-- Snow on a cedar feeder. -->
  <path fill="#855033" d="M52 151H72V223H52Z"/><path fill="#b56536" d="M55 175H64V223H55Z"/>
  <path fill="#9b5533" d="M18 106L62 75 106 106V161H18Z"/>
  <path fill="#713d2a" d="M27 162V130A35 30 0 0 1 97 130V162"/>
  <path fill="#e59348" d="M35 161V134A27 26 0 0 1 89 134V161"/>
  <path fill="#ffd38b" d="M42 161V136A20 21 0 0 1 82 136V161"/>
  <path fill="none" stroke="#ffba71" stroke-width="2" d="M21 116V154M102 116V154M62 119V154M42 137H83"/>
  <path fill="#6b3826" d="M7 104L64 63 120 105Q120 116 108 115L62 84 17 116Q5 117 7 104"/>
  <path fill="#cd6a39" d="M7 103L64 62 118 103Q118 113 108 110L62 78 17 111Q6 113 7 103"/>
  <path fill="url(#wb-snow)" d="M3 108Q-2 94 23 87Q26 76 38 76Q62 49 82 73Q91 72 101 88Q121 91 122 104C123 113 114 115 107 108Q99 109 93 101Q84 106 77 90L64 81Q51 85 44 92Q38 101 29 98Q26 108 18 105Q7 115 3 108"/>
  <path fill="#fffdf0" d="M6 99Q15 88 23 87Q26 76 38 76Q62 49 82 73Q65 66 52 77Q46 84 32 86Q24 96 6 99"/>
  <path fill="#f7c571" d="M62 86Q65 91 70 93Q65 96 62 101Q59 96 54 93Q59 91 62 86"/>
  <rect x="7" y="155" width="111" height="15" rx="5" fill="url(#wb-plank)"/>
  <path fill="url(#wb-snow)" d="M4 157Q7 148 23 150Q29 144 44 152L91 152Q110 144 118 152Q125 161 111 160Q107 170 97 160L35 160Q16 167 11 161Q3 163 4 157"/>
  <use href="#wb-spray" transform="translate(13 156) rotate(14) scale(.65)"/>

  <!-- Near snowbank, plank lip and two brass pins. -->
  <path fill="url(#wb-plank)" d="M0 224H360V330H0Z"/>
  <path fill="none" stroke="#773d26" stroke-width="1.2" opacity=".72" d="M0 328H360M0 321Q58 312 117 319T238 315T360 321M119 298V330M248 301V330"/>
  <path fill="none" stroke="#ffbd72" stroke-width="1.1" d="M0 323Q65 314 116 321M124 322Q186 329 232 319M256 322Q305 314 360 323"/>
  <path fill="url(#wb-pad)" d="M-5 205C55 179 91 221 168 205S290 221 365 203V301Q341 316 306 305Q280 315 239 307Q192 318 173 308Q143 312 109 305Q80 318 32 307Q8 316-5 301Z"/>
  <path fill="#fffdf5" d="M0 204Q32 190 74 201T168 205Q121 218 75 210T0 212"/>
  <path fill="#bdd5e0" d="M0 267Q39 289 82 281Q39 299 0 284ZM338 219Q324 222 291 217Q334 228 360 222V212Z"/>
  <path fill="#faf0dc" d="M0 300Q36 288 79 297Q119 307 156 301Q120 313 76 303T0 306"/>
  <g opacity=".5">
    <path fill="#d7e8ec" d="M150 224Q269 196 354 226Q279 213 250 222Q211 228 150 224M345 251Q325 258 312 280Q332 273 365 273V240Z"/>
    <use href="#wb-track" transform="translate(25 260) rotate(74) scale(1.4)"/>
    <use href="#wb-track" transform="translate(47 262) rotate(64) scale(1.27)"/>
    <use href="#wb-track" transform="translate(61 247) rotate(65) scale(1.18)"/>
    <use href="#wb-track" transform="translate(81 245) rotate(43) scale(1.12)"/>
    <use href="#wb-track" transform="translate(91 228) rotate(56)"/>
    <use href="#wb-track" transform="translate(109 225) rotate(64) scale(.92)"/>
    <use href="#wb-track" transform="translate(123 213) rotate(65) scale(.72)"/>
  </g>
  <g stroke="#793d2c" fill="#f3c277" stroke-width="1.8">
    <circle cx="23" cy="318" r="3.3"/><circle cx="337" cy="318" r="3.3"/>
  </g>
  <use href="#wb-spray" transform="translate(13 304) rotate(-18) scale(1.28)"/>
  <use href="#wb-spray" transform="translate(355 295) rotate(22) scale(1.06)"/>
  <g fill="#fffef6">
    <use href="#wb-glint" x="53" y="34"/><use href="#wb-glint" x="214" y="112"/>
    <use href="#wb-glint" x="318" y="177"/><use href="#wb-glint" x="111" y="186"/>
    ${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 73) % 360}" cy="${(i * 31 + i * i) % 222}" r="${.74 + (i % 5) * .33}" opacity="${.45 + (i % 4) * .18}"/>`).join('')}
  </g>`;

const plumage = {
  bunting: {
    back: '#e5a252', light: '#fff988', breast: '#f3ad39', wing: '#846448', tip: '#553c33',
    face: '<path fill="#815039" d="M-23-40Q-17-62 7-57L-3-54Q7-56 16-52Q-7-54-15-34Z"/>',
  },
  robin: {
    back: '#88462f', light: '#ffb451', breast: '#e34922', wing: '#98533c', tip: '#532e2c',
    face: '<path fill="#aa5435" d="M-21-40Q-14-65 11-56Q3-56 0-53Q11-55 21-49Q3-53-3-34Z"/>',
  },
  tit: {
    back: '#476685', light: '#ffffff', breast: '#f3dabe', wing: '#427694', tip: '#213e56',
    face: '<path fill="#1f364e" d="M-26-36Q-22-61 6-57Q24-56 27-36Q13-46-8-38L-16-34L-13-39Z"/><path fill="#21394e" d="M8-26Q23-27 27-35Q26-23 17-18Q17-24 8-26"/>',
  },
};

function bird({ name, x, y, facing, size }) {
  const { back, light, breast, wing, tip, face } = plumage[name];
  return `<g data-winter-bird="${name}" transform="translate(${x} ${y})">
    <defs>
      <radialGradient id="wb-${name}" cx=".6" cy=".31" r=".71">
        <stop stop-color="${light}"/><stop offset=".68" stop-color="${breast}"/><stop offset="1" stop-color="${back}"/>
      </radialGradient>
    </defs>
    <ellipse data-shadow cy="1" rx="${24 * size}" ry="4.6" fill="#35566c" opacity=".19"/>
    <g data-hop>
      <g transform="scale(${size * facing} ${size})">
        <path d="M-9-13L-7-1H-1M-7-1L-13-2M9-12L7-1H14M7-1L3-2" stroke="#594035" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <g data-peck>
          <path fill="${tip}" d="M-21-28Q-47-44-50-38Q-51-34-44-30Q-49-27-38-21L-22-15Z"/>
          <path fill="${wing}" d="M-45-37L-23-26-24-21Q-39-27-45-37Z"/>
          <path fill="url(#wb-${name})" stroke="${back}" stroke-width=".8" d="M-31-26Q-27-42-17-47C-6-62 19-61 25-43C35-17 16-5 0-6Q-23-6-31-26Z"/>
          <path fill="#fff3d6" d="M-24-16Q-9-8 6-15Q16-19 27-25Q22-6 2-6Q-16-6-24-16Z"/>
          <path fill="#fff9e2" opacity=".49" d="M-19-26Q-3-19 9-24Q4-19-9-18Z"/>
          ${face}
          <path fill="#603524" d="M24-38Q30-39 37-34Q28-29 24-32Z"/>
          <path fill="#e6993f" d="M24-38Q30-39 37-34H24Z"/>
          <g transform="translate(13 -38)">
            <ellipse fill="${light}" opacity=".62" rx="5.4" ry="5.8"/>
            <circle fill="#291e21" r="4.6"/><circle fill="#fff" cx="1.3" cy="-1.6" r="1.8"/>
          </g>
          <ellipse fill="#f77c55" cx="12" cy="-29" rx="5" ry="2.4" opacity=".67"/>
          <g transform="translate(-5 -29)">
            <g data-wing>
              <path fill="${tip}" d="M2-5Q-8-13-20-5Q-29 1-35 6Q-27 17-6 12Q6 9 2-5Z"/>
              <path fill="${wing}" d="M2-6Q-8-15-22-6L-32 3Q-27 10-20 8Q-17 11-14 9Q-11 12-5 9Q5 4 2-6Z"/>
              <path fill="none" stroke="#fff2d4" stroke-width="2.5" stroke-linecap="round" d="M-22-3Q-17 3-11 2M-26 3L-23 5" opacity=".89"/>
              <path fill="none" stroke="${light}" stroke-width="1.55" stroke-linecap="round" d="M-11-6L-8-4M-5-1L-3 1" opacity=".6"/>
            </g>
          </g>
        </g>
      </g>
    </g>
  </g>`;
}

const grains = [
  [-15, -4, 34], [-6, 4, -26], [6, -4, 0], [12, 3, 16],
  [-13, 10, 60], [-2, -8, -11], [1, 12, 8], [21, 8, -42], [0, 0, 37],
];

function handful(x, y) {
  return `<g data-winter-seeds transform="translate(${x} ${y})">
    <ellipse fill="url(#wb-light)" rx="48" ry="25"/>
    ${grains.map(([dx, dy, tilt], i) => `
      <g transform="translate(${dx} ${dy})"><g data-grain>
        <ellipse cy="2.4" rx="5.2" ry="1.8" fill="#754627" opacity=".17"/>
        <g transform="rotate(${tilt})">
          <path fill="${i % 4 === 0 ? '#8b5534' : '#eb9f28'}" stroke="#8c532b" stroke-width=".95" d="M-4-1Q0-5 4 0Q3 4-3 2Z"/>
          <path fill="none" stroke="#ffe393" stroke-linecap="round" stroke-width="1.2" d="M-2-1Q0-2 2 0"/>
        </g>
      </g></g>`).join('')}
    <g data-glints fill="#f3b34a">
      <use href="#wb-glint" x="-18" y="-13"/><use href="#wb-glint" x="21" y="-9"/>
    </g>
  </g>`;
}

const shift = (x, y) => `translate(${x}px, ${y}px)`;

function flutter(birdNode, pile, perch, footX, footY, tap) {
  // Move from the fingertip to the snow, then give each grain one little bounce.
  const dx = tap.x - footX - perch.facing * 36;
  const dy = tap.y - footY;
  pile.querySelectorAll('[data-grain]').forEach((grain, i) => {
    const [gx, gy] = grains[i];
    grain.animate([
      { transform: shift(dx - gx, dy - gy) },
      { transform: shift(dx * .57, Math.min(dy, 0) - 24 - i * 2), offset: .31 },
      { transform: shift(0, 0), offset: .77 },
      { transform: shift(0, -4), offset: .88 },
      { transform: shift(0, 0) },
    ], 406 + (i % 4) * 34);
  });
  pile.querySelector('[data-glints]').animate([
    { transform: shift(0, 8), opacity: 0 }, { transform: shift(0, -8), opacity: 1 }, { transform: shift(0, 0), opacity: 1 },
  ], 770);
  const rise = shift(perch.x - footX, perch.y - footY);
  birdNode.querySelector('[data-hop]').animate([
    { transform: rise }, { transform: rise, offset: .18 },
    { transform: shift((perch.x - footX) * .65, perch.y - footY - 15), offset: .4 },
    { transform: shift(0, 0), offset: .8 },
    { transform: shift(0, -6), offset: .9 }, { transform: shift(0, 0) },
  ], 610);
  birdNode.querySelector('[data-shadow]').animate([{ opacity: 0 }, { opacity: .19 }], 610);
  birdNode.querySelector('[data-wing]').animate(
    [{ transform: 'rotate(0)' }, { transform: 'rotate(70deg)' }, { transform: 'rotate(0)' }],
    { duration: 185, iterations: 2, delay: 92 });
  // Roll the body over its feet, keeping the toes planted as the beak dips.
  birdNode.querySelector('[data-peck]').animate(
    [{ transform: 'none' }, { transform: 'translate(-8px, 4px) rotate(38deg)' }, { transform: 'none' }],
    { duration: 330, delay: 563, iterations: 2, easing: 'ease-in-out' });
}

export default function birds({ stage, t, update, reduced }) {
  const { action, hints } = copy(t);
  stage.innerHTML = `<svg class="winter-vista" viewBox="0 0 360 330" aria-hidden="true" focusable="false">
    ${scenery}
    <g data-snowbank></g>
    ${perches.map(bird).join('')}
  </svg>`;
  const waiting = [...perches];
  const bank = stage.querySelector('[data-snowbank]');
  const announce = () => {
    const count = perches.length - waiting.length;
    update({ action, hint: hints[count], count, total: perches.length });
  };

  function scatter(tap) {
    if (!waiting.length) return;
    // Pick the nearest free patch so even three taps in one spot leave three
    // distinct birds. Keyboard users start by the robin, then move outwards.
    const distance = perch => Math.abs(tap.x - perch.landing);
    waiting.sort((a, b) => distance(a) - distance(b));
    const perch = waiting.shift();
    const footX = perch.landing + Math.max(-10, Math.min(10, tap.x - perch.landing)) - perch.facing * 36;
    const footY = perch.depth + Math.max(-8, Math.min(8, (tap.y - 225) * .13));
    bank.insertAdjacentHTML('beforeend', handful(footX + perch.facing * 36, footY));
    const visitor = stage.querySelector(`[data-winter-bird="${perch.name}"]`);
    visitor.setAttribute('data-fed', '');
    visitor.setAttribute('transform', `translate(${footX} ${footY})`);
    if (!reduced() && visitor.animate) flutter(visitor, bank.lastElementChild, perch, footX, footY, tap);
    announce();
  }
  announce();
  return {
    activate: () => scatter({ x: 180, y: 225 }),
    up: scatter,
  };
}
