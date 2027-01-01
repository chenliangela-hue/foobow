// Where the sun and the moon stand, and what the old calendar makes of it. Plain arithmetic: nothing is fetched, no place is asked for.
//
// The formulas are the short ones from Jean Meeus, "Astronomical Algorithms", chapters 25 and 47. The sun is right to about a hundredth of
// a degree (a quarter of an hour), the moon to about a tenth. Larger open libraries (astronomy-engine and suncalc) do far more than this page needs.
export const DAY = 86400000;
const { sin, abs, floor } = Math, RAD = Math.PI / 180, turn = a => ((a % 360) + 360) % 360, s = a => sin(a * RAD), century = t => (t / DAY + 2440587.5 + .0008 - 2451545) / 36525;

// The longitude of the sun: 0 at the spring equinox, 90 at the summer solstice.
export function sun(t) {
  const T = century(t), m = 357.52911 + 35999.05029 * T;
  return turn(280.46646 + 36000.76983 * T + .0003032 * T * T + (1.914602 - .004817 * T) * s(m) + .019993 * s(2 * m) + .000289 * s(3 * m) - .00569 - .00478 * s(125.04 - 1934.136 * T));
}
// The longitude of the moon.
export function moon(t) {
  const T = century(t), d = 297.8501921 + 445267.1114034 * T, m = 357.5291092 + 35999.0502909 * T, n = 134.9633964 + 477198.8675055 * T, f = 93.272095 + 483202.0175233 * T;
  const waves = [[6.288774, n], [1.274027, 2 * d - n], [.658314, 2 * d], [.213618, 2 * n], [-.185116, m], [-.114332, 2 * f], [.058793, 2 * d - 2 * n], [.057066, 2 * d - m - n], [.053322, 2 * d + n], [.045758, 2 * d - m], [-.040923, m - n], [-.03472, d], [-.030383, m + n], [.015327, 2 * d - 2 * f]];
  return turn(218.3164477 + 481267.88123421 * T + waves.reduce((sum, [size, angle]) => sum + size * s(angle), 0));
}
// How the moon looks: its angle from the sun, how much of it is lit, and one of eight names (0 new, 2 first quarter, 4 full, 6 last quarter).
export function moonShape(t) { const angle = turn(moon(t) - sun(t)); return { angle, lit: (1 - Math.cos(angle * RAD)) / 2, name: floor(turn(angle + 22.5) / 45) }; }

// The moment nearest to t at which the sun stands at this longitude.
export function reach(angle, t) { for (let i = 0; i < 8; i++) { const off = turn(angle - sun(t) + 180) - 180; t += off * 365.2422 / 360 * DAY; if (abs(off) < 1e-6) break; } return t; }

// The twenty-four solar terms, from the start of spring (315 degrees), one every 15 degrees. Each has three parts of about five days.
export const TERMS = ['立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒'];
export const seasonOf = term => ['spring', 'summer', 'autumn', 'winter'][floor(term / 6)];
export const angleOf = (term, part = 0) => turn(315 + term * 15 + part * 5);
export function stretch(t) {
  const n = floor(turn(sun(t) - 315 + 1e-6) / 5), term = floor(n / 3), part = n % 3, from = reach(angleOf(term, part), t), to = reach(angleOf(term, part + 1), t);
  return { term, part, from, to, begins: reach(angleOf(term), t), ends: reach(angleOf(term + 1), t) };
}
// The middle of the short season that lies n further on (or back).
export function move(t, n) { const here = stretch(t); return reach(angleOf(here.term, here.part) + 2.5 + n * 5, (here.from + here.to) / 2 + n * 5 * 365.2422 / 360 * DAY); }
