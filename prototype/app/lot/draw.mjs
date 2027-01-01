// Draw a lot: the rules, without any picture. No lot is good or bad, and none tells the future. Each one leads to two lines of an old poem.
// The couplets are in the public domain and were compared with zh.wikisource.org on 31 December 2026.
const lot = (id, lines, poet, poem) => ({ id, lines: lines.split('|'), poet, poem });
export const LOTS = [
  lot('pine-moon', '明月松间照|清泉石上流', 'wang-wei', '山居秋暝'),
  lot('osmanthus', '人闲桂花落|夜静春山空', 'wang-wei', '鸟鸣涧'),
  lot('clouds', '行到水穷处|坐看云起时', 'wang-wei', '终南别业'),
  lot('rain', '随风潜入夜|润物细无声', 'du-fu', '春夜喜雨'),
  lot('river-moon', '野旷天低树|江清月近人', 'meng-haoran', '宿建德江'),
  lot('path', '曲径通幽处|禅房花木深', 'chang-jian', '题破山寺后禅院'),
  lot('sail', '潮平两岸阔|风正一帆悬', 'wang-wan', '次北固山下'),
  lot('snow', '柴门闻犬吠|风雪夜归人', 'liu-changqing', '逢雪宿芙蓉山主人'),
  lot('chrysanthemum', '采菊东篱下|悠然见南山', 'tao-yuanming', '饮酒·其五'),
  lot('moss', '返景入深林|复照青苔上', 'wang-wei', '鹿柴'),
  lot('bamboo', '深林人不知|明月来相照', 'wang-wei', '竹里馆'),
  lot('deep-clouds', '只在此山中|云深不知处', 'jia-dao', '寻隐者不遇')
];

// All twelve come once before one returns, and the last of one round never opens the next.
export function createBag(random = Math.random) {
  let left = [], last = -1;
  return { next() {
    if (!left.length) { left = LOTS.map((_, i) => i); for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [left[i], left[j]] = [left[j], left[i]]; } if (left.at(-1) === last) left.reverse(); }
    return last = left.pop();
  } };
}

// The tube in the hand: it leans and swings back like a weight on a spring, the lots rattle in it, and one of them climbs with every shake.
export const STICKS = LOTS.length;
const { sin, abs, min, max } = Math, rnd = i => { const x = sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
export function createTube(seed = 1) {
  return { lean: 0, turn: 0, rattle: 0, risen: 0, lift: 0, out: false, t: 0, chosen: 4 + Math.floor(rnd(seed) * 4), sticks: Array.from({ length: STICKS }, (_, i) => ({ at: (i + .5) / STICKS * 2 - 1, rest: .02 + .16 * rnd(i + seed * 3.7), lean: (rnd(i * 2.3 + seed) - .5) * .12, up: 0, swing: 0, beat: 14 + 9 * rnd(i + 31) })) };
}
// A push to one side, from -1 to 1.
export function push(tube, force, dt) { tube.turn += max(-1.6, min(1.6, force)) * 46 * min(dt, 1 / 20); }
export function step(tube, dt) {
  // Long frames are taken in small steps, so a slow device feels the same tube.
  for (let left = min(dt, .25); left > 1e-6; left -= 1 / 60) {
    const h = min(left, 1 / 60); tube.t += h;
    tube.turn += (-tube.lean * 190 - tube.turn * 9) * h; tube.lean = max(-.5, min(.5, tube.lean + tube.turn * h));
    const felt = min(1, abs(tube.turn) / 2.6); tube.rattle += (felt - tube.rattle) * min(1, h * (felt > tube.rattle ? 16 : 3.2)); if (tube.rattle < 1e-4) tube.rattle = 0;
    if (!tube.out && felt > .04) tube.risen = min(1, tube.risen + (.10 + .50 * felt) * h);
    if (tube.risen >= 1) tube.out = true; if (tube.out) tube.lift = min(1, tube.lift + 2.6 * h);
  }
  tube.sticks.forEach((s, i) => {
    const hop = tube.rattle * .13 * abs(sin(tube.t * s.beat + i * 1.7)), climb = i === tube.chosen ? tube.risen ** 2.2 * .55 + tube.lift * tube.lift * (3 - 2 * tube.lift) * .45 : 0; // out of the tube in one smooth pull
    s.up = s.rest + hop * (i === tube.chosen ? .5 : 1) + climb; s.swing = s.lean - tube.lean * .35 + tube.rattle * .05 * sin(tube.t * s.beat * .8 + i);
  });
  return tube;
}
