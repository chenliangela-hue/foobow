// Four old names for a moment: its year, month, day and hour. Each is one of sixty pairs, a heavenly stem with an earthly branch.
// The counts run on for ever, so they are kept as plain whole numbers; the name is the number's place in the sixty.
//
// Conventions, where traditions differ: the year and the month turn with the sun (the year at the start of spring), and the day begins
// at eleven in the evening with the hour of the rat. The clock is the visitor's own; no place is asked for and nothing is corrected by it.
// Compared with 6tail/lunar-javascript (MIT), which does much more than this page needs.
import { DAY, reach, sun } from '../year/sky.mjs';
export const STEMS = '甲乙丙丁戊己庚辛壬癸', BRANCHES = '子丑寅卯辰巳午未申酉戌亥', KINDS = ['year', 'month', 'day', 'hour'];
const { floor } = Math, mod = (n, m) => ((n % m) + m) % m, HOUR = DAY / 24, MINUTE = 60000;
export const ELEMENT = stem => ['wood', 'fire', 'earth', 'metal', 'water'][floor(stem / 2)];
export function named(n) { const stem = mod(n, 10), branch = mod(n, 12); return { stem, branch, text: STEMS[stem] + BRANCHES[branch] }; }
// The two hours a branch stands for, from and to.
export const hourOf = branch => [mod(branch * 2 - 1, 24), branch * 2 + 1];
// Minutes the clock at hand is ahead of universal time.
export const zoneAt = t => -new Date(t).getTimezoneOffset();

export function counts(t, zone = zoneAt(t)) {
  const month = floor(mod(sun(t) - 315, 360) / 30), d = new Date(t), year = d.getUTCFullYear() - (d.getUTCMonth() < 2 && month > 9 ? 1 : 0) - 4;
  const late = t + zone * MINUTE + HOUR, day = floor(late / DAY) + 2440588 + 49; // the day 甲子 of the count; days are numbered as astronomers do
  return { year, month: year * 12 + month + 2, day, hour: day * 12 + floor(mod(late, DAY) / (2 * HOUR)) };
}

export const FIRST = Date.UTC(1900, 5, 1), LAST = Date.UTC(2100, 5, 1), within = t => Math.min(LAST, Math.max(FIRST, t));
// The moment after one lantern was turned n names further: the others follow, and the clock shows the same hour.
export function step(t, kind, n, zone = zoneAt) {
  if (kind === 'hour') return within(t + n * 2 * HOUR);
  let to = t + n * DAY; if (kind !== 'day') { const far = reach(kind === 'year' ? sun(t) : mod(sun(t) + n * 30, 360), t + n * (kind === 'year' ? 365.2422 : 30.4368) * DAY); to = t + Math.round((far - t) / DAY) * DAY; }
  const same = x => x + (zone(t) - zone(x)) * MINUTE, want = counts(t, zone(t))[kind] + n; to = same(to);
  for (let i = 0; i < 3; i++) { const off = want - counts(to, zone(to))[kind]; if (!off) break; to = same(to + Math.sign(off) * DAY); }
  return to < FIRST || to > LAST ? t : to;
}
